"""生成交付物：全题库 Markdown（合并后题目 + 原有问法 + 来源）与分类占比报告。"""
import json
from collections import Counter
from pathlib import Path

SRC = Path(r'C:\Users\hfhfn\AppData\Local\hermes\cache\scratch\merged_bank.json')
OUT_DIR = Path(r'C:\Users\hfhfn\Desktop\llm_interview\docs\00-速成总纲')

d = json.loads(SRC.read_text(encoding='utf-8'))
groups = d['groups']
cats = d['categories']
cw = d['category_weight']
cg = d['category_groups']
total_raw = d['total_raw']
total_weight = sum(cw.values())

SOURCE_LABEL = {
    'merged_bank': '23-面试题库（多仓库合并）',
    'csv_977': '面经原题清单 977',
    'excel_raw': '01-面试真题采集表',
    'other_md': '其他面试题文档',
}

# ---------- 1. 分类占比报告 ----------
lines = [
    '# 全题库统计与分类占比',
    '',
    f'> 覆盖 `docs/` 下全部面试题资料：自动生成 {len(groups):,} 道去重题目，'
    f'对应原始题目 {total_weight:,} 次（含重复问法加权）。',
    '',
    '## 一、数据来源',
    '',
    '| 来源 | 说明 |',
    '|---|---|',
    '| 23-面试题库（144 篇） | 9 个开源仓库抽取后按语义合并，带「被问次数」「其他问法」 |',
    '| 面经原题清单 977 | 4 份 Excel 清洗后的分类清单，带公司名 |',
    '| 01-面试真题采集表 | 原始采集，含公司/日期/岗位/薪资/复盘 |',
    '| 其他面试题文档 | 知识体系、专题深挖里的问答体文档 |',
    '',
    '## 二、分类占比（按原始题量）',
    '',
    '占比口径：**原始题目出现次数**，不是去重后的题目数。同一道题在不同资料里'
    '被问了 3 次，就算 3 次。这个口径反映「面试里真正被问到的频次」。',
    '',
    '| 类 | 分类 | 原始题量 | 占比 | 去重后题目数 |',
    '|---|---|---:|---:|---:|',
]
for name, w in cw.items():
    code = next((k for k, v in cats.items() if v == name), '')
    pct = w * 100 / total_weight
    bar = '█' * max(1, round(pct / 1.5))
    lines.append(f'| {code} | {name} | {w:,} | {pct:.1f}% | {cg.get(name, 0):,} |')
lines.append(f'| | **合计** | **{total_weight:,}** | **100%** | **{len(groups):,}** |')
lines.append('')

lines += [
    '## 三、占比图（按原始题量）',
    '',
    '```',
]
for name, w in cw.items():
    code = next((k for k, v in cats.items() if v == name), '')
    pct = w * 100 / total_weight
    bar = '█' * max(1, round(pct / 1.2))
    lines.append(f'{code} {name[:16]:<18}{bar} {pct:5.1f}%')
lines += ['```', '']

# ---------- 2. 全题库明细 ----------
detail = [
    '# 全题库明细（合并后）',
    '',
    f'> {len(groups):,} 道去重题目。每组保留全部原始问法与来源，可直接回溯。',
    '',
    '> 合并规则：技术术语高度重合（Jaccard ≥ 0.66）或题面高度相似时归为同一题；'
    '仅措辞不同、问的事情相同的会合并，问不同事情的保持独立。',
    '',
]
by_cat: dict[str, list] = {}
for g in groups:
    code = g['category'] if g['category'] in cats else 'N'
    by_cat.setdefault(code, []).append(g)

for code in sorted(cats):
    items = by_cat.get(code, [])
    if not items:
        continue
    items.sort(key=lambda x: -x['weight'])
    detail.append(f'## {code} {cats[code]}（{len(items):,} 题）')
    detail.append('')
    for i, g in enumerate(items, 1):
        asked = g['weight']
        srcs = '、'.join(SOURCE_LABEL.get(s, s) for s in g['sources'])
        q = g['representative'].replace('\n', ' ').strip()
        detail.append(f'**{i}. {q}**')
        meta = f'被问 {asked} 次｜来源：{srcs}'
        if g.get('companies'):
            meta += f'｜公司：{"、".join(g["companies"][:4])}'
        detail.append(f'> {meta}')
        others = [f for f in g['forms'] if f != g['representative']]
        if others:
            shown = '；'.join(o.replace('\n', ' ').strip()[:60] for o in others[:5])
            more = f'（另有 {len(others) - 5} 种问法）' if len(others) > 5 else ''
            detail.append(f'> 其他问法：{shown}{more}')
        detail.append('')

OUT_DIR.mkdir(parents=True, exist_ok=True)
p1 = OUT_DIR / '04-全题库统计与分类占比.md'
p2 = OUT_DIR / '05-全题库明细（合并版）.md'
p1.write_text('\n'.join(lines), encoding='utf-8')
p2.write_text('\n'.join(detail), encoding='utf-8')
print('已生成:')
print(f'  {p1}  ({p1.stat().st_size/1024:.0f} KB)')
print(f'  {p2}  ({p2.stat().st_size/1024:.0f} KB)')
