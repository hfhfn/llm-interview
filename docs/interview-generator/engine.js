/**
 * 简历面试题生成器 · 核心引擎
 *
 * 流程：PDF 文本 → 结构化简历 → 技术/业务/数字识别 → 匹配题库 → 出题 + 作答点
 * 全程在浏览器本地运行，简历内容不上传任何服务器。
 */
(function (global) {
  'use strict';

  // ---------- 1. 简历结构化 ----------

  var SECTION_PATTERNS = [
    { key: 'basic',   re: /(个人信息|基本信息|联系方式)/ },
    { key: 'intent',  re: /(求职意向|期望职位|应聘岗位|求职岗位)/ },
    { key: 'skill',   re: /(个人技能|专业技能|技能清单|技术栈|专业能力)/ },
    { key: 'work',    re: /(工作经历|工作经验|职业经历)/ },
    { key: 'project', re: /(项目经历|项目经验|项目描述|主要项目)/ },
    { key: 'edu',     re: /(教育经历|教育背景|学历)/ },
    { key: 'other',   re: /(证书|获奖|自我评价|个人优势|兴趣爱好)/ }
  ];

  function normalizeText(raw) {
    var t = raw
      .replace(/\r/g, '')
      .replace(/[ \t]+/g, ' ')
      .replace(/\n{2,}/g, '\n')
      .trim();
    // PDF 里加粗标签常被提取两遍：「技术栈：技术栈：Python」
    t = t.replace(/([一-鿿]{2,8}[：:])\s*\1/g, '$1');
    return t;
  }

  /** 把简历文本切成「章节 -> 行」的结构 */
  function parseResume(raw, lexicon) {
    var text = normalizeText(raw);
    var lines = text.split('\n');
    var sections = {};
    var cur = 'basic';
    sections[cur] = [];

    lines.forEach(function (line) {
      var s = line.trim();
      if (!s) return;
      // 判断是否是章节标题：短行 + 命中关键词
      if (s.length <= 20) {
        for (var i = 0; i < SECTION_PATTERNS.length; i++) {
          if (SECTION_PATTERNS[i].re.test(s)) {
            cur = SECTION_PATTERNS[i].key;
            if (!sections[cur]) sections[cur] = [];
            return;
          }
        }
      }
      if (!sections[cur]) sections[cur] = [];
      sections[cur].push(s);
    });

    return {
      raw: text,
      sections: sections,
      years: extractYears(text),
      techs: extractTechs(text, lexicon && lexicon.tech),
      businesses: extractBusinesses(text, lexicon),
      metrics: extractMetrics(text),
      projects: extractProjects(sections.project || [], lexicon)
    };
  }
  function extractYears(text) {
    var out = { total: null, hint: '' };
    var m = text.match(/(\d{1,2})\s*年(?:以上)?[^。；;]{0,8}?(?:工作|开发|经验|相关|的)/);
    if (m) { out.total = parseInt(m[1], 10); out.hint = m[0]; }
    // 没有明确写年限：按工作经历的起止年份推算
    if (!out.total) {
      var spans = [];
      var re = /(\d{4})[.\-\/年]?\s*[-–~至]\s*(至今|(\d{4}))/g;
      var mm;
      while ((mm = re.exec(text)) !== null) {
        var start = parseInt(mm[1], 10);
        var end = mm[2] === '至今' ? new Date().getFullYear() : parseInt(mm[3], 10);
        if (start >= 1990 && start <= 2030 && end >= start && end - start < 40) {
          spans.push([start, end]);
        }
      }
      if (spans.length) {
        // 合并区间取总跨度
        spans.sort(function (a, b) { return a[0] - b[0]; });
        var total = 0, curS = spans[0][0], curE = spans[0][1];
        for (var i = 1; i < spans.length; i++) {
          if (spans[i][0] <= curE) { curE = Math.max(curE, spans[i][1]); }
          else { total += curE - curS; curS = spans[i][0]; curE = spans[i][1]; }
        }
        total += curE - curS;
        if (total > 0 && total < 40) { out.total = total; out.hint = '按起止年份推算'; }
      }
    }
    return out;
  }

  /** 识别技术关键词 */
  function extractTechs(text, lexicon) {
    var lex = lexicon || {};
    var hits = [];
    Object.keys(lex).forEach(function (kw) {
      // 英文词用词边界（检查前后字符），中文直接包含
      var found = false;
      if (/^[ -~]+$/.test(kw)) {
        var lower = text.toLowerCase();
        var k = kw.toLowerCase();
        var from = 0, at;
        while ((at = lower.indexOf(k, from)) !== -1) {
          var before = at === 0 ? '' : text.charAt(at - 1);
          var after = text.charAt(at + k.length);
          if (!/[A-Za-z0-9]/.test(before) && !/[A-Za-z0-9]/.test(after)) { found = true; break; }
          from = at + 1;
        }
      } else {
        found = text.indexOf(kw) !== -1;
      }
      if (found) hits.push(kw);
    });
    return hits;
  }

/** 从项目块里解析技术栈；兼容「技术栈：」独占一行、值在下一行的情况 */
  function parseTechStack(text) {
    var lines = text.split('\n');
    var idx = -1;
    for (var i = 0; i < lines.length; i++) {
      if (/技术栈\s*[：:]/.test(lines[i])) { idx = i; break; }
    }
    if (idx < 0) return [];

    var raw = lines[idx].replace(/^.*?技术栈\s*[：:]\s*/, '').replace(/^技术栈\s*[：:]\s*/, '');
    // 标签后没有内容（或只剩标签）时，取后续行，直到遇到下一个标签
    if (!raw.trim()) {
      for (var j = idx + 1; j < lines.length && j <= idx + 3; j++) {
        var ln = lines[j].trim();
        if (!ln) continue;
        if (/^[一-鿿]{2,8}[：:]/.test(ln)) break;  // 下一个字段
        raw = ln;
        break;
      }
    }
    return splitTechList(raw);
  }

  /** 「Python 3.11 / FastAPI（REST + SSE）/ LangChain 1.2.10」→ 数组 */
  function splitTechList(raw) {
    var s = String(raw || '')
      .replace(/^技术栈\s*[：:]\s*/, '')
      .replace(/^[\s、,，;；/|]+/, '')
      .trim();
    if (!s) return [];
    var out = [];
    s.split(/\s*[、,，;；/|]\s*/).forEach(function (seg) {
      var x = seg.trim();
      if (!x) return;
      // 「FastAPI（REST + SSE）」这类带括号的保留括号前的主体
      var head = x.replace(/[（(][^)）]*[)）]?/g, '').trim();
      // 去掉版本号：Python 3.11 → Python，LangChain 1.2.10 → LangChain
      head = head.replace(/\s+v?\d+(?:\.\d+)+[A-Za-z]*$/i, '').trim();
      head = head.replace(/\s+\d+$/, '').trim();
      if (!head) return;
      if (head.length > 24) {
        // 太长的片段按空格再切一次
        head.split(/\s+/).forEach(function (w) {
          if (w && w.length < 24 && /[A-Za-z一-鿿]/.test(w)) out.push(w);
        });
        return;
      }
      if (/[A-Za-z一-鿿]/.test(head)) out.push(head);
    });
    // 去重
    var seen = {}, res = [];
    out.forEach(function (t) {
      var k = t.toLowerCase();
      if (seen[k]) return;
      seen[k] = 1;
      res.push(t);
    });
    return res;
  }

  /** 识别业务场景 */
  function extractBusinesses(text, lexicon) {
    var biz = (lexicon && lexicon.biz) || {};
    var hits = [];
    Object.keys(biz).forEach(function (k) {
      var cfg = biz[k];
      var count = 0;
      cfg.kw.forEach(function (w) {
        if (text.indexOf(w) !== -1) count++;
      });
      if (count > 0) hits.push({ key: k, name: cfg.name, score: count, cats: cfg.cats });
    });
    hits.sort(function (a, b) { return b.score - a.score; });
    return hits;
  }

/** 从项目章节拆出每个项目块：名称、描述、技术栈、职责 */
  function extractProjects(lines, lexicon) {
    var blocks = [];
    var cur = null;
    var headRe = /(?:项目[一二三四五六七八九十\d]+|项目名称)\s*[：:]\s*(.*)$/;

    function cleanName(raw) {
      var s = (raw || '').trim();
      s = s.replace(/^\d{4}\s*[.\-\/年]\s*\d{1,2}\s*[.\-\/月]?\s*[-–~至]\s*(?:至今|\d{4}\s*[.\-\/年]\s*\d{1,2}\s*[.\-\/月]?)\s*/, '');
      s = s.replace(/^\d{4}\s*[-–~至]\s*(?:至今|\d{4})\s*/, '');
      s = s.replace(/^\d{4}\s*[.\-\/年]?\s*/, '');
      s = s.replace(/(技术负责人|项目负责人|负责人|架构师|开发工程师|算法工程师|项目经理|项目主导|主导|参与)\s*$/, '');
      s = s.replace(/[（(][^)）]*[)）]\s*$/, '').replace(/[，,、；;：:\s]+$/, '').trim();
      return s;
    }

    function nameFromDesc(descLine) {
      var d = descLine.replace(/^.*?(项目描述|项目内容|项目背景)\s*[：:]\s*/, '');
      var first = d.split(/[。；;，,]/)[0].replace(/[「」""'']/g, '').trim();
      // 去掉"传统的/针对/为了解决"这类开头，取更像名字的部分
      first = first.replace(/^(传统的|针对|为了解决|面向|围绕|基于)/, '');
      // 描述句常常是「解决XX问题」，从中抽出真正的主题
      var m = first.match(/(?:解决|支撑|提升|改造|重构|建设)(.+?)(?:的)?(?:问题|场景|需求|效率|痛点)/);
      if (m && m[1] && m[1].length >= 4) first = m[1];
      first = first.replace(/^[的了与和及、\s]+/, '').trim();
      if (first.length > 20) {
        var cut = first.slice(0, 20);
        var sep = cut.lastIndexOf('、');
        if (sep > 6) cut = cut.slice(0, sep);
        first = cut.replace(/[的和与及、，,。；;：:\s]+$/, '') + '…';
      }
      return first || '未命名项目';
    }

    var DESC_RE = /^(项目描述|项目内容)\s*[：:]/;

    for (var i = 0; i < lines.length; i++) {
      var line = lines[i];
      var m = line.match(headRe);
      if (m) {
        if (cur) blocks.push(cur);
        var rest = cleanName(m[1]);
        if (rest.length >= 2) {
          cur = { name: rest, lines: [line] };
        } else {
          var nm = '';
          for (var j = i + 1; j < Math.min(i + 4, lines.length); j++) {
            var cand = lines[j].trim();
            if (!cand) continue;
            if (/^\d{4}[.\-\/年]/.test(cand)) continue;
            if (/^(项目背景|项目描述|项目内容|项目成果|项目职责|项目责任|技术栈)/.test(cand)) break;
            cand = cleanName(cand);
            if (cand.length >= 2 && cand.length <= 30) nm = cand;
            break;
          }
          cur = { name: nm, lines: [line] };
        }
      } else if (DESC_RE.test(line.trim())) {
        // 「项目描述：」出现在项目标题之后时，属于当前项目，不能另起一块
        var hasDesc = cur && cur.lines.some(function (l) { return DESC_RE.test(l.trim()); });
        if (cur && !hasDesc) {
          cur.lines.push(line);
        } else {
          if (cur) blocks.push(cur);
          cur = { name: nameFromDesc(line.trim()), lines: [line] };
        }
      } else if (/^\d{4}\s*[.\-\/年]\s*\d{1,2}\s*[.\-\/月]?\s*[-–~至]\s*(?:至今|\d{4})/.test(line.trim())) {
        // 情形 E：日期 + 项目名在同一行（PDF 提取常见）
        var after = line.trim()
          .replace(/^\d{4}\s*[.\-\/年]\s*\d{1,2}\s*[.\-\/月]?\s*[-–~至]\s*(?:至今|\d{4}\s*[.\-\/年]\s*\d{1,2}\s*[.\-\/月]?)\s*/, '')
          .replace(/^\d{4}\s*[-–~至]\s*(?:至今|\d{4})\s*/, '')
          .trim();
        if (after.length >= 2) {
          if (cur) blocks.push(cur);
          cur = { name: cleanName(after), lines: [line] };
        } else if (cur) {
          cur.lines.push(line);
        }
      } else if (/^\d{4}\s*[.\-\/年]/.test(line.trim()) && lines[i + 1]) {
        // 情形 D：日期独占一行，下一行是项目名
        var nmNext = lines[i + 1].trim();
        if (nmNext && !/^(项目背景|项目描述|项目内容|技术栈|项目成果)/.test(nmNext) && nmNext.length <= 30) {
          if (cur) blocks.push(cur);
          cur = { name: cleanName(nmNext), lines: [line, nmNext] };
          i++;
        } else if (cur) {
          cur.lines.push(line);
        }
      } else if (cur) {
        cur.lines.push(line);
      }
    }
    if (cur) blocks.push(cur);

    var mapped = blocks.map(function (b) {
      var text = b.lines.join('\n');
      // 技术栈可能跨行，且 PDF 常把标签重复提取（「技术栈：技术栈：X」）
      var techStack = parseTechStack(text);
      var allTech = extractTechs(text, lexicon && lexicon.tech);
      var biz = extractBusinesses(text, lexicon);
      return {
        name: b.name,
        text: text,
        techStack: techStack,
        techs: allTech,
        businesses: biz.slice(0, 1).map(function (x) { return x.name; })
      };
    }).filter(function (b) { return b.name && b.name.length >= 2 && b.name.length <= 40; });

    // 兜底：没识别出项目时，用「工作经历」的职责段落当项目
    if (!mapped.length) {
      var work = lines.filter(function (l) {
        return /负责|主导|实现|搭建|设计|开发/.test(l) && l.trim().length > 15;
      });
      if (work.length) {
        var txt = work.slice(0, 12).join('\n');
        var biz2 = extractBusinesses(txt, lexicon);
        mapped.push({
          name: '主要工作（简历未单列项目）',
          text: txt,
          techStack: [],
          techs: extractTechs(txt, lexicon && lexicon.tech),
          businesses: biz2.slice(0, 1).map(function (x) { return x.name; })
        });
      }
    }
    return mapped;
  }

  /** 提取量化数字（用于数字追问） */
  function extractMetrics(text) {
    // 按句子切分，数字上下文直接取所在句子，避免截到半句
    var sents = [];
    var buf = '';
    for (var i = 0; i < text.length; i++) {
      var ch = text.charAt(i);
      buf += ch;
      if (ch === '。' || ch === '；' || ch === ';' || ch === '\n') {
        sents.push(buf); buf = '';
      }
    }
    if (buf.trim()) sents.push(buf);

    var patterns = [
      { re: /(\d+(?:\.\d+)?)\s*%/g, unit: '%' },
      { re: /(\d+(?:\.\d+)?)\s*(?:倍)/g, unit: '倍' },
      { re: /(\d+(?:\.\d+)?)\s*(?:ms|毫秒)/g, unit: 'ms' },
      { re: /(\d+(?:\.\d+)?)\s*(?:s|秒)(?![A-Za-z])/g, unit: '秒' },
      { re: /(\d+(?:\.\d+)?)\s*(?:QPS|qps)/g, unit: 'QPS' },
      { re: /(\d+(?:\.\d+)?)\s*(?:万|亿)(?:条|份|次|人|元|篇)?/g, unit: '量级' },
      { re: /(\d+(?:\.\d+)?)\s*(?:TOPS|token\/s|tokens\/s)/gi, unit: 'token/s' }
    ];

    var out = [];
    var seenVal = {};

    sents.forEach(function (sent, si) {
      patterns.forEach(function (p) {
        p.re.lastIndex = 0;
        var m;
        while ((m = p.re.exec(sent)) !== null) {
          var full = m[0].trim();
          var start = m.index;
          var num = parseFloat(m[1]);

          // 假阳性过滤
          if (num === 0) continue;
          // 区间下界：「3–5%」里的 3
          if (/[–—~-]\s*$/.test(sent.slice(Math.max(0, start - 2), start))) continue;
          // 年份：2025-10
          if (num >= 1900 && num <= 2100 && /^\d{4}$/.test(m[1])) continue;
          // 章节号：2.分层 —— 数字后紧跟中文且本身不带单位
          if (p.unit === '%' && /^\d+$/.test(m[1]) && /^[一-鿿]/.test(sent.charAt(start + full.length))) {
            if (!/个百分点/.test(sent.slice(start, start + full.length + 6))) continue;
          }
          // 同一个数值只保留一次（避免 86% 出现多遍）
          if (seenVal[full]) continue;
          seenVal[full] = 1;

          var ctx = sent.replace(/\s+/g, ' ').trim();
          if (ctx.length > 90) {
            // 太长时以数字为中心截取
            var rel = Math.max(0, ctx.indexOf(full) - 30);
            ctx = (rel > 0 ? '…' : '') + ctx.slice(rel, rel + 90) + '…';
          }
          out.push({ value: full, num: num, unit: p.unit, context: ctx, at: si * 1000 + start });
        }
      });
    });

    out.sort(function (a, b) { return a.at - b.at; });
    out.forEach(function (m) { delete m.at; });
    return out.slice(0, 24);
  }


  // ---------- 2. 出题 ----------

  /** 业务题模板：结合简历里的业务与技术 */
  var BIZ_TEMPLATES = [
    '你简历里的「{biz}」项目，{tech} 在其中解决了什么具体业务问题？如果没有这套技术方案，原来的流程是怎么做的、慢在哪？',
    '{biz}场景下，{tech} 的选型你是怎么定的？对比过哪些方案，最后为什么选它？',
    '如果 {biz} 业务量翻 10 倍，你现在的 {tech} 方案第一个撑不住的地方会是哪里？怎么改？',
    '「{biz}」业务里有哪些情况是 {tech} 处理不了的？这些情况你怎么兜底？',
    '{biz}行业对准确率/合规的要求通常很高，你的 {tech} 方案怎么保证结果可信、可追溯？',
    '「{biz}」这条链路上，{tech} 之前和之后分别由什么承担？换掉它会怎样？',
    '如果让你从零重做「{biz}」，{tech} 还会是同样的选择吗？会改哪里？'
  ];

  // 与 BIZ_TEMPLATES 一一对应的阶段
  var BIZ_STAGE = ['need', 'arch', 'arch', 'impl', 'result', 'impl', 'arch'];

  var METRIC_TEMPLATES = [
    '简历里提到「{metric}」，这个数字具体是怎么测出来的？样本量多大、口径是什么、基线是多少？',
    '「{metric}」这个指标，如果换一批数据或换一个客户，还能保持吗？你怎么验证它的稳定性？',
    '为了把「{metric}」做到这个水平，你具体改了哪几处？如果只允许改一处，你改哪个？',
    '「{metric}」背后对应的是哪段链路？请按「数据 → 处理 → 结果」把这段链路讲清楚。'
  ];

  /** 一个数字配一个不同的模板，避免同一套问法重复出现 */
  function pickMetricTemplate(i, used) {
    for (var k = 0; k < METRIC_TEMPLATES.length; k++) {
      var idx = (i + k) % METRIC_TEMPLATES.length;
      if (!used[idx]) { used[idx] = 1; return METRIC_TEMPLATES[idx]; }
    }
    return METRIC_TEMPLATES[i % METRIC_TEMPLATES.length];
  }

  var HR_TEMPLATES = [
    { q: '看你的经历是 {years}，中间换过 {jobs} 段，能说说每次变动的考虑吗？', tag: '稳定性' },
    { q: '你简历上写 {techCount} 项技术，哪些是你真正主导落地过的？哪些只是了解？', tag: '技术真实性' },
    { q: '如果这个岗位 70% 是运维和交付、30% 才是开发，你能接受吗？', tag: '岗位匹配' },
    { q: '你最近做的项目和我们要招的方向不完全一致，你怎么看这个差距？', tag: '方向匹配' },
    { q: '你在项目里是主导还是参与？如果团队里有人比你更懂这块，你怎么定位自己？', tag: '角色边界' }
  ];

  // 面试叙述顺序：需求 → 架构 → 实现 → 效果
  // 业务题按模板顺序推进（原流程/痛点 → 选型/扩容 → 兜底 → 质量要求）
  // 技术题按分类归入对应阶段，同一阶段内按 CAT_ORDER 从全局到细节

  // 业务题里不该拿来当「核心方案」的通用项：语言、框架、基础组件
  var GENERIC_TECH = /^(Python|Java|Spring|MySQL|PostgreSQL|Redis|Kafka|Celery|MQTT|Docker|K8s|Nginx|JWT|RBAC|FastAPI|PyTorch|Transformers|机器学习|深度学习|NLP|微服务|高并发|多线程|协程|限流|缓存|SSE|流式)/i;

  /** 从项目技术栈里挑一个最能代表「方案」的技术，同一项目内尽量不重复 */
  function pickBizTech(projTech, fallback, k, used) {
    var strong = projTech.filter(function (t) { return !GENERIC_TECH.test(String(t).trim()); });
    var pool = strong.length ? strong : projTech;
    if (!pool.length) pool = fallback;
    if (!pool.length) return '';
    for (var d = 0; d < pool.length; d++) {
      var t = pool[(k + d) % pool.length];
      var key = String(t).toLowerCase();
      if (!used || !used[key]) { if (used) used[key] = 1; return t; }
    }
    return pool[k % pool.length];
  }

  /** 按顺序挑一个还没用过的业务题模板 */
  function pickBizTemplate(k, used) {
    var n = BIZ_TEMPLATES.length;
    for (var d = 0; d < n; d++) {
      var i = (k + d) % n;
      if (!used[i]) { used[i] = 1; return i; }
    }
    return k % n;
  }

  /** 指定模板；已用过则返回任意未用模板 */
  function takeTemplate(i, used) {
    if (!used[i]) { used[i] = 1; return i; }
    return pickBizTemplate(0, used);
  }

  var CAT_STAGE = {
    a: 'arch', d: 'arch', f: 'arch', j: 'arch',
    b: 'impl', c: 'impl', e: 'impl', g: 'impl',
    h: 'impl', k: 'impl', l: 'impl',
    i: 'result', m: 'result'
  };
  var CAT_ORDER = ['a', 'j', 'd', 'f', 'b', 'c', 'e', 'g', 'h', 'k', 'l', 'i', 'm'];
  var STAGE_ORDER = { need: 0, arch: 1, impl: 2, result: 3, hr: 4 };
  var STAGE_NAME = {
    need: '需求与业务', arch: '架构与流程', impl: '技术实现',
    result: '效果验证', hr: '动机与风险'
  };

  /** 按「需求 → 架构 → 实现 → 效果」排序，同阶段保持组内次序 */
  function sortByStage(list, catRank) {
    list.forEach(function (it, i) {
      it._i = i;
      it._s = STAGE_ORDER[it.stage] == null ? 9 : STAGE_ORDER[it.stage];
      it._c = catRank ? (catRank[it.cat] == null ? 99 : catRank[it.cat]) : 0;
    });
    list.sort(function (a, b) {
      return (a._s - b._s) || (a._c - b._c) || (a._i - b._i);
    });
    list.forEach(function (it) { delete it._i; delete it._s; delete it._c; });
    return list;
  }

  /** 从题库按分类挑题，避免重复 */
  function pickByCats(bank, cats, limit, used) {
    var all = bank.filter(function (it) {
      // 跳过大模型岗不考的基础八股
      if (it.basic) return false;
      return cats.indexOf(it.cat) !== -1 && !used[it.id];
    });
    if (!all.length) return [];
    // 优先挑有答案的题：空答案对使用者没有价值。
    // 题库里仍有约 30% 没有答案，如果纯随机抽，用户会以为题库残缺。
    var withAnswer = all.filter(function (it) { return it.answer && it.answer.trim().length >= 20; });
    var pool = withAnswer.length >= limit ? withAnswer : all;
    // 打散后取前 N 条，保证每次略有变化
    pool.sort(function () { return Math.random() - 0.5; });
    var out = pool.slice(0, limit);
    out.forEach(function (it) { used[it.id] = 1; });
    return out;
  }

  /**
   * 生成面试题
   * @param {object} resume  parseResume 的结果
   * @param {object} opts    { bank, lexicon, counts: {biz, tech, metric, hr} }
   */
  function generate(resume, opts) {
    var bank = opts.bank || [];
    var lex = opts.lexicon || {};
    var chapters = opts.chapters || {};
    var counts = opts.counts || { biz: 8, tech: 10, metric: 5, hr: 3 };
    var used = {};
    var result = { biz: [], tech: [], metric: [], hr: [] };

    var topBiz = resume.businesses.slice(0, 2);
    var topTech = resume.techs.slice(0, 10);
    var bizName = topBiz.length ? topBiz[0].name : '你做的业务';
    var techSample = topTech.length ? topTech.slice(0, 4) : ['RAG', 'Agent'];

// ---- 业务场景题：优先按项目逐个出（技术+业务都来自同一项目）----
    var projects = (resume.projects || []).slice(0, 3);
    var bizQuota = counts.biz;

    if (projects.length) {
      // 每个项目分到的题数
      var perProject = Math.max(1, Math.floor(bizQuota / projects.length));
      var bizIdx = 0;
      var tplUsed = {};    // 非首题用的模板，全局去重
      var bizSeen = {};    // 题干去重
      var techUsed = {};   // 全局已用的技术，跨项目也不重复

      projects.forEach(function (proj, pi) {
        var projTech = proj.techStack.length ? proj.techStack : proj.techs;
        var projBiz = proj.businesses[0] || bizName;
        var n = (pi === 0) ? bizQuota - perProject * (projects.length - 1) : perProject;
        n = Math.max(0, n);

        for (var k = 0; k < n && bizIdx < BIZ_TEMPLATES.length + 3; k++) {
          var tech = pickBizTech(projTech, techSample, k, techUsed);
          // 每个项目的第 1 题固定问「原流程与痛点」，保证每个项目都有需求阶段的题
          var ti = (k === 0) ? 0 : pickBizTemplate(k, tplUsed);
          var tpl = BIZ_TEMPLATES[ti];
          var qText = '【' + proj.name + '】' + tpl.replace('{biz}', projBiz).replace('{tech}', tech);
          // 题干去重：完全相同的题不再重复出
          if (bizSeen[qText]) { continue; }
          bizSeen[qText] = 1;
          result.biz.push({
            type: 'biz',
            stage: BIZ_STAGE[ti] || 'impl',
            q: qText,
            points: bizScoringPoints(projBiz, tech),
            answer: bizReferenceAnswer(proj, projBiz, tech),
            answerFrom: '基于简历项目描述 + ' + projBiz + ' 业务常识',
            source: '项目：' + proj.name + (projBiz ? ' · ' + projBiz : '')
          });
          bizIdx++;
        }
      });
    }

    // 项目题不足时用通用模板补
    if (result.biz.length < bizQuota) {
      var rest = bizQuota - result.biz.length;
      for (var t = 0; t < rest && t < BIZ_TEMPLATES.length; t++) {
        var tech2 = techSample[t % techSample.length];
        result.biz.push({
          type: 'biz',
          stage: BIZ_STAGE[t % BIZ_STAGE.length],
          q: BIZ_TEMPLATES[t].replace('{biz}', bizName).replace('{tech}', tech2),
          points: bizScoringPoints(bizName, tech2),
          answer: bizReferenceAnswer(null, bizName, tech2),
          answerFrom: '业务场景通用答法',
          source: '业务场景模板'
        });
      }
    }

    // ---- 技术题 ----
    // 大模型岗位重点方向：RAG / Agent / 微调 / 工具与 MCP / 多智能体 / 部署 / 评估
    // 按全站题库题量分配权重（RAG 32、Agent 23、工具 23、微调 15、部署 14、评估 12、多智能体 12）
    var CAT_WEIGHT = {
      c: 32, d: 23, e: 23, g: 15, h: 14, i: 12, f: 12, b: 12, a: 10, k: 6, j: 4, l: 2, m: 1
    };
    // 与简历技术栈无关时，优先从这些方向出题
    var CORE_CATS = ['c', 'd', 'e', 'g', 'h', 'i', 'f'];

    var techCats = {};
    resume.techs.forEach(function (t) {
      (lex.tech && lex.tech[t] || []).forEach(function (c) {
        // 命中简历技术栈的加权，但不超过基础权重太多
        techCats[c] = (techCats[c] || 0) + 3;
      });
    });

    var rankedCats = Object.keys(techCats).sort(function (a, b) {
      return techCats[b] - techCats[a];
    });
    // 只保留大模型相关方向
    rankedCats = rankedCats.filter(function (c) {
      return CAT_WEIGHT[c] && ['a','b','c','d','e','f','g','h','i','k'].indexOf(c) !== -1;
    });
    if (!rankedCats.length) rankedCats = CORE_CATS.slice();

    // 按权重分配名额
    var techPool = [];
    var quota = {};
    var totalW = 0;
    rankedCats.forEach(function (c) { totalW += CAT_WEIGHT[c] || 1; });
    var assigned = 0;
    rankedCats.forEach(function (c, idx) {
      var w = CAT_WEIGHT[c] || 1;
      var n = (idx === rankedCats.length - 1)
        ? counts.tech - assigned
        : Math.max(1, Math.round(counts.tech * w / totalW));
      quota[c] = Math.max(0, n);
      assigned += quota[c];
    });

    rankedCats.forEach(function (c) {
      var got = pickByCats(bank, [c], quota[c], used);
      techPool = techPool.concat(got);
    });

    // 名额没满：从核心方向补
    if (techPool.length < counts.tech) {
      var extra = pickByCats(bank, CORE_CATS, counts.tech - techPool.length, used);
      techPool = techPool.concat(extra);
    }
    // 去重
    var seenTech = {};
    techPool = techPool.filter(function (it) {
      if (seenTech[it.id]) return false;
      seenTech[it.id] = 1;
      return true;
    });

    // 按「架构 → 实现 → 效果」排列，同阶段内按方向从全局到细节
    var catRank = {};
    CAT_ORDER.forEach(function (c, i) { catRank[c] = i; });
    techPool.forEach(function (it) { it.stage = CAT_STAGE[it.cat] || 'impl'; });
    sortByStage(techPool, catRank);

    techPool.forEach(function (it) {
      result.tech.push({
        type: 'tech',
        stage: it.stage,
        q: it.q,
        cat: it.cat,
        points: splitSkeleton(it.skeleton),
        answer: it.answer || (it.answerCh && chapters[it.answerCh] ? chapters[it.answerCh].text : ''),
        answerFrom: it.answerFrom || (it.answerCh && chapters[it.answerCh]
          ? '系统知识手册 · 第 ' + it.answerCh + ' 章 ' + chapters[it.answerCh].title : ''),
        source: it.catName,
        relatedTech: resume.techs.filter(function (t) {
          return (lex.tech && lex.tech[t] || []).indexOf(it.cat) !== -1;
        }).slice(0, 3)
      });
    });

    // ---- 数字追问 ----
    var metrics = resume.metrics.filter(function (m) {
      return ['%', '倍', 'ms', '秒', 'QPS'].indexOf(m.unit) !== -1;
    });
    // 同一句话里的多个数字合并成一组，避免「86%」「6%」各问一遍同一件事
    var metricGroups = [];
    metrics.forEach(function (m) {
      var key = String(m.context || '').slice(0, 24);
      var g = null;
      for (var i = 0; i < metricGroups.length; i++) {
        if (metricGroups[i].key === key) { g = metricGroups[i]; break; }
      }
      if (!g) { g = { key: key, items: [] }; metricGroups.push(g); }
      g.items.push(m);
    });
    // 每组只取一个数字提问，上下文里其他数字自然成为追问素材
    var picked = metricGroups.map(function (g) { return g.items[0]; });
    var seenQ = {};
    metrics = picked.filter(function (m) {
      if (seenQ[m.value]) return false;
      seenQ[m.value] = 1;
      return true;
    }).slice(0, counts.metric);

    var tplUsed = {};
    metrics.forEach(function (m, i) {
      var tpl = pickMetricTemplate(i, tplUsed);
      result.metric.push({
        type: 'metric',
        stage: 'result',
        q: tpl.replace('{metric}', m.value),
        points: metricScoringPoints(m),
        answer: metricReferenceAnswer(m),
        answerFrom: '简历原文：' + m.context,
        source: '简历数字：' + m.context,
        raw: m
      });
    });
    if (!result.metric.length) {
      result.metric.push({
        type: 'metric',
        stage: 'result',
        q: '你简历里的项目，有哪些可以量化的结果？具体数字是多少、怎么测的？',
        points: [
          '能给出具体数字（不是"提升了效果"这类空话）',
          '说明测试方法：样本量、口径、基线',
          '能说清这个数字的业务含义（省了多少人力/时间/成本）'
        ],
        source: '通用追问'
      });
    }

    // ---- HR 风险题 ----
    var jobCount = (resume.sections.work || []).filter(function (l) {
      return /\d{4}[.\-\/年]/.test(l);
    }).length || 2;
    var hrVars = {
      years: resume.years.total ? resume.years.total + ' 年' : '',
      jobs: jobCount,
      techCount: resume.techs.length
    };
    // HR 题：年限未知时跳过依赖年限的题，用后面的题补足数量
    var hrPicked = [];
    HR_TEMPLATES.forEach(function (h) {
      if (hrPicked.length >= counts.hr) return;
      if (!hrVars.years && /\{years\}/.test(h.q)) return;
      hrPicked.push(h);
    });
    hrPicked.forEach(function (h) {
      result.hr.push({
        type: 'hr',
        stage: 'hr',
        q: h.q.replace('{years}', hrVars.years).replace('{jobs}', hrVars.jobs).replace('{techCount}', hrVars.techCount),
        points: hrScoringPoints(h.tag),
        answer: hrReferenceAnswer(h.tag),
        answerFrom: 'HR 面试标准答法',
        source: 'HR 风险 · ' + h.tag
      });
    });

    // 最终整体按「需求 → 架构 → 实现 → 效果」重排，类别不交叉
    result.biz = sortByStage(result.biz);
    result.tech = sortByStage(result.tech, catRank);
    result.metric = sortByStage(result.metric);
    result.hr = sortByStage(result.hr);

    return result;
  }

