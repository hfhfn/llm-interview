/**
 * AI 润色（可选）：通过本地桥接服务调用 cc-switch
 * 未启动桥接服务时，功能自动隐藏，不影响本地规则出题。
 */
(function (global) {
  'use strict';

  var BRIDGE = 'http://127.0.0.1:8765';
  // 不指定模型：cc-switch 会用它的默认路由（返回 model: "auto"）
  // 如需强制某个模型，在页面 URL 加 ?model=xxx，或改这里
  var MODEL = (function () {
    try {
      var m = new URLSearchParams(location.search).get('model');
      return m || '';
    } catch (e) { return ''; }
  })();
  var available = null;

  function check() {
    if (available !== null) return Promise.resolve(available);
    return fetch(BRIDGE + '/health', { method: 'GET' })
      .then(function (r) { return r.json(); })
      .then(function (d) { available = !!(d && d.ok); return available; })
      .catch(function () { available = false; return false; });
  }

  function call(prompt, maxTokens) {
    return fetch(BRIDGE + '/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify((function () {
        var payload = {
          max_tokens: maxTokens || 1200,
          messages: [{ role: 'user', content: prompt }]
        };
        if (MODEL) payload.model = MODEL;   // 留空则由 cc-switch 决定
        return payload;
      })())
    })
      .then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      })
      .then(function (d) {
        var parts = (d.content || []).filter(function (c) { return c.type === 'text'; });
        return parts.map(function (c) { return c.text; }).join('\n').trim();
      });
  }

  /** 用简历片段 + 已有题目，让模型补更贴合的题目与参考答案 */
  function refine(resumeText, current, opts) {
    var brief = resumeText.slice(0, 4000);
    var existing = (current.biz || []).concat(current.tech || [])
      .map(function (x) { return '- ' + x.q; }).join('\n');

    var prompt = [
      '你是资深 AI 大模型岗位面试官。下面是一份候选人简历的文本片段，以及系统已生成的面试题。',
      '',
      '【简历片段】',
      brief,
      '',
      '【已生成的题】',
      existing,
      '',
      '请完成两件事，严格按 JSON 输出，不要任何解释文字：',
      '1. 补充 3 道**针对这份简历特有细节**的面试题（不要重复上面的题），',
      '   每题必须同时涉及：候选人的具体业务场景 + 用到的具体技术，',
      '   并给出 4-6 条作答评分点、以及一段 150-250 字的参考答案。',
      '2. 为这 3 道题各写一条「追问」（面试官接着会问什么）。',
      '',
      '只输出如下 JSON：',
      '{"items":[{"q":"题目","points":["评分点1","评分点2"],"answer":"参考答案","followup":"追问"}]}'
    ].join('\n');

    return call(prompt, 1800).then(function (text) {
      // 容错：从返回里截出 JSON
      var s = text.indexOf('{');
      var e = text.lastIndexOf('}');
      if (s < 0 || e <= s) throw new Error('返回格式异常');
      var obj = JSON.parse(text.slice(s, e + 1));
      return obj.items || [];
    });
  }

  global.ResumeAI = {
    check: check,
    refine: refine,
    bridge: BRIDGE
  };
})(window);
