/* 速成路线导航：把 3 天路线 / 岗位路线里的每个节点串成可连续跳转的链 */
(function () {
  "use strict";

  // 每条路线是一个有序数组，每个节点 = {label, href}
  var ROUTES = {
    "day1": {
      name: "Day 1 · 项目 + RAG",
      nodes: [
        { label: "项目九问九答", href: "/00-速成总纲/02-AI大模型应用开发-系统知识手册/#s13-2" },
        { label: "RAG 全链路", href: "/00-速成总纲/02-AI大模型应用开发-系统知识手册/#s3-1" },
        { label: "切块策略", href: "/00-速成总纲/02-AI大模型应用开发-系统知识手册/#s3-3" },
        { label: "混合检索与融合", href: "/00-速成总纲/02-AI大模型应用开发-系统知识手册/#s3-6" },
        { label: "Rerank 精排", href: "/00-速成总纲/02-AI大模型应用开发-系统知识手册/#s3-8" },
        { label: "幻觉治理三层", href: "/00-速成总纲/02-AI大模型应用开发-系统知识手册/#s3-10" },
        { label: "RAG 精编 32 题", href: "/00-速成总纲/01-高频面试题库-分类统计版/#cat-c" }
      ]
    },
    "day2": {
      name: "Day 2 · Agent + 工具",
      nodes: [
        { label: "Agent 四组件", href: "/00-速成总纲/02-AI大模型应用开发-系统知识手册/#role-app-3" },
        { label: "工具调用 / MCP", href: "/00-速成总纲/02-AI大模型应用开发-系统知识手册/#role-app-4" },
        { label: "上下文管理", href: "/00-速成总纲/02-AI大模型应用开发-系统知识手册/#ch2" },
        { label: "Agent 精编", href: "/00-速成总纲/01-高频面试题库-分类统计版/#cat-d" }
      ]
    },
    "day3": {
      name: "Day 3 · 补漏 + 模拟",
      nodes: [
        { label: "评估与可观测", href: "/00-速成总纲/02-AI大模型应用开发-系统知识手册/#role-app-5" },
        { label: "推理部署与成本", href: "/00-速成总纲/02-AI大模型应用开发-系统知识手册/#day3-2" },
        { label: "HR 高频题", href: "/00-速成总纲/01-高频面试题库-分类统计版/#cat-m" },
        { label: "模拟面试题", href: "/01-面试真题/模拟面试参考题/" }
      ]
    },
    "role-app": {
      name: "应用开发 / Agent 开发",
      nodes: [
        { label: "项目九问九答", href: "/00-速成总纲/02-AI大模型应用开发-系统知识手册/#role-app-1" },
        { label: "RAG 章", href: "/00-速成总纲/02-AI大模型应用开发-系统知识手册/#role-app-2" },
        { label: "Agent 章", href: "/00-速成总纲/02-AI大模型应用开发-系统知识手册/#role-app-3" },
        { label: "工具 / MCP 章", href: "/00-速成总纲/02-AI大模型应用开发-系统知识手册/#role-app-4" },
        { label: "评估章", href: "/00-速成总纲/02-AI大模型应用开发-系统知识手册/#role-app-5" }
      ]
    },
    "role-algo": {
      name: "算法 / 微调",
      nodes: [
        { label: "基础架构章", href: "/00-速成总纲/02-AI大模型应用开发-系统知识手册/#role-algo-1" },
        { label: "微调章", href: "/00-速成总纲/02-AI大模型应用开发-系统知识手册/#role-algo-2" },
        { label: "微调精编", href: "/00-速成总纲/01-高频面试题库-分类统计版/#cat-g" },
        { label: "部署章", href: "/00-速成总纲/02-AI大模型应用开发-系统知识手册/#role-algo-3" }
      ]
    },
    "role-fde": {
      name: "FDE / 交付",
      nodes: [
        { label: "岗位认知", href: "/04-FDE/00-核心教程/FDE教程/02-岗位认知篇/" },
        { label: "交付流程", href: "/04-FDE/00-核心教程/FDE教程/03-交付流程篇/" },
        { label: "就业与面试", href: "/04-FDE/00-核心教程/FDE教程/07-就业与面试篇/" },
        { label: "绿皮书 + 8 行业案例", href: "/04-FDE/03-绿皮书与训练计划/FDE绿皮书v2-分层教程与8行业案例/" }
      ]
    },
    "role-vibe": {
      name: "Vibe Coding / AI 编程",
      nodes: [
        { label: "VC-SOP 规范", href: "/05-VibeCoding/01-SOP/VC-SOP-v1.0/" },
        { label: "面试话术", href: "/05-VibeCoding/02-面试话术/面试话术与详细流程/" },
        { label: "Coding Agent 技术栈", href: "/05-VibeCoding/03-技术栈/CodingAgent技术栈拆解/" },
        { label: "Skill 工具包", href: "/05-VibeCoding/04-Skill工具包/vibe-coding-sop/" }
      ]
    },
    "role-infra": {
      name: "私有化 / 部署",
      nodes: [
        { label: "部署全流程", href: "/00-速成总纲/02-AI大模型应用开发-系统知识手册/#s8-1" },
        { label: "显存与 KV Cache", href: "/00-速成总纲/02-AI大模型应用开发-系统知识手册/#s8-4" },
        { label: "vLLM 关键参数", href: "/00-速成总纲/02-AI大模型应用开发-系统知识手册/#s8-8" },
        { label: "vLLM 节（核心知识库）", href: "/02-知识体系/面试核心知识库-分享版/#vllm" }
      ]
    }
  };

  var STORE = "llm-interview-route-v1";

  // 把 href 与当前 URL 都归一成 "路径#锚点" 形式再比较
  // href: "/00-速成总纲/xx/#s13-2"  ->  "00-速成总纲/xx/#s13-2"
  // URL:  "/00-速成总纲/xx/#s13-2"    ->  "00-速成总纲/xx/#s13-2"
  function canon(s) {
    var v = s;
    try { v = decodeURIComponent(s); } catch (e) {}
    v = v.split("?")[0];
    var parts = v.split("#");
    var path = parts[0].replace(/\.md$/, "/");
    if (!/\.html?$/.test(path)) path = path.replace(/\/+$/, "/");
    path = path.replace(/^\/+/, "");
    var hash = parts[1] ? "#" + parts[1] : "";
    return path + hash;
  }

  function locate() {
    var cur = canon(location.pathname + location.hash);
    var last = loadLast();
    var hits = [];

    for (var key in ROUTES) {
      var nodes = ROUTES[key].nodes;
      for (var i = 0; i < nodes.length; i++) {
        if (canon(nodes[i].href) === cur) {
          hits.push({ key: key, index: i });
        }
      }
    }
    if (!hits.length) return null;
    if (hits.length === 1) return hits[0];

    // 多个路线命中同一位置（共享章节）时，优先延续上次所在的那条路线
    if (last) {
      for (var h = 0; h < hits.length; h++) {
        if (hits[h].key === last.key) return hits[h];
      }
    }
    return hits[0];
  }

  function loadLast() {
    try { return JSON.parse(localStorage.getItem(STORE) || "null"); } catch (e) { return null; }
  }
  function saveLast(v) {
    try { localStorage.setItem(STORE, JSON.stringify(v)); } catch (e) {}
  }

  function buildBar(routeKey, index) {
    var route = ROUTES[routeKey];
    if (!route) return null;

    var bar = document.createElement("div");
    bar.className = "route-bar";
    bar.setAttribute("role", "navigation");

    var head = document.createElement("div");
    head.className = "route-bar__head";
    head.innerHTML = '<span class="route-bar__name">' + route.name + '</span>' +
                     '<span class="route-bar__step">' + (index + 1) + " / " + route.nodes.length + '</span>';
    bar.appendChild(head);

    var list = document.createElement("div");
    list.className = "route-bar__list";
    route.nodes.forEach(function (n, i) {
      var a = document.createElement("a");
      a.className = "route-bar__node" + (i === index ? " is-current" : "") + (i < index ? " is-done" : "");
      a.href = n.href;
      a.textContent = (i + 1) + ". " + n.label + (n.external ? " ↗" : "");
      a.addEventListener("click", function () { saveLast({ key: routeKey, index: i }); });
      list.appendChild(a);
    });
    bar.appendChild(list);

    var actions = document.createElement("div");
    actions.className = "route-bar__actions";
    if (index > 0) {
      var prev = document.createElement("a");
      prev.className = "md-button md-button--small";
      prev.href = route.nodes[index - 1].href;
      prev.textContent = "← 上一站";
      actions.appendChild(prev);
    }
    if (index < route.nodes.length - 1) {
      var next = document.createElement("a");
      next.className = "md-button md-button--small md-button--primary";
      next.href = route.nodes[index + 1].href;
      next.textContent = "下一站：" + route.nodes[index + 1].label + " →";
      next.addEventListener("click", function () { saveLast({ key: routeKey, index: index + 1 }); });
      actions.appendChild(next);
    }
    bar.appendChild(actions);

    head.addEventListener("click", function () { bar.classList.toggle("is-open"); });
    head.style.cursor = "pointer";

    var toggle = document.createElement("button");
    toggle.className = "route-bar__toggle";
    toggle.type = "button";
    toggle.textContent = "☰";
    toggle.setAttribute("aria-label", "展开路线");
    toggle.addEventListener("click", function () { bar.classList.toggle("is-open"); });
    bar.appendChild(toggle);

    return bar;
  }

  function init() {
    var old = document.querySelector(".route-bar");
    if (old) old.remove();

    var hit = locate();
    var last = loadLast();

    // 当前页不在任何路线里：若之前走过路线，保留路线条（停在上一站）
    if (!hit) {
      if (last && ROUTES[last.key]) {
        var r = ROUTES[last.key];
        var idx = Math.min(last.index, r.nodes.length - 1);
        // 若当前页是路线里的外部工具页，把它标为当前站
        var cur = canon(location.pathname + location.hash);
        for (var k = 0; k < r.nodes.length; k++) {
          if (canon(r.nodes[k].href) === cur) { idx = k; break; }
        }
        var bar = buildBar(last.key, idx);
        if (bar) {
          bar.classList.add("is-mini");
          bar.classList.add("is-open");
          document.body.appendChild(bar);
        }
      }
      return;
    }

    var bar = buildBar(hit.key, hit.index);
    if (bar) {
      document.body.appendChild(bar);
      saveLast(hit);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
  // Material instant navigation：整页切换
  if (typeof document$ !== "undefined" && document$.subscribe) {
    document$.subscribe(init);
  }
  // 同页锚点切换：hashchange 也要重建（否则步骤条停在上一站）
  window.addEventListener("hashchange", function () {
    setTimeout(init, 60);
  });
  // 兜底：点击站内链接后延迟重建
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a");
    if (!a) return;
    var href = a.getAttribute("href") || "";
    if (href.indexOf("#") === -1 && href.indexOf("/") === -1) return;
    setTimeout(init, 400);
  });
})();
