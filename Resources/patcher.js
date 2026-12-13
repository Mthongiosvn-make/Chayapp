/* MTHONGIOSVN Studio — native patcher core (JavaScriptCore) */
(function(global){
'use strict';

/* UTF-8 helpers: JavaScriptCore on iOS does not always expose TextEncoder/TextDecoder. */
function utf8Encode(str) {
  const out = [];
  for (let i = 0; i < str.length; i++) {
    let c = str.charCodeAt(i);
    if (c >= 0xD800 && c <= 0xDBFF && i + 1 < str.length) {
      const c2 = str.charCodeAt(i + 1);
      if (c2 >= 0xDC00 && c2 <= 0xDFFF) {
        c = 0x10000 + ((c - 0xD800) << 10) + (c2 - 0xDC00);
        i++;
      }
    }
    if (c < 0x80) out.push(c);
    else if (c < 0x800) out.push(0xC0 | (c >> 6), 0x80 | (c & 63));
    else if (c < 0x10000) out.push(0xE0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
    else out.push(0xF0 | (c >> 18), 0x80 | ((c >> 12) & 63), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
  }
  return new Uint8Array(out);
}
function utf8Decode(bytes) {
  let out = '';
  for (let i = 0; i < bytes.length;) {
    const b = bytes[i++];
    let c;
    if (b < 0x80) c = b;
    else if ((b & 0xE0) === 0xC0) c = ((b & 31) << 6) | (bytes[i++] & 63);
    else if ((b & 0xF0) === 0xE0) c = ((b & 15) << 12) | ((bytes[i++] & 63) << 6) | (bytes[i++] & 63);
    else if ((b & 0xF8) === 0xF0) c = ((b & 7) << 18) | ((bytes[i++] & 63) << 12) | ((bytes[i++] & 63) << 6) | (bytes[i++] & 63);
    else c = 0xFFFD;
    if (c > 0xFFFF) {
      c -= 0x10000;
      out += String.fromCharCode(0xD800 + (c >> 10), 0xDC00 + (c & 1023));
    } else out += String.fromCharCode(c);
  }
  return out;
}
if (typeof TextEncoder === 'undefined') {
  global.TextEncoder = function(){ this.encode = function(s){ return utf8Encode(String(s)); }; };
}
if (typeof TextDecoder === 'undefined') {
  global.TextDecoder = function(){ this.decode = function(b){ return utf8Decode(b); }; };
}

const DEFAULTS = {
  "authUser": "",
  "authPass": "",
  "authRemember": true,
  "file": "",
  "importProfilesFile": "",
  "profileNameInput": "",
  "presetSearch": "",
  "cXray": "#ffffff",
  "tXray": "#FFFFFF",
  "cLine": "#d4d4d8",
  "tLine": "#D4D4D8",
  "cDim": "#a1a1aa",
  "tDim": "#A1A1AA",
  "rWidth": "4",
  "rAlpha": "1",
  "gunRbEnabled": false,
  "gunRbTargetXray": true,
  "gunRbTargetLine": true,
  "gunRbTargetDim": true,
  "gunRbSpeed": "1.0",
  "cTint": "#ffffff",
  "tTint": "#FFFFFF",
  "cRim": "#e4e4e7",
  "tRim": "#E4E4E7",
  "cScan": "#000000",
  "tScan": "#000000",
  "rTintA": "1",
  "nTintA": "1.00",
  "rHoloRimW": "2.5",
  "rRimA": "1",
  "rScanA": "0",
  "charRbEnabled": false,
  "charRbTargetTint": true,
  "charRbTargetRim": true,
  "charRbTargetScan": false,
  "charRbSpeed": "1.0",
  "kXray": true,
  "kLine": false,
  "kGlitch": false,
  "fx": "-0.23",
  "fz": "-0.01",
  "mx": "-0.3133402466773987",
  "sc": "1.5555556",
  "p2AntEnabled": false,
  "p2AntHeightRange": "350",
  "p2AntHeight": "350.0",
  "p2AntThickRange": "1.0",
  "p2AntThick": "1.00",
  "p2AntMale": true,
  "p2AntFemale": true,
  "aimToeScale": "1.5",
  "aimToeX": "-0.3850825",
  "aimToeY": "-0.0746385",
  "aimMale": true,
  "aimFemale": false,
  "p5AntEnabled": false,
  "p5AntHeightRange": "350",
  "p5AntHeight": "350.0",
  "p5AntThickRange": "1.0",
  "p5AntThick": "1.00",
  "p6AntEnabled": true,
  "p6AntHeightRange": "350",
  "p6AntHeight": "350.0",
  "p6AntThickRange": "1.0",
  "p6AntThick": "1.00",
  "antenaMale": true,
  "antenaFemale": true,
  "bodyMaleScale": "1.555556",
  "bodyFemaleScale": "1.500000",
  "bodyPosX": "-0.0446",
  "bodyPosY": "-0.0039",
  "bodyMale": true,
  "bodyFemale": true,
  "p7AntEnabled": false,
  "p7AntHeightRange": "350",
  "p7AntHeight": "350.0",
  "p7AntThickRange": "1.0",
  "p7AntThick": "1.00",
  "neckPosX": "-0.244620",
  "neckScale": "1.5",
  "neckMale": true,
  "neckFemale": false,
  "p8AntEnabled": false,
  "p8AntHeightRange": "350",
  "p8AntHeight": "350.0",
  "p8AntThickRange": "1.0",
  "p8AntThick": "1.00",
  "facePosX": "-0.3100",
  "faceScale": "1.80",
  "faceMale": true,
  "faceFemale": true,
  "p10AntEnabled": false,
  "p10AntHeightRange": "350",
  "p10AntHeight": "350.0",
  "p10AntThickRange": "1.0",
  "p10AntThick": "1.00",
  "legitPosX": "-0.1800",
  "legitScale": "1.25",
  "legitMale": true,
  "legitFemale": true,
  "p11AntEnabled": false,
  "p11AntHeightRange": "350",
  "p11AntHeight": "350.0",
  "p11AntThickRange": "1.0",
  "p11AntThick": "1.00",
  "magicPosX": "-0.2000",
  "magicScale": "3.00",
  "magicMale": true,
  "magicFemale": true,
  "p9AntEnabled": false,
  "p9AntHeightRange": "350",
  "p9AntHeight": "350.0",
  "p9AntThickRange": "1.0",
  "p9AntThick": "1.00",
  "comboPosX": "-0.244620",
  "comboScale": "1.50",
  "p12AntEnabled": true,
  "p12AntHeightRange": "350",
  "p12AntHeight": "350.0",
  "p12AntThickRange": "1.0",
  "p12AntThick": "1.00",
  "comboMale": true,
  "comboFemale": true,
  "custPosX": "-0.244620",
  "custScale": "1.50",
  "p13AntEnabled": false,
  "p13AntHeightRange": "350",
  "p13AntHeight": "350.0",
  "p13AntThickRange": "1.0",
  "p13AntThick": "1.00",
  "custToe": false,
  "custMale": true,
  "custFemale": true
};
let UI = {};

function uiElement(id) {
  if (!(id in DEFAULTS) && !(id in UI)) return null;
  const raw = (id in UI) ? UI[id] : DEFAULTS[id];
  const isBool = typeof raw === 'boolean';
  return {
    id: id,
    value: isBool ? (raw ? '1' : '') : (raw == null ? '' : String(raw)),
    checked: isBool ? raw : !!raw
  };
}
function noop(){}
const document = {
  getElementById: function(id) { return uiElement(id); },
  querySelector: function(sel) { return (sel && sel.charAt(0) === '#') ? uiElement(sel.slice(1)) : null; },
  querySelectorAll: function() { return []; },
  createElement: function() {
    return { className:'', style:{}, children:[], appendChild:noop, prepend:noop, remove:noop,
      addEventListener:noop, classList:{add:noop,remove:noop,toggle:noop,contains:function(){return false;}},
      set innerHTML(v){}, get innerHTML(){return '';}, set textContent(v){}, get textContent(){return '';} };
  }
};
const $ = function(sel) { return document.querySelector(sel); };
const setTimeout = function(){ return 0; };
const clearTimeout = function(){};

const hx = n => n.toString(16);
const esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const a4 = n => (n + 3) & ~3;

function showToast(msg, kind = '') {
  const stack = document.getElementById('toastStack');
  if (!stack) return;
  const el = document.createElement('div');
  el.className = 'toast' + (kind === 'bad' ? ' bad' : '');
  el.textContent = msg;
  stack.appendChild(el);
  const remove = () => {
    el.classList.add('is-leaving');
    setTimeout(() => el.remove(), 240);
  };
  const timer = setTimeout(remove, 3200);
  el.addEventListener('click', () => { clearTimeout(timer); remove(); });
}

function debounce(fn, wait = 350) {
  let t = null;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), wait);
  };
}

function addStudioLog(msg) {
  const list = document.getElementById('studioLogList');
  if (!list) return;
  const now = new Date();
  const ts = now.toTimeString().slice(0, 8);
  const row = document.createElement('div');
  row.className = 'log-item';
  row.textContent = '[' + ts + '] ' + msg;
  list.prepend(row);
  while (list.children.length > 25) list.lastChild.remove();
}

const clearLogBtn = document.getElementById('clearLogBtn');
if (clearLogBtn) {
  clearLogBtn.addEventListener('click', () => {
    const list = document.getElementById('studioLogList');
    if (list) list.innerHTML = '';
    addStudioLog('Đã làm mới nhật ký phiên làm việc.');
  });
}

const CRC_TAB = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
    t[n] = c >>> 0;
  }
  return t;
})();
const crc32 = b => {
  let c = 0xFFFFFFFF;
  for (let i = 0; i < b.length; i++) c = CRC_TAB[(c ^ b[i]) & 0xFF] ^ (c >>> 8);
  return (c ^ 0xFFFFFFFF) >>> 0;
};
const enc = s => new TextEncoder().encode(s);

/* ═══════════ LZ4 Decompress / Compress / Trace ═══════════ */
function lz4dec(src, outSize) {
  const dst = new Uint8Array(outSize);
  const n = src.length;
  let i = 0, o = 0;
  while (i < n) {
    const tok = src[i++];
    let lit = tok >> 4;
    if (lit === 15) {
      let b;
      do { if (i >= n) throw new Error('LZ4: hết dữ liệu ở độ dài literal'); b = src[i++]; lit += b; }
      while (b === 255);
    }
    if (lit) {
      if (i + lit > n) throw new Error('LZ4: literal vượt biên');
      if (o + lit > outSize) throw new Error('LZ4: literal vượt kích thước đầu ra');
      dst.set(src.subarray(i, i + lit), o);
      i += lit; o += lit;
    }
    if (i >= n) break;
    const off = src[i] | (src[i + 1] << 8); i += 2;
    if (off === 0 || off > o) throw new Error(`LZ4: offset không hợp lệ (${off})`);
    let ml = tok & 15;
    if (ml === 15) {
      let b;
      do { if (i >= n) throw new Error('LZ4: hết dữ liệu ở độ dài match'); b = src[i++]; ml += b; }
      while (b === 255);
    }
    ml += 4;
    if (o + ml > outSize) throw new Error('LZ4: match vượt kích thước đầu ra');
    let sp = o - off;
    for (let k = 0; k < ml; k++) dst[o++] = dst[sp++];
  }
  if (o !== outSize) throw new Error(`LZ4: giải ra ${o} byte, cần ${outSize}`);
  return dst;
}

