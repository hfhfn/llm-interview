"""全题库 v4：收紧合并规则，避免把「同类话题」误并为「同一道题」。

v3 的问题（实测）：
  「Agent上下文溢出怎么解决」这一组把 27 种不同问题并了进来，包括
  「Code Agent 怎么设计」「DDD 领域边界」—— 它们只管「提到 Agent」就当同题。

正确标准：**问的是同一件事**，判据要同时满足
  1. 技术术语集合高度重合（Jaccard >= 0.75，或共享 >= 3 个术语）
  2. 核心意图词一致（都问「区别」/ 都问「怎么实现」/ 都问「是什么」）
否则只算「同话题」，不合并。

意图分类：
  what   —— 是什么/原理/介绍
  how    —— 怎么做/如何实现/方案
  compare—— 区别/对比/优缺点
  why    —— 为什么
  exp    —— 经验/项目/踩坑
  other  —— 其他
"""
from __future__ import annotations

import csv
import json
import re
from collections import Counter
from pathlib import Path

SRC = Path(r'C:\Users\hfhfn\AppData\Local\hermes\cache\scratch\all_questions.json')
CSV_PATH = Path(r'C:\Users\hfhfn\Desktop\llm_interview\docs\00-速成总纲\03-面经原题清单（977题-按分类）.csv')
OUT = Path(r'C:\Users\hfhfn\AppData\Local\hermes\cache\scratch\merged_bank.json')

CATEGORIES = {
    'A': '大模型基础与架构', 'B': '提示词与上下文工程', 'C': 'RAG与知识库',
    'D': 'Agent核心与编排', 'E': '工具调用·MCP·Skill·AI编程', 'F': '多智能体',
    'G': '微调与训练', 'H': '推理部署与成本', 'I': '评估与可观测',
    'J': '工程化与系统设计', 'K': '多模态与文档智能', 'L': '项目深挖与业务交付',
    'M': 'HR与求职', 'N': '追问碎片/其他',
}
BANK_DIR_TO_CAT = {
    '大模型基础': 'A', '提示词与上下文工程': 'B', 'RAG与检索增强': 'C',
    'Agent核心原理': 'D', 'Agent工程化': 'J', '工具调用与MCP': 'E',
    '多智能体系统': 'F', '框架与开发平台': 'J', 'AI编程与CodingAgent': 'E',
    '微调与训练': 'G', '推理部署与成本': 'H', '评估与可观测': 'I',
    '系统设计': 'J', '多模态与生成模型': 'K', '实战项目与案例': 'L',
    '求职与面试策略': 'M', '机器学习与深度学习基础': 'A',
    '编程与计算机基础': 'A', '手撕代码与算法': 'N', '行业趋势与前沿': 'N',
    '术语与速查': 'N',
}

STOP = set()

# 技术术语：英文缩写 + 中文技术名词（白名单，避免「Agent」这种泛词单独决定合并）
# 注意：agent / llm / 大模型 这类泛词**不作为**判定同题的依据，
# 否则所有 Agent 相关题都会被并成一组。
GENERIC_TERMS = {
    'agent', 'agents', 'llm', 'llms', 'ai', 'model', 'models', 'rag',
    '大模型', '模型', '智能体', '应用', '系统', '项目', '问题', '方法',
    '技术', '方案', '设计', '实现', '优化', '面试', '问题',
}

CN_TECH_HINTS = (
    '注意力', '多头', '嵌入', '检索', '召回', '重排', '分块', '切片', '微调', '蒸馏',
    '量化', '推理', '部署', '并发', '缓存', '限流', '熔断', '评测', '评估', '幻觉',
    '记忆', '编排', '规划', '工具调用', '上下文', '提示词', '向量', '索引', '切分',
    '知识图谱', '强化学习', '对齐', '采样', '并行', '显存', '对齐', '打标', '拒答',
    '多轮', '流式', '鉴权', '权限', '幻觉', '重排', '召回率', '命中率',
)

INTENT_PATTERNS = [
    ('compare', r'区别|差异|对比|不同|优缺点|哪个好|怎么选|vs\b|相比'),
    ('how', r'怎么(做|实现|设计|解决)|如何(做|实现|设计|解决)|方案|思路|落地|搭建|实现'),
    ('why', r'为什么|为何|原因'),
    ('what', r'是什么|什么是|原理|概念|含义|介绍|解释'),
    ('exp', r'你们|你(做过|用过|项目)|遇到|踩坑|实际|经验|上线'),
]