/**
   * 业务题参考答案：从简历项目描述里抽事实 + 补通用答法框架
   */
  function bizReferenceAnswer(proj, bizName, tech) {
    var parts = [];

    // 1) 简历里的项目事实
    if (proj && proj.text) {
      var desc = proj.text.replace(/\s+/g, ' ').trim();
      // 抽项目描述/背景句
      var m = desc.match(/项目(?:描述|背景|内容)\s*[：:]\s*([^。；]{20,200}[。；]?)/);
      if (m) {
        parts.push('【项目背景】' + m[1].trim());
      }
      var techLine = desc.match(/技术栈\s*[：:]\s*([^\n]{5,120})/);
      if (techLine) {
        parts.push('【技术栈】' + techLine[1].trim());
      }
      // 抽职责里的具体动作
      var duties = desc.match(/(?:个人职责|项目职责|负责|主导)[^。；]{10,120}[。；]/g);
      if (duties && duties.length) {
        parts.push('【关键动作】' + duties.slice(0, 2).map(function (d) {
          return d.replace(/^(个人职责|项目职责)\s*[：:]\s*/, '').replace(/[。；]$/, '');
        }).join('；'));
      }
    }

    // 2) 通用答法骨架
    parts.push('【答题框架】');
    parts.push('① 业务侧：' + bizName + '原来的流程是「谁 → 做什么 → 多久一次 → 出错代价」，'
      + '先讲清这个，再说痛点具体在哪一环（人工多、慢、不一致、不可追溯）。');
    parts.push('② 技术侧：为什么是「' + tech + '」而不是规则或人工——'
      + techAnswerHint(tech));
    parts.push('③ 取舍：这个方案放弃了什么（成本/延迟/覆盖率），'
      + '为什么在当前阶段可以接受。');
    parts.push('④ 结果与边界：上线后的量化变化，以及明确没解决的部分（这块最能体现真实性）。');

    return parts.join('\n');
  }

  /** 按技术给出「为什么用它」的一句话答案 */
  function techAnswerHint(tech) {
    var t = String(tech || '');
    if (/RAG|Milvus|BGE|向量|检索|Rerank|BM25/i.test(t)) {
      return '知识在文档里、会更新、要引用出处，规则写不全，微调改不动，所以用检索把证据带进上下文。';
    }
    if (/LangGraph|LangChain|Agent|ReAct|MCP|Function/i.test(t)) {
      return '任务有多步、步骤依赖前一步结果、还要调外部系统，单次生成做不到，所以需要状态化的循环与工具编排。';
    }
    if (/vLLM|KV|显存|部署|量化|SGLang/i.test(t)) {
      return '数据不能出内网/调用量大，所以必须私有化；选 vLLM 是因为 PagedAttention + 连续批处理能把吞吐打上去。';
    }
    if (/LoRA|微调|SFT|DPO|QLoRA/i.test(t)) {
      return '任务要的是稳定的输出格式/领域术语，靠提示词不够稳，而全参微调成本过高，所以用 LoRA 把行为固化下来。';
    }
    if (/FastAPI|Redis|MySQL|PostgreSQL|Kafka|并发|缓存|SSE/i.test(t)) {
      return 'AI 应用最终要接进业务系统，需要鉴权、限流、异步、流式返回和状态持久化，这些靠模型本身解决不了。';
    }
    if (/评估|评测|RAGAS|召回率|准确率/i.test(t)) {
      return '没有评测就无法判断改动是否有效，所以先建固定评测集，把「感觉变好了」变成「指标涨了几个点」。';
    }
    return '它解决的是模型本身做不到的那部分（知识、工具、状态或约束）。';
  }