function lz4enc(src) {
  const n = src.length;
  if (!n) return new Uint8Array(0);
  const out = [];
  const HLOG = 16, HSIZE = 1 << HLOG;
  const head = new Int32Array(HSIZE).fill(-1);
  const prev = new Int32Array(n).fill(-1);
  const MFLIMIT = 12, LASTLIT = 5, MAXDIST = 65535, CHAIN = 256;

  const h4 = i => {
    const v = (src[i] | (src[i + 1] << 8) | (src[i + 2] << 16) | (src[i + 3] << 24)) >>> 0;
    return (Math.imul(v, 2654435761) >>> (32 - HLOG));
  };
  const same4 = (a, b) =>
    src[a] === src[b] && src[a + 1] === src[b + 1] && src[a + 2] === src[b + 2] && src[a + 3] === src[b + 3];

  const emit = (ls, le, mlen, moff) => {
    const litlen = le - ls;
    const ml = mlen ? mlen - 4 : 0;
    out.push(((litlen >= 15 ? 15 : litlen) << 4) | (ml >= 15 ? 15 : ml));
    if (litlen >= 15) {
      let r = litlen - 15;
      while (r >= 255) { out.push(255); r -= 255; }
      out.push(r);
    }
    for (let k = ls; k < le; k++) out.push(src[k]);
    if (mlen) {
      out.push(moff & 255, (moff >> 8) & 255);
      if (ml >= 15) {
        let r = ml - 15;
        while (r >= 255) { out.push(255); r -= 255; }
        out.push(r);
      }
    }
  };

  let anchor = 0, i = 0;
  while (i < n - MFLIMIT) {
    const hv = h4(i);
    let bestLen = 0, bestOff = 0, cur = head[hv], cnt = 0;
    while (cur >= 0 && cnt < CHAIN) {
      const off = i - cur;
      if (off > MAXDIST) break;
      if (same4(cur, i)) {
        let l = 4;
        const lim = n - LASTLIT - i;
        while (l < lim && src[cur + l] === src[i + l]) l++;
        if (l > bestLen) { bestLen = l; bestOff = off; if (l >= 255) break; }
      }
      cur = prev[cur]; cnt++;
    }
    prev[i] = head[hv]; head[hv] = i;

    if (bestLen >= 4) {
      emit(anchor, i, bestLen, bestOff);
      const stop = Math.min(i + bestLen, n - 3);
      for (let k = i + 1; k < stop; k++) { const hk = h4(k); prev[k] = head[hk]; head[hk] = k; }
      i += bestLen; anchor = i;
    } else i++;
  }
  const litlen = n - anchor;
  out.push((litlen >= 15 ? 15 : litlen) << 4);
  if (litlen >= 15) {
    let r = litlen - 15;
    while (r >= 255) { out.push(255); r -= 255; }
    out.push(r);
  }
  for (let k = anchor; k < n; k++) out.push(src[k]);
  return new Uint8Array(out);
}

function lz4Trace(src, outSize) {
  const litOf = new Int32Array(outSize).fill(-1);
  const copyOf = new Int32Array(outSize).fill(-1);
  let i = 0, o = 0;
  while (i < src.length && o < outSize) {
    const tok = src[i++];
    let lit = tok >> 4;
    if (lit === 15) { let b; do { b = src[i++]; lit += b; } while (b === 255); }
    for (let k = 0; k < lit; k++) { litOf[o++] = i++; }
    if (i >= src.length) break;
    const off = src[i] | (src[i + 1] << 8); i += 2;
    let ml = tok & 15;
    if (ml === 15) { let b; do { b = src[i++]; ml += b; } while (b === 255); }
    ml += 4;
    let sp = o - off;
    for (let k = 0; k < ml; k++) { copyOf[o] = sp; o++; sp++; }
  }
  const root = new Int32Array(outSize).fill(-1);
  for (let k = 0; k < outSize; k++) {
    let cur = k, guard = 0;
    while (litOf[cur] < 0 && copyOf[cur] >= 0 && guard++ < outSize) cur = copyOf[cur];
    root[k] = litOf[cur] >= 0 ? litOf[cur] : -1;
  }
  return root;
}

/* ═══════════ UnityFS & SerializedFile Parser ═══════════ */
function parseBundle(u8) {
  const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
  let p = 0;
  const cstr = () => { let s = ''; while (u8[p]) s += String.fromCharCode(u8[p++]); p++; return s; };

  const sig = cstr();
  if (sig !== 'UnityFS') throw new Error(`Không phải UnityFS bundle (signature "${sig}")`);
  const fmt = dv.getUint32(p, false); p += 4;
  const uv = cstr(), rev = cstr();
  const declared = Number(dv.getBigInt64(p, false)); p += 8;
  const ciSize = dv.getUint32(p, false); p += 4;
  const uiSize = dv.getUint32(p, false); p += 4;
  const flags = dv.getUint32(p, false); p += 4;
  const headerEnd = p;
  const ic = flags & 0x3F;

  let infoOff, info, dataStart;
  if (flags & 0x80) {
    dataStart = (headerEnd + 15) & ~15;
    infoOff = null;
    const from = Math.min(declared, u8.length) - ciSize;
    for (let off = from; off >= Math.max(0, from - 80000); off--) {
      try {
        const cand = (ic === 2 || ic === 3)
          ? lz4dec(u8.subarray(off, off + ciSize), uiSize)
          : u8.subarray(off, off + ciSize).slice();
        info = cand; infoOff = off; break;
      } catch (e) { }
    }
    if (infoOff === null) throw new Error('Không tìm được blocksInfo ở cuối file.');
  } else {
    if (fmt >= 7 || (flags & 0x200)) p = (p + 15) & ~15;
    infoOff = p;
    const infoRaw = u8.subarray(p, p + ciSize);
    if (ic === 2 || ic === 3) info = lz4dec(infoRaw, uiSize);
    else if (ic === 0) info = infoRaw.slice();
    else throw new Error(`blocksInfo nén kiểu ${ic} (chưa hỗ trợ)`);
    dataStart = infoOff + ciSize;
    if (flags & 0x200) dataStart = (dataStart + 15) & ~15;
  }

  const idv = new DataView(info.buffer, info.byteOffset, info.byteLength);
  let q = 16;
  const nB = idv.getUint32(q, false); q += 4;
  const blocks = [];
  for (let i = 0; i < nB; i++) {
    blocks.push({ u: idv.getUint32(q, false), c: idv.getUint32(q + 4, false), f: idv.getUint16(q + 8, false) });
    q += 10;
  }
  const nN = idv.getUint32(q, false); q += 4;
  const nodes = [];
  for (let i = 0; i < nN; i++) {
    const off = Number(idv.getBigInt64(q, false)), sz = Number(idv.getBigInt64(q + 8, false));
    const nf = idv.getUint32(q + 16, false); q += 20;
    let nm = ''; while (info[q]) nm += String.fromCharCode(info[q++]); q++;
    nodes.push({ off, size: sz, flags: nf, name: nm });
  }
  return {
    fmt, uv, rev, declared, ciSize, uiSize, flags, blocks, nodes,
    dataStart, infoOff, info, headerEnd
  };
}

function parseSF(cab) {
  const dv = new DataView(cab.buffer, cab.byteOffset, cab.byteLength);
  const version = dv.getUint32(8, false);
  if (version !== 22) throw new Error(`SerializedFile v${version} (tool chỉ hỗ trợ v22)`);
  const metaSize = dv.getUint32(20, false);
  const fileSize = Number(dv.getBigInt64(24, false));
  const dataOffset = Number(dv.getBigInt64(32, false));

  let p = 48;
  const cstr = () => { let s = ''; while (cab[p]) s += String.fromCharCode(cab[p++]); p++; return s; };
  const unityVer = cstr();
  const target = dv.getInt32(p, true); p += 4;
  const hasTT = cab[p]; p += 1;
  const i32 = () => { const v = dv.getInt32(p, true); p += 4; return v; };

  const tcount = i32();
  const types = [];
  for (let i = 0; i < tcount; i++) {
    const cid = i32();
    p += 1;
    p += 2;
    if (cid === 114) p += 16;
    const th = cab.slice(p, p + 16); p += 16;
    let nodes = null, sb = null;
    if (hasTT) {
      const nn = i32(), sbs = i32();
      nodes = [];
      for (let k = 0; k < nn; k++) {
        const ver = dv.getUint16(p, true);
        const level = cab[p + 2], tflags = cab[p + 3];
        const to = dv.getUint32(p + 4, true), no = dv.getUint32(p + 8, true);
        const bsize = dv.getInt32(p + 12, true), idx = dv.getInt32(p + 16, true), meta = dv.getInt32(p + 20, true);
        p += 32;
        nodes.push({ ver, level, tflags, to, no, bsize, idx, meta });
      }
      sb = cab.slice(p, p + sbs); p += sbs;
      const nd = i32(); p += nd * 4;
    }
    types.push({ cid, th, nodes, sb });
  }

  const ocount = i32();
  const objs = [];
  for (let i = 0; i < ocount; i++) {
    p = a4(p);
    const ent = p;
    const pid = dv.getBigInt64(p, true);
    const off = Number(dv.getBigInt64(p + 8, true));
    const size = dv.getUint32(p + 16, true);
    const tid = dv.getInt32(p + 20, true);
    p += 24;
    objs.push({ pid, off, size, tid, cid: types[tid].cid, ent });
  }
  return { version, metaSize, fileSize, dataOffset, unityVer, target, hasTT, types, objs, cab };
}

const COMMON = "AABB\0AnimationClip\0AnimationCurve\0AnimationState\0Array\0Base\0BitField\0bitset\0bool\0char\0ColorRGBA\0Component\0data\0deque\0double\0dynamic_array\0FastPropertyName\0first\0float\0Font\0GameObject\0Generic Mono\0GradientNEW\0GUID\0GUIStyle\0int\0list\0long long\0map\0Matrix4x4f\0MdFour\0MonoBehaviour\0MonoScript\0m_ByteSize\0m_Curve\0m_EditorClassIdentifier\0m_EditorHideFlags\0m_Enabled\0m_ExtensionPtr\0m_GameObject\0m_Index\0m_IsArray\0m_IsStatic\0m_MetaFlag\0m_Name\0m_ObjectHideFlags\0m_PrefabInternal\0m_PrefabParentObject\0m_Script\0m_StaticEditorFlags\0m_Type\0m_Version\0Object\0pair\0PPtr<Component>\0PPtr<GameObject>\0PPtr<Material>\0PPtr<MonoBehaviour>\0PPtr<MonoScript>\0PPtr<Object>\0PPtr<Prefab>\0PPtr<Sprite>\0PPtr<TextAsset>\0PPtr<Texture>\0PPtr<Texture2D>\0PPtr<Transform>\0Prefab\0Quaternionf\0Rectf\0RectInt\0RectOffset\0second\0set\0short\0size\0SInt16\0SInt32\0SInt64\0SInt8\0staticvector\0string\0TextAsset\0TextMesh\0Texture\0Texture2D\0Transform\0TypelessData\0UInt16\0UInt32\0UInt64\0UInt8\0unsigned int\0unsigned long long\0unsigned short\0vector\0Vector2f\0Vector3f\0Vector4f\0m_ScriptingClassIdentifier\0Gradient\0Type*\0int2_storage\0int3_storage\0BoundsInt\0m_CorrespondingSourceObject\0m_PrefabInstance\0m_PrefabAsset\0FileSize\0Hash128\0";
const COMMON_B = enc(COMMON);

