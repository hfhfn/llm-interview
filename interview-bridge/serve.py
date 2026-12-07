#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
简历出题器 · 本地 AI 桥接服务

作用：浏览器直接调 cc-switch（127.0.0.1:15721）会被 CORS 拦截，
本服务在中间转发，并补上 CORS 头。

用法：
    python serve.py            # 默认 http://127.0.0.1:8765
    python serve.py --port 9000

启动后，在出题器页面点「AI 润色」即可使用。
"""
import argparse
import json
import os
import sys
import urllib.request
import urllib.error

DEFAULT_UPSTREAM = os.environ.get("CCS_UPSTREAM", "http://127.0.0.1:15721")
# 默认不指定模型：cc-switch 用它的默认路由（响应里 model 为 "auto"）
DEFAULT_MODEL = os.environ.get("CCS_MODEL", "")

ALLOW_ORIGINS = "*"


def cors_headers():
    return {
        "Access-Control-Allow-Origin": ALLOW_ORIGINS,
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, anthropic-version, authorization, x-api-key",
        "Access-Control-Max-Age": "86400",
    }


def read_body(handler):
    length = int(handler.headers.get("Content-Length") or 0)
    if not length:
        return b""
    return handler.rfile.read(length)


def proxy(handler, upstream, path):
    body = read_body(handler)
    url = upstream.rstrip("/") + path

    req = urllib.request.Request(url, data=body, method="POST")
    req.add_header("Content-Type", "application/json")
    av = handler.headers.get("anthropic-version")
    if av:
        req.add_header("anthropic-version", av)
    else:
        req.add_header("anthropic-version", "2023-06-01")

    try:
        with urllib.request.urlopen(req, timeout=120) as resp:
            data = resp.read()
            status = resp.status
    except urllib.error.HTTPError as e:
        data = e.read()
        status = e.code
    except Exception as e:
        data = json.dumps(
            {"error": {"type": "bridge_error", "message": str(e)}}
        ).encode("utf-8")
        status = 502

    handler.send_response(status)
    for k, v in cors_headers().items():
        handler.send_header(k, v)
    handler.send_header("Content-Type", "application/json; charset=utf-8")
    handler.send_header("Content-Length", str(len(data)))
    handler.end_headers()
    handler.wfile.write(data)


def make_handler(upstream):
    from http.server import BaseHTTPRequestHandler

    class Handler(BaseHTTPRequestHandler):
        def _cors_preflight(self):
            self.send_response(204)
            for k, v in cors_headers().items():
                self.send_header(k, v)
            self.send_header("Content-Length", "0")
            self.end_headers()

        def do_OPTIONS(self):
            self._cors_preflight()

        def do_POST(self):
            if self.path.startswith("/v1/messages"):
                proxy(self, upstream, self.path)
            elif self.path.startswith("/health"):
                data = b'{"ok":true}'
                self.send_response(200)
                for k, v in cors_headers().items():
                    self.send_header(k, v)
                self.send_header("Content-Type", "application/json")
                self.send_header("Content-Length", str(len(data)))
                self.end_headers()
                self.wfile.write(data)
            else:
                self.send_error(404, "only /v1/messages and /health")

        def do_GET(self):
            if self.path.startswith("/health"):
                data = json.dumps({"ok": True, "upstream": upstream}).encode("utf-8")
                self.send_response(200)
                for k, v in cors_headers().items():
                    self.send_header(k, v)
                self.send_header("Content-Type", "application/json")
                self.send_header("Content-Length", str(len(data)))
                self.end_headers()
                self.wfile.write(data)
            else:
                self.send_error(404)

        def log_message(self, fmt, *args):
            sys.stderr.write("[bridge] " + (fmt % args) + "\n")

    return Handler


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--port", type=int, default=8765)
    ap.add_argument("--upstream", default=DEFAULT_UPSTREAM)
    args = ap.parse_args()

    from http.server import ThreadingHTTPServer

    server = ThreadingHTTPServer(("127.0.0.1", args.port), make_handler(args.upstream))
    print("AI 桥接服务已启动")
    print("  本地地址: http://127.0.0.1:%d" % args.port)
    print("  上游 cc-switch: %s" % args.upstream)
    print("  模型: %s" % (DEFAULT_MODEL or "跟随 cc-switch 默认（auto）"))
    print("  Ctrl+C 停止")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\n已停止")


if __name__ == "__main__":
    main()