/** 数字追问的参考答案 */
  function metricReferenceAnswer(m) {
    var lines = [];
    lines.push('【简历原文】' + m.context);
    lines.push('');
    lines.push('【合格答法】');
    lines.push('① 先说清这个数字衡量什么：' + (m.unit === '%' ? '相对提升还是绝对值、分母是什么' : '这个量级的统计范围'));
    lines.push('② 再说怎么测的：样本量（多少条/多少天）、评测集怎么构建、是离线还是线上');
    lines.push('③ 基线是多少：改之前是多少，改动点是什么，是不是单变量对比');
    lines.push('④ 稳定性：换一批数据/换一个客户是否还能复现，波动范围多大');
    lines.push('');
    lines.push('【追问预案】');
    lines.push('· "这个数怎么算的？" → 给公式，不要说"大概提升了一些"');
    lines.push('· "样本只有几十条会不会过拟合？" → 承认局限，说明长尾和线上表现');
    lines.push('· "如果让你复现一次，你需要什么？" → 能说出数据、环境、评测脚本');
    return lines.join('\n');
  }

  /** HR 题的参考答案 */
  function hrReferenceAnswer(tag) {
    var map = {
      '稳定性': [
        '【合格答法】',
        '① 每段变动给出具体、正向的理由（想做深某个方向、公司业务调整），不抱怨前公司或同事；',
        '② 说明变动之间的逻辑：上一段积累了什么，下一段要用它做什么；',
        '③ 说清这次求职想要什么，以及为什么是这个岗位；',
        '④ 如果确实有空窗或频繁变动，主动解释，不要等对方追问。',
        '',
        '【雷区】抱怨前公司、说"想换个环境"、回避问题。'
      ],
      '技术真实性': [
        '【合格答法】',
        '① 主动分层：哪些是主导设计、哪些是参与实现、哪些只是了解；',
        '② 对声称"熟练"的技术，能立刻给出具体参数或踩过的坑；',
        '③ 对不熟的坦白说不会，并说明会怎么补；',
        '④ 举一个自己真正解决的难题，细节越具体越可信。',
        '',
        '【雷区】把团队成果说成个人成果、简历堆技术词但答不出细节。'
      ],
      '岗位匹配': [
        '【合格答法】',
        '① 先确认理解：复述岗位的主要职责，问是不是这样；',
        '② 说明自己的哪些能力可以迁移过去，给具体例子；',
        '③ 对不熟悉的部分给出学习路径和时间预期；',
        '④ 表达明确态度，不模棱两可。',
        '',
        '【雷区】直接说"不能接受"、或含糊其辞让对方猜。'
      ],
      '方向匹配': [
        '【合格答法】',
        '① 承认差距，不硬套；',
        '② 找出交集：底层能力（工程、评测、业务理解）是通用的；',
        '③ 给出迁移计划：需要补什么、多久能补上；',
        '④ 用过往"快速上手新领域"的经历佐证。',
        '',
        '【雷区】说"都差不多"、贬低自己说"我可能不行"。'
      ],
      '角色边界': [
        '【合格答法】',
        '① 精确描述自己负责的模块和接口，不模糊成"整个项目"；',
        '② 主动说明团队其他人的贡献，体现协作意识；',
        '③ 对"如果重做"给出自己的判断，体现思考深度；',
        '④ 说明在团队里自己的差异化价值。',
        '',
        '【雷区】把别人做的说成自己做的，一追问就穿。'
      ]
    };
    return (map[tag] || [
      '【合格答法】',
      '① 回答具体，有事实和细节支撑；',
      '② 不回避问题，正面回应；',
      '③ 能给出可验证的信息。'
    ]).join('\n');
  }

  /** 把骨架文本拆成作答点 */
  function splitSkeleton(sk) {
    if (!sk) return [];
    return sk
      .split(/[；;]/)
      .map(function (s) { return s.trim().replace(/^[，,、]\s*/, ''); })
      .filter(function (s) { return s.length > 3; });
  }