function sname(sb, off) {
  const buf = (off & 0x80000000) ? COMMON_B : sb;
  let o = off & 0x7fffffff, s = '';
  while (buf[o]) s += String.fromCharCode(buf[o++]);
  return s;
}
function buildNodes(t) {
  return t.nodes.map(n => ({
    type: sname(t.sb, n.to), name: sname(t.sb, n.no),
    level: n.level, meta: n.meta
  }));
}

function makeReader(data) {
  const dv = new DataView(data.buffer, data.byteOffset, data.byteLength);
  return { data, dv, p: 0, align() { this.p = a4(this.p); } };
}
function readVal(nodes, i, r, trace) {
  const n = nodes[i];
  const t = n.type;
  const doAlign = (n.meta & 0x4000) !== 0;
  const kids = [];
  let j = i + 1;
  while (j < nodes.length && nodes[j].level > n.level) {
    if (nodes[j].level === n.level + 1) kids.push(j);
    j++;
  }
  let v;
  switch (t) {
    case 'SInt8': v = r.dv.getInt8(r.p); r.p += 1; break;
    case 'UInt8': case 'char': v = r.data[r.p]; r.p += 1; break;
    case 'SInt16': case 'short': v = r.dv.getInt16(r.p, true); r.p += 2; break;
    case 'UInt16': case 'unsigned short': v = r.dv.getUint16(r.p, true); r.p += 2; break;
    case 'SInt32': case 'int': case 'Type*': v = r.dv.getInt32(r.p, true); r.p += 4; break;
    case 'UInt32': case 'unsigned int': v = r.dv.getUint32(r.p, true); r.p += 4; break;
    case 'SInt64': case 'long long': v = r.dv.getBigInt64(r.p, true); r.p += 8; break;
    case 'UInt64': case 'unsigned long long': case 'FileSize':
      v = r.dv.getBigUint64(r.p, true); r.p += 8; break;
    case 'float': v = r.dv.getFloat32(r.p, true); r.p += 4; break;
    case 'double': v = r.dv.getFloat64(r.p, true); r.p += 8; break;
    case 'bool': v = r.data[r.p] !== 0; r.p += 1; break;
    case 'string': {
      const st = r.p;
      const ln = r.dv.getInt32(r.p, true); r.p += 4;
      v = new TextDecoder().decode(r.data.subarray(r.p, r.p + ln)); r.p += ln;
      r.align();
      if (trace) trace.push({ node: n.name, start: st, len: ln, val: v });
      break;
    }
    case 'TypelessData': {
      const ln = r.dv.getInt32(r.p, true); r.p += 4;
      v = r.data.slice(r.p, r.p + ln); r.p += ln;
      break;
    }
    default: {
      if (kids.length && nodes[kids[0]].type === 'Array') {
        const ai = kids[0];
        const ak = [];
        let k = ai + 1;
        while (k < nodes.length && nodes[k].level > nodes[ai].level) {
          if (nodes[k].level === nodes[ai].level + 1) ak.push(k);
          k++;
        }
        const size = r.dv.getInt32(r.p, true); r.p += 4;
        v = [];
        for (let m = 0; m < size; m++) v.push(readVal(nodes, ak[1], r, trace));
        if (nodes[ai].meta & 0x4000) r.align();
      } else {
        v = {};
        for (const c of kids) v[nodes[c].name] = readVal(nodes, c, r, trace);
      }
    }
  }
  if (doAlign) r.align();
  return v;
}

function objBody(sf, o) { return sf.cab.subarray(sf.dataOffset + o.off, sf.dataOffset + o.off + o.size); }
function readObj(sf, o, trace) {
  const nodes = buildNodes(sf.types[o.tid]);
  const r = makeReader(objBody(sf, o));
  return readVal(nodes, 0, r, trace);
}

/* ═══════════ PRESET 1: tráo bone_Hips ⇄ bone_Neck ═══════════ */
const HIPS = enc('bone_Hips'), NECK = enc('bone_Neck');
const H_HIPS = crc32(HIPS), H_NECK = crc32(NECK);

function findSwapTargets(u8, from, to) {
  const hits = [];
  const want = [
    { nm: HIPS, lb: 'bone_Hips', h: H_HIPS, ot: NECK, ol: 'bone_Neck', cons: true },
    { nm: NECK, lb: 'bone_Neck', h: H_NECK, ot: HIPS, ol: 'bone_Hips', cons: true },
    { nm: HIPS, lb: 'bone_Hips', h: H_NECK, ot: NECK, ol: 'bone_Neck', cons: false },
    { nm: NECK, lb: 'bone_Neck', h: H_HIPS, ot: HIPS, ol: 'bone_Hips', cons: false }
  ];
  for (const w of want) {
    const pat = new Uint8Array(20);
    const pv = new DataView(pat.buffer);
    pv.setInt32(0, 9, true);
    pat.set(w.nm, 4);
    pv.setUint32(16, w.h, true);
    for (let i = from; i <= to - 20; i++) {
      let ok = true;
      for (let k = 0; k < 20; k++) if (u8[i + k] !== pat[k]) { ok = false; break; }
      if (ok) hits.push({ at: i + 4, ...w });
    }
  }
  return hits.sort((a, b) => a.at - b.at);
}

function applyPreset1(orig, b) {
  const node = b.nodes[0];
  if (b.blocks.some(x => (x.f & 0x3F) !== 0))
    throw new Error('Bundle có block bị nén — preset 1 chỉ sửa được bundle lưu thô.');
  const from = b.dataStart + node.off, to = from + node.size;
  const hits = findSwapTargets(orig, from, to);
  if (!hits.length) throw new Error('Không tìm thấy cặp bone_Hips / bone_Neck nào trong file này.');
  const out = orig.slice();
  for (const h of hits) out.set(h.ot, h.at);
  const rows = hits.map(h => [`0x${hx(h.at).padStart(5, '0')}`, String(h.h), h.lb, h.ol]);
  const st = hits.every(h => h.cons) ? 'nguyên bản'
    : hits.every(h => !h.cons) ? 'đã hoán đổi' : 'lẫn lộn';
  return {
    out,
    note: `Tìm thấy <b>${hits.length}</b> mục tiêu (trạng thái trước đó: <b>${st}</b>) — hoán đổi ${hits.length * 4} byte.`,
    cols: ['Offset', 'Hash (CRC32)', 'Trước', 'Sau'], rows
  };
}

/* ═══════════ PRESET 2: AimDrag Cân Cap USP ═══════════ */
const MALE_PID = -9165109095992080675n, FEMALE_PID = 2680591970127643204n;
const BACKPACK = 'bone_Left_Spine_Backpack';

function patchMesh(sf, o, px, pz, s) {
  const trace = [];
  const val = readObj(sf, o, trace);
  const bones = val.meshData.umaBones;
  const names = trace.filter(t => t.node === 'name');
  if (names.length !== bones.length) throw new Error('Không khớp số xương với chuỗi tên.');

  const idx = bones.findIndex(b => b.name === BACKPACK);
  if (idx < 0) return null;
  const tr = names[idx];

  const body = objBody(sf, o);
  const posOff = tr.start - 40;
  const scOff = tr.start - 12;

  const oldFieldLen = 4 + tr.len + ((-(4 + tr.len)) & 3);
  const nb = enc('bone_Head');
  const newField = new Uint8Array(4 + nb.length + ((-(4 + nb.length)) & 3));
  new DataView(newField.buffer).setInt32(0, nb.length, true);
  newField.set(nb, 4);

  const out = new Uint8Array(body.length - oldFieldLen + newField.length);
  out.set(body.subarray(0, tr.start), 0);
  out.set(newField, tr.start);
  out.set(body.subarray(tr.start + oldFieldLen), tr.start + newField.length);

  const odv = new DataView(out.buffer);
  const before = {
    x: bones[idx].position.x, y: bones[idx].position.y, z: bones[idx].position.z,
    sx: bones[idx].scale.x, sy: bones[idx].scale.y, sz: bones[idx].scale.z
  };
  if (px !== null) odv.setFloat32(posOff, px, true);
  if (pz !== null) odv.setFloat32(posOff + 8, pz, true);
  odv.setFloat32(scOff, -s, true);
  odv.setFloat32(scOff + 4, s, true);
  odv.setFloat32(scOff + 8, 1.0, true);

  return {
    body: out, idx, before,
    after: { x: px ?? before.x, y: before.y, z: pz ?? before.z, sx: -s, sy: s, sz: 1.0 }
  };
}

function wstr(s) {
  const sb = enc(s);
  const f = new Uint8Array(a4(4 + sb.length));
  new DataView(f.buffer).setInt32(0, sb.length, true);
  f.set(sb, 4);
  return f;
}

function rebuildIndexer(sf, o, known, targetSize) {
  const trace = [];
  const val = readObj(sf, o, trace);
  const items = val.Items;
  const paths = trace.filter(t => t.node === '_Path');
  if (paths.length !== items.length) throw new Error('Không khớp số _Path với số mục indexer.');

  const have = new Set(items.map(it => it.m_Item.m_PathID));
  const added = [];
  for (const k of known) {
    if (have.has(k.pid)) continue;
    const sib = items.find(it => it._TypeIndex === k.typeIndex);
    added.push({
      _QualifiedName: '', _TypeIndex: k.typeIndex, _Name: k.name,
      m_Item: { m_FileID: 0, m_PathID: k.pid },
      _Path: sib ? sib._Path.replace(/[^/]+\.asset$/, k.name + '.asset') : k.name + '.asset'
    });
  }
  const all = [...items, ...added].sort((a, b) => a._Name < b._Name ? -1 : a._Name > b._Name ? 1 : 0);

  const firstQN = trace.find(t => t.node === '_QualifiedName');
  if (!firstQN) throw new Error('Indexer không có mục nào để tham chiếu bố cục.');
  const body0 = objBody(sf, o);
  const head = body0.subarray(0, firstQN.start - 4);
  const fixed = all.reduce((acc, it) =>
    acc + a4(4 + enc(it._QualifiedName).length) + 4 + a4(4 + enc(it._Name).length) + 12, 0);
  const budget = targetSize - head.length - 4 - fixed - 24;
  if (budget < all.length * 4)
    throw new Error(`Không đủ chỗ cho ${all.length} mục.`);

  const cur = all.map(it => it._Path.split('/').pop());
  const total = () => cur.reduce((a, p) => a + a4(4 + enc(p).length), 0);
  if (total() > budget) throw new Error('Không đủ chỗ cho _Path ngay cả khi chỉ giữ tên file.');
  for (let k = 0; k < all.length; k++) {
    const parts = all[k]._Path.split('/');
    for (let d = 2; d <= parts.length; d++) {
      const old = cur[k];
      cur[k] = parts.slice(-d).join('/');
      if (total() > budget) { cur[k] = old; break; }
    }
  }
  let guard = 0;
  while (total() < budget && guard++ < 2000) {
    let done = true;
    for (let k = 0; k < all.length; k++) {
      const parts = all[k]._Path.split('/');
      const depth = cur[k].split('/').length;
      if (depth >= parts.length) continue;
      const old = cur[k];
      cur[k] = parts.slice(-(depth + 1)).join('/');
      if (total() > budget) { cur[k] = old; } else { done = false; break; }
    }
    if (done) break;
  }
  guard = 0;
  while (total() < budget && guard++ < 500) {
    let j = 0;
    for (let k = 1; k < cur.length; k++) if (cur[k].length < cur[j].length) j = k;
    cur[j] = './' + cur[j];
  }
  if (total() !== budget)
    throw new Error(`Không khớp ngân sách _Path (${total()} ≠ ${budget}).`);

  const parts = [head];
  const cnt = new Uint8Array(4);
  new DataView(cnt.buffer).setInt32(0, all.length, true);
  parts.push(cnt);
  for (let k = 0; k < all.length; k++) {
    const it = all[k];
    parts.push(wstr(it._QualifiedName));
    const ti = new Uint8Array(4);
    new DataView(ti.buffer).setInt32(0, it._TypeIndex, true);
    parts.push(ti);
    parts.push(wstr(it._Name));
    const pp = new Uint8Array(12);
    const pv = new DataView(pp.buffer);
    pv.setInt32(0, it.m_Item.m_FileID, true);
    pv.setBigInt64(4, it.m_Item.m_PathID, true);
    parts.push(pp);
    parts.push(wstr(cur[k]));
  }
  const tail = new Uint8Array(24);
  const tv = new DataView(tail.buffer);
  tv.setInt32(0, val.BaseMaleBone.m_FileID, true);
  tv.setBigInt64(4, val.BaseMaleBone.m_PathID, true);
  tv.setInt32(12, val.BaseFemaleBone.m_FileID, true);
  tv.setBigInt64(16, val.BaseFemaleBone.m_PathID, true);
  parts.push(tail);

  const len = parts.reduce((a, x) => a + x.length, 0);
  if (len !== targetSize) throw new Error(`Indexer dựng ra ${len} B, cần ${targetSize} B.`);
  const out = new Uint8Array(len);
  let w = 0;
  for (const x of parts) { out.set(x, w); w += x.length; }
  return { body: out, names: all.map(i => i._Name), paths: cur, addedCount: added.length };
}

