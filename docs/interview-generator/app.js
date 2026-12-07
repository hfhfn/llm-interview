/**
 * 简历出题器 · 页面逻辑
 */
(function () {
  'use strict';

  var state = { raw: '', resume: null, bank: null, lexicon: null, result: null };
  var $ = function (id) { return document.getElementById(id); };

  function setStatus(msg, kind) {
    var el = $('ig-status');
    if (!msg) { el.hidden = true; return; }
    el.hidden = false;
    el.className = 'ig-status' + (kind ? ' is-' + kind : '');
    el.textContent = msg;
  }

  function loadBank() {
    if (state.bank) return Promise.resolve();
    // bank.json 与页面同目录
    return fetch('bank.json')
      .then(function (r) { return r.json(); })
      .then(function (d) {
        state.bank = d.bank || [];
        state.lexicon = d.lexicon || {};
      })
      .catch(function () {
        // 兜底：从站点根路径再试一次
        return fetch('/interview-generator/bank.json')
          .then(function (r) { return r.json(); })
          .then(function (d) {
            state.bank = d.bank || [];
            state.lexicon = d.lexicon || {};
          });
      });
  }

  // ---------- 上传 ----------

  function handleFile(file) {
    if (!file) return;
    setStatus('正在解析简历…');
    $('ig-config').hidden = true;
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
        setStatus('解析完成：识别到 ' + state.resume.techs.length + ' 个技术点、'
          + state.resume.businesses.length + ' 个业务场景、'
          + state.resume.metrics.length + ' 个量化数字', 'ok');
        $('ig-config').hidden = false;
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

  // ---------- 出题 ----------

  function generate() {
    if (!state.resume) return;
    var counts = {
      biz: clampInt($('ig-n-biz').value, 0, 15),
      tech: clampInt($('ig-n-tech').value, 0, 20),
      metric: clampInt($('ig-n-metric').value, 0, 10),
      hr: clampInt($('ig-n-hr').value, 0, 6)
    };
    state.result = window.ResumeInterview.generate(state.resume, {
      bank: state.bank,
      lexicon: state.lexicon,
      counts: counts
    });
    renderResult(state.result);
    $('ig-result').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function clampInt(v, min, max) {
    var n = parseInt(v, 10);
    if (isNaN(n)) n = 0;
    return Math.max(min, Math.min(max, n));
  }

  function renderResult(r) {
    var groups = [
      { key: 'biz',    title: '业务场景题', desc: '结合简历里的业务方向与技术方案，考察是否真做过' },
      { key: 'tech',   title: '技术题',     desc: '按简历技术栈从题库匹配，考察机制与工程细节' },
      { key: 'metric', title: '数字追问',   desc: '针对简历里的量化结果，考察口径与真实性' },
      { key: 'hr',     title: 'HR 风险题',  desc: '稳定性、技术真实性、岗位匹配度' }
    ];
    var html = '';
    var total = 0;

    groups.forEach(function (g) {
      var list = r[g.key] || [];
      if (!list.length) return;
      total += list.length;
      html += '<section class="ig-section">';
      html += '<h2 class="ig-section-title">' + g.title
        + '<span class="ig-count">' + list.length + ' 题</span></h2>';
      html += '<p class="ig-section-desc">' + g.desc + '</p>';
      list.forEach(function (item, i) {
        html += renderCard(item, i + 1);
      });
      html += '</section>';
    });

    if (!total) {
      html = '<p class="ig-empty">没有生成题目，请调整题目数量后重试。</p>';
    }

    $('ig-result').innerHTML = html;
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
      item.points.forEach(function (p) {
        h += '<li>' + escapeHtml(p) + '</li>';
      });
      h += '</ul></div>';
    }

    h += '<div class="ig-score">';
    h += '<span class="ig-score-label">评分</span>';
    [1, 2, 3, 4, 5].forEach(function (n) {
      h += '<label class="ig-star"><input type="radio" name="score-' + idx + '-' + Math.random().toString(36).slice(2, 7) + '" value="' + n + '"><span>' + n + '</span></label>';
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

  // ---------- 事件绑定 ----------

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

    $('ig-generate').addEventListener('click', generate);
    $('ig-print').addEventListener('click', function () { window.print(); });
    $('ig-reset').addEventListener('click', function () {
      state.raw = ''; state.resume = null; state.result = null;
      file.value = '';
      $('ig-config').hidden = true;
      $('ig-profile').hidden = true;
      $('ig-result').innerHTML = '';
      setStatus('');
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bind);
  } else {
    bind();
  }
})();
