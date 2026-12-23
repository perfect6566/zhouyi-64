/* 周易六十四卦 · 易理精解 — 独立版（零依赖，纯 vanilla JS）
 * 数据源：data/hexagrams.json（64 卦：卦辞、彖传、象传、六爻爻辞/小象/白话解读、整体义理）
 */
"use strict";

const DATA_URL = "data/hexagrams.json";
const POS_NAMES = ["初", "二", "三", "四", "五", "上"];
const MAX_SEQ = 64;

// ---------- state ----------
let DATA = null;
let current = Number(localStorage.getItem("iching.seq") || "1");
let showGrid = false;

// ---------- helpers ----------
function labelOf(index, yang) {
  const v = yang ? "九" : "六";
  if (index === 0) return "初" + v;
  if (index === 5) return "上" + v;
  return v + POS_NAMES[index];
}

function complement(binary) {
  return binary.split("").map((c) => (c === "1" ? "0" : "1")).join("");
}
function reverse(binary) {
  return binary.split("").reverse().join("");
}
function huGua(binary) {
  // 互卦：二至四爻为下卦，三至五爻为上卦
  return binary[1] + binary[2] + binary[3] + binary[2] + binary[3] + binary[4];
}
function guaSymbol(seq) {
  return String.fromCharCode(0x4dc0 + seq - 1);
}

// 去掉声调与空白，便于用户用普通键盘输入拼音（如 tai、ji ji）
function stripTones(str) {
  return String(str)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, "")
    .toLowerCase();
}

function pinyinKeys(gua) {
  const raw = String(gua.pinyin || "").toLowerCase();
  const plain = stripTones(raw);
  const keys = [plain];
  if (/[üǖǘǚǜ]/.test(raw)) keys.push(plain.replace(/u/g, "v")); // lǚ 同时支持 lu / lv
  return keys;
}

// 返回 { seq } | { matches: gua[] } | { empty: true } | { none: true }
function findGua(q) {
  const s = String(q || "").trim();
  if (!s) return { empty: true };
  if (/^\d{1,2}$/.test(s)) {
    const n = Number(s);
    return n >= 1 && n <= MAX_SEQ ? { seq: n } : { none: true };
  }
  if (/^[01]{6}$/.test(s)) {
    const g = DATA.find((x) => x.binary === s);
    return g ? { seq: g.seq } : { none: true };
  }
  const code = s.codePointAt(0);
  if (code >= 0x4dc0 && code <= 0x4dff) {
    const n = code - 0x4dc0 + 1;
    return n >= 1 && n <= MAX_SEQ ? { seq: n } : { none: true };
  }
  const exact = DATA.find((x) => x.name === s || x.fullName === s);
  if (exact) return { seq: exact.seq };

  const byName = DATA.filter((x) => x.fullName.includes(s));
  if (byName.length === 1) return { seq: byName[0].seq };
  if (byName.length > 1) return { matches: byName };

  const pq = stripTones(s);
  const byPinyin = DATA.filter((x) =>
    pinyinKeys(x).some((k) => k === pq || k.startsWith(pq))
  );
  if (byPinyin.length === 1) return { seq: byPinyin[0].seq };
  if (byPinyin.length > 1) return { matches: byPinyin };
  return { none: true };
}

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[c]));
}

function seqFromHash() {
  const m = /^#(\d{1,2})$/.exec(location.hash || "");
  if (!m) return null;
  const n = Number(m[1]);
  return n >= 1 && n <= MAX_SEQ ? n : null;
}

function setHash(n) {
  const h = "#" + n;
  if (location.hash === h) return;
  try {
    history.replaceState(null, "", h);
  } catch (e) {
    location.hash = h;
  }
}

// ---------- actions ----------
function goto(n) {
  if (n < 1) n = MAX_SEQ;
  if (n > MAX_SEQ) n = 1;
  current = n;
  localStorage.setItem("iching.seq", String(n));
  setHash(n);
  render();
}

function matchLinksHTML(matches) {
  return matches
    .map((g) => '<a class="rel-link" href="#' + g.seq + '">' + esc(g.name) + "（" + g.seq + "）</a>")
    .join(" ");
}