function rebuildCab(sf, repl) {
  const old = sf.cab.subarray(sf.dataOffset);
  const order = [...sf.objs].sort((a, b) => a.off - b.off);
  const chunks = [];
  const newOff = new Map();
  let prevEnd = 0, cursor = 0;
  for (const o of order) {
    const gap = old.subarray(prevEnd, o.off);
    chunks.push(gap); cursor += gap.length;
    const body = repl.get(o.pid) ?? old.subarray(o.off, o.off + o.size);
    newOff.set(o.pid, cursor);
    chunks.push(body); cursor += body.length;
    prevEnd = o.off + o.size;
  }
  const tail = old.subarray(prevEnd);
  chunks.push(tail); cursor += tail.length;

  const data = new Uint8Array(cursor);
  let w = 0;
  for (const c of chunks) { data.set(c, w); w += c.length; }

  const meta = sf.cab.slice(0, sf.dataOffset);
  const mdv = new DataView(meta.buffer);
  for (const o of sf.objs) {
    if (mdv.getBigInt64(o.ent, true) !== o.pid) throw new Error('Lệch bảng object.');
    const sz = repl.has(o.pid) ? repl.get(o.pid).length : o.size;
    mdv.setBigInt64(o.ent + 8, BigInt(newOff.get(o.pid)), true);
    mdv.setUint32(o.ent + 16, sz, true);
  }
  const cabLen = sf.dataOffset + data.length;
  mdv.setBigInt64(0x18, BigInt(cabLen), false);

  const cab = new Uint8Array(cabLen);
  cab.set(meta, 0); cab.set(data, meta.length);
  return cab;
}

function rebuildBundle(orig, b, cab) {
  if (b.blocks.length !== 1 || b.nodes.length !== 1)
    throw new Error('Bundle có nhiều block/node — engine hiện chỉ ghi lại bundle 1 block/1 node.');
  const pad = b.blocks.reduce((a, x) => a + x.u, 0) - b.nodes[0].size;
  const block = new Uint8Array(cab.length + Math.max(0, pad));
  block.set(cab, 0);

  const info = b.info.slice();
  const idv = new DataView(info.buffer);
  idv.setUint32(20, block.length, false);
  idv.setUint32(24, block.length, false);
  idv.setUint16(28, 0, false); // one raw block: clear the original LZ4/LZMA flag
  idv.setBigInt64(42, BigInt(cab.length), false);

  const ic = b.flags & 0x3F;
  let infoOut;
  if (ic === 0) {
    infoOut = info;
  } else {
    const compOrig = orig.slice(b.infoOff, b.infoOff + b.ciSize);
    const root = lz4Trace(compOrig, b.uiSize);
    const patched = compOrig.slice();
    const want = new Map();
    for (let i = 0; i < info.length; i++) {
      const src = root[i];
      if (src < 0) {
        if (info[i] !== b.info[i])
          throw new Error(`blocksInfo: byte ${i} không truy được về literal.`);
        continue;
      }
      if (want.has(src) && want.get(src) !== info[i])
        throw new Error(`blocksInfo: byte ${i} xung đột với byte khác dùng chung nguồn.`);
      want.set(src, info[i]);
    }
    for (const [src, val] of want) patched[src] = val;
    const check = lz4dec(patched, b.uiSize);
    for (let i = 0; i < info.length; i++)
      if (check[i] !== info[i]) throw new Error('blocksInfo: kiểm tra giải nén sau vá không khớp.');
    infoOut = patched;
  }

  const header = orig.slice(0, b.dataStart);
  const hdv = new DataView(header.buffer);
  hdv.setBigInt64(b.headerEnd - 20, BigInt(b.dataStart + block.length), false);
  hdv.setUint32(b.headerEnd - 12, infoOut.length, false);
  // Keep the original blocksInfo compression flags: infoOut is either raw
  // (ic === 0) or a byte-patched LZ4 stream with the same compression type.
  header.set(infoOut, b.infoOff);

  const out = new Uint8Array(b.dataStart + block.length);
  out.set(header, 0); out.set(block, b.dataStart);
  return out;
}

function getCab(orig, b) {
  const node = b.nodes[0];
  let q = b.dataStart;
  const parts = [];
  for (const bl of b.blocks) {
    const raw = orig.subarray(q, q + bl.c); q += bl.c;
    const c = bl.f & 0x3F;
    if (c === 0) parts.push(raw.slice());
    else if (c === 2 || c === 3) parts.push(lz4dec(raw, bl.u));
    else throw new Error(`Block nén kiểu ${c} (chưa hỗ trợ).`);
  }
  const full = new Uint8Array(parts.reduce((a, x) => a + x.length, 0));
  let w = 0;
  for (const p of parts) { full.set(p, w); w += p.length; }
  return full.slice(node.off, node.off + node.size);
}

/* ═══════════ Lõi xử lý Antena & Bone Matrix ═══════════ */
const DEFAULT_ANTENA_HEIGHT = 350.0;
const MIN_ANTENA_HEIGHT = 1.0;
const MAX_ANTENA_HEIGHT = 5000.0;
const DEFAULT_ANTENA_THICK = 1.0;
const MIN_ANTENA_THICK = 0.1;
const MAX_ANTENA_THICK = 20.0;

function getAntenaConfig(prefix) {
  const enEl = document.getElementById(prefix + 'Enabled');
  const hEl = document.getElementById(prefix + 'Height');
  const tEl = document.getElementById(prefix + 'Thick');
  const enabled = enEl ? !!enEl.checked : false;
  let height = hEl ? parseFloat(hEl.value) : DEFAULT_ANTENA_HEIGHT;
  if (!Number.isFinite(height)) height = DEFAULT_ANTENA_HEIGHT;
  height = Math.max(MIN_ANTENA_HEIGHT, Math.min(MAX_ANTENA_HEIGHT, height));

  let thick = tEl ? parseFloat(tEl.value) : DEFAULT_ANTENA_THICK;
  if (!Number.isFinite(thick)) thick = DEFAULT_ANTENA_THICK;
  thick = Math.max(MIN_ANTENA_THICK, Math.min(MAX_ANTENA_THICK, thick));
  return { enabled, height, thick };
}

function patchUmaBones(sf, o, modifiers) {
  const trace = [];
  const val = readObj(sf, o, trace);
  const bones = val.meshData.umaBones;
  const names = trace.filter(t => t.node === 'name');
  if (names.length !== bones.length) throw new Error('Không khớp số xương với chuỗi tên trong UMA.');

  const body = objBody(sf, o);
  const out = new Uint8Array(body);
  const odv = new DataView(out.buffer);
  const logs = [];

  for (const mod of modifiers) {
    const idx = bones.findIndex(b => b.name === mod.targetBone);
    if (idx < 0) continue;
    const tr = names[idx];
    const posOff = tr.start - 40;
    const scOff = tr.start - 12;

    if (mod.pos) {
      if (mod.pos.x !== undefined) odv.setFloat32(posOff, mod.pos.x, true);
      if (mod.pos.y !== undefined) odv.setFloat32(posOff + 4, mod.pos.y, true);
      if (mod.pos.z !== undefined) odv.setFloat32(posOff + 8, mod.pos.z, true);
    }
    if (mod.scale) {
      if (mod.scale.x !== undefined) odv.setFloat32(scOff, mod.scale.x, true);
      if (mod.scale.y !== undefined) odv.setFloat32(scOff + 4, mod.scale.y, true);
      if (mod.scale.z !== undefined) odv.setFloat32(scOff + 8, mod.scale.z, true);
    }

    const oldStr = `pos(${bones[idx].position.x.toFixed(3)},${bones[idx].position.y.toFixed(3)}) sc(${bones[idx].scale.x.toFixed(2)},${bones[idx].scale.y.toFixed(2)},${bones[idx].scale.z.toFixed(2)})`;
    const nx = mod.pos?.x !== undefined ? mod.pos.x : bones[idx].position.x;
    const ny = mod.pos?.y !== undefined ? mod.pos.y : bones[idx].position.y;
    const nsx = mod.scale?.x !== undefined ? mod.scale.x : bones[idx].scale.x;
    const nsy = mod.scale?.y !== undefined ? mod.scale.y : bones[idx].scale.y;
    const nsz = mod.scale?.z !== undefined ? mod.scale.z : bones[idx].scale.z;
    const newStr = `pos(${nx.toFixed(3)},${ny.toFixed(3)}) sc(${nsx.toFixed(2)},${nsy.toFixed(2)},${nsz.toFixed(2)})`;
    logs.push({ bone: mod.targetBone, oldStr, newStr });
  }

  return logs.length ? { body: out, logs } : null;
}

function buildAntenaArmModifiers(antCfg) {
  const arms = ['bone_Left_Arm', 'bone_Right_Arm', 'bone_Left_Forearm', 'bone_Right_Forearm'];
  if (!antCfg || !antCfg.enabled) {
    return arms.map(b => ({ targetBone: b, scale: { x: 1.0, y: 1.0, z: 1.0 } }));
  }
  const h = antCfg.height;
  const t = antCfg.thick ?? DEFAULT_ANTENA_THICK;
  return [
    { targetBone: 'bone_Left_Arm', scale: { x: h, y: t, z: t } },
    { targetBone: 'bone_Right_Arm', scale: { x: h, y: t, z: t } },
    { targetBone: 'bone_Left_Forearm', scale: { x: t, y: t, z: t } },
    { targetBone: 'bone_Right_Forearm', scale: { x: t, y: t, z: t } }
  ];
}

