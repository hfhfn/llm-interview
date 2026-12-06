/* 学习进度：本地保存勾选状态 */
(function () {
  "use strict";

  var KEY = "llm-interview-progress-v2";
  var bound = false;

  function load() {
    try { return JSON.parse(localStorage.getItem(KEY) || "{}"); }
    catch (e) { return {}; }
  }

  function save(state) {
    try { localStorage.setItem(KEY, JSON.stringify(state)); }
    catch (e) { /* 隐私模式或存储被禁用：静默失败，不影响阅读 */ }
  }

  function init() {
    var panel = document.getElementById("progress-panel");
    if (!panel) { bound = false; return; }

    var boxes = panel.querySelectorAll('input[type="checkbox"][data-progress]');
    if (!boxes.length) return;

    var state = load();

    // 汇总条（只创建一次）
    var summary = panel.querySelector("#progress-summary");
    if (!summary) {
      summary = document.createElement("p");
      summary.id = "progress-summary";
      summary.style.marginTop = "0.9rem";
      summary.style.fontWeight = "600";
      panel.appendChild(summary);
    }

    function update() {
      var done = 0;
      boxes.forEach(function (b) { if (b.checked) done++; });
      var pct = Math.round((done / boxes.length) * 100);
      summary.textContent = "已完成 " + done + " / " + boxes.length + "（" + pct + "%）" +
        (pct === 100 ? " — 可以上场了" : "");
    }

    boxes.forEach(function (box) {
      var key = "p" + box.getAttribute("data-progress");
      box.checked = !!state[key];
      box.closest("li").classList.toggle("done", box.checked);

      box.addEventListener("change", function () {
        state[key] = box.checked;
        box.closest("li").classList.toggle("done", box.checked);
        save(state);
        update();
      });
    });

    update();
    bound = true;
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  if (typeof document$ !== "undefined" && document$.subscribe) {
    document$.subscribe(init);
  }
})();
