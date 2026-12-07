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
    return raw
      .replace(/\r/g, '')
      .replace(/[ \t]+/g, ' ')
      .replace(/\n{2,}/g, '\n')
      .trim();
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
      if (first.length > 20) first = first.slice(0, 20) + '…';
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
        if (cur) blocks.push(cur);
        cur = { name: nameFromDesc(line.trim()), lines: [line] };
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
      var stackLine = text.match(/技术栈[：:]\s*(.+)/);
      var techStack = stackLine
        ? stackLine[1].split(/[、,，;；\s]+/).filter(function (x) { return x && x.length < 20 && /[A-Za-z\u4e00-\u9fff]/.test(x); })
        : [];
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
    var out = [];
    var seen = {};
    // 百分比、倍数、毫秒、QPS、万/亿、条数
    var patterns = [
      { re: /(\d+(?:\.\d+)?)\s*%/g, unit: '%' },
      { re: /(\d+(?:\.\d+)?)\s*(?:倍)/g, unit: '倍' },
      { re: /(\d+(?:\.\d+)?)\s*(?:ms|毫秒)/g, unit: 'ms' },
      { re: /(\d+(?:\.\d+)?)\s*(?:s|秒)(?![A-Za-z])/g, unit: '秒' },
      { re: /(\d+(?:\.\d+)?)\s*(?:QPS|qps)/g, unit: 'QPS' },
      { re: /(\d+(?:\.\d+)?)\s*(?:万|亿)(?:条|份|次|人|元|篇)?/g, unit: '量级' },
      { re: /(\d+(?:\.\d+)?)\s*(?:TOPS|token\/s|tokens\/s)/gi, unit: 'token/s' }
    ];
    patterns.forEach(function (p) {
      var m;
      while ((m = p.re.exec(text)) !== null) {
        var full = m[0].trim();
        if (seen[full]) continue;
        seen[full] = 1;
        // 取上下文：优先截到最近的句子边界
        var sIdx = Math.max(0, m.index - 40);
        var eIdx = Math.min(text.length, m.index + full.length + 25);
        var ctx = text.slice(sIdx, eIdx);
        var nl = ctx.lastIndexOf('\n');
        if (nl > 0) ctx = ctx.slice(nl + 1);
        ctx = ctx.replace(/\s+/g, ' ').trim();
        if (ctx.length > 70) ctx = ctx.slice(0, 70) + '…';
        out.push({ value: full, num: parseFloat(m[1]), unit: p.unit, context: ctx });
      }
    });
    return out.slice(0, 24);
  }

  // ---------- 2. 出题 ----------

  /** 业务场景题模板：结合简历里的业务与技术 */
  var BIZ_TEMPLATES = [
    '你简历里的「{biz}」项目，{tech} 在其中解决了什么具体业务问题？如果没有这套技术方案，原来的流程是怎么做的、慢在哪？',
    '{biz}场景下，{tech} 的选型你是怎么定的？对比过哪些方案，最后为什么选它？',
    '如果 {biz} 业务量翻 10 倍，你现在的 {tech} 方案第一个撑不住的地方会是哪里？怎么改？',
    '「{biz}」业务里有哪些情况是 {tech} 处理不了的？这些情况你怎么兜底？',
    '{biz}行业对准确率/合规的要求通常很高，你的 {tech} 方案怎么保证结果可信、可追溯？'
  ];

  var METRIC_TEMPLATES = [
    '简历里提到「{metric}」，这个数字具体是怎么测出来的？样本量多大、口径是什么、基线是多少？',
    '「{metric}」这个指标，如果换一批数据或换一个客户，还能保持吗？你怎么验证它的稳定性？',
    '为了把「{metric}」做到这个水平，你具体改了哪几处？如果只允许改一处，你改哪个？'
  ];

  var HR_TEMPLATES = [
    { q: '看你的经历是 {years}，中间换过 {jobs} 段，能说说每次变动的考虑吗？', tag: '稳定性' },
    { q: '你简历上写 {techCount} 项技术，哪些是你真正主导落地过的？哪些只是了解？', tag: '技术真实性' },
    { q: '如果这个岗位 70% 是运维和交付、30% 才是开发，你能接受吗？', tag: '岗位匹配' },
    { q: '你最近做的项目和我们要招的方向不完全一致，你怎么看这个差距？', tag: '方向匹配' },
    { q: '你在项目里是主导还是参与？如果团队里有人比你更懂这块，你怎么定位自己？', tag: '角色边界' }
  ];

  /** 从题库按分类挑题，避免重复 */
  function pickByCats(bank, cats, limit, used) {
    var pool = bank.filter(function (it) {
      return cats.indexOf(it.cat) !== -1 && !used[it.id];
    });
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

      projects.forEach(function (proj, pi) {
        var projTech = proj.techStack.length ? proj.techStack : proj.techs;
        var projBiz = proj.businesses[0] || bizName;
        var n = (pi === 0) ? bizQuota - perProject * (projects.length - 1) : perProject;
        n = Math.max(0, n);

        for (var k = 0; k < n && bizIdx < BIZ_TEMPLATES.length + 3; k++) {
          var tech = projTech[k % Math.max(1, projTech.length)] || techSample[k % techSample.length];
          var tpl = BIZ_TEMPLATES[k % BIZ_TEMPLATES.length];
          result.biz.push({
            type: 'biz',
            q: '【' + proj.name + '】' + tpl.replace('{biz}', projBiz).replace('{tech}', tech),
            points: bizScoringPoints(projBiz, tech),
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
          q: BIZ_TEMPLATES[t].replace('{biz}', bizName).replace('{tech}', tech2),
          points: bizScoringPoints(bizName, tech2),
          source: '业务场景模板'
        });
      }
    }

    // ---- 技术题 ----
    var techCats = {};
    resume.techs.forEach(function (t) {
      (lex.tech && lex.tech[t] || []).forEach(function (c) { techCats[c] = (techCats[c] || 0) + 1; });
    });
    var rankedCats = Object.keys(techCats).sort(function (a, b) { return techCats[b] - techCats[a]; });
    if (!rankedCats.length) rankedCats = ['c', 'd', 'e'];

    var techPool = pickByCats(bank, rankedCats, counts.tech, used);
    techPool.forEach(function (it) {
      result.tech.push({
        type: 'tech',
        q: it.q,
        points: splitSkeleton(it.skeleton),
        source: it.catName,
        relatedTech: resume.techs.filter(function (t) {
          return (lex.tech && lex.tech[t] || []).indexOf(it.cat) !== -1;
        }).slice(0, 3)
      });
    });

    // ---- 数字追问 ----
    var metrics = resume.metrics.filter(function (m) {
      return ['%', '倍', 'ms', '秒', 'QPS'].indexOf(m.unit) !== -1;
    }).slice(0, counts.metric);

    metrics.forEach(function (m, i) {
      var tpl = METRIC_TEMPLATES[i % METRIC_TEMPLATES.length];
      result.metric.push({
        type: 'metric',
        q: tpl.replace('{metric}', m.value),
        points: metricScoringPoints(m),
        source: '简历数字：' + m.context,
        raw: m
      });
    });
    if (!result.metric.length) {
      result.metric.push({
        type: 'metric',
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
      years: resume.years.total ? resume.years.total + ' 年' : '这些年',
      jobs: jobCount,
      techCount: resume.techs.length
    };
    HR_TEMPLATES.slice(0, counts.hr).forEach(function (h) {
      result.hr.push({
        type: 'hr',
        q: h.q.replace('{years}', hrVars.years).replace('{jobs}', hrVars.jobs).replace('{techCount}', hrVars.techCount),
        points: hrScoringPoints(h.tag),
        source: 'HR 风险 · ' + h.tag
      });
    });

    return result;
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
    extractTechs: extractTechs,
    extractBusinesses: extractBusinesses,
    extractMetrics: extractMetrics
  };
})(window);