function appendAntenaLogs(rows, who, antCfg) {
  if (!antCfg) return;
  if (antCfg.enabled) {
    rows.push([who, `Antena 2 Tay (BẬT)`, `scale(1, 1, 1)`, `dài=${antCfg.height.toFixed(1)}, dày=${(antCfg.thick ?? 1).toFixed(2)}x`]);
  } else {
    rows.push([who, `Antena 2 Tay (TẮT)`, `giữ nguyên / tắt`, `scale(1.0, 1.0, 1.0)`]);
  }
}

function applyPreset6(orig, b) {
  const doMale = $('#antenaMale').checked, doFemale = $('#antenaFemale').checked;
  if (!doMale && !doFemale) throw new Error('Hãy chọn ít nhất 1 mesh (nam hoặc nữ) cho Antena.');
  const antCfg = getAntenaConfig('p6Ant');
  const cab = getCab(orig, b);
  const sf = parseSF(cab);

  const repl = new Map();
  const rows = [];
  const mods = buildAntenaArmModifiers(antCfg);

  for (const [pid, who, enabled] of [[MALE_PID, 'Mesh nam', doMale], [FEMALE_PID, 'Mesh nữ', doFemale]]) {
    const o = sf.objs.find(x => x.pid === pid);
    if (!o) continue;
    const res = patchUmaBones(sf, o, enabled ? mods : buildAntenaArmModifiers({ enabled: false }));
    if (res) {
      repl.set(pid, res.body);
      if (enabled) appendAntenaLogs(rows, who, antCfg);
      else rows.push([who, 'Antena 2 Tay (Bỏ chọn)', '—', 'scale(1.0, 1.0, 1.0)']);
    }
  }
  if (!repl.size) throw new Error('Không tìm thấy bone cánh tay trong file này (Hãy chắc chắn dùng file assetindexer).');

  const newCab = rebuildCab(sf, repl);
  const out = rebuildBundle(orig, b, newCab);
  const stTxt = antCfg.enabled ? `<b>BẬT</b> (dài <b>${antCfg.height.toFixed(1)}</b>, độ dày <b>${antCfg.thick.toFixed(2)}x</b>)` : `<b>TẮT</b> (trả ma trận tay về 1.0)`;
  return {
    out,
    note: `Đã cấu hình <b>Antena Tay</b> (${stTxt}) trên ${repl.size} mesh nhân vật. Không làm đổi kích thước bundle.`,
    cols: ['Đối tượng', 'Xương cột sóng', 'Trước', 'Sau'], rows
  };
}

function applyPreset7(orig, b) {
  const mSc = parseFloat($('#bodyMaleScale').value);
  const fSc = parseFloat($('#bodyFemaleScale').value);
  const px = parseFloat($('#bodyPosX').value);
  const py = parseFloat($('#bodyPosY').value);
  const doMale = $('#bodyMale').checked, doFemale = $('#bodyFemale').checked;
  const antCfg = getAntenaConfig('p7Ant');
  if (![mSc, fSc, px, py].every(Number.isFinite)) throw new Error('Giá trị tọa độ/scale Aimlock Body không hợp lệ.');

  const cab = getCab(orig, b);
  const sf = parseSF(cab);
  const repl = new Map(), rows = [];

  for (const [pid, who, sc, enabled] of [[MALE_PID, 'Mesh nam', mSc, doMale], [FEMALE_PID, 'Mesh nữ', fSc, doFemale]]) {
    if (!enabled) continue;
    const o = sf.objs.find(x => x.pid === pid);
    if (!o) continue;
    const mods = [
      { targetBone: 'bone_Spine_Chest', pos: { x: px, y: py }, scale: { x: sc, y: sc, z: sc } },
      { targetBone: 'bone_Hips', scale: { x: 1.15, y: 1.15, z: 1.15 } },
      ...buildAntenaArmModifiers(antCfg)
    ];
    const res = patchUmaBones(sf, o, mods);
    if (res) {
      repl.set(pid, res.body);
      for (const lg of res.logs) {
        if (!lg.bone.includes('Arm')) rows.push([who, lg.bone, lg.oldStr, lg.newStr]);
      }
      appendAntenaLogs(rows, who, antCfg);
    }
  }
  if (!repl.size) throw new Error('Không tìm thấy bone thân (bone_Spine_Chest) trong file này.');
  const newCab = rebuildCab(sf, repl);
  return {
    out: rebuildBundle(orig, b, newCab),
    note: `Đã áp dụng <b>Aimlock Body 90%</b> (Mở rộng vùng ngực & thân) + Antena: <b>${antCfg.enabled ? 'BẬT (' + antCfg.height.toFixed(1) + ' / ' + antCfg.thick.toFixed(2) + 'x)' : 'TẮT'}</b>.`,
    cols: ['Đối tượng', 'Xương mục tiêu', 'Trước', 'Sau'], rows
  };
}

function applyPreset8(orig, b) {
  const px = parseFloat($('#neckPosX').value);
  const sc = parseFloat($('#neckScale').value);
  const doMale = $('#neckMale').checked, doFemale = $('#neckFemale').checked;
  const antCfg = getAntenaConfig('p8Ant');
  if (!Number.isFinite(px) || !Number.isFinite(sc)) throw new Error('Giá trị Aimlock Cổ không hợp lệ.');

  const cab = getCab(orig, b);
  const sf = parseSF(cab);
  const repl = new Map(), rows = [];

  for (const [pid, who, enabled] of [[MALE_PID, 'Mesh nam', doMale], [FEMALE_PID, 'Mesh nữ', doFemale]]) {
    if (!enabled) continue;
    const o = sf.objs.find(x => x.pid === pid);
    if (!o) continue;
    const mods = [
      { targetBone: 'bone_Neck', pos: { x: px }, scale: { x: sc, y: sc, z: sc } },
      { targetBone: 'bone_Head', scale: { x: 1.25, y: 1.25, z: 1.25 } },
      ...buildAntenaArmModifiers(antCfg)
    ];
    const res = patchUmaBones(sf, o, mods);
    if (res) {
      repl.set(pid, res.body);
      for (const lg of res.logs) {
        if (!lg.bone.includes('Arm')) rows.push([who, lg.bone, lg.oldStr, lg.newStr]);
      }
      appendAntenaLogs(rows, who, antCfg);
    }
  }
  if (!repl.size) throw new Error('Không tìm thấy bone_Neck trong file này.');
  const newCab = rebuildCab(sf, repl);
  return {
    out: rebuildBundle(orig, b, newCab),
    note: `Đã kích hoạt <b>Aimlock Cổ (Neck Lock)</b> + Antena: <b>${antCfg.enabled ? 'BẬT (' + antCfg.height.toFixed(1) + ' / ' + antCfg.thick.toFixed(2) + 'x)' : 'TẮT'}</b>.`,
    cols: ['Đối tượng', 'Xương mục tiêu', 'Trước', 'Sau'], rows
  };
}

function applyPreset9(orig, b) {
  const px = parseFloat($('#magicPosX').value);
  const sc = parseFloat($('#magicScale').value);
  const doMale = $('#magicMale').checked, doFemale = $('#magicFemale').checked;
  const antCfg = getAntenaConfig('p9Ant');
  if (!Number.isFinite(px) || !Number.isFinite(sc)) throw new Error('Giá trị Magic Bullet không hợp lệ.');

  const cab = getCab(orig, b);
  const sf = parseSF(cab);
  const repl = new Map(), rows = [];

  for (const [pid, who, enabled] of [[MALE_PID, 'Mesh nam', doMale], [FEMALE_PID, 'Mesh nữ', doFemale]]) {
    if (!enabled) continue;
    const o = sf.objs.find(x => x.pid === pid);
    if (!o) continue;
    const mods = [
      { targetBone: 'bone_Head', pos: { x: px }, scale: { x: sc, y: sc, z: sc } },
      { targetBone: 'bone_Neck', scale: { x: sc * 0.75, y: sc * 0.75, z: sc * 0.75 } },
      { targetBone: 'bone_Spine_Chest', scale: { x: sc * 0.65, y: sc * 0.65, z: sc * 0.65 } },
      ...buildAntenaArmModifiers(antCfg)
    ];
    const res = patchUmaBones(sf, o, mods);
    if (res) {
      repl.set(pid, res.body);
      for (const lg of res.logs) {
        if (!lg.bone.includes('Arm')) rows.push([who, lg.bone, lg.oldStr, lg.newStr]);
      }
      appendAntenaLogs(rows, who, antCfg);
    }
  }
  if (!repl.size) throw new Error('Không tìm thấy bone hitbox trong file này.');
  const newCab = rebuildCab(sf, repl);
  return {
    out: rebuildBundle(orig, b, newCab),
    note: `Đã kích hoạt <b>Magic Bullet</b> (Mở rộng Hitbox ${sc}x toàn diện) + Antena: <b>${antCfg.enabled ? 'BẬT (' + antCfg.height.toFixed(1) + ' / ' + antCfg.thick.toFixed(2) + 'x)' : 'TẮT'}</b>.`,
    cols: ['Đối tượng', 'Xương Hitbox', 'Trước', 'Sau'], rows
  };
}

function applyPreset10(orig, b) {
  const px = parseFloat($('#facePosX').value);
  const sc = parseFloat($('#faceScale').value);
  const doMale = $('#faceMale').checked, doFemale = $('#faceFemale').checked;
  const antCfg = getAntenaConfig('p10Ant');
  if (!Number.isFinite(px) || !Number.isFinite(sc)) throw new Error('Giá trị Aim Cằm không hợp lệ.');

  const cab = getCab(orig, b);
  const sf = parseSF(cab);
  const repl = new Map(), rows = [];

  for (const [pid, who, enabled] of [[MALE_PID, 'Mesh nam', doMale], [FEMALE_PID, 'Mesh nữ', doFemale]]) {
    if (!enabled) continue;
    const o = sf.objs.find(x => x.pid === pid);
    if (!o) continue;
    const mods = [
      { targetBone: 'bone_Head', pos: { x: px }, scale: { x: sc, y: sc, z: sc } },
      { targetBone: 'bone_Neck', pos: { x: px + 0.04 }, scale: { x: 1.35, y: 1.35, z: 1.35 } },
      ...buildAntenaArmModifiers(antCfg)
    ];
    const res = patchUmaBones(sf, o, mods);
    if (res) {
      repl.set(pid, res.body);
      for (const lg of res.logs) {
        if (!lg.bone.includes('Arm')) rows.push([who, lg.bone, lg.oldStr, lg.newStr]);
      }
      appendAntenaLogs(rows, who, antCfg);
    }
  }
  if (!repl.size) throw new Error('Không tìm thấy bone cằm/đầu trong file này.');
  const newCab = rebuildCab(sf, repl);
  return {
    out: rebuildBundle(orig, b, newCab),
    note: `Đã áp dụng <b>Aim Cằm Face Lock</b> + Antena: <b>${antCfg.enabled ? 'BẬT (' + antCfg.height.toFixed(1) + ' / ' + antCfg.thick.toFixed(2) + 'x)' : 'TẮT'}</b>.`,
    cols: ['Đối tượng', 'Xương mục tiêu', 'Trước', 'Sau'], rows
  };
}

