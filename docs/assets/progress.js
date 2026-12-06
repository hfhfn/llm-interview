/* 学习进度：本地保存勾选状态 */
(function () {
  "use strict";

  var KEY = "llm-interview-progress-v1";

  function load() {
    try {
      return JSON.parse(localStorage.getItem(KEY) || "{}");
    } catch (e) {
      return {};
    }
  }

  function save(state) {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch (e) {
      /* 隐私模式或存储被禁用：静默失败，不影响阅读 */
    }
  }

  function init() {
    var panel = document.getElementById("progress-panel");
    if (!panel) return;

    var boxes = panel.querySelectorAll('input[type="checkbox"]');
    if (!boxes.length) return;

    var state = load();

    boxes.forEach(function (box, i) {
      var key = "item-" + i;
      if (state[key]) {
        box.checked = true;
        box.closest("li").classList.add("done");
      }
      box.addEventListener("change", function () {
        state[key] = box.checked;
        if (box.checked) {
          box.closest("li").classList.add("done");
        } else {
          box.closest("li").classList.remove("done");
        }
        save(state);
        updateSummary();
      });
    });

    // 汇总条
    var summary = document.createElement("p");
    summary.id = "progress-summary";
    summary.style.marginTop = "0.8rem";
    summary.style.fontWeight = "600";
    panel.appendChild(summary);

    function updateSummary() {
      var done = 0;
      boxes.forEach(function (b) { if (b.checked) done++; });
      var pct = Math.round((done / boxes.length) * 100);
      summary.textContent = "已完成 " + done + " / " + boxes.length + "（" + pct + "%）";
      if (pct === 100) summary.textContent += " — 可以上场了";
    }

    updateSummary();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  // Material 的 instant navigation：切页后重新绑定
  if (typeof document$ !== "undefined") {
    document$.subscribe(init);
  }
})();