def norm(q: str) -> str:
    q = (q or '').strip().lower()
    q = re.sub(r'^\s*\d+\s*[、.，):：]\s*', '', q)
    q = re.sub(r'⭐+|必考|高频|（.*?）|\(.*?\)', '', q)
    return re.sub(r'[^\w\u4e00-\u9fff]', '', q)


def tech_terms(q: str) -> set[str]:
    low = (q or '').lower()
    out = set(re.findall(r'[a-z][a-z0-9_+#.\-]{1,}', low))
    for hint in CN_TECH_HINTS:
        if hint in low:
            out.add(hint)
    return {t for t in out if len(t) >= 2 and t not in GENERIC_TERMS}


def intent_of(q: str) -> str:
    low = (q or '').lower()
    for name, pat in INTENT_PATTERNS:
        if re.search(pat, low):
            return name
    return 'other'


KEYWORD_CAT = [
    ('M', r'自我介绍|薪资|离职|职业规划|优缺点|期望|加班|学历|到岗|为什么想|上家公司'),
    ('C', r'\brag\b|检索|向量|召回|分块|chunk|rerank|知识库|切片|embedding'),
    ('E', r'\bmcp\b|function call|工具调用|tool use|ai ?codi|claude ?code'),
    ('F', r'多智能体|multi.?agent|多agent|supervisor|a2a'),
    ('G', r'微调|lora|qlora|sft|dpo|rlhf|蒸馏|显存|过拟合|损失函数'),
    ('H', r'vllm|推理|部署|量化|并行|吞吐|延迟|并发|限流'),
    ('D', r'\bagent\b|智能体|编排|langgraph|langchain|react|规划|记忆'),
    ('B', r'prompt|提示词|上下文|context|harness|注入'),
    ('I', r'评估|评测|指标|ragas|benchmark|准确率|监控|可观测'),
    ('K', r'多模态|视觉|图像|ocr|视频|文档解析|pdf'),
    ('L', r'项目|业务|上线|交付|客户|复盘'),
    ('J', r'架构|系统设计|微服务|docker|k8s|数据库|redis'),
]


def guess_cat(text: str) -> str:
    low = (text or '').lower()
    for cat, pat in KEYWORD_CAT:
        if re.search(pat, low):
            return cat
    return 'N'


csv_cat, csv_company = {}, {}
with CSV_PATH.open(encoding='utf-8-sig', errors='ignore') as fh:
    for row in csv.DictReader(fh):
        q = (row.get('题目') or '').strip()
        c = (row.get('分类') or '').strip()
        if not q or not c or c[0] not in CATEGORIES:
            continue
        k = norm(q)
        if k:
            csv_cat[k] = c[0]
            comp = (row.get('公司') or '').strip()
            if comp:
                csv_company[k] = comp
print(f'CSV 分类字典 {len(csv_cat)} 条')

recs = json.loads(SRC.read_text(encoding='utf-8'))
entries = []
for r in recs:
    forms = [r['question']] + list(r.get('aliases') or [])
    cat = ''
    if r['source'] == 'csv_977':
        c = (r.get('category') or '').strip()
        cat = c[0] if c and c[0].isalpha() else ''
    elif r['source'] == 'merged_bank':
        cat = BANK_DIR_TO_CAT.get(r.get('category', ''), '')
        if not cat:
            cat = BANK_DIR_TO_CAT.get((r.get('category') or '').split('-')[0], '')
    if cat not in CATEGORIES:
        cat = csv_cat.get(norm(r['question']), '')
    if cat not in CATEGORIES:
        cat = guess_cat(r['question'])
    entries.append({
        'cat': cat,
        'source': r['source'],
        'file': r['file'],
        'question': r['question'],
        'forms': forms,
        'weight': max(1, int(r.get('asked') or 1)),
        'tech': tech_terms(r['question']),
        'intent': intent_of(r['question']),
        'norm': norm(r['question']),
    })
print(f'原始记录 {len(entries)} 条')

groups: list[dict] = []
norm_index: dict[str, int] = {}
tech_index: dict[str, set[int]] = {}