function applyPreset11(orig, b) {
  const px = parseFloat($('#legitPosX').value);
  const sc = parseFloat($('#legitScale').value);
  const doMale = $('#legitMale').checked, doFemale = $('#legitFemale').checked;
  const antCfg = getAntenaConfig('p11Ant');
  if (!Number.isFinite(px) || !Number.isFinite(sc)) throw new Error('Giá trị Aim Kín không hợp lệ.');

  const cab = getCab(orig, b);
  const sf = parseSF(cab);
  const repl = new Map(), rows = [];

  for (const [pid, who, enabled] of [[MALE_PID, 'Mesh nam', doMale], [FEMALE_PID, 'Mesh nữ', doFemale]]) {
    if (!enabled) continue;
    const o = sf.objs.find(x => x.pid === pid);
    if (!o) continue;
    const mods = [
      { targetBone: 'bone_Neck', pos: { x: px }, scale: { x: sc, y: sc, z: sc } },
      { targetBone: 'bone_Spine_Chest', scale: { x: 1.15, y: 1.15, z: 1.15 } },
      ...buildAntenaArmModifiers(antCfg)
    ];
    const res = patchUmaBones(sf, o, mods);
    if (res) {
      repl.set(pid, res.body);
      for (const lg of res.logs) {
        if (!lg.bone.includes('Arm')) rows.push([who, lg.bone, lg.oldStr, lg.newStr]);
      }
      appendAntenaLogs(rows, who, antCfg);
    }
  }
  if (!repl.size) throw new Error('Không tìm thấy bone mục tiêu trong file này.');
  const newCab = rebuildCab(sf, repl);
  return {
    out: rebuildBundle(orig, b, newCab),
    note: `Đã áp dụng <b>Aim Kín / Chống Tố Cáo</b> + Antena: <b>${antCfg.enabled ? 'BẬT (' + antCfg.height.toFixed(1) + ' / ' + antCfg.thick.toFixed(2) + 'x)' : 'TẮT'}</b>.`,
    cols: ['Đối tượng', 'Xương mục tiêu', 'Trước', 'Sau'], rows
  };
}

function applyPreset12(orig, b) {
  const px = parseFloat($('#comboPosX').value);
  const sc = parseFloat($('#comboScale').value);
  const doMale = $('#comboMale').checked, doFemale = $('#comboFemale').checked;
  const antCfg = getAntenaConfig('p12Ant');
  if (!Number.isFinite(px) || !Number.isFinite(sc)) throw new Error('Giá trị Combo không hợp lệ.');

  const cab = getCab(orig, b);
  const sf = parseSF(cab);
  const repl = new Map(), rows = [];

  for (const [pid, who, enabled] of [[MALE_PID, 'Mesh nam', doMale], [FEMALE_PID, 'Mesh nữ', doFemale]]) {
    if (!enabled) continue;
    const o = sf.objs.find(x => x.pid === pid);
    if (!o) continue;
    const mods = [
      { targetBone: 'bone_Neck', pos: { x: px }, scale: { x: sc, y: sc, z: sc } },
      { targetBone: 'bone_Head', scale: { x: 1.25, y: 1.25, z: 1.25 } },
      ...buildAntenaArmModifiers(antCfg)
    ];
    const res = patchUmaBones(sf, o, mods);
    if (res) {
      repl.set(pid, res.body);
      for (const lg of res.logs) {
        if (!lg.bone.includes('Arm')) rows.push([who, lg.bone, lg.oldStr, lg.newStr]);
      }
      appendAntenaLogs(rows, who, antCfg);
    }
  }
  if (!repl.size) throw new Error('Không tìm thấy bone trong file này.');
  const newCab = rebuildCab(sf, repl);
  return {
    out: rebuildBundle(orig, b, newCab),
    note: `Đã kích hoạt <b>Combo 2-in-1 (Aimlock Cổ + Antena ${antCfg.enabled ? 'BẬT · dài ' + antCfg.height.toFixed(1) + ' · dày ' + antCfg.thick.toFixed(2) + 'x' : 'TẮT'})</b>.`,
    cols: ['Đối tượng', 'Thành phần Combo', 'Trước', 'Sau'], rows
  };
}

function applyPreset13(orig, b) {
  const px = parseFloat($('#custPosX').value);
  const sc = parseFloat($('#custScale').value);
  const doToe = $('#custToe').checked;
  const doMale = $('#custMale').checked, doFemale = $('#custFemale').checked;
  const antCfg = getAntenaConfig('p13Ant');
  if (!Number.isFinite(px) || !Number.isFinite(sc)) throw new Error('Giá trị Studio Aim không hợp lệ.');

  const cab = getCab(orig, b);
  const sf = parseSF(cab);
  const repl = new Map(), rows = [];

  for (const [pid, who, enabled] of [[MALE_PID, 'Mesh nam', doMale], [FEMALE_PID, 'Mesh nữ', doFemale]]) {
    if (!enabled) continue;
    const o = sf.objs.find(x => x.pid === pid);
    if (!o) continue;
    const mods = [
      { targetBone: 'bone_Neck', pos: { x: px }, scale: { x: sc, y: sc, z: sc } },
      { targetBone: 'bone_Head', scale: { x: Math.max(1.0, sc * 0.85), y: Math.max(1.0, sc * 0.85), z: Math.max(1.0, sc * 0.85) } },
      ...buildAntenaArmModifiers(antCfg)
    ];
    if (doToe) {
      mods.push({ targetBone: 'bone_LeftToe', pos: { x: px - 0.14 }, scale: { x: sc, y: sc, z: sc } });
    }
    const res = patchUmaBones(sf, o, mods);
    if (res) {
      repl.set(pid, res.body);
      for (const lg of res.logs) {
        if (!lg.bone.includes('Arm')) rows.push([who, lg.bone, lg.oldStr, lg.newStr]);
      }
      appendAntenaLogs(rows, who, antCfg);
    }
  }
  if (!repl.size) throw new Error('Không tìm thấy bone để tinh chỉnh trong file này.');
  const newCab = rebuildCab(sf, repl);
  return {
    out: rebuildBundle(orig, b, newCab),
    note: `Đã xuất bản cấu hình <b>Studio Aim Tự Do</b> (pos.x=${px}, scale=${sc}x, Antena=${antCfg.enabled ? 'BẬT (' + antCfg.height.toFixed(1) + ' / ' + antCfg.thick.toFixed(2) + 'x)' : 'TẮT'}).`,
    cols: ['Đối tượng', 'Xương Tùy Chỉnh', 'Trước', 'Sau'], rows
  };
}

function applyPreset2(orig, b) {
  const fx = parseFloat($('#fx').value), fz = parseFloat($('#fz').value);
  const mx = parseFloat($('#mx').value), sc = parseFloat($('#sc').value);
  if (![fx, fz, mx, sc].every(Number.isFinite)) throw new Error('Giá trị nâng cao không hợp lệ.');

  const doMale = $('#p2AntMale') ? $('#p2AntMale').checked : true;
  const doFemale = $('#p2AntFemale') ? $('#p2AntFemale').checked : true;
  const antCfg = getAntenaConfig('p2Ant');

  const cab = getCab(orig, b);
  const sf = parseSF(cab);

  const repl = new Map();
  const rows = [];
  const known = [];
  for (const [pid, nm, who, px, pz, enabled] of [
    [FEMALE_PID, 'FemaleMesh_1', 'Nữ (FemaleMesh_1)', fx, fz, doFemale],
    [MALE_PID, 'MaleMesh_1', 'Nam (MaleMesh_1)', mx, null, doMale]
  ]) {
    if (!enabled) continue;
    const o = sf.objs.find(x => x.pid === pid);
    if (!o) continue;
    const r = patchMesh(sf, o, px, pz, sc);
    if (!r) continue;
    let meshBody = r.body;
    const antRes = patchUmaBones({ ...sf, dataOffset: 0, cab: meshBody }, { off: 0, size: meshBody.length, tid: o.tid }, buildAntenaArmModifiers(antCfg));
    if (antRes) meshBody = antRes.body;

    repl.set(pid, meshBody);
    known.push({ pid, name: nm, typeIndex: 0 });
    const fmt = v => `pos(${v.x.toFixed(4)}, ${v.y.toFixed(4)}, ${v.z.toFixed(4)}) sc(${v.sx.toFixed(4)}, ${v.sy.toFixed(4)}, ${v.sz.toFixed(4)})`;
    rows.push([who, `${BACKPACK} → bone_Head`, fmt(r.before), fmt(r.after)]);
    appendAntenaLogs(rows, who, antCfg);
  }
  if (!repl.size) throw new Error(`Không tìm thấy ${BACKPACK} trong MaleMesh_1 / FemaleMesh_1.`);

  const idxObj = sf.objs.find(o => o.cid === 114);
  if (!idxObj) throw new Error('Không thấy MonoBehaviour AssetIndexer trong bundle.');
  const rb = rebuildIndexer(sf, idxObj, known, idxObj.size);
  repl.set(idxObj.pid, rb.body);

  const newCab = rebuildCab(sf, repl);
  const out = rebuildBundle(orig, b, newCab);
  return {
    out,
    note: `Đã vá <b>${rows.length}</b> thành phần và dựng lại <b>AssetIndexer</b> (${rb.names.length} mục`
      + (rb.addedCount ? `, thêm ${rb.addedCount} mục` : '')
      + ` · giữ nguyên ${idxObj.size} B) + Antena: <b>${antCfg.enabled ? 'BẬT (' + antCfg.height.toFixed(1) + ' / ' + antCfg.thick.toFixed(2) + 'x)' : 'TẮT'}</b>.`,
    cols: ['Đối tượng', 'Trường / Xương', 'Trước', 'Sau'], rows
  };
}

/* ═══════════ PRESET 5: Aimlock Đỉnh Đầu ═══════════ */
const AIM_TOE = 'bone_LeftToe';

function patchAimMesh(sf, o, px, py, s) {
  const trace = [];
  const val = readObj(sf, o, trace);
  const bones = val.meshData.umaBones;
  const names = trace.filter(t => t.node === 'name');
  if (names.length !== bones.length) throw new Error('Không khớp số xương với chuỗi tên.');

  const idx = bones.findIndex(b => b.name === AIM_TOE);
  if (idx < 0) return null;
  const tr = names[idx];

  const body = objBody(sf, o);
  const posOff = tr.start - 40;
  const scOff = tr.start - 12;

  const out = new Uint8Array(body);
  const odv = new DataView(out.buffer);
  const before = {
    x: bones[idx].position.x, y: bones[idx].position.y, z: bones[idx].position.z,
    sx: bones[idx].scale.x, sy: bones[idx].scale.y, sz: bones[idx].scale.z
  };
  odv.setFloat32(posOff, px, true);
  odv.setFloat32(posOff + 4, py, true);
  odv.setFloat32(scOff, s, true);
  odv.setFloat32(scOff + 4, s, true);
  odv.setFloat32(scOff + 8, s, true);

  return {
    body: out, idx, before,
    after: { x: px, y: py, z: before.z, sx: s, sy: s, sz: s }
  };
}

