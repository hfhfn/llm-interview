# -*- coding: utf-8 -*-
"""限制搜索索引中每段文本的长度，避免单文件超过托管平台的 25MB 上限。"""
import re

MAX_CHARS = 320   # 每个 section 保留的字符数


def _trim(text):
    if not text:
        return ""
    # 去掉多余空白
    text = re.sub(r"\s+", " ", text).strip()
    if len(text) <= MAX_CHARS:
        return text
    return text[:MAX_CHARS] + " …"


def on_post_build(config, **kwargs):
    import json, os
    idx_path = os.path.join(config["site_dir"], "search", "search_index.json")
    if not os.path.exists(idx_path):
        return
    with open(idx_path, encoding="utf-8") as f:
        data = json.load(f)
    for doc in data.get("docs", []):
        doc["text"] = _trim(doc.get("text", ""))
    with open(idx_path, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, separators=(",", ":"))