function doSearch() {
  if (!DATA) return;
  const q = document.getElementById("q").value;
  const view = document.getElementById("view");
  const r = findGua(q);
  if (r.empty) {
    view.innerHTML =
      '<div class="notice">请输入卦名（如：泰、既济）、拼音（如：tai、ji ji）、卦序（1–64）、卦符（䷀）或六爻二进制（如 111111）。</div>' +
      renderCard();
    return;
  }
  if (r.matches) {
    view.innerHTML =
      '<div class="notice">「' + esc(q) + "」匹配到多卦，请选择：" + matchLinksHTML(r.matches) + "</div>" +
      renderCard();
    return;
  }
  if (r.none) {
    view.innerHTML =
      '<div class="notice">未找到与「' + esc(q) + '」对应的卦。可输入卦名（如：泰、既济）、拼音（如：tai）、卦序（1–64）、卦符（䷀）或六爻二进制（如 111111）。</div>' +
      renderCard();
    return;
  }
  goto(r.seq);
}

function randomGua() {
  goto(1 + Math.floor(Math.random() * MAX_SEQ));
}

function toggleGrid() {
  showGrid = !showGrid;
  render();
}

function onEnter(e) {
  if (e.key === "Enter") doSearch();
}

// ---------- render ----------
function diagramHTML(gua) {
  const bits = gua.binary.split("");
  let html = "";
  for (let i = 5; i >= 0; i--) {
    const yang = bits[i] === "1";
    html +=
      '<div class="bar-row">' +
      '<span class="bar-pos">' + POS_NAMES[i] + "</span>" +
      (yang
        ? '<div class="bar yang"></div>'
        : '<div class="bar yin"><span></span><span></span></div>') +
      '<span class="bar-yao">' + labelOf(i, yang) + "</span>" +
      "</div>";
  }
  return '<div class="diagram">' + html + "</div>";
}

function relHTML(gua) {
  const byBin = new Map(DATA.map((g) => [g.binary, g]));
  const opp = byBin.get(complement(gua.binary));
  const revG = byBin.get(reverse(gua.binary));
  const hu = byBin.get(huGua(gua.binary));
  const link = (g, extra) =>
    g
      ? '<a class="rel-link" href="#' + g.seq + '">' + esc(g.fullName) + "（" + g.seq + "）" + extra + "</a>"
      : "<span>—</span>";
  return (
    '<div class="rel">' +
    '<div class="rel-row"><span>错卦（旁通）：</span>' + (opp ? link(opp, "") : "<span>—</span>") + "</div>" +
    '<div class="rel-row"><span>综卦（覆卦）：</span>' +
      (revG && revG.seq === gua.seq ? "<span>" + esc(gua.fullName) + "（自综）</span>" : link(revG, "")) + "</div>" +
    '<div class="rel-row"><span>互卦（卦中卦）：</span>' + (hu ? link(hu, "") : "<span>—</span>") + "</div>" +
    "</div>"
  );
}