function applyPreset5(orig, b) {
  const px = parseFloat($('#aimToeX').value), py = parseFloat($('#aimToeY').value);
  const sc = parseFloat($('#aimToeScale').value);
  if (![px, py, sc].every(Number.isFinite)) throw new Error('Giá trị Aimlock không hợp lệ.');
  const doMale = $('#aimMale').checked, doFemale = $('#aimFemale').checked;
  if (!doMale && !doFemale) throw new Error('Hãy chọn ít nhất 1 mesh (nam hoặc nữ).');
  const antCfg = getAntenaConfig('p5Ant');

  const cab = getCab(orig, b);
  const sf = parseSF(cab);

  const repl = new Map();
  const rows = [];
  const known = [];
  for (const [pid, nm, who, enabled] of [
    [MALE_PID, 'MaleMesh_1', 'Nam (MaleMesh_1)', doMale],
    [FEMALE_PID, 'FemaleMesh_1', 'Nữ (FemaleMesh_1)', doFemale]
  ]) {
    if (!enabled) continue;
    const o = sf.objs.find(x => x.pid === pid);
    if (!o) continue;
    const r = patchAimMesh(sf, o, px, py, sc);
    if (!r) continue;
    let meshBody = r.body;
    const antRes = patchUmaBones({ ...sf, dataOffset: 0, cab: meshBody }, { off: 0, size: meshBody.length, tid: o.tid }, buildAntenaArmModifiers(antCfg));
    if (antRes) meshBody = antRes.body;

    repl.set(pid, meshBody);
    known.push({ pid, name: nm, typeIndex: 0 });
    const fmt = v => `pos(${v.x.toFixed(4)}, ${v.y.toFixed(4)}, ${v.z.toFixed(4)}) sc(${v.sx.toFixed(2)}, ${v.sy.toFixed(2)}, ${v.sz.toFixed(2)})`;
    rows.push([who, `${AIM_TOE} [${r.idx}]`, fmt(r.before), fmt(r.after)]);
    appendAntenaLogs(rows, who, antCfg);
  }
  if (!repl.size) throw new Error(`Không tìm thấy ${AIM_TOE} trong mesh đã chọn.`);

  const idxObj = sf.objs.find(o => o.cid === 114);
  if (!idxObj) throw new Error('Không thấy MonoBehaviour AssetIndexer trong bundle.');
  const rb = rebuildIndexer(sf, idxObj, known, idxObj.size);
  repl.set(idxObj.pid, rb.body);

  const newCab = rebuildCab(sf, repl);
  const out = rebuildBundle(orig, b, newCab);
  return {
    out,
    note: `Đã vá <b>${rows.length}</b> mục trên <b>${AIM_TOE}</b> và dựng lại <b>AssetIndexer</b> (${rb.names.length} mục`
      + (rb.addedCount ? `, thêm ${rb.addedCount} mục` : '')
      + ` · giữ nguyên ${idxObj.size} B) + Antena: <b>${antCfg.enabled ? 'BẬT (' + antCfg.height.toFixed(1) + ' / ' + antCfg.thick.toFixed(2) + 'x)' : 'TẮT'}</b>.`,
    cols: ['Đối tượng', 'Xương', 'Trước', 'Sau'], rows
  };
}

/* ═══════════ PRESET 3: Định vị súng ═══════════ */
const GLOW_NAME = enc('Glow');
const GUN_F32 = [
  { key: '_XRayColor', label: '_XRayColor (màu súng)', n: 4 },
  { key: '_OutLineColor', label: '_OutLineColor (màu viền)', n: 4 },
  { key: '_DimColor', label: '_DimColor (màu Keo)', n: 4 },
  { key: '_OutLineWidth', label: '_OutLineWidth (độ dày viền)', n: 1 },
];

function parseHex(s) {
  const m = /^#?([0-9a-fA-F]{6})$/.exec(s.trim());
  if (!m) return null;
  const v = parseInt(m[1], 16);
  return [((v >> 16) & 255) / 255, ((v >> 8) & 255) / 255, (v & 255) / 255];
}
function hexOf(r, g, b) {
  const c = x => Math.round(Math.max(0, Math.min(1, x)) * 255).toString(16).padStart(2, '0');
  return `#${c(r)}${c(g)}${c(b)}`.toUpperCase();
}

function findGlowFloatTable(cab) {
  let at = -1;
  for (let i = 0; i <= cab.length - GLOW_NAME.length; i++) {
    let ok = true;
    for (let k = 0; k < GLOW_NAME.length; k++) if (cab[i + k] !== GLOW_NAME[k]) { ok = false; break; }
    if (ok) { at = i; break; }
  }
  if (at < 0) throw new Error('Không thấy shader "Glow" trong bundle (hãy chọn file shaders).');

  const dv = new DataView(cab.buffer, cab.byteOffset, cab.byteLength);
  let countPos = -1, fcount = 0;
  for (let d = 8; d < 0x1000; d += 4) {
    const p = at + d;
    if (p + 4 > cab.length) break;
    const fc = dv.getInt32(p, true);
    if (fc < 8 || fc > 256) continue;
    if (p + 4 + fc * 4 > cab.length) continue;
    let ok = true;
    for (let i = 0; i < fc; i++) {
      const f = dv.getFloat32(p + 4 + i * 4, true);
      if (!Number.isFinite(f) || Math.abs(f) > 1e6) { ok = false; break; }
    }
    if (ok) { countPos = p; fcount = fc; break; }
  }
  if (countPos < 0) throw new Error('Không tìm được bảng hằng số float của shader Glow.');

  const floats = countPos + 4;
  let q = floats + fcount * 4;
  const nN = dv.getInt32(q, true); q += 4;
  if (nN < 1 || nN > 256) throw new Error('Không đọc được bảng tên biến của shader Glow.');
  const names = [];
  for (let i = 0; i < nN; i++) {
    const ln = dv.getInt32(q, true); q += 4;
    if (ln < 0 || ln > 256 || q + ln > cab.length) throw new Error('Tên biến shader hỏng.');
    const nm = new TextDecoder().decode(cab.subarray(q, q + ln));
    q += a4(ln);
    const idx = dv.getInt32(q, true); q += 4;
    names.push({ nm, idx });
  }
  return { floats, fcount, names };
}

function applyPreset3(orig, b) {
  const xray = parseHex($('#tXray').value);
  const line = parseHex($('#tLine').value);
  const dim = parseHex($('#tDim').value);
  if (!xray || !line || !dim) throw new Error('Mã màu hex không hợp lệ (cần dạng #RRGGBB).');
  const w = parseFloat($('#rWidth').value);
  const a = parseFloat($('#rAlpha').value);

  const cab = getCab(orig, b);
  const tbl = findGlowFloatTable(cab);
  const dv = new DataView(cab.buffer, cab.byteOffset, cab.byteLength);
  const byName = new Map(tbl.names.map(x => [x.nm, x.idx]));
  for (const g of GUN_F32) if (!byName.has(g.key))
    throw new Error(`Shader Glow không có biến ${g.key}.`);

  const vals = {
    _XRayColor: [...xray, a],
    _OutLineColor: [...line, 1.0],
    _DimColor: [...dim, 1.0],
    _OutLineWidth: [w],
  };
  const rows = [];
  for (const g of GUN_F32) {
    const idx = byName.get(g.key);
    if (idx < 0 || idx + g.n > tbl.fcount) throw new Error(`Chỉ số ${g.key} vượt bảng float.`);
    const off = tbl.floats + idx * 4;
    const old = [];
    for (let k = 0; k < g.n; k++) old.push(dv.getFloat32(off + k * 4, true));
    const nw = vals[g.key];
    for (let k = 0; k < g.n; k++) dv.setFloat32(off + k * 4, nw[k], true);
    const fmt = arr => arr.length === 1
      ? arr[0].toFixed(2)
      : `${hexOf(...arr)} (${arr.map(x => x.toFixed(2)).join(', ')})`;
    rows.push([g.label, `float[${idx}]`, fmt(old), fmt(nw)]);
  }

  return {
    out: rebuildBundle(orig, b, cab),
    note: `Đã ghi <b>4</b> thông số vào bảng hằng số shader <b>Glow</b> (${tbl.fcount} float, ${tbl.names.length} biến) — kích thước bundle giữ nguyên.`,
    cols: ['Biến shader', 'Vị trí', 'Trước', 'Sau'], rows
  };
}

/* ═══════════ PRESET 4: Định vị nhân vật (Hologram) ═══════════ */
const HOLO_NAME = enc('Hologram');
const HOLO_F32 = [
  { key: '_TintColor', label: '_TintColor (màu phủ)', n: 4 },
  { key: '_RimColor', label: '_RimColor (màu viền)', n: 4 },
  { key: '_ScanColor', label: '_ScanColor (màu quét)', n: 4 },
  { key: '_RimPower', label: '_RimPower (độ dày viền)', n: 1 },
  { key: '_Line', label: '_Line (đường quét)', n: 1 },
  { key: '_LineAndGlitch', label: '_LineAndGlitch (nhiễu)', n: 1 },
];

function u32le(a, b, c, d) { return ((a) | (b << 8) | (c << 16) | (d << 24)) >>> 0; }

function findHoloShader(cab) {
  let at = -1;
  for (let i = 0; i <= cab.length - HOLO_NAME.length; i++) {
    let ok = true;
    for (let k = 0; k < HOLO_NAME.length; k++) if (cab[i + k] !== HOLO_NAME[k]) { ok = false; break; }
    if (ok) { at = i; break; }
  }
  if (at < 0) throw new Error('Không thấy shader "Hologram" trong bundle (hãy chọn file hologram).');

  const dv = new DataView(cab.buffer, cab.byteOffset, cab.byteLength);
  let countPos = -1, fcount = 0;
  for (let d = 8; d < 0x1000; d += 4) {
    const p = at + d;
    if (p + 4 > cab.length) break;
    const fc = dv.getInt32(p, true);
    if (fc < 8 || fc > 256) continue;
    if (p + 4 + fc * 4 > cab.length) continue;
    let ok = true;
    for (let i = 0; i < fc; i++) {
      const f = dv.getFloat32(p + 4 + i * 4, true);
      if (!Number.isFinite(f) || Math.abs(f) > 1e6) { ok = false; break; }
    }
    if (ok) { countPos = p; fcount = fc; break; }
  }
  if (countPos < 0) throw new Error('Không tìm được bảng hằng số float của shader Hologram.');

  const floats = countPos + 4;
  let q = floats + fcount * 4;
  const nN = dv.getInt32(q, true); q += 4;
  if (nN < 1 || nN > 256) throw new Error('Không đọc được bảng tên biến của shader Hologram.');
  const names = [];
  for (let i = 0; i < nN; i++) {
    const ln = dv.getInt32(q, true); q += 4;
    if (ln < 0 || ln > 256 || q + ln > cab.length) throw new Error('Tên biến shader hỏng.');
    const nm = new TextDecoder().decode(cab.subarray(q, q + ln));
    q += a4(ln);
    const idx = dv.getInt32(q, true); q += 4;
    names.push({ nm, idx });
  }

  let zTestOff = -1;
  const end = Math.min(cab.length - 64, q + 0x400);
  for (let i = q; i <= end; i += 4) {
    if (dv.getUint32(i, true) === 0 && dv.getUint32(i + 4, true) === 1
      && dv.getUint32(i + 8, true) === 0 && dv.getUint32(i + 12, true) === 1
      && dv.getUint32(i + 16, true) === 1 && dv.getUint32(i + 20, true) === 1
      && dv.getUint32(i + 24, true) === 1 && dv.getUint32(i + 28, true) === 1) {
      zTestOff = i + 44; break;
    }
  }
  if (zTestOff < 0) throw new Error('Không tìm được khối SerializedPassState (zTest) trong shader.');

  let blob = -1;
  for (let i = zTestOff; i <= cab.length - 64; i += 4) {
    if (dv.getUint32(i, true) === 0x50425353 && dv.getUint32(i + 4, true) === 2) {
      blob = i; break;
    }
  }
  if (blob < 0) throw new Error('Không tìm được khối mã shader Metal (SSBP).');
  const mlen = dv.getUint32(blob + 16, true);
  const mslOff = blob + 24;
  const metal = new TextDecoder().decode(cab.subarray(mslOff, mslOff + mlen));
  return { floats, fcount, names, zTestOff, mslOff, mlen, metal };
}

