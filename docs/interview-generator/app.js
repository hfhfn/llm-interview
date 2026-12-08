/**
 * 简历出题器 · 页面逻辑
 * 两个独立模块：
 *   local —— 本地规则出题（2300+ 题库匹配，不联网）
 *   ai    —— 通过本地桥接调用 cc-switch，基于简历细节生成
 *
 * 排序原则：所有题目统一按「需求与业务 → 架构与流程 → 技术实现 → 效果与边界」
 * 一条线排下来，同类题目不再各自成段、来回跳。
 */
(function () {
  'use strict';

  var state = {
    mode: 'local',
    raw: '',
    resume: null,
    bank: null,
    lexicon: null,
    chapters: null,
    localResult: null,
    aiResult: null,
    aiReady: false
  };
  var $ = function (id) { return document.getElementById(id); };

  var STAGES = [
    { key: 'need',   title: '一、需求与业务理解', desc: '先看候选人是否真的懂业务：原流程、痛点、为什么值得做' },
    { key: 'arch',   title: '二、架构与流程设计', desc: '再看整体方案怎么搭：选型、模块划分、状态与流程' },
    { key: 'impl',   title: '三、技术实现细节',   desc: '深入到参数与工程细节：机制、配置、踩过的坑' },
    { key: 'result', title: '四、效果验证与边界', desc: '最后看结果：量化口径、评估方法、稳定性与没解决的部分' },
    { key: 'hr',     title: '五、动机与风险',     desc: '收尾看稳定性、技术真实性与岗位匹配度' }
  ];

  var TYPE_LABEL = {
    biz: '业务场景', tech: '技术', metric: '数字追问', hr: 'HR 风险', ai: 'AI 生成'
  };

  function setStatus(msg, kind) {
    var el = $('ig-status');
    if (!msg) { el.hidden = true; return; }
    el.hidden = false;
    el.className = 'ig-status' + (kind ? ' is-' + kind : '');
    el.textContent = msg;
  }

  // ---------- 题库 ----------

  function applyBank(d) {
    state.bank = d.bank || [];
    state.lexicon = d.lexicon || {};
    state.chapters = d.chapters || {};
  }

  function loadBank() {
    if (state.bank) return Promise.resolve();
    return fetch('bank.json')
      .then(function (r) { return r.json(); })
      .then(applyBank)
      .catch(function () {
        return fetch('/interview-generator/bank.json')
          .then(function (r) { return r.json(); })
          .then(applyBank);
      });
  }

  // ---------- 模块切换 ----------

  function switchMode(mode) {
    state.mode = mode;
    document.querySelectorAll('.ig-tab').forEach(function (t) {
      t.classList.toggle('is-active', t.getAttribute('data-mode') === mode);
    });
    var hasResume = !!state.resume;
    $('ig-config-local').hidden = !(hasResume && mode === 'local');
    $('ig-config-ai').hidden = !(hasResume && mode === 'ai');
    renderResult();
  }

  // ---------- 上传 ----------

  function handleFile(file) {
    if (!file) return;
    setStatus('正在解析简历…');
    state.localResult = null;
    state.aiResult = null;
    $('ig-profile').hidden = true;
    $('ig-result').innerHTML = '';
    $('ig-toolbar').hidden = true;

    Promise.all([loadBank(), window.ResumeExtract.fromFile(file)])
      .then(function (res) {
        var text = res[1];
        if (!text || text.replace(/\s/g, '').length < 100) {
          throw new Error('没有提取到有效文字。可能是扫描件或图片型 PDF，请先用 OCR 转成文本版。');
        }
        state.raw = text;
        state.resume = window.ResumeInterview.parseResume(text, state.lexicon);
        renderProfile(state.resume);
        setStatus('解析完成：' + state.resume.techs.length + ' 个技术点、'
          + state.resume.businesses.length + ' 个业务场景、'
          + state.resume.metrics.length + ' 个量化数字', 'ok');
        switchMode(state.mode);
      })
      .catch(function (e) {
        setStatus('解析失败：' + (e.message || e), 'err');
      });
  }

  // ---------- 简历画像 ----------

  function renderProfile(r) {
    var box = $('ig-profile');
    box.hidden = false;
    var biz = r.businesses.slice(0, 3).map(function (b) { return b.name; });
    var tech = r.techs.slice(0, 14);

    var html = '<h3 class="ig-profile-title">简历画像</h3><div class="ig-profile-grid">';
    html += '<div class="ig-profile-item"><span class="ig-k">工作年限</span><span class="ig-v">'
      + (r.years.total ? r.years.total + ' 年' : '未识别') + '</span></div>';
    html += '<div class="ig-profile-item"><span class="ig-k">业务方向</span><span class="ig-v">'
      + (biz.length ? biz.join('、') : '未识别') + '</span></div>';
    html += '<div class="ig-profile-item"><span class="ig-k">技术点数</span><span class="ig-v">'
      + r.techs.length + ' 项</span></div>';
    html += '<div class="ig-profile-item"><span class="ig-k">量化数字</span><span class="ig-v">'
      + r.metrics.length + ' 处</span></div>';
    html += '</div>';

    if (tech.length) {
      html += '<div class="ig-tags">'
        + tech.map(function (t) { return '<span class="ig-tag">' + escapeHtml(t) + '</span>'; }).join('')
        + '</div>';
    }
    box.innerHTML = html;
  }

  // ---------- 本地规则出题 ----------

  function clampInt(v, min, max) {
    var n = parseInt(v, 10);
    if (isNaN(n)) n = 0;
    return Math.max(min, Math.min(max, n));
  }

  function generateLocal() {
    if (!state.resume) return;
    var counts = {
      biz: clampInt($('ig-n-biz').value, 0, 15),
      tech: clampInt($('ig-n-tech').value, 0, 20),
      metric: clampInt($('ig-n-metric').value, 0, 10),
      hr: clampInt($('ig-n-hr').value, 0, 6)
    };
    state.localResult = window.ResumeInterview.generate(state.resume, {
      bank: state.bank,
      lexicon: state.lexicon,
      chapters: state.chapters,
      counts: counts
    });
    renderResult();
    $('ig-result').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  // ---------- AI 生成 ----------

  function checkAI() {
    if (!window.ResumeAI) return;
    window.ResumeAI.check().then(function (ok) {
      state.aiReady = ok;
      $('ig-ai-note').hidden = ok;
      $('ig-ai-ready').hidden = !ok;
      var btn = $('ig-ai-generate');
      if (btn) btn.disabled = !ok;

      // 填充模型下拉
      var sel = $('ig-ai-model');
      if (sel && ok) {
        var list = window.ResumeAI.getModels();
        var def = window.ResumeAI.getDefaultModel();
        sel.innerHTML = list.map(function (m) {
          return '<option value="' + escapeHtml(m.id) + '"'
            + (m.id === def ? ' selected' : '') + '>'
            + escapeHtml(m.name) + '</option>';
        }).join('');
      }
    });
  }

  function generateAI() {
    if (!state.resume || !state.aiReady) return;
    var n = clampInt($('ig-ai-count').value, 1, 12);
    var btn = $('ig-ai-generate');
    btn.disabled = true;
    var old = btn.textContent;
    btn.textContent = '生成中…（约 30–60 秒）';
    setStatus('AI 正在读取简历并出题…');

    var sel = $('ig-ai-model');
    var modelId = sel ? sel.value : '';
    window.ResumeAI.generate(state.raw, state.resume, n, modelId)
      .then(function (items) {
        if (!items || !items.length) throw new Error('没有返回题目');
        state.aiResult = { ai: items };
        renderResult();
        setStatus('AI 生成了 ' + items.length + ' 道题', 'ok');
        $('ig-result').scrollIntoView({ behavior: 'smooth', block: 'start' });
      })
      .catch(function (e) {
        setStatus('AI 调用失败：' + (e.message || e) + '（确认 bridge 服务已启动）', 'err');
      })
      .then(function () {
        btn.disabled = false;
        btn.textContent = old;
      });
  }

  // ---------- 排序 ----------

  var STAGE_ORDER = { need: 0, arch: 1, impl: 2, result: 3, hr: 4 };
  var TYPE_RANK = { biz: 0, tech: 1, metric: 2, hr: 3, ai: 4 };

  /** 把 {item, type} 排成一条「需求 → 架构 → 实现 → 效果」的线 */
  function orderItems(rows) {
    rows.forEach(function (r, i) { r._i = i; });
    rows.sort(function (a, b) {
      var sa = STAGE_ORDER[a.item.stage] == null ? 9 : STAGE_ORDER[a.item.stage];
      var sb = STAGE_ORDER[b.item.stage] == null ? 9 : STAGE_ORDER[b.item.stage];
      return (sa - sb)
        || ((TYPE_RANK[a.type] || 0) - (TYPE_RANK[b.type] || 0))
        || (a._i - b._i);
    });
    rows.forEach(function (r) { delete r._i; });
    return rows;
  }

  function currentItems() {
    if (state.mode === 'ai') {
      if (!state.aiResult) return null;
      return orderItems((state.aiResult.ai || []).map(function (it) {
        return { item: it, type: 'ai' };
      }));
    }
    if (!state.localResult) return null;
    var r = state.localResult;
    var rows = [];
    ['biz', 'tech', 'metric', 'hr'].forEach(function (k) {
      (r[k] || []).forEach(function (it) { rows.push({ item: it, type: k }); });
    });
    return orderItems(rows);
  }

  // ---------- 渲染 ----------

  function renderResult() {
    var box = $('ig-result');
    var items = currentItems();

    if (!items) {
      $('ig-toolbar').hidden = true;
      if (state.mode === 'ai') {
        box.innerHTML = '<p class="ig-empty">点击「AI 生成面试题」开始</p>';
      } else {
        box.innerHTML = state.localResult ? '<p class="ig-empty">没有生成题目，请调整数量后重试。</p>' : '';
      }
      return;
    }
    if (!items.length) {
      $('ig-toolbar').hidden = true;
      box.innerHTML = '<p class="ig-empty">没有生成题目，请调整数量后重试。</p>';
      return;
    }

    // 按阶段分组
    var groups = {};
    items.forEach(function (x) {
      var k = STAGE_ORDER[x.item.stage] == null ? 'impl' : x.item.stage;
      (groups[k] = groups[k] || []).push(x);
    });

    var html = '';
    var num = 0;
    STAGES.forEach(function (st) {
      var g = groups[st.key];
      if (!g || !g.length) return;
      html += '<section class="ig-section">';
      html += '<h2 class="ig-section-title">' + escapeHtml(st.title)
        + '<span class="ig-count">' + g.length + ' 题</span></h2>';
      html += '<p class="ig-section-desc">' + escapeHtml(st.desc) + '</p>';
      g.forEach(function (x) { num++; html += renderCard(x.item, x.type, num); });
      html += '</section>';
    });

    box.innerHTML = html;
    $('ig-toolbar').hidden = false;
  }

  function renderCard(item, type, idx) {
    var h = '<div class="ig-card" data-type="' + escapeHtml(type) + '">';
    h += '<div class="ig-card-head">';
    h += '<span class="ig-card-num">' + idx + '</span>';
    h += '<div class="ig-card-main">';
    h += '<div class="ig-card-tags"><span class="ig-card-type">'
      + escapeHtml(TYPE_LABEL[type] || type) + '</span>';
    if (item.source && item.source !== TYPE_LABEL[type]) {
      h += '<span class="ig-card-src">' + escapeHtml(item.source) + '</span>';
    }
    h += '</div>';
    h += '<div class="ig-card-q">' + escapeHtml(item.q) + '</div>';
    h += '</div></div>';

    if (item.points && item.points.length) {
      h += '<div class="ig-points">';
      h += '<div class="ig-points-title">作答评分点</div><ul>';
      item.points.forEach(function (p) { h += '<li>' + escapeHtml(p) + '</li>'; });
      h += '</ul></div>';
    }

    if (item.answer) {
      h += '<details class="ig-answer" open>';
      h += '<summary>参考答案 <span class="ig-answer-hint">（点标题收起）</span></summary>';
      h += '<div class="ig-answer-body">';
      String(item.answer).split(String.fromCharCode(10)).forEach(function (ln) {
        if (!ln.trim()) { h += '<div class="ig-answer-gap"></div>'; return; }
        h += '<p>' + escapeHtml(ln) + '</p>';
      });
      if (item.answerFrom) {
        h += '<div class="ig-answer-src">来源：' + escapeHtml(item.answerFrom) + '</div>';
      }
      h += '</div></details>';
    } else {
      // 题库里仍有一小部分题没有整理答案（约 17%）。不隐藏题目本身，
      // 但要说清原因，并提示可以用 AI 生成补答，避免用户以为页面坏了。
      h += '<details class="ig-answer">';
      h += '<summary>参考答案 <span class="ig-answer-hint">（暂无，可点开看提示）</span></summary>';
      h += '<div class="ig-answer-body">';
      h += '<p>这道题已收录为真题，但题库尚未整理标准答案。</p>';
      h += '<p>可以切到「AI 生成」标签，让模型针对这道题现场作答。</p>';
      h += '</div></details>';
    }

    h += '<div class="ig-score">';
    h += '<span class="ig-score-label">评分</span>';
    var gname = 'score-' + Math.random().toString(36).slice(2, 9);
    [1, 2, 3, 4, 5].forEach(function (n) {
      h += '<label class="ig-star"><input type="radio" name="' + gname + '" value="' + n + '"><span>' + n + '</span></label>';
    });
    h += '<input class="ig-note" placeholder="面试官备注…">';
    h += '</div>';

    h += '</div>';
    return h;
  }

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  // ---------- 答案显隐 ----------

  function setAllAnswers(open) {
    var list = document.querySelectorAll('#ig-result details.ig-answer');
    for (var i = 0; i < list.length; i++) list[i].open = open;
  }

  // ---------- 直接下载 ----------

  function stamp() {
    var d = new Date();
    var p = function (n) { return (n < 10 ? '0' : '') + n; };
    return d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate())
      + '-' + p(d.getHours()) + p(d.getMinutes());
  }

  function download(name, text, mime) {
    var blob = new Blob([text], { type: mime + ';charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  /** 收集当前结果，按阶段分组 */
  function collectGroups() {
    var items = currentItems() || [];
    var groups = {};
    var num = 0;
    items.forEach(function (x) {
      var k = STAGE_ORDER[x.item.stage] == null ? 'impl' : x.item.stage;
      num++;
      (groups[k] = groups[k] || []).push({ item: x.item, type: x.type, num: num });
    });
    return groups;
  }

  function exportMarkdown() {
    var groups = collectGroups();
    var lines = [];
    lines.push('# 面试题（简历出题器）');
    lines.push('');
    lines.push('> 生成时间：' + new Date().toLocaleString('zh-CN')
      + ' · 排序：需求与业务 → 架构与流程 → 技术实现 → 效果与边界');
    lines.push('');

    var total = 0;
    STAGES.forEach(function (st) {
      var g = groups[st.key];
      if (!g || !g.length) return;
      total += g.length;
      lines.push('## ' + st.title + '（' + g.length + ' 题）');
      lines.push('');
      g.forEach(function (x) {
        var it = x.item;
        lines.push('### ' + x.num + '. [' + (TYPE_LABEL[x.type] || x.type) + '] ' + it.q);
        lines.push('');
        if (it.source) { lines.push('*来源：' + it.source + '*'); lines.push(''); }
        if (it.points && it.points.length) {
          lines.push('**作答评分点**');
          lines.push('');
          it.points.forEach(function (p) { lines.push('- ' + p); });
          lines.push('');
        }
        if (it.answer) {
          lines.push('**参考答案**');
          lines.push('');
          String(it.answer).split(String.fromCharCode(10)).forEach(function (ln) {
            lines.push(ln.trim() ? ln : '');
          });
          lines.push('');
          if (it.answerFrom) { lines.push('*来源：' + it.answerFrom + '*'); lines.push(''); }
        }
        lines.push('---');
        lines.push('');
      });
    });
    if (!total) return;

    download('面试题-' + stamp() + '.md', lines.join('\n'), 'text/markdown');
  }

  function exportHtml() {
    var groups = collectGroups();
    if (!groups || !Object.keys(groups).length) return;

    var body = '';
    var num = 0;
    STAGES.forEach(function (st) {
      var g = groups[st.key];
      if (!g || !g.length) return;
      body += '<section><h2>' + esc(st.title) + '<span class="n">' + g.length + ' 题</span></h2>';
      body += '<p class="d">' + esc(st.desc) + '</p>';
      g.forEach(function (x) {
        var it = x.item;
        body += '<article class="card">';
        body += '<div class="q"><span class="num">' + x.num + '</span>'
          + '<span class="tag">' + esc(TYPE_LABEL[x.type] || x.type) + '</span>'
          + '<span class="t">' + esc(it.q) + '</span></div>';
        if (it.source) body += '<div class="src">来源：' + esc(it.source) + '</div>';
        if (it.points && it.points.length) {
          body += '<div class="pts"><b>作答评分点</b><ul>'
            + it.points.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('')
            + '</ul></div>';
        }
        if (it.answer) {
          body += '<div class="ans"><b>参考答案</b>';
          String(it.answer).split(String.fromCharCode(10)).forEach(function (ln) {
            body += ln.trim() ? '<p>' + esc(ln) + '</p>' : '<div class="gap"></div>';
          });
          if (it.answerFrom) body += '<div class="asrc">来源：' + esc(it.answerFrom) + '</div>';
          body += '</div>';
        }
        body += '<div class="score">评分：□1 □2 □3 □4 □5　备注：____________________</div>';
        body += '</article>';
      });
      body += '</section>';
    });

    var doc = '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8">'
      + '<meta name="viewport" content="width=device-width,initial-scale=1">'
      + '<title>面试题</title><style>'
      + 'body{font-family:-apple-system,"Segoe UI","PingFang SC","Microsoft YaHei",sans-serif;'
      + 'max-width:860px;margin:0 auto;padding:32px 20px;color:#1f2328;line-height:1.7;background:#fff}'
      + 'h1{font-size:22px;margin:0 0 6px}'
      + '.meta{color:#6b7280;font-size:13px;margin-bottom:28px}'
      + 'section{margin-bottom:32px}'
      + 'h2{font-size:17px;border-left:4px solid #3f51b5;padding-left:10px;margin:0 0 4px;display:flex;gap:8px;align-items:center}'
      + 'h2 .n{font-size:12px;font-weight:400;color:#6b7280;background:#f1f2f4;padding:1px 8px;border-radius:999px}'
      + 'section>p.d{font-size:12px;color:#6b7280;margin:0 0 16px;padding-left:14px}'
      + '.card{border:1px solid #e3e5e8;border-radius:10px;padding:14px 16px;margin-bottom:12px;break-inside:avoid}'
      + '.q{display:flex;gap:8px;align-items:flex-start}'
      + '.num{flex:none;width:22px;height:22px;border-radius:50%;background:#3f51b5;color:#fff;font-size:12px;'
      + 'display:flex;align-items:center;justify-content:center;font-weight:700;margin-top:2px}'
      + '.tag{flex:none;font-size:11px;color:#3f51b5;background:rgba(63,81,181,.08);border-radius:4px;'
      + 'padding:1px 6px;margin-top:3px;white-space:nowrap}'
      + '.t{font-weight:600;font-size:14px}'
      + '.src{font-size:11px;color:#9aa0a6;margin:6px 0 0 30px}'
      + '.pts{margin:10px 0 0 30px;padding:10px 12px;background:#f6f7f9;border-radius:8px;border-left:3px solid #3f51b5;font-size:12px}'
      + '.pts b{color:#3f51b5;font-size:12px}'
      + '.pts ul{margin:6px 0 0;padding-left:18px}'
      + '.pts li{color:#4b5563;margin:3px 0}'
      + '.ans{margin:10px 0 0 30px;padding:10px 12px;border:1px solid #e3e5e8;border-radius:8px;font-size:12.5px}'
      + '.ans b{display:block;margin-bottom:6px;color:#3f51b5;font-size:12px}'
      + '.ans p{margin:3px 0}'
      + '.ans .gap{height:6px}'
      + '.asrc{margin-top:8px;padding-top:6px;border-top:1px dashed #e3e5e8;font-size:11px;color:#9aa0a6}'
      + '.score{margin:10px 0 0 30px;font-size:12px;color:#6b7280}'
      + '@media print{body{padding:0}.card{page-break-inside:avoid}}'
      + '</style></head><body>';
    doc += '<h1>面试题</h1><div class="meta">生成时间：' + esc(new Date().toLocaleString('zh-CN'))
      + ' · 排序：需求与业务 → 架构与流程 → 技术实现 → 效果与边界</div>';
    doc += body + '</body></html>';

    download('面试题-' + stamp() + '.html', doc, 'text/html');
  }

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  // ---------- 事件 ----------

  function reset() {
    state.raw = ''; state.resume = null;
    state.localResult = null; state.aiResult = null;
    $('ig-file').value = '';
    $('ig-config-local').hidden = true;
    $('ig-config-ai').hidden = true;
    $('ig-profile').hidden = true;
    $('ig-toolbar').hidden = true;
    $('ig-result').innerHTML = '';
    setStatus('');
  }

  function bind() {
    var drop = $('ig-drop');
    var file = $('ig-file');

    drop.addEventListener('click', function () { file.click(); });
    file.addEventListener('change', function () { handleFile(file.files[0]); });

    ['dragenter', 'dragover'].forEach(function (ev) {
      drop.addEventListener(ev, function (e) {
        e.preventDefault(); drop.classList.add('is-over');
      });
    });
    ['dragleave', 'drop'].forEach(function (ev) {
      drop.addEventListener(ev, function (e) {
        e.preventDefault(); drop.classList.remove('is-over');
      });
    });
    drop.addEventListener('drop', function (e) {
      if (e.dataTransfer && e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
    });

    document.querySelectorAll('.ig-tab').forEach(function (t) {
      t.addEventListener('click', function () { switchMode(t.getAttribute('data-mode')); });
    });

    $('ig-generate').addEventListener('click', generateLocal);
    $('ig-reset').addEventListener('click', reset);

    $('ig-ai-generate').addEventListener('click', generateAI);
    $('ig-ai-reset').addEventListener('click', reset);

    $('ig-expand').addEventListener('click', function () { setAllAnswers(true); });
    $('ig-collapse').addEventListener('click', function () { setAllAnswers(false); });
    $('ig-dl-md').addEventListener('click', exportMarkdown);
    $('ig-dl-html').addEventListener('click', exportHtml);

    checkAI();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bind);
  } else {
    bind();
  }
})();
