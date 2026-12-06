# -*- coding: utf-8 -*-
"""构建后清理失效的相对链接：指向不存在文件的 <a> 转为纯文本。"""
import os
import re
import urllib.parse


def _target_exists(site_dir, page_rel, href):
    target = href.split("#")[0].split("?")[0]
    if not target:
        return True
    base = os.path.dirname(os.path.join(site_dir, page_rel))
    t = os.path.normpath(os.path.join(base, urllib.parse.unquote(target)))
    if os.path.exists(t):
        return True
    if os.path.isdir(t) and os.path.exists(os.path.join(t, "index.html")):
        return True
    return False


A_RE = re.compile(r'<a\b([^>]*?)href="([^"]+)"([^>]*)>(.*?)</a>', re.S)


def on_post_build(config, **kwargs):
    site_dir = config["site_dir"]
    total = 0
    for root, dirs, files in os.walk(site_dir):
        for f in files:
            if not f.endswith(".html"):
                continue
            p = os.path.join(root, f)
            page_rel = os.path.relpath(p, site_dir)
            html = open(p, encoding="utf-8", errors="ignore").read()
            orig = html
            count = [0]

            def fix_a(m):
                attrs, href, attrs2, inner = m.group(1), m.group(2), m.group(3), m.group(4)
                if href.startswith(("http", "mailto:", "tel:", "data:", "#", "//")):
                    return m.group(0)
                if _target_exists(site_dir, page_rel, href):
                    return m.group(0)
                count[0] += 1
                return '<span class="broken-link" title="原链接已失效">%s</span>' % inner

            html = A_RE.sub(fix_a, html)
            if html != orig:
                open(p, "w", encoding="utf-8").write(html)
                total += count[0]
    print("[fix_links] 清理失效链接 %d 处" % total)