function bizScoringPoints(bizName, tech) {
    var t = String(tech || '');
    var base = [
      '能说清业务原流程与痛点（谁在用、多久一次、错一次代价多大）',
      '能说明为什么这个问题值得用「' + t + '」解决，而不是规则或人工',
      '能讲出' + bizName + '场景下「' + t + '」的具体配置/参数取舍'
    ];
    // 按技术类型补差异化评分点
    var extra = [];
    if (/RAG|Milvus|BGE|向量|检索|Rerank/i.test(t)) {
      extra = ['能报出切块大小、topK、融合方式等具体参数', '能说明召回不准时怎么定位是哪一层的问题'];
    } else if (/LangGraph|LangChain|Agent|ReAct|MCP|Function/i.test(t)) {
      extra = ['能画出节点/状态流转，说清哪里会中断、怎么恢复', '能说出工具调用的校验与失败处理'];
    } else if (/vLLM|KV|显存|部署|量化/i.test(t)) {
      extra = ['能现场估算显存与并发，给出版本级数字', '能说明自建与 API 的成本取舍'];
    } else if (/LoRA|微调|SFT|DPO/i.test(t)) {
      extra = ['能说清数据量级、秩与目标模块的选择依据', '能说明微调前后怎么评估'];
    } else if (/FastAPI|Redis|MySQL|PostgreSQL|Kafka|并发|缓存/i.test(t)) {
      extra = ['能说清并发模型与瓶颈位置', '能说明失败重试、幂等与一致性处理'];
    } else {
      extra = ['能给出具体参数或数字，不停留在概念'];
    }
    return base.concat(extra).concat(['能说出方案上线后的量化变化，以及没解决的部分']);
  }

  function metricScoringPoints(m) {
    return [
      '能立刻报出样本量与统计口径（不是"大概"）',
      '能说清基线是什么、提升幅度怎么算',
      '能解释这个数字对应的业务价值',
      '能说明换数据/换客户后是否稳定',
      '如被追问"怎么复现"，能给出评测方法'
    ];
  }

  function hrScoringPoints(tag) {
    var map = {
      '稳定性': [
        '每次变动有具体、正向的理由（发展/技术方向），不抱怨前公司',
        '变动之间逻辑连贯，不是随机跳',
        '能说清下一份工作想要什么'
      ],
      '技术真实性': [
        '能明确区分"主导"和"参与"，不夸大',
        '对声称掌握的技术能答出细节（参数、踩坑）',
        '承认不会的部分，不硬编'
      ],
      '岗位匹配': [
        '态度明确，不回避',
        '能说出自己哪些能力可迁移',
        '对岗位职责有基本了解'
      ],
      '方向匹配': [
        '能说清现有经验与新方向的交集',
        '有具体的学习/迁移计划',
        '不贬低自己也不空喊'
      ],
      '角色边界': [
        '职责描述精确到模块，不模糊',
        '能承认团队里其他人的贡献',
        '对"如果重做"有自己的判断'
      ]
    };
    return map[tag] || ['回答具体、有事实支撑', '不回避问题', '能给出可验证的细节'];
  }

  global.ResumeInterview = {
    parseResume: parseResume,
    generate: generate,
    orderAll: orderAll,
    stages: STAGE_NAME,
    extractTechs: extractTechs,
    extractBusinesses: extractBusinesses,
    extractMetrics: extractMetrics
  };

  /**
   * 把各类题目合并成一条「需求 → 架构 → 实现 → 效果」的线，
   * 同阶段内按 业务 → 技术 → 数字 → HR 排，编号连续，类别不交叉。
   */
  function orderAll(result) {
    var TYPE_RANK = { biz: 0, tech: 1, metric: 2, hr: 3 };
    var out = [];
    ['biz', 'tech', 'metric', 'hr'].forEach(function (k) {
      (result[k] || []).forEach(function (it, i) {
        out.push({
          item: it,
          type: k,
          stage: it.stage || 'impl',
          _i: out.length
        });
      });
    });
    out.sort(function (a, b) {
      var sa = STAGE_ORDER[a.stage] == null ? 9 : STAGE_ORDER[a.stage];
      var sb = STAGE_ORDER[b.stage] == null ? 9 : STAGE_ORDER[b.stage];
      return (sa - sb) || (TYPE_RANK[a.type] - TYPE_RANK[b.type]) || (a._i - b._i);
    });
    return out.map(function (x) { return x.item; });
  }
})(window);
