/**
 * AI 生成模块：通过本地桥接服务调用 cc-switch
 * 桥接服务未启动时，该模块显示启动指引，不影响本地规则出题。
 */
(function (global) {
  'use strict';

  var BRIDGE = 'http://127.0.0.1:8765';
  // 不指定模型：cc-switch 用它的默认路由（响应里 model 为 "auto"）
  // 如需强制某个模型，在页面 URL 加 ?model=xxx
  var MODEL = (function () {
    try {
      return new URLSearchParams(location.search).get('model') || '';
    } catch (e) { return ''; }
  })();

  var available = null;

  var models = [];
  var defaultModel = '';

  function check() {
    return fetch(BRIDGE + '/health', { method: 'GET' })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        available = !!(d && d.ok);
        models = d.models || [];
        defaultModel = d.model || '';
        return available;
      })
      .catch(function () { available = false; return false; });
  }

  function call(prompt, maxTokens, modelId) {
    return fetch(BRIDGE + '/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify((function () {
        var payload = {
          max_tokens: maxTokens || 2000,
          messages: [{ role: 'user', content: prompt }]
        };
        var m = modelId || MODEL || defaultModel;
        if (m) payload.model = m;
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

  /**
   * 生成面试题
   * @param {string} resumeText 简历原文
   * @param {object} resume     parseResume 结果
   * @param {number} count      题数
   */
  function generate(resumeText, resume, count, modelId) {
    var n = count || 6;
    var brief = resumeText.slice(0, 5000);

    var projects = (resume.projects || []).slice(0, 4).map(function (p) {
      return '- ' + p.name + (p.techStack.length ? '（' + p.techStack.join('、') + '）' : '');
    }).join('\n');

    var prompt = [
      '你是资深 AI 大模型岗位面试官。下面是候选人简历，请出 ' + n + ' 道面试题。',
      '',
      '【简历】',
      brief,
      '',
      '【识别到的项目】',
      projects || '（无）',
      '',
      '出题要求：',
      '1. 只考大模型应用方向：RAG、Agent、工具调用/MCP、微调、推理部署、评估、多智能体、上下文工程。',
      '   不要考 Python/Java 语法、数据库索引、操作系统、算法题这类基础八股。',
      '2. 每道题必须锚定简历里的**具体细节**（某个项目的某个技术选择、某句职责、某个数字），',
      '   不能问"介绍一下你的项目"这种泛题。',
      '3. 题目要同时考察业务理解与技术实现：先说业务场景，再追问技术取舍。',
      '4. 每题给出 4-6 条作答评分点（面试官据此判断候选人是否真做过）。',
      '5. 每题给出一段 120-250 字的参考答案（讲清标准答法）。',
      '6. 每题给一条面试官可以接着追问的问题。',
      '',
      '7. 每题必须标注 stage，取值只能是下面五个之一，并且题目要按面试真实推进顺序分布：',
      '   - "need"  需求与业务理解（原流程、痛点、为什么值得做）',
      '   - "arch"  架构与流程设计（整体方案、选型、模块划分、状态流转）',
      '   - "impl"  技术实现细节（具体参数、机制、工程踩坑）',
      '   - "result" 效果验证与边界（量化口径、评估方法、稳定性）',
      '   - "hr"    动机与风险（稳定性、求职动机、技术真实性）',
      '   一般前 1-2 题是 need，中间是 arch，之后是 impl，最后 1-2 题是 result；',
      '   只有在确实考察稳定性/动机/真实性时才用 hr，且放在最后。',
      '',
      '严格只输出 JSON，不要任何解释文字，items 按 need → arch → impl → result → hr 排序：',
      '{"items":[{"stage":"need|arch|impl|result|hr","q":"题目","points":["评分点"],"answer":"参考答案","followup":"追问"}]}'
    ].join('\n');

    return call(prompt, 6000, modelId).then(function (text) {
      var items = parseItems(text);
      if (!items.length) throw new Error('返回格式异常，请重试');
      var STAGE_SET = { need: 1, arch: 1, impl: 1, result: 1, hr: 1 };
      return items.map(function (it) {
        var st = String(it.stage || '').toLowerCase().trim();
        return {
          type: 'ai',
          stage: STAGE_SET[st] ? st : 'impl',
          q: it.q,
          points: it.points || [],
          answer: (it.answer || '') + (it.followup
            ? String.fromCharCode(10, 10) + '【面试官追问】' + it.followup : ''),
          answerFrom: 'AI 基于简历生成',
          source: 'AI 生成'
        };
      });
    });
  }


  /** 容错解析：先整段 JSON，失败则逐个对象提取 */
  function parseItems(text) {
    var s = text.indexOf('{');
    var e = text.lastIndexOf('}');
    if (s >= 0 && e > s) {
      try {
        var obj = JSON.parse(text.slice(s, e + 1));
        if (obj && obj.items) return obj.items;
      } catch (err) { /* 落到下面逐个解析 */ }
    }
    // 逐个 { ... } 提取
    var out = [];
    var depth = 0, start = -1, inStr = false, esc = false;
    for (var i = 0; i < text.length; i++) {
      var ch = text.charAt(i);
      if (inStr) {
        if (esc) { esc = false; }
        else if (ch.charCodeAt(0) === 92) { esc = true; }
        else if (ch === '"') { inStr = false; }
        continue;
      }
      if (ch === '"') { inStr = true; continue; }
      if (ch === '{') { if (depth === 0) start = i; depth++; }
      else if (ch === '}') {
        depth--;
        if (depth === 0 && start >= 0) {
          try {
            var o = JSON.parse(text.slice(start, i + 1));
            if (o && o.q) out.push(o);
          } catch (e2) { /* 跳过坏对象 */ }
          start = -1;
        }
      }
    }
    return out;
  }

  global.ResumeAI = {
    check: check,
    generate: generate,
    bridge: BRIDGE,
    getModels: function () { return models; },
    getDefaultModel: function () { return defaultModel; }
  };
})(window);
