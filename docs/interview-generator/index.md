---
title: 简历出题器
hide:
  - navigation
  - toc
---

<link rel="stylesheet" href="style.css">

<div class="ig-wrap">

<div class="ig-head">
  <h1>简历出题器</h1>
  <p>上传候选人简历，生成「业务场景 + 技术 + 数字追问 + HR」四类面试题，每题附评分点与参考答案。</p>
</div>

<!-- 两个独立模块 -->
<div class="ig-tabs">
  <button class="ig-tab is-active" data-mode="local">
    <span class="ig-tab-name">本地规则出题</span>
    <span class="ig-tab-desc">2300+ 题库 · 浏览器内运行 · 不联网</span>
  </button>
  <button class="ig-tab" data-mode="ai">
    <span class="ig-tab-name">AI 生成</span>
    <span class="ig-tab-desc">基于简历细节 · 需启动本地桥接</span>
  </button>
</div>

<!-- 共用：上传 -->
<div class="ig-panel">

  <div class="ig-upload" id="ig-drop">
    <input type="file" id="ig-file" accept=".pdf,.txt,.md" hidden>
    <div class="ig-upload-icon">📄</div>
    <div class="ig-upload-title">拖入简历，或点击选择文件</div>
    <div class="ig-upload-sub">支持 PDF / TXT / MD，建议 1–3 页</div>
  </div>

  <div class="ig-status" id="ig-status" hidden></div>

  <!-- 本地规则模块 -->
  <div class="ig-config" id="ig-config-local" hidden>
    <div class="ig-config-row">
      <label>业务场景题 <input type="number" id="ig-n-biz" value="8" min="0" max="15"></label>
      <label>技术题 <input type="number" id="ig-n-tech" value="10" min="0" max="20"></label>
      <label>数字追问 <input type="number" id="ig-n-metric" value="5" min="0" max="10"></label>
      <label>HR 风险题 <input type="number" id="ig-n-hr" value="3" min="0" max="6"></label>
    </div>
    <div class="ig-actions">
      <button class="ig-btn ig-btn-primary" id="ig-generate">生成面试题</button>
      <button class="ig-btn" id="ig-reset">重新上传</button>
    </div>
  </div>

  <!-- AI 模块 -->
  <div class="ig-config" id="ig-config-ai" hidden>
    <div class="ig-ai-note" id="ig-ai-note">
      <div class="ig-ai-note-title">需要先启动本地桥接服务</div>
      <pre class="ig-ai-cmd">cd interview-bridge
python serve.py</pre>
      <div class="ig-ai-note-sub">启动后刷新本页。服务只监听 127.0.0.1，简历内容不会离开本机。</div>
    </div>
    <div class="ig-ai-ready" id="ig-ai-ready" hidden>
      <div class="ig-ai-ready-title">✅ 桥接服务已连接</div>
      <div class="ig-config-row">
        <label>生成题数 <input type="number" id="ig-ai-count" value="6" min="1" max="12"></label>
        <label class="ig-model-label">模型
          <select id="ig-ai-model"></select>
        </label>
      </div>
    </div>
    <div class="ig-actions">
      <button class="ig-btn ig-btn-primary" id="ig-ai-generate" disabled>AI 生成面试题</button>
      <button class="ig-btn" id="ig-ai-reset">重新上传</button>
    </div>
  </div>

</div>

<div class="ig-profile" id="ig-profile" hidden></div>

<!-- 结果工具栏：答案显隐 + 直接下载 -->
<div class="ig-toolbar" id="ig-toolbar" hidden>
  <div class="ig-toolbar-left">
    <button class="ig-btn ig-btn-sm" id="ig-expand">展开全部答案</button>
    <button class="ig-btn ig-btn-sm" id="ig-collapse">收起全部答案</button>
  </div>
  <div class="ig-toolbar-right">
    <span class="ig-toolbar-label">下载</span>
    <button class="ig-btn ig-btn-sm" id="ig-dl-md">Markdown</button>
    <button class="ig-btn ig-btn-sm" id="ig-dl-html">网页</button>
  </div>
</div>

<div class="ig-result" id="ig-result"></div>

</div>

<script src="engine.js"></script>
<script src="pdf.js"></script>
<script src="ai.js"></script>
<script src="app.js"></script>