function patchMetal(msl, srcA, dstA) {
  const re = new RegExp(`(color\\.xyz\\s*=\\s*color\\.xyz\\s*\\*\\s*float3\\()[^)]+(\\)\\s*\\+\\s*float3\\()[^)]+(\\);)`);
  if (!re.test(msl)) throw new Error('Không thấy biểu thức pha màu trong mã Metal.');
  return msl.replace(re, `$1${srcA}$2${dstA}$3`);
}

function applyPreset4(orig, b) {
  const tint = parseHex($('#tTint').value);
  const rim = parseHex($('#tRim').value);
  const scan = parseHex($('#tScan').value);
  if (!tint || !rim || !scan) throw new Error('Mã màu hex không hợp lệ (cần dạng #RRGGBB).');

  let tintA = parseFloat($('#rTintA') ? $('#rTintA').value : '1');
  if (!Number.isFinite(tintA)) tintA = 1.0;
  tintA = Math.max(0, Math.min(1, tintA));

  let holoRimW = parseFloat($('#rHoloRimW') ? $('#rHoloRimW').value : '2.5');
  if (!Number.isFinite(holoRimW)) holoRimW = 2.5;
  holoRimW = Math.max(0.5, Math.min(10, holoRimW));

  const rimA = parseFloat($('#rRimA').value);
  const scanA = parseFloat($('#rScanA').value);
  const xray = $('#kXray').checked;
  const line = $('#kLine').checked ? 1.0 : 0.0;
  const glitch = $('#kGlitch').checked ? 1.0 : 0.0;

  const cab = getCab(orig, b);
  const sh = findHoloShader(cab);
  const dv = new DataView(cab.buffer, cab.byteOffset, cab.byteLength);
  const byName = new Map(sh.names.map(x => [x.nm, x.idx]));
  for (const h of HOLO_F32) if (!byName.has(h.key))
    throw new Error(`Shader Hologram không có biến ${h.key}.`);

  const vals = {
    _TintColor: [...tint, tintA],
    _RimColor: [...rim, rimA],
    _ScanColor: [...scan, scanA],
    _RimPower: [holoRimW],
    _Line: [line],
    _LineAndGlitch: [glitch],
  };
  const rows = [];
  for (const h of HOLO_F32) {
    const idx = byName.get(h.key);
    if (idx < 0 || idx + h.n > sh.fcount) throw new Error(`Chỉ số ${h.key} vượt bảng float.`);
    const off = sh.floats + idx * 4;
    const old = [];
    for (let k = 0; k < h.n; k++) old.push(dv.getFloat32(off + k * 4, true));
    const nw = vals[h.key];
    for (let k = 0; k < h.n; k++) dv.setFloat32(off + k * 4, nw[k], true);
    const fmt = arr => arr.length === 1
      ? arr[0].toFixed(2)
      : `${hexOf(...arr)} (${arr.map(x => x.toFixed(2)).join(', ')})`;
    rows.push([h.label, `float[${idx}]`, fmt(old), fmt(nw)]);
  }

  const blendOff = sh.zTestOff - 44;
  const zWriteOff = sh.zTestOff - 4;
  const oldSrc = dv.getUint32(blendOff, true);
  const oldDst = dv.getUint32(blendOff + 4, true);
  const oldZWrite = dv.getUint32(zWriteOff, true);
  const oldZ = dv.getUint32(sh.zTestOff, true);
  const newZ = xray ? 8 : 4;
  dv.setUint32(sh.zTestOff, newZ, true);
  const zLbl = z => z === 8 ? '8 (Always — xuyên tường)' : z === 4 ? '4 (LEqual — bình thường)' : String(z);
  rows.push(['zTest', `0x${hx(sh.zTestOff)}`, zLbl(oldZ), zLbl(newZ)]);

  const isSolidBody = tintA >= 0.99;
  const newSrc = isSolidBody ? 1 : 5;
  const newDst = isSolidBody ? 0 : 10;
  const newZWrite = isSolidBody ? 1 : 0;
  dv.setUint32(blendOff, newSrc, true);
  dv.setUint32(blendOff + 4, newDst, true);
  dv.setUint32(zWriteOff, newZWrite, true);
  rows.push([
    'Chế độ phủ nhân vật',
    `0x${hx(blendOff)}`,
    `Blend(${oldSrc},${oldDst}) ZWrite=${oldZWrite}`,
    isSolidBody
      ? `Blend(1,0) ZWrite=1 (ĐẬM KÍN 100%)`
      : `Blend(5,10) ZWrite=0 (Đậm ${(tintA * 100).toFixed(0)}%)`
  ]);

  let msl = sh.metal;
  if (isSolidBody) {
    msl = patchMetal(msl, 'float3(1.0)', 'float3(0.0)');
  } else {
    msl = patchMetal(msl, 'color.www', '(1.0 - color.w)');
  }
  const mb = enc(msl);
  if (mb.length > sh.mlen)
    throw new Error(`Mã Metal sau vá dài hơn gốc (${mb.length} > ${sh.mlen} B).`);
  cab.set(mb, sh.mslOff);
  cab.fill(0x20, sh.mslOff + mb.length, sh.mslOff + sh.mlen);
  rows.push(['Pha màu Metal', `${mb.length}/${sh.mlen} B`, 'Metal pass', isSolidBody ? 'Đậm kín toàn thân (100%)' : `Đậm nhạt (${(tintA * 100).toFixed(0)}%)`]);

  return {
    out: rebuildBundle(orig, b, cab),
    note: `Đã ghi <b>6</b> thông số shader <b>Hologram</b> (${isSolidBody ? 'đậm kín toàn thân 100%' : 'độ đậm ' + (tintA * 100).toFixed(0) + '%'}, viền ${holoRimW.toFixed(1)}, ${xray ? 'xuyên tường bật' : 'xuyên tường tắt'}) — kích thước bundle giữ nguyên.`,
    cols: ['Mục', 'Vị trí', 'Trước', 'Sau'], rows
  };
}

/* ═══════════ Quản lý trạng thái & Live Visual Preview ═══════════ */
let cur = null;
let lastOut = null;

const PRESET_NAMES = {
  '5': 'Aimlock Đỉnh Đầu',
  '8': 'Aimlock Cổ (Neck Lock)',
  '10': 'Aim Cằm Face Lock',
  '7': 'Aimlock Body 90%',
  '11': 'Aim Kín / Chống Tố Cáo',
  '2': 'AimDrag Cân Cap USP',
  '9': 'Magic Bullet (Hitbox Siêu To)',
  '1': 'Dị Tật Aim Head',
  '6': 'Antena Tay (Cột sóng)',
  '12': 'Combo Antena + Aimlock Cổ',
  '13': 'Studio Aim Tự Do (Custom)',
  '3': 'Định vị Súng & Keo (X-Ray)',
  '4': 'Định vị Nhân vật (Hologram)'
};

const PRESET_FNS = {
  1: applyPreset1, 2: applyPreset2, 3: applyPreset3, 4: applyPreset4,
  5: applyPreset5, 6: applyPreset6, 7: applyPreset7, 8: applyPreset8,
  9: applyPreset9, 10: applyPreset10, 11: applyPreset11, 12: applyPreset12, 13: applyPreset13
};
const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
function bytesToB64(bytes) {
  let chunks = [], out = '';
  for (let i = 0; i < bytes.length; i += 3) {
    const a = bytes[i], b = i + 1 < bytes.length ? bytes[i + 1] : 0, c = i + 2 < bytes.length ? bytes[i + 2] : 0;
    out += B64.charAt(a >> 2) + B64.charAt(((a & 3) << 4) | (b >> 4)) + B64.charAt(((b & 15) << 2) | (c >> 6)) + B64.charAt(c & 63);
    if (out.length >= 8192) { chunks.push(out); out = ''; }
  }
  if (out.length) chunks.push(out);
  let s = chunks.join('');
  const rem = bytes.length % 3;
  if (rem === 1) s = s.slice(0, -2) + '==';
  else if (rem === 2) s = s.slice(0, -1) + '=';
  return s;
}
function b64ToBytes(s) {
  s = String(s || '').replace(/[^A-Za-z0-9+/=]/g, '');
  const out = [];
  for (let i = 0; i < s.length; i += 4) {
    const a = B64.indexOf(s.charAt(i)), b = B64.indexOf(s.charAt(i + 1));
    const c = s.charAt(i + 2) === '=' ? -1 : B64.indexOf(s.charAt(i + 2));
    const d = s.charAt(i + 3) === '=' ? -1 : B64.indexOf(s.charAt(i + 3));
    if (a < 0 || b < 0) continue;
    out.push((a << 2) | (b >> 4));
    if (c >= 0) out.push(((b & 15) << 4) | (c >> 2));
    if (d >= 0) out.push(((c & 3) << 6) | d);
  }
  return new Uint8Array(out);
}
function stripHtml(v) {
  return String(v == null ? '' : v).replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"');
}
function applyPreset(id, b64, configJson) {
  try {
    UI = {};
    if (configJson) {
      const cfg = JSON.parse(configJson);
      if (cfg && typeof cfg === 'object') {
        Object.keys(cfg).forEach(function(k) { UI[k] = cfg[k]; });
      }
    }
    const fn = PRESET_FNS[Number(id)];
    if (!fn) throw new Error('Preset không được hỗ trợ: ' + id);
    const input = b64ToBytes(b64);
    const bundle = parseBundle(input);
    const res = fn(input, bundle);
    return JSON.stringify({
      ok: true,
      outB64: bytesToB64(res.out),
      note: stripHtml(res.note),
      cols: (res.cols || []).map(stripHtml),
      rows: (res.rows || []).map(function(r) { return r.map(stripHtml); })
    });
  } catch (e) {
    return JSON.stringify({ ok: false, error: String((e && e.message) || e) });
  }
}
function bundleInfo(b64) {
  try {
    const data = b64ToBytes(b64);
    const b = parseBundle(data);
    return JSON.stringify({ ok: true, size: data.length, dataStart: b.dataStart,
      blocks: b.blocks.length, nodes: b.nodes.map(function(n){ return { name: n.name, size: n.size }; }) });
  } catch (e) { return JSON.stringify({ ok: false, error: String((e && e.message) || e) }); }
}
global.MTHONGPatcher = {
  defaults: DEFAULTS,
  presets: PRESET_NAMES,
  applyPreset: applyPreset,
  bundleInfo: bundleInfo,
  _bytesToB64: bytesToB64,
  _b64ToBytes: b64ToBytes
};
})(this);