function renderCard() {
  const gua = DATA.find((g) => g.seq === current);
  if (!gua) return '<div class="error">未找到第 ' + esc(current) + " 卦。</div>";

  const lines = gua.lines
    .map((ln, i) => {
      const cls = ln.yang ? "yang" : "yin";
      return (
        '<div class="line">' +
        '<div class="line-head">' +
        '<span class="line-label ' + cls + '">' + esc(ln.label || labelOf(i, ln.yang)) + "</span>" +
        '<span class="line-text">' + esc(ln.text) + "</span>" +
        "</div>" +
        (ln.note ? '<p class="line-note">' + esc(ln.note) + "</p>" : "") +
        (ln.xiang ? '<p class="line-xiang">' + esc(ln.xiang) + "</p>" : "") +
        (ln.xiangNote ? '<p class="line-xiang-plain"><b>小象解析：</b>' + esc(ln.xiangNote) + "</p>" : "") +
        "</div>"
      );
    })
    .join("");

  return (
    '<div class="card">' +
    '<div class="gua-head">' +
    '<div class="gua-symbol">' + guaSymbol(gua.seq) + "</div>" +
    '<div class="gua-meta">' +
    '<div class="gua-name-row"><span class="gua-name">' + esc(gua.name) + '</span><span class="gua-seq">第 ' + gua.seq + " 卦</span></div>" +
    '<div class="gua-fullname">' + esc(gua.fullName) + "（" + esc(gua.lower) + "下" + esc(gua.upper) + "上）</div>" +
    '<div class="gua-pinyin">' + esc(gua.pinyin) + "</div>" +
    "</div></div>" +
    '<div class="gua-body">' + diagramHTML(gua) + relHTML(gua) + "</div>" +
    '<section class="block"><h3 class="block-title">卦辞</h3><p class="jingwen">' + esc(gua.judgment) + "</p>" +
      (gua.judgmentNote ? '<p class="jingwen-plain"><b>白话解析：</b>' + esc(gua.judgmentNote) + "</p>" : "") +
      "</section>" +
    '<section class="block"><h3 class="block-title">彖传</h3><p class="jingwen muted">' + esc(gua.tuan) + "</p>" +
      (gua.tuanNote ? '<p class="jingwen-plain"><b>白话解析：</b>' + esc(gua.tuanNote) + "</p>" : "") +
      "</section>" +
    '<section class="block"><h3 class="block-title">象曰（大象）</h3><p class="jingwen muted">' + esc(gua.xiang) + "</p>" +
      (gua.xiangNote ? '<p class="jingwen-plain"><b>白话解析：</b>' + esc(gua.xiangNote) + "</p>" : "") +
      "</section>" +
    '<section class="reading"><h3 class="block-title">整体义理与启示</h3><p>' + esc(gua.reading) + "</p></section>" +
    '<section class="block"><h3 class="block-title">六爻详解</h3><div class="lines">' + lines + "</div></section>" +
    (gua.summary
      ? '<section class="summary"><h3 class="block-title">总结 · 道家视角</h3><p>' + esc(gua.summary) + "</p></section>"
      : "") +
    "</div>"
  );
}

function renderGrid() {
  if (!showGrid || !DATA) return "";
  return (
    '<div class="grid">' +
    DATA.map((g) => {
      const label = "第 " + g.seq + " 卦 " + g.fullName;
      return (
        '<button type="button" class="cell' + (g.seq === current ? " current" : "") +
        '" onclick="goto(' + g.seq + ')" title="' + esc(g.fullName) + '" aria-label="' + esc(label) + '">' +
        "<b>" + esc(g.name) + "</b><span>" + g.seq + "</span></button>"
      );
    }).join("") +
    "</div>"
  );
}

function render() {
  const view = document.getElementById("view");
  if (!DATA) return;
  view.innerHTML =
    '<div class="toolbar">' +
    '<button type="button" onclick="goto(' + (current - 1) + ')">← 上一卦</button>' +
    '<button type="button" onclick="goto(' + (current + 1) + ')">下一卦 →</button>' +
    '<button type="button" onclick="randomGua()">⚄ 随机翻一卦</button>' +
    '<button type="button" onclick="toggleGrid()">' + (showGrid ? "收起卦图" : "六十四卦图") + "</button>" +
    "</div>" +
    renderCard() +
    renderGrid();
  const gua = DATA.find((g) => g.seq === current);
  if (gua) document.title = gua.name + " · 第 " + gua.seq + " 卦 — 周易六十四卦 · 易理精解";
}

// ---------- boot ----------
fetch(DATA_URL)
  .then((res) => {
    if (!res.ok) throw new Error("HTTP " + res.status);
    return res.json();
  })
  .then((list) => {
    if (!Array.isArray(list) || list.length !== 64) throw new Error("数据文件异常");
    DATA = list;
    const hashSeq = seqFromHash();
    const saved = Number(localStorage.getItem("iching.seq") || "1");
    current = hashSeq !== null ? hashSeq : saved >= 1 && saved <= MAX_SEQ ? saved : 1;
    if (hashSeq !== null) localStorage.setItem("iching.seq", String(current));
    render();
  })
  .catch((err) => {
    document.getElementById("view").innerHTML =
      '<div class="error">数据加载失败：' + esc((err && err.message) || String(err)) +
      "。若你是直接双击打开的 index.html（file:// 协议），浏览器会禁止读取本地 JSON；" +
      '请改用本地静态服务器（如 <code>python -m http.server</code>）或部署到 GitHub Pages 后访问。</div>';
  });

document.getElementById("q").addEventListener("keydown", onEnter);

window.addEventListener("hashchange", () => {
  const n = seqFromHash();
  if (n !== null && DATA && n !== current) {
    current = n;
    localStorage.setItem("iching.seq", String(n));
    render();
  }
});