for e in entries:
    hit = None

    # 1) 归一化完全一致
    if e['norm'] and e['norm'] in norm_index:
        hit = norm_index[e['norm']]

    # 2) 子串包含（长度比 >= 0.92，非常保守）
    if hit is None and len(e['norm']) >= 12:
        for k, gi in norm_index.items():
            if len(k) < 12:
                continue
            short, long_ = (e['norm'], k) if len(e['norm']) <= len(k) else (k, e['norm'])
            if short in long_ and len(short) / len(long_) >= 0.92:
                hit = gi
                break

    # 3) 技术术语 + 意图双重一致
    if hit is None and len(e['tech']) >= 2:
        cand: set[int] = set()
        for t in e['tech']:
            cand |= tech_index.get(t, set())
        best_j, best_g = 0.0, None
        for gi in cand:
            g = groups[gi]
            gt = g.get('tech') or set()
            if not gt:
                continue
            inter = len(e['tech'] & gt)
            if inter < 2:
                continue
            j = inter / len(e['tech'] | gt)
            # 意图必须一致（other 视为兼容，避免漏合）
            same_intent = (
                e['intent'] == g['intent']
                or e['intent'] == 'other'
                or g['intent'] == 'other'
            )
            if not same_intent:
                continue
            strict = j >= 0.75 or (inter >= 3 and j >= 0.65)
            if strict and j > best_j:
                best_j, best_g = j, gi
        hit = best_g

    if hit is None:
        gi = len(groups)
        groups.append({
            'category': e['cat'],
            'representative': e['question'],
            'forms': list(dict.fromkeys(e['forms'])),
            'sources': [e['source']],
            'files': [e['file']],
            'weight': e['weight'],
            'raw_count': 1,
            'tech': set(e['tech']),
            'intent': e['intent'],
            'companies': [],
        })
        if e['norm']:
            norm_index.setdefault(e['norm'], gi)
        for t in e['tech']:
            tech_index.setdefault(t, set()).add(gi)
        continue

    g = groups[hit]
    g['forms'] = list(dict.fromkeys(g['forms'] + e['forms']))
    g['sources'] = list(dict.fromkeys(g['sources'] + [e['source']]))
    g['files'] = list(dict.fromkeys(g['files'] + [e['file']]))
    g['weight'] += e['weight']
    g['raw_count'] += 1
    if not g['category'] and e['cat']:
        g['category'] = e['cat']
    g['tech'] |= e['tech']
    if g['intent'] == 'other':
        g['intent'] = e['intent']
    cands = [f for f in g['forms'] if 8 <= len(f) <= 80]
    if cands:
        g['representative'] = min(cands, key=len)
    if e['norm']:
        norm_index.setdefault(e['norm'], hit)
    for t in e['tech']:
        tech_index.setdefault(t, set()).add(hit)

for g in groups:
    comps = []
    for f in g['forms']:
        c = csv_company.get(norm(f))
        if c and c not in comps:
            comps.append(c)
    g['companies'] = comps[:8]
    g['tech'] = sorted(g['tech'])

print(f'合并后 {len(groups)} 组，合并率 {100*(1-len(groups)/len(entries)):.1f}%')

cat_weight, cat_groups = Counter(), Counter()
for g in groups:
    c = g['category'] if g['category'] in CATEGORIES else 'N'
    cat_weight[c] += g['weight']
    cat_groups[c] += 1

total = sum(cat_weight.values())
print(f'\n=== 全题库分类占比（原始题量 {total}）===')
print(f'{"类":4}{"名称":26}{"原始题量":>9}{"占比":>8}{"合并后":>8}')
for c in sorted(CATEGORIES, key=lambda x: -cat_weight[x]):
    print(f'{c:4}{CATEGORIES[c]:26}{cat_weight[c]:>9}{cat_weight[c]*100/total:>7.1f}%{cat_groups[c]:>8}')

OUT.write_text(json.dumps({
    'categories': CATEGORIES,
    'total_raw': len(entries),
    'total_groups': len(groups),
    'category_weight': {CATEGORIES[k]: v for k, v in cat_weight.most_common()},
    'category_groups': {CATEGORIES[k]: v for k, v in cat_groups.most_common()},
    'groups': groups,
}, ensure_ascii=False), encoding='utf-8')
print(f'\n已保存 {OUT}')
