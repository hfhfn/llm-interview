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
  <p>上传候选人简历，自动生成「业务 + 技术 + 数字追问 + HR」四类面试题，每题附作答评分点。<br>
  <strong>全部在浏览器本地运行，简历内容不会上传任何服务器。</strong></p>
</div>

<div class="ig-panel">

  <div class="ig-upload" id="ig-drop">
    <input type="file" id="ig-file" accept=".pdf,.txt,.md" hidden>
    <div class="ig-upload-icon">📄</div>
    <div class="ig-upload-title">拖入简历，或点击选择文件</div>
    <div class="ig-upload-sub">支持 PDF / TXT / MD，建议 1–3 页</div>
  </div>

  <div class="ig-status" id="ig-status" hidden></div>

  <div class="ig-config" id="ig-config" hidden>
    <div class="ig-config-row">
      <label>业务场景题 <input type="number" id="ig-n-biz" value="8" min="0" max="15"></label>
      <label>技术题 <input type="number" id="ig-n-tech" value="10" min="0" max="20"></label>
      <label>数字追问 <input type="number" id="ig-n-metric" value="5" min="0" max="10"></label>
      <label>HR 风险题 <input type="number" id="ig-n-hr" value="3" min="0" max="6"></label>
    </div>
    <div class="ig-actions">
      <button class="ig-btn ig-btn-primary" id="ig-generate">生成面试题</button>
      <button class="ig-btn" id="ig-ai" hidden>✨ AI 补充 3 题</button>
      <button class="ig-btn" id="ig-print">打印 / 导出 PDF</button>
      <button class="ig-btn" id="ig-reset">重新上传</button>
    </div>
  </div>

</div>

<div class="ig-profile" id="ig-profile" hidden></div>
<div class="ig-result" id="ig-result"></div>

</div>

<script src="engine.js"></script>
<script src="pdf.js"></script>
<script src="ai.js"></script>
<script src="app.js"></script>
