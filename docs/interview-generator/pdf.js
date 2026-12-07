/**
 * PDF 文本提取（本地解析，不依赖网络）
 * 优先用 pdf.js；如果不可用，给出明确提示。
 */
(function (global) {
  'use strict';

  function loadPdfJs() {
    if (global.pdfjsLib) return Promise.resolve(global.pdfjsLib);
    return new Promise(function (resolve, reject) {
      var srcs = [
        'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js'
      ];
      var i = 0;
      function tryNext() {
        if (i >= srcs.length) { reject(new Error('pdf.js 加载失败')); return; }
        var s = document.createElement('script');
        s.src = srcs[i++];
        s.onload = function () {
          if (global.pdfjsLib) {
            global.pdfjsLib.GlobalWorkerOptions.workerSrc =
              'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
            resolve(global.pdfjsLib);
          } else { tryNext(); }
        };
        s.onerror = tryNext;
        document.head.appendChild(s);
      }
      tryNext();
    });
  }

  /** 提取 PDF 全部文本 */
  function extractPdf(file) {
    return loadPdfJs().then(function (pdfjs) {
      return file.arrayBuffer().then(function (buf) {
        return pdfjs.getDocument({ data: buf }).promise;
      }).then(function (doc) {
        var pages = [];
        var chain = Promise.resolve();
        for (var p = 1; p <= doc.numPages; p++) {
          (function (pageNum) {
            chain = chain.then(function () {
              return doc.getPage(pageNum).then(function (page) {
                return page.getTextContent();
              }).then(function (content) {
                // 按 y 坐标重组行，避免文字顺序错乱
                var items = content.items.filter(function (it) { return it.str && it.str.trim(); });
                items.sort(function (a, b) {
                  var ya = a.transform[5], yb = b.transform[5];
                  if (Math.abs(ya - yb) > 3) return yb - ya;
                  return a.transform[4] - b.transform[4];
                });
                var lines = [];
                var lastY = null;
                var cur = '';
                items.forEach(function (it) {
                  var y = it.transform[5];
                  if (lastY !== null && Math.abs(y - lastY) > 3) {
                    if (cur.trim()) lines.push(cur.trim());
                    cur = '';
                  }
                  cur += it.str;
                  lastY = y;
                });
                if (cur.trim()) lines.push(cur.trim());
                pages.push(lines.join('\n'));
              });
            });
          })(p);
        }
        return chain.then(function () {
          doc.destroy();
          return pages.join('\n');
        });
      });
    });
  }

  /** 提取纯文本文件 */
  function extractText(file) {
    return new Promise(function (resolve, reject) {
      var r = new FileReader();
      r.onload = function () { resolve(String(r.result || '')); };
      r.onerror = function () { reject(new Error('读取文件失败')); };
      r.readAsText(file, 'utf-8');
    });
  }

  global.ResumeExtract = {
    fromFile: function (file) {
      var name = (file.name || '').toLowerCase();
      if (name.endsWith('.pdf')) return extractPdf(file);
      if (name.endsWith('.txt') || name.endsWith('.md')) return extractText(file);
      return Promise.reject(new Error('目前支持 PDF / TXT / MD，请转换后重试'));
    }
  };
})(window);
