/**
 * 简历出题器 · 页面逻辑
 * 两个独立模块：
 *   local —— 本地规则出题（2300+ 题库匹配，不联网）
 *   ai    —— 通过本地桥接调用 cc-switch，基于简历细节生成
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

  // ---------- 渲染 ----------

  function renderResult() {
    var box = $('ig-result');

    if (state.mode === 'ai') {
      if (!state.aiResult) {
        box.innerHTML = '<p class="ig-empty">点击「AI 生成面试题」开始</p>';
        return;
      }
      box.innerHTML = renderSection('AI 生成', '基于简历具体细节生成，每题含评分点与参考答案', state.aiResult.ai || []);
      return;
    }

    if (!state.localResult) { box.innerHTML = ''; return; }
    var r = state.localResult;
    var groups = [
      { key: 'biz',    title: '业务场景题', desc: '结合简历里的业务方向与技术方案，考察是否真做过' },
      { key: 'tech',   title: '技术题',     desc: '按简历技术栈从 2300+ 题库匹配，考察机制与工程细节' },
      { key: 'metric', title: '数字追问',   desc: '针对简历里的量化结果，考察口径与真实性' },
      { key: 'hr',     title: 'HR 风险题',  desc: '稳定性、技术真实性、岗位匹配度' }
    ];
    var html = '';
    groups.forEach(function (g) {
      var list = r[g.key] || [];
      if (!list.length) return;
      html += renderSection(g.title, g.desc, list);
    });
    box.innerHTML = html || '<p class="ig-empty">没有生成题目，请调整数量后重试。</p>';
  }

  function renderSection(title, desc, list) {
    var h = '<section class="ig-section">';
    h += '<h2 class="ig-section-title">' + escapeHtml(title)
      + '<span class="ig-count">' + list.length + ' 题</span></h2>';
    h += '<p class="ig-section-desc">' + escapeHtml(desc) + '</p>';
    list.forEach(function (item, i) { h += renderCard(item, i + 1); });
    h += '</section>';
    return h;
  }

  function renderCard(item, idx) {
    var h = '<div class="ig-card">';
    h += '<div class="ig-card-head">';
    h += '<span class="ig-card-num">' + idx + '</span>';
    h += '<span class="ig-card-q">' + escapeHtml(item.q) + '</span>';
    h += '</div>';

    if (item.source) {
      h += '<div class="ig-card-src">来源：' + escapeHtml(item.source) + '</div>';
    }

    if (item.points && item.points.length) {
      h += '<div class="ig-points">';
      h += '<div class="ig-points-title">作答评分点</div><ul>';
      item.points.forEach(function (p) { h += '<li>' + escapeHtml(p) + '</li>'; });
      h += '</ul></div>';
    }

    if (item.answer) {
      h += '<details class="ig-answer">';
      h += '<summary>参考答案 <span class="ig-answer-hint">（点开查看）</span></summary>';
      h += '<div class="ig-answer-body">';
      String(item.answer).split(String.fromCharCode(10)).forEach(function (ln) {
        if (!ln.trim()) { h += '<div class="ig-answer-gap"></div>'; return; }
        h += '<p>' + escapeHtml(ln) + '</p>';
      });
      if (item.answerFrom) {
        h += '<div class="ig-answer-src">来源：' + escapeHtml(item.answerFrom) + '</div>';
      }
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

  // ---------- 事件 ----------

  function reset() {
    state.raw = ''; state.resume = null;
    state.localResult = null; state.aiResult = null;
    $('ig-file').value = '';
    $('ig-config-local').hidden = true;
    $('ig-config-ai').hidden = true;
    $('ig-profile').hidden = true;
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
    $('ig-print').addEventListener('click', function () { window.print(); });
    $('ig-reset').addEventListener('click', reset);

    $('ig-ai-generate').addEventListener('click', generateAI);
    $('ig-ai-print').addEventListener('click', function () { window.print(); });
    $('ig-ai-reset').addEventListener('click', reset);

    checkAI();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bind);
  } else {
    bind();
  }
})();
