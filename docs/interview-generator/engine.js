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


    // 模板使用记录必须声明在 if 外面：没有项目时下面补题的循环也要用它，

    // 若声明在 if 内，projects 为空时这里是 undefined，直接报错。

    var tplUsed = {};    // 已用过的业务题模板，全局去重

    var bizSeen = {};    // 题干去重


    if (projects.length) {

      // 每个项目分到的题数
      var perProject = Math.max(1, Math.floor(bizQuota / projects.length));
      var bizIdx = 0;
      var techUsed = {};   // 全局已用的技术，跨项目也不重复


      projects.forEach(function (proj, pi) {
        var projTech = proj.techStack.length ? proj.techStack : proj.techs;
        var projBiz = proj.businesses[0] || bizName;
        var n = (pi === 0) ? bizQuota - perProject * (projects.length - 1) : perProject;
        n = Math.max(0, n);

        for (var k = 0; k < n && bizIdx < BIZ_TEMPLATES.length + 3; k++) {
          var tech = pickBizTech(projTech, techSample, k, techUsed);
          // 每个项目的第 1 题问「原流程与痛点」，但同一张卷子里
          // 模板不能重复——否则多个项目都问同一个问题，
          // 只是把技术名换掉，答案几乎一模一样（这正是之前答案重复的主因）。
          var ti = (k === 0 && !tplUsed[0]) ? 0 : pickBizTemplate(k, tplUsed);
          tplUsed[ti] = 1;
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
            answer: bizReferenceAnswer(proj, projBiz, tech, ti),
            answerFrom: '基于简历项目描述 + ' + projBiz + ' 业务常识',
            source: '项目：' + proj.name + (projBiz ? ' · ' + projBiz : '')
          });
          bizIdx++;
        }
      });
    }

    // 项目题不足时用通用模板补。
    // 必须避开项目题已经用过的模板，否则会重复出同一个问题
    // （之前模板 0 会被出两次，正是这里没做去重）。
    if (result.biz.length < bizQuota) {
      var rest = bizQuota - result.biz.length;
      var added = 0;
      for (var t = 0; t < BIZ_TEMPLATES.length && added < rest; t++) {
        if (tplUsed[t]) continue;
        tplUsed[t] = 1;
        var tech2 = techSample[t % techSample.length];
        result.biz.push({
          type: 'biz',
          stage: BIZ_STAGE[t % BIZ_STAGE.length],
          q: BIZ_TEMPLATES[t].replace('{biz}', bizName).replace('{tech}', tech2),
          points: bizScoringPoints(bizName, tech2),
          answer: bizReferenceAnswer(null, bizName, tech2, t),
          answerFrom: '业务场景通用答法',
          source: '业务场景模板'
        });
        added++;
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
   * 业务题参考答案：直接给出这道题该怎么答。
   *
   * 设计原则（按面试工具的实际用途反推）：
   * 面试官要的是「能照着念的答案」和「能据此判断对错的关键点」，
   * 不是「你应该这样组织答案」的提示。所以这里按题目模板逐题给答案，
   * 不再套用统一的【答题框架】——那对每道题都是同一段话，等于没答。
   *
   * @param proj 项目（可能为 null，此时是通用业务题）
   * @param bizName 业务名
   * @param tech 该题对应的技术
   * @param tplIndex 题目模板索引，决定答什么
   */
  function bizReferenceAnswer(proj, bizName, tech, tplIndex) {
    var t = String(tech || '该方案');
    var biz = String(bizName || '这个业务');
    var hint = techWhyHint(t);
    var fact = projFactBrief(proj);
    var lines = [];

    switch (tplIndex) {
      case 0: // 解决了什么业务问题 / 没有它会怎样
        lines.push('原流程：' + bizFlowGuess(biz));
        lines.push('问题所在：' + bizPainGuess(biz));
        lines.push(t + ' 的作用：' + hint.role);
        if (fact) lines.push('简历事实：' + fact);
        break;

      case 1: // 选型怎么定的、对比过什么
        lines.push('选它的理由：' + hint.why);
        lines.push('对比过的方案：' + hint.alternatives);
        lines.push('决定因素：' + hint.decider);
        break;

      case 2: // 业务量翻 10 倍先撑不住哪里
        lines.push('第一个瓶颈：' + hint.bottleneck);
        lines.push('改法：' + hint.scaleFix);
        break;

      case 3: // 哪些情况处理不了、怎么兜底
        lines.push('处理不了的情况：' + hint.limit);
        lines.push('兜底做法：' + hint.fallback);
        break;

      case 4: // 准确率/合规怎么保证可追溯
        lines.push('可信的做法：' + hint.trust);
        lines.push('可追溯：每条结论带证据字段（命中的原文片段、工具调用记录、模型版本），落库留存。');
        break;

      case 5: // 之前之后分别由谁承担
        lines.push('之前：' + hint.before);
        lines.push('之后：' + t + ' 承担 ' + hint.role);
        lines.push('换掉它会怎样：' + hint.without);
        break;

      case 6: // 从零重做还会选它吗
        lines.push('结论：' + hint.retro);
        break;

      default:
        lines.push(hint.why);
        if (fact) lines.push('简历事实：' + fact);
    }

    return lines.filter(Boolean).join('\n');
  }

  /** 从项目描述里抽一句可引用的事实（去重、去标签残留） */
  function projFactBrief(proj) {
    if (!proj || !proj.text) return '';
    var desc = String(proj.text).replace(/\s+/g, ' ').trim();
    // 优先抽带数字的成果句，最能体现「真做过」。
    // 必须排掉列表编号和标签词，否则会把「个人职责： 1. 主导...」整段抓进来。
    var m = desc.match(/[^。；：0-9]{6,50}\d+(?:\.\d+)?\s*(?:%|万|倍|个|条|ms|qps|QPS|人天)[^。；]{0,30}[。；]/);
    if (m) {
      return cleanFact(m[0]);
    }
    var d = desc.match(/项目(?:描述|背景|内容)\s*[：:]\s*([^。；]{20,110})/);
    if (d) return cleanFact(d[1]);
    return '';
  }

  /** 去掉事实句里残留的标签和列表编号 */
  function cleanFact(s) {
    return String(s || '')
      .replace(/^(个人职责|项目职责|主要职责|主要工作|负责|主导)\s*[：:]?\s*/, '')
      .replace(/^(个人职责|项目职责|主要职责|项目描述|项目背景|项目内容)\s*[：:]\s*/, '')
      .replace(/^\d+\s*[.、)]\s*/, '')
      .replace(/[。；]$/, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 90);
  }

  /** 业务原流程的合理猜测（按业务名归类，不编造具体数字） */
  function bizFlowGuess(biz) {
    var b = String(biz);
    if (/客服|售后|咨询/.test(b)) return '客户提问题 → 客服查知识库/问同事 → 人工回复 → 记工单。';
    if (/金融|风控|保险|银行|资管/.test(b)) return '客户提交资料 → 客户经理人工核验 → 风控复核 → 留痕归档。';
    if (/电商|零售|导购/.test(b)) return '用户搜索/逛 → 看详情页 → 咨询客服 → 下单或流失。';
    if (/医疗|健康/.test(b)) return '患者描述症状 → 医生问诊 → 开检查/处方 → 记录病历。';
    if (/教育|培训/.test(b)) return '学员提问 → 老师答疑 → 布置练习 → 批改反馈。';
    if (/物流|供应链/.test(b)) return '订单生成 → 人工排单/调度 → 运输跟踪 → 异常时电话协调。';
    if (/招聘|人力|HR/.test(b)) return '收简历 → 人工筛选 → 电话初筛 → 约面试 → 记录评价。';
    return '人工按经验处理：接需求 → 查资料/问人 → 产出结论 → 手工记录。';
  }

  /** 该业务典型痛点（通用归纳，不编造客户数据） */
  function bizPainGuess(biz) {
    var b = String(biz);
    if (/客服|售后|咨询/.test(b)) return '人工慢、答案不一致、夜间无人、好经验留不下来。';
    if (/金融|风控|保险|银行|资管/.test(b)) return '人工慢、口径不一致、合规留痕难追溯、出错代价高。';
    if (/电商|零售|导购/.test(b)) return '响应慢、推荐不精准、转化靠运气、大促扛不住。';
    if (/医疗|健康/.test(b)) return '医生时间被重复问询占掉、口径不一致、记录不完整。';
    if (/教育|培训/.test(b)) return '答疑重复度高、质量看老师状态、无法规模化。';
    if (/物流|供应链/.test(b)) return '异常发现晚、人工协调多、口径不统一、追溯困难。';
    if (/招聘|人力|HR/.test(b)) return '筛选量大、标准不统一、重复沟通多、候选人体验差。';
    return '人工慢、口径不一致、经验难沉淀、出错难追溯。';
  }

  /**
   * 按技术给出「为什么用它 / 瓶颈在哪 / 局限在哪」的实质答案。
   * 这些是工程共识，不是编造的项目事实。
   */
  function buildHint(role, why, alternatives, decider, bottleneck, scaleFix,
                     limit, fallback, trust, before, without, retro) {
    return {
      role: role, why: why, alternatives: alternatives, decider: decider,
      bottleneck: bottleneck, scaleFix: scaleFix, limit: limit,
      fallback: fallback, trust: trust, before: before,
      without: without, retro: retro
    };
  }

  function techWhyHint(tech) {
    var t = String(tech || '');

    if (/RAG|Milvus|BGE|向量|检索|Rerank|BM25|召回/i.test(t)) {
      return {
        role: '把外部知识按需检索进上下文，模型不用记住全部知识，答案还能给出处。',
        why: '知识在文档里、天天变、要引出处；规则写不全，微调又改不动，所以用检索把证据带进上下文。',
        alternatives: '纯提示词（知识塞不进、会过期）；微调（知识更新要重训、无法引用出处）；关键词搜索（不懂同义表达）。',
        decider: '知识更新频率 + 是否必须给出处。两个都要，就只能检索。',
        bottleneck: '向量库的检索延迟和内存。数据量涨 10 倍，Collection 分片和索引内存先扛不住。',
        scaleFix: '按品类/租户分 Collection 打散，加多级缓存挡住高频问题，把重排从全量降到 Top-N。',
        limit: '需要跨文档推理、需要精确计算、问题本身模糊到检索不出东西的情况。',
        fallback: '检索不到就明确说不知道，转人工，不要硬编答案；同时把这类问题记下来补知识库。',
        trust: '召回阶段留 Top-K 原文和分数，生成阶段要求引用片段编号，答不出来就不答。',
        before: '人工查文档/问老同事。',
        without: '模型只能凭训练时的记忆答，知识会过期、也无法给出处。',
        retro: '还是选检索，但会把评测集和分块策略前置——这两件事做晚了，后面调优全是猜。'
      };
    }

    // 同一大类里再按具体技术给差异化答案——
    // 否则 LangGraph / FastMCP / LangChain 会拿到同一段话，
    // 多道题只是换了技术名，答案完全一样（用户反馈的重复就是这个）。
    if (/LangGraph/i.test(t)) {
      return buildHint(
        '把带状态的流程图落到可执行节点：条件分支、循环、断点续跑、人工介入都由状态图本身表达，不用代码 if-else 硬拼。',
        '流程不只有顺序、还有条件分支和回环，而且中断后要能恢复。这三件事用 Chain 串不起来。',
        '纯 Chain 串行（无法分支和回环）；代码里写死流程（改需求就要改代码）；一次大提示词（管不住多步状态）。',
        '流程是否需要条件分支、循环、或人工介入后继续。有任何一个，就该上状态图。',
        '状态对象随会话变长会撑大内存和序列化开销；并发上来后每个会话都留一份 State，存储和恢复成本先涨。',
        'State 只存必要字段（不放全量对话），用 Redis 存活跃会话、完成后归档；把无状态节点改成并行。',
        '流程本身没定清楚就上图，会把混乱固化；强计算型任务也不适合交给模型决策。',
        '每条边设最大重试和超时，超过就落到人工队列；写操作节点前强制人工确认。',
        '每个节点的输入输出和走哪条边都留记录，能完整回放一次会话；结论能指到具体节点。',
        '人工按 SOP 走，或用一个大提示词硬塞几步。',
        '多步任务会在中途丢状态，也没法在失败处重试。',
        '还是会用，但会先把 State 结构和失败恢复策略定下来再连节点——这两块返工最贵。'
      );
    }

    if (/LangChain/i.test(t)) {
      return buildHint(
        '提供模型、提示词、工具、输出解析的统一抽象，换模型或换工具时不用重写业务代码。',
        '真实项目要试多个模型、接多个工具，抽象层能把「换模型」的成本从改业务代码降到改一行配置。',
        '直接调各家 SDK（换模型要重写）；自己写一层薄封装（可以用，但生态和现成组件要自己造）。',
        '是否要在多个模型/供应商之间切换、或快速替换组件。会切，就值得上抽象层。',
        '抽象层自身的版本兼容和额外调用开销，随组件数量上升；调试时链路变长不好定位。',
        '固定版本、关键路径直接调底层 SDK 绕开抽象；把模型选择做成配置而不是代码。',
        '只用一个模型、流程简单时，抽象层是多余的一层，反而增加排查成本。',
        '关键路径保留直连底层的能力，抽象层出问题可降级。',
        '记录每次调用的模型名、版本和 token 用量，便于对账和回溯。',
        '直接调模型 SDK，把参数散在业务代码里。',
        '换模型或升级版本要改多处业务代码，容易漏改。',
        '会保留抽象层，但只包真正会变的部分，不为了统一而统一。'
      );
    }

    if (/MCP|FastMCP/i.test(t)) {
      return buildHint(
        '把内部系统按统一协议暴露成工具，模型侧不用为每个系统写一套对接代码，换模型也不用重写工具层。',
        '要接的系统多（订单、商品、售后各自一套接口），每接一个新模型就重写一遍工具封装，成本无法收敛。',
        '每个系统写一套函数调用适配（重复劳动）；用一个私有网关（能用但模型侧不通用，换模型要再适配）。',
        '要接的系统数量是否在增长、是否需要让不同模型复用同一批工具。任一成立就值得上协议层。',
        '工具数量涨起来后，工具描述会占满上下文，模型选错工具的概率也随数量上升。',
        '按业务域把工具分组、只挂当前意图相关的子集；工具描述精简到模型能区分的程度，参数用 schema 约束。',
        '协议层不解决工具本身的正确性；工具实现有 bug 时错误会被协议包装得很好看，反而难查。',
        '工具调用加超时和重试，失败明确返回错误而不是返回空；关键写操作要幂等。',
        '每次工具调用留请求参数、返回值和耗时，能复盘模型为什么选了这个工具。',
        '每个系统单独写函数调用适配，散在业务代码里。',
        '换模型就要重写全部适配，工具也无法被其他应用复用。',
        '还是会用协议层，但会先把工具粒度和命名定清楚——工具切太细，模型选不对。'
      );
    }

    if (/ReAct/i.test(t)) {
      return buildHint(
        '让模型交替「想一步、做一步」，根据工具返回的真实结果决定下一步，而不是一次性猜完所有步骤。',
        '任务路径不固定、依赖外部查询结果，只能边做边看；一次性生成会把没验证的假设当事实。',
        '一次性规划全部步骤（一步错步步错）；纯规则引擎（覆盖不了长尾）；人工逐步操作（慢）。',
        '下一步是否依赖上一步的真实返回。依赖，就需要边做边看。',
        '轮数会失控——模型可能反复调同一个工具或陷入循环，token 成本随轮数线性上升。',
        '设最大轮数上限、检测重复动作并打断、把已验证的中间结论写进 State 避免重查。',
        '需要多跳推理且中间结果不可信时容易跑偏；对确定性要求高的计算不适合交给它。',
        '达到轮数上限就停下来汇总当前已知信息并转人工，不要无限重试。',
        '保留完整的思考与动作轨迹，能看出它在哪一步走偏。',
        '人工按经验一步步查，或写死流程。',
        '遇到没预见的中间结果就卡住，无法自适应。',
        '还是会用，但会给它更少的工具和更明确的停止条件——工具太多它反而乱试。'
      );
    }

    if (/Agent|编排|工具/i.test(t)) {
      return {
        role: '把多步任务拆成可编排的节点，每步能调工具、能看前一步结果，失败能回退重试。',
        why: '任务有多步、后一步依赖前一步结果、还要调外部系统，单次生成做不到，所以要状态化的循环加工具编排。',
        alternatives: '一次性提示词（步骤多了会漏、无法重试）；硬编码流程（不灵活、加需求就改代码）；人工（慢、贵）。',
        decider: '步骤之间是否有依赖、是否需要根据中间结果改变下一步。有，就得上编排。',
        bottleneck: '单次会话的状态和上下文长度，以及每步一次模型调用的延迟叠加。并发上来后模型 QPS 和 token 成本先撑不住。',
        scaleFix: '无状态化 + 外部存 State（Redis/Postgres），把能并行的节点并行，简单意图走规则前置分流不进 LLM。',
        limit: '需要严格确定性、可审计的计算型流程；以及开放到无法收敛的任务。',
        fallback: '关键节点设上限（最大步数、超时），超了就中断并交人工；写操作前必须人工确认。',
        trust: '每个节点留输入输出和工具调用记录，能回放整条链路；结论要能指到具体哪一步的依据。',
        before: '人工按 SOP 一步步做，或者一个大提示词硬塞。',
        without: '只能做单轮问答，多步任务会在中途丢状态或重复劳动。',
        retro: '还会用编排，但会先把状态结构和失败重试策略定下来再写节点——这两块返工最贵。'
      };
    }

    if (/vLLM|KV|显存|部署|量化|SGLang|推理/i.test(t)) {
      return {
        role: '把模型跑起来并扛住并发，控制延迟和成本。',
        why: '数据不能出内网或调用量太大，必须私有化；选 vLLM 是因为 PagedAttention 加连续批处理能把吞吐拉上去。',
        alternatives: '原生 transformers（吞吐低、显存浪费）；闭源 API（数据出不去、单价高、限流）。',
        decider: '数据能否出内网 + 日均调用量。任一条成立就得自建。',
        bottleneck: '显存。KV Cache 随并发和上下文线性增长，并发一上来就 OOM。',
        scaleFix: '量化（AWQ/GPTQ）压权重、限制最大上下文、开 PagedAttention 加前缀缓存、按优先级排队。',
        limit: '长上下文高并发场景，显存是硬墙；小显卡上跑大模型效果也会掉。',
        fallback: '排队加降级：高峰期限制上下文长度、关掉非关键功能，或回退到小模型。',
        trust: '固定版本镜像加固定随机种子，同一输入可复现；线上留请求日志便于回溯。',
        before: '调外部 API，或者单机 transformers 硬跑。',
        without: '要么数据出内网，要么并发一高延迟就崩。',
        retro: '还是自建，但会先压测出吞吐上限再定机器规格，而不是先买机器再调。'
      };
    }

    if (/LoRA|微调|SFT|DPO|QLoRA|训练/i.test(t)) {
      return {
        role: '把输出格式、术语和风格固化到模型里，不再靠提示词碰运气。',
        why: '要的是稳定输出格式和领域术语，提示词不够稳；全参微调成本太高，所以用 LoRA 只训一小部分参数。',
        alternatives: '提示词工程（不稳定、占上下文）；全参微调（贵、易遗忘）；RAG（解决知识不解决风格）。',
        decider: '缺的是「知识」还是「行为」。缺行为才微调，缺知识该用检索。',
        bottleneck: '数据质量和显存。数据不行训了也白训；显存决定能开多大 batch。',
        scaleFix: 'QLoRA 用 4bit 压权重、梯度累积凑等效 batch、数据先做去重和清洗。',
        limit: '知识类问题微调解决不了；数据少于几百条时容易过拟合。',
        fallback: '微调模型效果不稳时保留提示词兜底，用规则校验输出格式，不合格就重试。',
        trust: '固定训练数据和超参、留 checkpoint、跑固定评测集对比基线，不靠主观感觉。',
        before: '靠提示词加后处理正则硬凑格式。',
        without: '输出格式会飘，术语不统一，长尾 case 靠人补。',
        retro: '还会微调，但会先建评测集再训——没有基线就无法判断微调到底有没有用。'
      };
    }

    if (/FastAPI|Redis|PostgreSQL|MySQL|Kafka|并发|缓存|SSE|后端|接口/i.test(t)) {
      return {
        role: '把模型能力接进业务系统：鉴权、限流、异步、流式返回、状态持久化。',
        why: '模型本身不管这些，但业务系统必须要，所以这层绕不过去。',
        alternatives: '直接暴露模型接口（没鉴权、扛不住并发、不能流式）。',
        decider: '是否要接现有用户体系、是否要扛并发。要，就得有这层。',
        bottleneck: '长连接和数据库写入。SSE 占连接数，高并发下连接池和 DB 写入先满。',
        scaleFix: '连接池调优、热点数据进 Redis、写操作批量落库、非关键逻辑异步化。',
        limit: '强一致场景下缓存会带来脏读；SSE 在弱网下容易断。',
        fallback: '缓存加过期和降级；SSE 断开后支持从上次位置续传。',
        trust: '关键操作留审计日志，接口加幂等键防止重复提交。',
        before: '人工在后台系统里点。',
        without: '模型能力没法被业务系统调用，只能当玩具演示。',
        retro: '还是会这么做，但会先把接口契约和错误码定清楚，减少前后端返工。'
      };
    }

    if (/评估|评测|RAGAS|召回率|准确率|指标/i.test(t)) {
      return {
        role: '把「感觉变好了」变成「指标涨了几个点」，让每次改动可判断。',
        why: '没有评测就无法判断改动是否有效，容易在无效优化上打转。',
        alternatives: '人工抽看（样本小、不可复现）；只看线上指标（受流量波动干扰、反馈慢）。',
        decider: '改动频率。改得越多越需要固定评测集，否则无法归因。',
        bottleneck: '评测集的覆盖度。真实长尾 case 收集慢，评测集会逐渐失真。',
        scaleFix: '从线上日志里挖 bad case 持续补充评测集，按场景分层统计而不是只看总分。',
        limit: '开放式生成很难自动评分；LLM 当裁判也有偏差。',
        fallback: '自动指标加人工抽检双轨，分歧大的样本单独复盘。',
        trust: '评测集版本化、固定随机种子、记录每次改动的对比结果。',
        before: '靠人工体验和主观判断。',
        without: '优化无法归因，改动可能让效果变差却没人发现。',
        retro: '还是会建评测集，而且会更早建——事后补评测集，前面的调优结论都不可信。'
      };
    }

    // 兜底：用技术名直接说清它解决什么
    return {
      role: '解决模型本身做不到的那部分：知识、工具、状态或约束。',
      why: t + ' 解决的是模型单靠生成拿不到的东西，比如外部数据、确定性约束或跨轮状态。',
      alternatives: '纯提示词（不稳定）、人工（慢且贵）。',
      decider: '这件事模型能不能只靠训练时的知识稳定做到。不能，就需要它。',
      bottleneck: '接入的复杂度和维护成本，随依赖的系统数量上升。',
      scaleFix: '把依赖抽成独立服务，加缓存和超时控制。',
      limit: '依赖的外部系统不稳定时会放大故障。',
      fallback: '关键路径设超时和降级，失败不阻塞主流程。',
      trust: '留调用日志和输入输出，便于回溯。',
      before: '人工处理或写死在代码里。',
      without: '模型拿不到外部信息，也做不了确定性约束。',
      retro: '会保留，但会先评估接入成本再决定。'
    };
  }

/** 数字追问的参考答案：直接给「这个数字该怎么解释」的实质内容 */
  function metricReferenceAnswer(m) {
    var unit = m.unit === '%';
    var lines = [];
    lines.push('简历原文：' + m.context);
    lines.push('');
    lines.push('怎么答：');
    lines.push('· 先定性：' + (unit
      ? '说清是相对提升还是绝对值、分母是什么（相对提升 18% 和从 60% 到 78% 完全是两回事）。'
      : '说清这个量级的统计范围（多少天、多少样本、哪个环境）。'));
    lines.push('· 再给口径：样本量 + 怎么采样 + 离线还是线上。说不清口径的数字，面试官默认是编的。');
    lines.push('· 给基线：改之前是多少、具体改了哪一处、是不是单变量对比。');
    lines.push('· 说稳定性：换一批数据或换一个客户还能不能复现，波动范围多大。');
    lines.push('');
    lines.push('可能的追问和答法：');
    lines.push('· 「这个数怎么算的？」→ 直接给公式或分子分母，不要说"大概提升了一些"。');
    lines.push('· 「样本只有几十条会不会过拟合？」→ 承认局限，说明长尾 case 和线上表现，别硬辩。');
    lines.push('· 「让你复现一次需要什么？」→ 说清数据、环境、评测脚本三样，能说出来就证明真做过。');
    return lines.join('\n');
  }

  /** HR 题的参考答案：直接给可以说出口的话术 */
  function hrReferenceAnswer(tag) {
    var map = {
      '稳定性': [
        '可以这么说：',
        '「上一段离开是因为（具体且正向的原因，比如想做大模型落地方向），',
        '在这段里我积累了 X，正好是贵司这个岗位需要的，所以来投。」',
        '',
        '要点：每段变动都给正向理由，讲清变动之间的逻辑（上一段攒了什么、下一段要用它做什么），',
        '主动说清这次求职要什么。有空窗就主动解释，别等对方问。',
        '',
        '别说：抱怨前公司、说「想换个环境」、回避问题。'
      ],
      '技术真实性': [
        '可以这么说：',
        '「这个项目里我自己写的是 X 模块，Y 部分是同事做的，我只对接接口。',
        'X 里最难的是 Z，当时踩的坑是……（给出具体参数或报错）」',
        '',
        '要点：主动分层——哪些主导设计、哪些参与实现、哪些只是了解。',
        '对说「熟练」的技术，要能立刻给出具体参数或踩过的坑。',
        '不熟的坦白说不会，并说清会怎么补。',
        '',
        '别说：把团队成果说成个人成果、堆技术词但答不出细节。'
      ],
      '岗位匹配': [
        '可以这么说：',
        '「这个岗位主要是做 X 对吧？我之前在 Y 项目里做的就是类似的事，',
        '具体是……。Z 这块我不熟，但我用两周补过类似的东西，路径是……」',
        '',
        '要点：先复述岗位职责确认理解，再说自己的能力怎么迁移（给具体例子），',
        '对不熟的部分给学习路径和时间预期，态度明确。',
        '',
        '别说：直接说「不能接受」、或含糊其辞让对方猜。'
      ],
      '方向匹配': [
        '可以这么说：',
        '「我之前偏 X 方向，和这个岗位的 Y 有差距。但底层是通的：',
        '工程能力、评测方法、业务理解这三块是通用的，缺的是 Y 的具体经验，我计划这样补……」',
        '',
        '要点：承认差距不硬套，找出通用能力做交集，给出迁移计划和时间，',
        '用过往「快速上手新领域」的经历佐证。',
        '',
        '别说：「都差不多」、或贬低自己说「我可能不行」。'
      ],
      '角色边界': [
        '可以这么说：',
        '「我负责的是 X 模块，从接口定义到实现都是我做；',
        'Y 是同事负责的，我这边只对接了它的输出格式。',
        '如果重做，我会在 X 里改……（给出自己的判断）」',
        '',
        '要点：精确说自己负责的模块和接口，不模糊成「整个项目」；',
        '主动说明同事的贡献；对「如果重做」给出自己的判断。',
        '',
        '别说：把别人做的说成自己做的，一追问就穿。'
      ]
    };
    return (map[tag] || [
      '可以这么说：给出具体事实和细节，正面回应问题，',
      '并给出对方可以验证的信息（数据、流程、可复现的步骤）。',
      '',
      '要点：具体、不回避、可验证。'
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
