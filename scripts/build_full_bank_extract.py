"""全量抽取：docs 下所有面试题资料 → 统一题目清单（保留来源关系）。

抽取规则（按资料形态分三类）：
1. 23-面试题库/*.md  —— 已按语义合并过，`## N. 题目` 是合并后的标题，
   其下 `> 被问 X 次｜跨 N 个仓库｜答案 X 字` 与 `> 其他问法：a；b` 记录了原始问法。
2. 00-速成总纲/03-面经原题清单（977题-按分类）.csv —— 结构化原题清单
3. 01-面试真题/*.xlsx —— 原始采集表，一处单元格含多题
4. 其他 md（面试题汇总等）—— 按标题/编号行抽题
"""
from __future__ import annotations

import csv
import json
import re
from pathlib import Path
from typing import Any

DOCS = Path(r'C:\Users\hfhfn\Desktop\llm_interview\docs')
OUT = Path(r'C:\Users\hfhfn\AppData\Local\hermes\cache\scratch\all_questions.json')

records: list[dict[str, Any]] = []


def norm(q: str) -> str:
    """归一化用于判重：去空白、标点、常见问句前缀。"""
    q = (q or '').strip()
    q = re.sub(r'^\s*\d+\s*[、.，)]\s*', '', q)
    q = re.sub(r'(请问|请|简单|详细)?(说|讲|解释|介绍)(一下|讲|说)?', '', q)
    q = re.sub(r'[^\w\u4e00-\u9fff]', '', q)
    return q.lower()


# ---------- 1) 23-面试题库：已合并的题库 ----------
bank_dir = DOCS / '02-知识体系' / 'Agent大模型学习资源' / '23-面试题库'
merged_count = 0
alias_count = 0
for p in sorted(bank_dir.glob('*.md')):
    if p.name.lower() == 'readme.md':
        continue
    text = p.read_text(encoding='utf-8', errors='ignore')
    # 分类取自文件名前缀数字
    cat = p.stem.split('-')[0] if p.stem[:2].isdigit() else ''
    category = re.sub(r'^\d+-', '', p.stem)
    category = re.sub(r'-\d+$', '', category)
    # ## 1. 题目
    for m in re.finditer(r'^##\s+\d+\.\s*(.+)$', text, re.M):
        title = m.group(1).strip()
        # 取到下一个 ## 之前的内容
        start = m.end()
        nxt = text.find('\n## ', start)
        block = text[start: nxt if nxt > 0 else len(text)]
        aliases = []
        asked = 1
        am = re.search(r'被问\s*\*{0,2}(\d+)\*{0,2}\s*次', block)
        if am:
            asked = int(am.group(1))
        alm = re.search(r'其他问法[：:]\s*(.+)', block)
        if alm:
            raw = alm.group(1).strip()
            for a in re.split(r'[；;]', raw):
                a = a.strip().strip('⭐').strip()
                if len(a) >= 6:
                    aliases.append(a)
        records.append({
            'source': 'merged_bank',
            'file': str(p.relative_to(DOCS)),
            'cat': cat,
            'category': category,
            'question': title,
            'aliases': aliases,
            'asked': asked,
            'norm': norm(title),
        })
        merged_count += 1
        alias_count += len(aliases)

print(f'23-面试题库：合并后题目 {merged_count} 道，原始问法 {alias_count} 条')

# ---------- 2) 977 题 CSV ----------
csv_path = DOCS / '00-速成总纲' / '03-面经原题清单（977题-按分类）.csv'
csv_n = 0
if csv_path.exists():
    with csv_path.open(encoding='utf-8-sig', errors='ignore') as fh:
        reader = csv.DictReader(fh)
        # 找题目列
        cols = reader.fieldnames or []
        qcol = next((c for c in cols if c and ('题' in c or 'question' in c.lower())), cols[-1])
        ccol = next((c for c in cols if c and '分类' in c), None)
        for row in reader:
            q = (row.get(qcol) or '').strip()
            if len(q) < 6:
                continue
            records.append({
                'source': 'csv_977',
                'file': csv_path.name,
                'cat': '',
                'category': (row.get(ccol) or '').strip() if ccol else '',
                'question': q,
                'aliases': [],
                'asked': 1,
                'norm': norm(q),
            })
            csv_n += 1
print(f'977 题 CSV：{csv_n} 道')

# ---------- 3) 01-面试真题 Excel ----------
xl_n = 0
try:
    import openpyxl
    xl_dir = DOCS / '01-面试真题'
    TEXT_COLS = {
        'AI大模型就业资料（面试题）.xlsx': '面试题',
        '南京AI3期-面试题汇总.xlsx': '题目',
        '历史汇总面试题.xlsx': '纯面试题清单',
        '成都AI大模型3期资料.xlsx': '面试题目',
    }
    for f in sorted(xl_dir.glob('*.xlsx')):
        wb = openpyxl.load_workbook(f, read_only=True, data_only=True)
        for ws in wb.worksheets:
            rows = list(ws.iter_rows(values_only=True))
            if len(rows) < 2:
                continue
            header = [str(c or '').strip() for c in rows[0]]
            want = TEXT_COLS.get(f.name, '')
            idx = next((i for i, h in enumerate(header) if want and want in h), None)
            if idx is None:
                continue
            for r in rows[1:]:
                if idx >= len(r) or not isinstance(r[idx], str):
                    continue
                for line in re.split(r'\n|\r', r[idx]):
                    line = re.sub(r'^\s*\d+\s*[、.，)]\s*', '', line).strip()
                    if len(line) < 6:
                        continue
                    records.append({
                        'source': 'excel_raw',
                        'file': f.name,
                        'cat': '',
                        'category': '',
                        'question': line,
                        'aliases': [],
                        'asked': 1,
                        'norm': norm(line),
                    })
                    xl_n += 1
        wb.close()
except Exception as exc:  # noqa: BLE001
    print('Excel 抽取失败:', exc)
print(f'01-面试真题 Excel：{xl_n} 道')

# ---------- 4) 其他 md（面试题汇总等）----------
other_n = 0
OTHER_PAT = re.compile(r'^(?:#{2,4}\s*)?(?:\d+[.、]\s*|Q\d*[:：]\s*|题目[:：]\s*)(.+[？?].*)$', re.M)
SKIP_DIRS = {'23-面试题库', 'images', 'assets', '.git'}
for p in sorted(DOCS.rglob('*.md')):
    rel = str(p.relative_to(DOCS))
    if any(s in rel for s in SKIP_DIRS):
        continue
    if '面试题' not in rel and '面经' not in rel and '八股' not in rel:
        continue
    text = p.read_text(encoding='utf-8', errors='ignore')
    for m in OTHER_PAT.finditer(text):
        q = m.group(1).strip()
        if not (8 <= len(q) <= 200):
            continue
        records.append({
            'source': 'other_md',
            'file': rel,
            'cat': '',
            'category': '',
            'question': q,
            'aliases': [],
            'asked': 1,
            'norm': norm(q),
        })
        other_n += 1
print(f'其他 md：{other_n} 道')

print(f'\n合计抽取 {len(records)} 条记录')
OUT.write_text(json.dumps(records, ensure_ascii=False), encoding='utf-8')
print('已保存:', OUT)
