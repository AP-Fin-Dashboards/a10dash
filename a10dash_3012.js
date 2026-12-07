(() => {
  'use strict';
  if (location.host !== 'erp.vwautoplatz.co.kr') { alert('아마란스10(erp.vwautoplatz.co.kr) 화면에서 눌러 주세요.'); return; }
  const VER = '20261207-145205'; // build.py가 빌드 시각을 넣는다
  const CFG = { coCd: '3012', coNm: '스텔라오토모빌', divCds: '1000|', pageSize: 1000 };
  const coOk = () => document.title.includes(CFG.coNm);
  const coMsg = () => `지금 아마란스가 '${document.title}'(으)로 열려 있어요.\n오른쪽 위 회사 선택에서 ${CFG.coNm}(으)로 바꾼 뒤 다시 눌러 주세요.`;
  if (!coOk()) { alert(coMsg()); return; }
  if (window.__a10dash) {
    if (window.__a10dash.ver === VER && window.__a10dash.co === CFG.coCd) { window.__a10dash.show(); return; }
    if (window.__a10dash.destroy) window.__a10dash.destroy();
    else document.querySelectorAll('body > div[style*="2147483000"]').forEach(e => e.remove());
    delete window.__a10dash;
  }

  const cookie = (n) => { const m = document.cookie.split(';').map(c => c.trim()).find(c => c.startsWith(n + '=')); return m ? decodeURIComponent(m.slice(n.length + 1)) : ''; };
  async function sign(token, key, tid, ts, path) {
    const enc = new TextEncoder();
    const k = await crypto.subtle.importKey('raw', enc.encode(key), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
    const s = await crypto.subtle.sign('HMAC', k, enc.encode(token + tid + ts + path));
    return btoa(String.fromCharCode(...new Uint8Array(s)));
  }
  async function call(path, body, menu) {
    const token = cookie('BIZCUBE_AT'), key = cookie('BIZCUBE_HK');
    if (!token || !key) throw new Error('로그인이 필요해요. 아마란스에 다시 로그인해 주세요.');
    if (!coOk()) throw new Error(coMsg().replace('\n', ' '));
    const tid = Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join('');
    const ts = String(Math.floor(Date.now() / 1000));
    const res = await fetch(path, {
      method: 'POST', credentials: 'include', body: JSON.stringify(body),
      headers: { 'Content-type': 'application/json', Authorization: 'Bearer ' + token, 'transaction-id': tid, timestamp: ts,
        'Access-Domain': location.origin, 'wehago-sign': await sign(token, key, tid, ts, path), 'menu-code': menu },
    });
    if (res.status === 401 || res.status === 403) throw new Error('로그인이 만료됐어요. 아마란스에 다시 로그인해 주세요.');
    const j = await res.json();
    if (j.resultCode !== 0) throw new Error(`조회 실패 (${j.resultCode} ${j.resultMsg}). 더존 업데이트로 요청 형식이 바뀌었을 수 있어요.`);
    return j.resultData;
  }
  const jBody = (from, to, start) => ({
    divCds: CFG.divCds, docuSt: '1', drcrFg: '0', docuTy: '0', fillDtFrom: from, fillDtTo: to,
    isuDtFrom: '', isuDtTo: '', modifyDtFrom: '', modifyDtTo: '', isAllTrCd: '0', trCds: '', isuSqFrom: '', isuSqTo: '',
    fillNbFrom: '', fillNbTo: '', acctAmFrom: 0, acctAmTo: 0, isuDoc: '', rmkDc: '', getFgs: '',
    startRowIndex: start, currentRowCount: CFG.pageSize, orderValue: 'A', vPCoCd: CFG.coCd, coCd: CFG.coCd,
  });
  const R = r => ({ dt: r.fillDt, d: +String(r.fillDt).slice(6, 8), n: String(r.fillNb), l: r.lnSq, dr: r.drcrFg === '3',
    a: String(r.acctCd || ''), an: r.acctNm || '', m: Number(r.acctAm || 0), t: r.trCd || '', tn: r.trNm || '',
    r: r.rmkDc || '', p: r.pjtCd || '', pn: r.pjtNm || '', dn: r.deptNm || '', k: r.korNm || '',
    dc: r.deptCd || '', ec: r.empCd || '', idt: String(r.isuDt || r.fillDt), isq: Number(r.isuSq || 0) });
  const vurl = v => `${location.origin}/#/A/ACC1010/ACC1010?deptCd=${encodeURIComponent(v.dc)}&divCd=${CFG.divCds.split('|')[0]}&docuSt=&empCd=${encodeURIComponent(v.ec)}&isuDt=${v.idt}&isuSq=${v.isq}&lnSq=${v.l || 1}`;
  const go = (v, t = '↗') => v && v.isq ? `<a class="go" data-go="${esc(vurl(v))}" title="전표입력 화면을 새 탭으로 열어요">${t}</a>` : '';
  async function journal(from, to, onp) {
    const out = [];
    for (let s = 0; ; s += CFG.pageSize) {
      const page = await call('/financial/acc2010/00a00002', jBody(from, to, s), 'ACC2010');
      for (const r of page) if (r.fillDt) out.push(R(r));
      onp && onp(out.length);
      if (page.length < CFG.pageSize) break;
    }
    return out;
  }
  const gisuOf = async dt => { const g = await call('/financial/common/getGisuDataMonthly', { frDt: dt.slice(0, 6) }, 'ACC3010'); return { gisu: g.gisu, fs: `${g.frDt}01` }; };
  async function tlAcct(ac, from, to) {
    const g = await gisuOf(to);
    const h = await call('/financial/acc3010/getGridHeaderTab1', {
      vDivCds: CFG.divCds, vGisu: g.gisu, vDtFrom: g.fs, vPrtFg: '2', vAcctCdFrom: '', vAcctCdTo: '', vAcctCds: ac + '|', isAllTrCd: '0', vTrCds: '',
      vFillDtFrom: from, vFillDtTo: to, vTrgrpCds: '', vAcctDispFg: '2', vEmpCd: '', nocodeOpt: '3', vPCoCd: CFG.coCd, coCd: CFG.coCd,
    }, 'ACC3010');
    return h && h[0] ? { ac: h[0].acctCd, an: h[0].acctNm, fg: h[0].drcrFg || '1', ctrl: h[0].trCtrlNm || '' } : null;
  }
  async function tlBalance(A, from, to) {
    const g = await gisuOf(to);
    const d = await call('/financial/acc3010/getGridDetailTab1', {
      vDivCds: CFG.divCds, vGisu: g.gisu, vDtFrom: g.fs, vPrtFg: '2', vAcctCds: A.ac + '|', isAllTrCd: '0', vTrCds: '', vTDrcrFg: A.fg,
      vFillDtFrom: from < g.fs ? g.fs : from, vFillDtTo: to, vTrgrpCds: '', vZeroView: '0', vRmkDcFg: '0', tab: '1', nocodeOpt: '3', isFirstMonth: '0', vPCoCd: CFG.coCd, coCd: CFG.coCd,
    }, 'ACC3010');
    return d.map(x => ({ t: x.trCd || '', tn: x.trNm || '', reg: x.regNb || '', prev: Number(x.acctAmPrev || 0), inc: Number(x.acctAmDr || 0), dec: Number(x.acctAmCr || 0), rest: Number(x.acctAmRest || 0) }));
  }
  async function tlLedger(t, A, from, to) {
    const g = await gisuOf(to);
    return call('/financial/acc3010/getGridDetailTab2', {
      vDivCds: CFG.divCds, vGisu: g.gisu, vDtFrom: g.fs, vPrtFg: '2', vAcctCds: A.ac + '|', isAllTrCd: '0', vTrCds: t + '|', vTDrcrFg: A.fg,
      vFillDtFrom: from < g.fs ? g.fs : from, vFillDtTo: to, vTrgrpCds: '', vZeroView: '0', vRmkDcFg: '0', tab: '2', nocodeOpt: '3', isFirstMonth: '1', vPCoCd: CFG.coCd, coCd: CFG.coCd,
    }, 'ACC3010');
  }
  async function serverTotals(from, to) {
    const t = await call('/financial/acc2010/00a00004', jBody(from, to, 0), 'ACC2010');
    const g = fg => (t.find(x => x.drcrFg === fg) || {}).acctAm || 0;
    return { dr: g('3'), cr: g('4') };
  }

  const pad = n => String(n).padStart(2, '0');
  const mon = (y, m) => { while (m < 1) { m += 12; y--; } while (m > 12) { m -= 12; y++; } return { y, m, key: `${y}${pad(m)}`, days: new Date(y, m, 0).getDate(), label: `${y}년 ${m}월` }; };
  let now, TODAY;
  const tick = () => { now = new Date(); TODAY = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}`; };
  tick();
  const cls = a => a[0] === '4' ? ((a[1] === '0' || a[1] === '1') ? 'rev' : 'cogs') : a[0] === '8' ? 'sga' : a[0] === '9' ? 'non' : null;
  const FIXED = ['814', '815', '816', '817', '819', '821', '828', '8310001', '8310003', '832', '850', '851', '853'];
  const isFixed = a => FIXED.some(p => a.startsWith(p));
  const NOT_FIXED = /택배|우편|우체국|우정사업본부|등기|소포|대한통운|로젠|한진|경동|주유|유류|오일뱅크|칼텍스|S-?OIL|에쓰오일|퀵|퀶|quick/i;
  const needPjt = a => a[0] === '4' || a[0] === '8' || a === '2590001';

  function aggregate(rows) {
    const acct = {}, acctP = {}, pjt = {}, fixed = {};
    const z = () => new Array(32).fill(0);
    for (const x of rows) {
      const A = acct[x.a] || (acct[x.a] = { an: x.an, dr: z(), cr: z() });
      (x.dr ? A.dr : A.cr)[x.d] += x.m;
      const AP = acctP[x.p] || (acctP[x.p] = {});
      const B = AP[x.a] || (AP[x.a] = { an: x.an, dr: z(), cr: z() });
      (x.dr ? B.dr : B.cr)[x.d] += x.m;
      const c = cls(x.a);
      if (c) {
        const P = pjt[x.p] || (pjt[x.p] = { pn: x.pn, rev: z(), cogs: z(), sga: z(), non: z() });
        const sgn = (c === 'rev' || c === 'non') ? (x.dr ? -1 : 1) : (x.dr ? 1 : -1);
        P[c][x.d] += sgn * x.m;
      }
      if (x.dr && x.t && isFixed(x.a)) {
        const k = `${x.p}|${x.a}|${x.t}`;
        const F = fixed[k] || (fixed[k] = { a: x.a, an: x.an, t: x.t, tn: x.tn, p: x.p, pn: x.pn, cnt: 0, amt: 0, days: [], r: '' });
        F.cnt++; F.amt += x.m; F.days.push(x.d); F.r = x.r;
        F.v = { dc: x.dc, ec: x.ec, idt: x.idt, isq: x.isq, l: x.l }; // 마지막 전표(바로가기용)
      }
    }
    return { v: AGG_V, acct, acctP, pjt, fixed };
  }
  const AGG_V = 3; // 요약 구조가 바뀌면 올린다(예전 캐시는 다시 받음)

  const idb = (() => {
    let dbp;
    const open = () => dbp || (dbp = new Promise((res, rej) => {
      const q = indexedDB.open(CFG.coCd === '3010' ? 'a10dash' : 'a10dash_' + CFG.coCd, 1);
      q.onupgradeneeded = () => q.result.createObjectStore('agg');
      q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error);
    }));
    const tx = async (mode, fn) => { const db = await open(); return new Promise((res, rej) => { const t = db.transaction('agg', mode); const r = fn(t.objectStore('agg')); t.oncomplete = () => res(r && r.result); t.onerror = () => rej(t.error); }); };
    return { get: k => tx('readonly', s => s.get(k)), set: (k, v) => tx('readwrite', s => s.put(v, k)), clear: () => tx('readwrite', s => s.clear()) };
  })();
  const cacheOk = (M, c) => {
    if (!c || c.v !== AGG_V) return false;
    if (c.fetched === TODAY) return true;
    const settle = new Date(M.y, M.m - 1, M.days + 10);
    const f = new Date(+c.fetched.slice(0, 4), +c.fetched.slice(4, 6) - 1, +c.fetched.slice(6, 8));
    return f > settle;
  };

  const LS = CFG.coCd === '3010' ? 'a10dash.v1' : 'a10dash.v1.' + CFG.coCd; // 법인별로 따로 저장
  const store = (() => { try { return JSON.parse(localStorage.getItem(LS)) || {}; } catch (e) { return {}; } })();
  store.ok = store.ok || {};
  const save = () => localStorage.setItem(LS, JSON.stringify(store));
  const st = { off: now.getDate() <= 10 ? -1 : 0, tab: store.tab || 'fixed', loading: false, cmpAll: false, q: '', pf: store.pf || '', tlQ: '', page: 'home' }; // 열 때는 항상 홈 (전표현황판 안의 탭은 기억)
  if (st.tab === 'ar') st.tab = 'tl'; // 예전 미수금 탭을 보던 PC
  const inS = p => {
    if (!st.pf) return true;
    if (st.pf.startsWith('p:')) return p === st.pf.slice(2);
    return grpOf(p, data && data.pname ? data.pname[p] : '') === st.pf.slice(2);
  };

  const host = document.createElement('div');
  host.style.cssText = 'position:fixed;inset:0;z-index:2147483000;';
  const root = host.attachShadow({ mode: 'open' });
  document.body.appendChild(host);
  const P = '#7c6cf6';
  root.innerHTML = `<style>
  *{box-sizing:border-box;font-family:Pretendard,'Malgun Gothic','맑은 고딕',sans-serif}
  .bg{position:absolute;inset:0;background:rgba(40,36,70,.35)}
  .box{position:absolute;inset:18px 24px;background:#f7f6fd;border-radius:18px;box-shadow:0 20px 60px rgba(40,30,90,.25);display:flex;flex-direction:column;overflow:hidden;color:#2b2a3a;font-size:13px}
  header{display:flex;align-items:center;gap:12px;padding:16px 22px 10px}
  h1{font-size:19px;margin:0;font-weight:700} h1 b{color:${P}}
  .sub{color:#77748f;font-size:12px}
  .sp{flex:1}
  select,button,input{font:inherit;font-size:12.5px}
  select,input{border:1px solid #dcd8f3;border-radius:10px;padding:6px 10px;background:#fff}
  select.on{border-color:${P};background:#ece9fd;color:#4b3fc4;font-weight:600}
  button{border:0;border-radius:10px;padding:7px 12px;background:#ece9fd;color:#4b3fc4;cursor:pointer}
  button:hover{background:#e0dbfc} button.pri{background:${P};color:#fff} button.x{background:transparent;font-size:18px;color:#77748f} .empty{padding:40px;text-align:center;color:#77748f} th.srt{cursor:pointer;user-select:none} th.srt:hover{color:${P}}
  button:disabled{opacity:.45;cursor:default}
  .nav{display:flex;gap:3px;background:#ece9fd;border-radius:12px;padding:3px}.nav button{background:transparent;padding:6px 14px;color:#6b64a8}.nav button.on{background:#fff;color:#4b3fc4;font-weight:700;box-shadow:0 1px 4px rgba(80,60,180,.15)}
  .hero{display:grid;grid-template-columns:1fr 1fr 440px;gap:12px;margin:6px 0 14px}.hero .hl{min-width:0;background:linear-gradient(135deg,#7c6cf6,#a99cff);color:#fff;border-radius:16px;padding:18px 22px}
  .hero .hl .big{font-size:20px;font-weight:700;margin:6px 0 4px}.hero .hl .mini{color:#ebe8ff}.hero .qs{background:#fff;border-radius:16px;padding:14px 18px;min-width:0}
  .qs .t{font-weight:700;margin-bottom:8px}.qs .chips{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}.qs .chips button{padding:4px 10px;font-size:12px;border-radius:999px}
  .tiles{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-bottom:14px}
  .panels{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}.pnl.w2{grid-column:span 2}.pnl{background:#fff;border-radius:14px;padding:12px 16px}
  .pnl h3{font-size:14px;margin:0 0 6px;display:flex;align-items:center;gap:8px}.pnl .more{margin-left:auto;color:${P};font-size:12px;cursor:pointer;font-weight:600}
  .pnl .row{display:flex;gap:10px;padding:7px 4px;border-top:1px solid #f1eff8;cursor:pointer;align-items:center}.pnl .row:hover{background:#faf9ff}.pnl .row .f{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .bar2{height:8px;border-radius:5px;background:#e9e6fb;flex:0 0 64px;position:relative}.bar2 i{position:absolute;top:0;bottom:0;border-radius:5px}
  .cards{display:grid;grid-template-columns:repeat(5,1fr);gap:12px;padding:6px 22px 12px}
  .card{background:#fff;border-radius:14px;padding:12px 16px;cursor:pointer;border:2px solid transparent}
  .card.on{border-color:${P}} .card .t{color:#77748f;font-size:12px} .card .v{font-size:24px;font-weight:700;margin-top:4px} .card .s{color:#9a97b0;font-size:11.5px;margin-top:2px}
  .card .v.warn{color:#e0567a} .card .v.ok{color:#2a9d78}
  .main{flex:1;overflow:auto;padding:0 22px 22px}
  .bar{display:flex;gap:8px;align-items:center;margin:4px 0 10px;flex-wrap:wrap}
  .chip{border-radius:999px !important;padding:6px 14px !important}.chip.on{background:#7c6cf6 !important;color:#fff !important;border-color:#7c6cf6 !important}.chip.on .mini{color:#e4e0ff}
  .note{background:#fff8e6;color:#8a6a10;border-radius:10px;padding:8px 12px;margin-bottom:10px;font-size:12px}
  table{width:100%;border-collapse:separate;border-spacing:0;background:#fff;border-radius:12px;overflow:hidden}
  th{position:sticky;top:0;background:#f0eefc;color:#5d5a78;font-weight:600;text-align:left;padding:8px 10px;font-size:12px;white-space:nowrap;z-index:1}
  td{padding:7px 10px;border-top:1px solid #f1eff8;vertical-align:top}
  td.n,th.n{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}
  tr.click{cursor:pointer} tr.click:hover td{background:#faf9ff}
  tr.tot td{font-weight:700;background:#f7f6fd}
  .tag{display:inline-block;border-radius:999px;padding:2px 9px;font-size:11.5px;font-weight:600;white-space:nowrap}
  .red{background:#fde8ee;color:#c23a5e}.amb{background:#fff1d6;color:#a06a00}.grn{background:#e3f6ee;color:#1f7d5d}.gry{background:#efeef4;color:#77748f}.pur{background:#ece9fd;color:#4b3fc4}
  .neg{color:#c23a5e}.pos{color:#1f7d5d}.dim{color:#9a97b0}
  .grp td{background:#fbfaff;color:#5d5a78;font-weight:600;font-size:12px}
  .load{padding:60px;text-align:center;color:#5d5a78;font-size:14px;line-height:1.9}
  .pb{width:360px;height:8px;background:#e7e4fa;border-radius:9px;margin:10px auto;overflow:hidden}.pb i{display:block;height:100%;background:${P};transition:width .3s}
  .err{background:#fde8ee;color:#a12a4b;border-radius:12px;padding:14px 18px;margin:20px 22px}
  .drawer{position:absolute;top:0;right:0;bottom:0;width:min(1000px,92%);background:#fff;box-shadow:-10px 0 40px rgba(40,30,90,.18);display:flex;flex-direction:column;z-index:5}
  .drawer header{border-bottom:1px solid #f1eff8} .drawer .main{padding-top:12px}
  .lg{display:flex;gap:14px;font-size:12px;color:#5d5a78;margin:4px 0 6px}.lg i{display:inline-block;width:18px;height:0;border-top:3px solid ${P};vertical-align:middle;margin-right:5px}.lg i.p{border-top:3px dashed #a9a6bd}
  .mini{font-size:11.5px;color:#9a97b0}
  .ok{opacity:.45}
  a.go{color:${P};font-weight:600;font-size:12px;cursor:pointer;text-decoration:none;background:#f3f1fe;border-radius:7px;padding:1px 7px}
  a.go:hover{background:#e0dbfc}
  h1 .co{display:inline-block;vertical-align:middle;margin-left:4px;font-size:12.5px;font-weight:700;color:#4b3fc4;background:#ece9fd;border:1px solid #d3ccf6;border-radius:999px;padding:2px 10px}
  /* 칸 구분 강화(2026-12-07): 바탕을 한 톤 어둡게, 칸은 흰색 + 테두리 + 그림자 */
  .box{background:#e9e6f4}
  .card,.pnl,.hero .qs{background:#fff;border:1px solid #d9d3ef;box-shadow:0 2px 6px rgba(60,40,140,.08)}
  .card{border-width:1px}.card.on{border:2px solid ${P};box-shadow:0 3px 10px rgba(124,108,246,.25)}
  .card:hover,.pnl .more:hover{filter:brightness(.98)}
  .pnl h3{padding-bottom:8px;margin-bottom:4px;border-bottom:2px solid #ece8fb;color:#352f5c}
  .pnl .row{border-top:1px solid #efecf8}
  .qs .t{color:#352f5c}
  table{border:1px solid #ddd8f1}
  th{background:#e5e0fa;color:#4a4570}
  td{border-top:1px solid #edeaf6}
  tr.tot td{background:#f1eefc}
  .bar input,.qs input{border-color:#cfc8ee}
  .drawer{background:#fbfaff}
  </style>
  <div class="bg"></div><div class="box" id="box"></div>`;
  const box = root.getElementById('box');
  root.addEventListener('click', e => {
    const g = e.composedPath().find(n => n.dataset && n.dataset.go);
    if (g) { e.stopPropagation(); e.preventDefault(); window.open(g.dataset.go, '_blank'); }
  }, true);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const won = n => Math.round(n).toLocaleString('ko-KR');
  const sgn = n => n > 0 ? `<span class="pos">+${won(n)}</span>` : n < 0 ? `<span class="neg">${won(n)}</span>` : '<span class="dim">0</span>';
  const col = n => n > 0 ? `<span class="pos">${won(n)}</span>` : n < 0 ? `<span class="neg">${won(n)}</span>` : '<span class="dim">0</span>';
  const pct = (a, b) => b ? ((a - b) / Math.abs(b) * 100) : (a ? Infinity : 0);
  const pctTxt = v => !isFinite(v) ? '<span class="tag pur">신규</span>' : `${v > 0 ? '+' : ''}${v.toFixed(0)}%`;
  const sumTo = (arr, D) => { let s = 0; for (let i = 1; i <= Math.min(D, 31); i++) s += arr[i]; return s; };

  function hide() { host.style.display = 'none'; }
  function show() { host.style.display = ''; if (st.page !== 'home') { closeDrawer(); st.page = 'home'; if (data) render(); } }
  root.querySelector('.bg').onclick = hide;
  const onKey = e => { if (e.key === 'Escape' && host.style.display !== 'none') { if (root.querySelector('.drawer')) closeDrawer(); else hide(); } };
  document.addEventListener('keydown', onKey);
  const AUTO = [[8, 10], [12, 0], [16, 30]];
  const AUTO_TXT = '8:10·12:00·16:30';
  const slot = () => {
    const n = new Date();
    for (let i = AUTO.length - 1; i >= 0; i--) { const d = new Date(n); d.setHours(AUTO[i][0], AUTO[i][1], 0, 0); if (d <= n) return d; }
    const d = new Date(n); d.setDate(d.getDate() - 1); d.setHours(AUTO[AUTO.length - 1][0], AUTO[AUTO.length - 1][1], 0, 0); return d;
  };
  const timer = setInterval(() => { if (data && !st.loading && data.at < slot()) load(false, true); }, 60000);
  window.__a10dash = { show, ver: VER, co: CFG.coCd, destroy: () => { clearInterval(timer); document.removeEventListener('keydown', onKey); host.remove(); } };

  let data = null;
  let tl = null; // 거래처원장 탭 결과 { ac, A, rows, err, loading, key }
  const LAST_V = 2;
  const keepLast = d => idb.set('last', { v: LAST_V, off: st.off, T: d.T, isCur: d.isCur, D: d.D, H: d.H, rows: d.rows, aggH: d.aggH, from: d.from, to: d.to, verify: d.verify, at: d.at }).catch(() => {});
  function setData(raw) {
    data = { ...raw, agg: aggregate(raw.rows) };
    tl = null; // 거래처원장 결과는 새 데이터 기준으로 다시 조회
    analyze(); analyzePl();
  }
  function paint() {
    if (root.querySelector('.drawer')) { st.pend = true; return; }
    st.keep = true; render();
  }
  async function load(force, bg) {
    tick();
    bg = bg && !!data;
    st.loading = true; st.bgErr = '';
    if (bg) paint();
    const T = mon(now.getFullYear(), now.getMonth() + 1 + st.off);
    const isCur = st.off === 0;
    const D = isCur ? now.getDate() : T.days;
    const H = [1, 2, 3].map(i => mon(T.y, T.m - i));
    const steps = [];
    const prog = (msg, frac) => {
      if (bg) return; // 뒤에서 갱신할 때는 지금 화면을 그대로 둠
      box.innerHTML = `${head(T)}<div class="load">${esc(msg)}<div class="pb"><i style="width:${Math.round(frac * 100)}%"></i></div><div class="mini">${steps.map(esc).join('<br>')}</div></div>`;
      bindHead();
    };
    try {
      if (force) { await idb.clear(); ytd = null; }
      const from = `${T.key}01`, to = isCur ? TODAY : `${T.key}${pad(T.days)}`;
      prog(`${T.label} 전표 받는 중…`, 0.05);
      const rows = await journal(from, to, n => prog(`${T.label} 전표 받는 중… ${won(n)}줄`, 0.05 + Math.min(0.5, n / 60000)));
      const sv = await serverTotals(from, to);
      const dr = rows.filter(x => x.dr).reduce((s, x) => s + x.m, 0), cr = rows.filter(x => !x.dr).reduce((s, x) => s + x.m, 0);
      steps.push(`${T.label} ${won(rows.length)}줄 받음`);
      const aggH = [];
      for (let i = 0; i < H.length; i++) {
        const M = H[i];
        let c = await idb.get(M.key);
        if (!cacheOk(M, c)) {
          prog(`${M.label} 요약 만드는 중…`, 0.55 + i * 0.15);
          const mr = await journal(`${M.key}01`, `${M.key}${pad(M.days)}`, n => prog(`${M.label} 요약 만드는 중… ${won(n)}줄`, 0.55 + i * 0.15));
          c = { fetched: TODAY, rows: mr.length, ...aggregate(mr) };
          await idb.set(M.key, c);
          steps.push(`${M.label} ${won(mr.length)}줄 받아 요약`);
        } else steps.push(`${M.label} 저장된 요약 사용 (${c.fetched.slice(4, 6)}/${c.fetched.slice(6)} 받음)`);
        aggH.push(c);
      }
      setData({ T, isCur, D, H, rows, aggH, from, to, verify: { dr, cr, sdr: sv.dr, scr: sv.cr, ok: dr === sv.dr && cr === sv.cr }, at: new Date() });
      keepLast(data);
      st.loading = false;
      if (bg) paint(); else render();
    } catch (e) {
      st.loading = false;
      if (bg) { st.bgErr = String(e.message || e); paint(); }
      else { box.innerHTML = `${head(T)}<div class="err">${esc(e.message || e)}</div>`; bindHead(); }
    } finally { st.loading = false; }
  }
  async function start() {
    let last = null;
    try { last = await idb.get('last'); } catch (e) { }
    const T = mon(now.getFullYear(), now.getMonth() + 1 + st.off);
    if (last && last.v === LAST_V && last.T && last.T.key === T.key && last.rows) {
      try { setData(last); render(); return load(false, true); } catch (e) { data = null; }
    }
    load();
  }

  function analyze() {
    const { rows, agg, aggH, isCur, D, T } = data;
    const hist = {};
    aggH.forEach((h, i) => { for (const [k, f] of Object.entries(h.fixed)) { (hist[k] || (hist[k] = []))[i] = f; } });
    const fixed = [];
    for (const [k, arr] of Object.entries(hist)) {
      if (!(arr[0] && arr[1] && arr[2])) continue;
      if (arr.some(f => f.cnt > 3 || f.amt <= 0)) continue;
      if (arr.some(f => f && NOT_FIXED.test(`${f.tn} ${f.r}`))) continue; // 택배·우편·유류대는 고정비 아님
      const amts = arr.slice(0, 3).map(f => f.amt);
      if (Math.min(...amts) < Math.max(...amts) * 0.25) continue; // 달마다 금액이 들쭉날쭉하면 고정비로 보지 않음
      const days = arr.flatMap(f => f.days).sort((a, b) => a - b);
      const exp = days[Math.floor(days.length / 2)];
      const cur = agg.fixed[k];
      const last = arr[0];
      let state, rank;
      if (cur) {
        const diff = cur.amt - last.amt;
        const big = last.amt && Math.abs(diff) / last.amt > 0.3;
        state = big ? 'chg' : 'done'; rank = big ? 2 : 4;
        fixed.push({ k, last, arr, exp, cur, diff, state, rank });
      } else {
        const soon = isCur && D <= Math.min(exp, T.days) + 3;
        state = soon ? 'soon' : 'miss'; rank = soon ? 3 : 1;
        fixed.push({ k, last, arr, exp, cur: null, diff: -last.amt, state, rank });
      }
    }
    fixed.sort((a, b) => a.rank - b.rank || (a.last.p || 'z').localeCompare(b.last.p || 'z') || b.last.amt - a.last.amt);
    data.fixed = fixed;

    const V = new Map();
    for (const x of rows) { const k = `${x.dt}|${x.n}`; (V.get(k) || V.set(k, []).get(k)).push(x); }
    const iss = [];
    for (const [k, ls] of V) {
      const dr = ls.filter(x => x.dr).reduce((s, x) => s + x.m, 0), cr = ls.filter(x => !x.dr).reduce((s, x) => s + x.m, 0);
      if (Math.round(dr - cr) !== 0) iss.push({ id: 'bal|' + k, kind: '차대 불일치', lv: 'red', ls, note: `차변 ${won(dr)} / 대변 ${won(cr)}` });
    }
    const sig = new Map();
    for (const [k, ls] of V) {
      const s = ls[0].dt + '#' + ls.map(x => `${x.dr ? 'D' : 'C'}${x.a}:${x.m}:${x.t}:${x.r}`).sort().join('|');
      (sig.get(s) || sig.set(s, []).get(s)).push(ls);
    }
    for (const g of sig.values()) {
      if (g.length < 2 || g[0].every(x => !x.m)) continue;
      const cnt = /총\s*\d+\s*대|\d+\s*대분|\d+\s*건/.test(g[0].map(x => x.r).join(' '));
      iss.push({ id: 'dup|' + g.map(ls => ls[0].dt + ls[0].n).join(','), kind: `똑같은 전표 ${g.length}장`, lv: cnt ? 'gry' : 'amb', ls: g.flat(), group: g,
        note: cnt ? "적요에 대수·건수가 있어서 정상일 수 있어요" : '카드 승인 건수와 맞는지 확인해 보세요' });
    }
    const noPjt = new Map();
    for (const x of rows) if (!x.p && needPjt(x.a)) { const k = `${x.dt}|${x.n}`; (noPjt.get(k) || noPjt.set(k, []).get(k)).push(x); }
    for (const [k, ls] of noPjt) iss.push({ id: 'pjt|' + k, kind: '프로젝트 빠짐', lv: 'gry', ls, note: [...new Set(ls.map(x => x.an))].join(', ') });
    for (const x of rows) if (!x.r.trim()) iss.push({ id: `rmk|${x.dt}|${x.n}|${x.l}`, kind: '적요 없음', lv: 'gry', ls: [x], note: x.an });
    const ord = { red: 0, amb: 1, gry: 2 };
    iss.sort((a, b) => ord[a.lv] - ord[b.lv] || a.kind.localeCompare(b.kind) || a.ls[0].dt.localeCompare(b.ls[0].dt));
    data.issues = iss;

    const P = aggH[0], pD = isCur ? Math.min(D, data.H[0].days) : data.H[0].days;
    data.pD = pD; data.cmpCache = {};
    data.pname = {};
    for (const o of [agg, ...aggH]) for (const [p, x] of Object.entries(o.pjt)) if (!(p in data.pname)) data.pname[p] = x.pn || '(프로젝트 없음)';
    for (const x of rows) if (!(x.p in data.pname)) data.pname[x.p] = x.pn || '(프로젝트 없음)';
  }
  function mergeAcct(o) {
    if (!st.pf) return o.acct;
    const out = {};
    for (const [p, m] of Object.entries(o.acctP)) {
      if (!inS(p)) continue;
      for (const [a, x] of Object.entries(m)) {
        const y = out[a] || (out[a] = { an: x.an, dr: new Array(32).fill(0), cr: new Array(32).fill(0) });
        for (let i = 0; i < 32; i++) { y.dr[i] += x.dr[i]; y.cr[i] += x.cr[i]; }
      }
    }
    return out;
  }
  function cmpFor() {
    const d = data;
    if (d.cmpCache[st.pf]) return d.cmpCache[st.pf];
    const D = d.D, pD = d.pD, CA = mergeAcct(d.agg), PA = mergeAcct(d.aggH[0]);
    const keys = new Set([...Object.keys(CA), ...Object.keys(PA)]);
    const cmp = [];
    for (const a of keys) {
      const c = CA[a], p = PA[a];
      const nat = a => { const k = cls(a); if (k === 'rev') return -1; if (k === 'cogs' || k === 'sga') return 1; return 0; };
      let s = nat(a);
      if (s === 0) { // 영업외·재무상태 계정: 금액이 큰 쪽을 기준으로
        const tdr = (c ? sumTo(c.dr, 31) : 0) + (p ? sumTo(p.dr, 31) : 0), tcr = (c ? sumTo(c.cr, 31) : 0) + (p ? sumTo(p.cr, 31) : 0);
        s = tdr >= tcr ? 1 : -1;
      }
      const v = (x, d) => x ? s * (sumTo(x.dr, d) - sumTo(x.cr, d)) : 0;
      const cv = v(c, D), pv = v(p, pD), pf = v(p, 31);
      if (!cv && !pv && !pf) continue;
      cmp.push({ a, an: (c || p).an, cv, pv, pf, diff: cv - pv, pl: !!cls(a), side: s > 0 ? '차변' : '대변' });
    }
    cmp.sort((x, y) => Math.abs(y.diff) - Math.abs(x.diff));
    return (d.cmpCache[st.pf] = cmp);
  }
  function analyzePl() {
    const { agg, aggH, D, pD } = data, P = aggH[0];
    const pl = [];
    const pk = new Set([...Object.keys(agg.pjt), ...Object.keys(P.pjt)]);
    for (const p of pk) {
      const c = agg.pjt[p], q = P.pjt[p];
      const f = (o, d) => { if (!o) return { rev: 0, cogs: 0, sga: 0, non: 0 }; return { rev: sumTo(o.rev, d), cogs: sumTo(o.cogs, d), sga: sumTo(o.sga, d), non: sumTo(o.non, d) }; };
      const x = f(c, D), y = f(q, pD);
      const op = x.rev - x.cogs - x.sga, ord = op + x.non, pord = y.rev - y.cogs - y.sga + y.non;
      if (!x.rev && !x.cogs && !x.sga && !x.non && !pord) continue;
      pl.push({ p, pn: (c || q).pn || '(프로젝트 없음)', ...x, gp: x.rev - x.cogs, op, ord, pord, grp: grpOf(p, (c || q).pn) });
    }
    const go = { '영업': 0, '정비': 1, '중고차': 2, '본사·기타': 3 };
    pl.sort((a, b) => go[a.grp] - go[b.grp] || (a.p || 'zz').localeCompare(b.p || 'zz'));
    data.pl = pl;
  }
  const grpOf = (p, pn) => /영업/.test(pn || '') ? '영업' : /정비/.test(pn || '') ? '정비' : /중고/.test(pn || '') ? '중고차' : '본사·기타';

  function head(T) {
    const opts = [0, -1, -2].map(o => { const M = mon(now.getFullYear(), now.getMonth() + 1 + o); return `<option value="${o}" ${o === st.off ? 'selected' : ''}>${M.label}${o === 0 ? ' (이번 달)' : ''}</option>`; }).join('');
    const sub = data && data.T.key === T.key
      ? `${data.isCur ? `1~${data.D}일` : '한 달 전체'} · ${won(data.rows.length)}줄 · ${atTxt(data.at)} 조회 · ${data.verify.ok ? '<span class="tag grn">서버 합계와 일치</span>' : '<span class="tag red">서버 합계와 다름</span>'}${st.loading ? ' <span class="tag pur">최신으로 바꾸는 중…</span>' : ''}${st.bgErr ? ` <span class="tag red" title="${esc(st.bgErr)}">자동 갱신 실패 — 로그인 확인 후 새로고침</span>` : ''} <span class="mini">· ${AUTO_TXT} 자동 갱신</span>`
      : '불러오는 중';
    let pfSel = '';
    if (data && data.T.key === T.key && st.page === 'jp') {
      const ps = Object.entries(data.pname).map(([p, pn]) => ({ p, pn, g: grpOf(p, pn) }));
      const G = ['영업', '정비', '중고차', '본사·기타'].filter(g => ps.some(x => x.g === g));
      const o = (v, t) => `<option value="${esc(v)}" ${st.pf === v ? 'selected' : ''}>${esc(t)}</option>`;
      pfSel = `<select id="pf" class="${st.pf ? 'on' : ''}">${o('', '전체 프로젝트')}${G.map(g => `<optgroup label="${g}">${o('g:' + g, `${g} 전체`)}${ps.filter(x => x.g === g).sort((a, b) => (a.p || 'zz').localeCompare(b.p || 'zz')).map(x => o('p:' + x.p, `${x.pn}${x.p ? ' ' + x.p : ''}`)).join('')}</optgroup>`).join('')}</select>`;
    }
    return `<header><h1><b>아마란스</b> 현황판 <span class="co">${CFG.coNm}</span></h1><div class="nav"><button data-pg="home" class="${st.page === 'home' ? 'on' : ''}">🏠 홈</button><button data-pg="jp" class="${st.page === 'jp' ? 'on' : ''}">📋 전표현황판</button></div><select id="mon">${opts}</select>${pfSel}<span class="sub">${sub}</span><span class="sp"></span>
      <button id="re" ${st.loading ? 'disabled' : ''}>새로고침</button><button id="reall" title="저장된 지난 달 요약까지 다시 받아요" ${st.loading ? 'disabled' : ''}>전체 다시 받기</button><button class="x" id="cl" title="닫기 (Esc)">✕</button></header>`;
  }
  const atTxt = d => { const t = d.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }); return d.toDateString() === new Date().toDateString() ? t : `${d.getMonth() + 1}/${d.getDate()} ${t}`; };
  function bindHead() {
    const $ = id => root.getElementById(id);
    $('cl').onclick = hide;
    $('mon').onchange = e => { st.off = +e.target.value; data = null; load(); };
    if ($('pf')) $('pf').onchange = e => { st.pf = e.target.value; store.pf = st.pf; save(); render(); };
    $('re').onclick = () => !st.loading && load();
    $('reall').onclick = () => !st.loading && load(true);
    root.querySelectorAll('[data-pg]').forEach(b => b.onclick = () => { closeDrawer(); goPage(b.dataset.pg); });
  }
  function goPage(pg, tab) { st.page = pg; if (tab) { st.tab = tab; store.tab = tab; } save(); if (data) render(); else root.querySelectorAll('[data-pg]').forEach(b => b.classList.toggle('on', b.dataset.pg === pg)); }
  function cards() {
    const d = data;
    const fx = d.fixed.filter(f => inS(f.last.p)), is = d.issues.filter(issIn), pl = d.pl.filter(x => inS(x.p));
    const miss = fx.filter(f => f.state === 'miss').length, chg = fx.filter(f => f.state === 'chg').length, soon = fx.filter(f => f.state === 'soon').length;
    const openIss = is.filter(i => !store.ok[i.id] && i.lv !== 'gry').length;
    const minor = is.filter(i => !store.ok[i.id] && i.lv === 'gry').length;
    const big = cmpFor().filter(c => c.pl && Math.abs(c.diff) >= 5e6 && Math.abs(pct(c.cv, c.pv)) >= 30).length;
    const ord = pl.reduce((s, x) => s + x.ord, 0), pord = pl.reduce((s, x) => s + x.pord, 0);
    const C = (id, t, v, cl, s) => `<div class="card ${st.tab === id ? 'on' : ''}" data-tab="${id}"><div class="t">${t}</div><div class="v ${cl}">${v}</div><div class="s">${s}</div></div>`;
    return `<div class="cards">
      ${C('fixed', '빠진 월 고정비', miss, miss ? 'warn' : 'ok', `금액 변동 ${chg} · 아직 예정 ${soon}`)}
      ${C('iss', '확인할 이상 전표', openIss, openIss ? 'warn' : 'ok', `참고 ${minor}건 (프로젝트 빠짐·적요 없음 등)`)}
      ${C('cmp', '전월보다 크게 변한 계정', big, big ? 'warn' : '', `손익 계정, 500만원·30% 이상 · ${d.isCur ? `1~${d.D}일` : '한 달 전체'} 비교`)}
      ${C('pl', `경상이익 (${st.pf ? esc(pfName()) : '지점 합계'})`, won(ord), ord < 0 ? 'warn' : ord > 0 ? 'ok' : '', `${d.isCur ? '전월 같은 기간' : `${d.H[0].m}월 전체`} ${won(pord)}`)}
      ${tl && tl.rows ? C('tl', `거래처원장 · ${esc(tl.A.an)}`, won(tl.rows.reduce((s, x) => s + x.rest, 0)), '', `${won(tl.rows.length)}곳 잔액 합계 · ${data.T.m}월말`) : C('tl', '거래처원장', '계정 검색', '', '계정과목을 넣으면 거래처별 잔액·원장')}
    </div>`;
  }
  function render() {
    if (!data) return;
    if (st.page === 'home') {
      const ks = root.querySelector('.box > .main') ? root.querySelector('.box > .main').scrollTop : 0;
      box.innerHTML = head(data.T) + `<div class="main">${vHome()}</div>`;
      bindHead(); bindHome();
      const m = root.querySelector('.box > .main'); if (m && st.keep) m.scrollTop = ks; st.keep = false;
      return;
    }
    let body = '';
    if (st.tab === 'fixed') body = vFixed(); else if (st.tab === 'iss') body = vIss(); else if (st.tab === 'cmp') body = vCmp(); else if (st.tab === 'tl') body = vTl(); else body = vPl();
    const keepScroll = root.querySelector('.box > .main') ? root.querySelector('.box > .main').scrollTop : 0;
    box.innerHTML = head(data.T) + cards() + `<div class="main">${body}</div>`;
    bindHead();
    root.querySelectorAll('.card').forEach(c => c.onclick = () => { st.tab = c.dataset.tab; store.tab = st.tab; save(); render(); });
    bindBody();
    const m = root.querySelector('.box > .main'); if (m && st.keep) m.scrollTop = keepScroll; st.keep = false;
  }
  const issIn = i => !st.pf || i.ls.some(x => inS(x.p));
  const pfName = () => !st.pf ? '' : st.pf.startsWith('g:') ? `${st.pf.slice(2)} 전체` : (data.pname[st.pf.slice(2)] || st.pf.slice(2));
  const searchBar = (extra = '') => `<div class="bar"><input id="q" placeholder="검색 (계정·거래처·적요·프로젝트)" value="${esc(st.q)}" style="width:280px">${extra}<span class="sp"></span><button id="csv">이 표 CSV로 저장</button></div>`;
  const match = (...xs) => !st.q || xs.join(' ').toLowerCase().includes(st.q.toLowerCase());

  function vFixed() {
    const d = data;
    const lbl = { miss: '<span class="tag red">빠짐</span>', chg: '<span class="tag amb">금액 변동</span>', soon: '<span class="tag gry">예정</span>', done: '<span class="tag grn">처리됨</span>' };
    const H = d.H;
    const rows = d.fixed.filter(f => inS(f.last.p) && match(f.last.an, f.last.tn, f.last.pn, f.last.r) && (st.showDone || f.state !== 'done'));
    st.csv = [['상태', '프로젝트', '계정', '거래처', `${H[2].m}월`, `${H[1].m}월`, `${H[0].m}월`, `${d.T.m}월`, '차이', '보통 날짜', '최근 적요'],
      ...rows.map(f => [f.state, f.last.pn, f.last.an, f.last.tn, f.arr[2].amt, f.arr[1].amt, f.arr[0].amt, f.cur ? f.cur.amt : '', f.diff, f.exp, f.last.r])];
    const done = d.fixed.filter(f => f.state === 'done' && inS(f.last.p)).length;
    return `<div class="note">지난 3개월(${H[2].m}·${H[1].m}·${H[0].m}월)에 매달 들어온 고정비(통신·전력·수도광열·임차·리스·보험·용역·유지보수·지급수수료기타 등)를 프로젝트·계정·거래처 단위로 찾아 ${d.T.m}월에 들어왔는지 봐요.
      ${d.isCur ? `이번 달은 보통 날짜+3일이 지나도 없으면 '빠짐'으로 표시해요.` : ''} 거래처가 바뀐 경우엔 빠짐으로 보일 수 있어요.</div>
      ${searchBar(`<label class="mini"><input type="checkbox" id="sd" ${st.showDone ? 'checked' : ''}> 처리된 ${done}건도 보기</label>`)}
      <table><tr><th>상태</th><th>프로젝트</th><th>계정</th><th>거래처</th><th class="n">${H[2].m}월</th><th class="n">${H[1].m}월</th><th class="n">${H[0].m}월</th><th class="n">${d.T.m}월</th><th class="n">차이</th><th class="n">보통 날짜</th><th>최근 적요</th><th>전표 바로가기</th></tr>
      ${rows.map(f => `<tr class="${f.cur ? 'click' : ''}" data-fx="${esc(f.k)}"><td>${lbl[f.state]}</td><td>${esc(f.last.pn || '(없음)')}</td><td>${esc(f.last.an)}</td><td>${esc(f.last.tn)}</td>
        <td class="n">${won(f.arr[2].amt)}</td><td class="n">${won(f.arr[1].amt)}</td><td class="n">${won(f.arr[0].amt)}</td><td class="n">${f.cur ? won(f.cur.amt) : '<span class="dim">—</span>'}</td>
        <td class="n">${f.cur ? sgn(f.diff) : ''}</td><td class="n">${f.exp}일</td><td class="mini">${esc(f.last.r)}</td>
        <td style="white-space:nowrap">${f.cur ? go(f.cur.v, `${d.T.m}월 ↗`) + ' ' : ''}${go(f.last.v, `${H[0].m}월 ↗`)}</td></tr>`).join('') || '<tr><td colspan="12" class="dim">해당 항목이 없어요</td></tr>'}</table>`;
  }
  function vIss() {
    const d = data;
    const lvTag = { red: 'red', amb: 'amb', gry: 'gry' };
    const list = d.issues.filter(i => issIn(i) && (st.showOk || !store.ok[i.id]) && (st.showMinor || i.lv !== 'gry') && match(i.kind, i.note, ...i.ls.map(x => `${x.an} ${x.tn} ${x.r} ${x.pn}`)));
    st.csv = [['구분', '날짜', '승인번호', '프로젝트', '계정', '거래처', '차대', '금액', '적요', '작성자', '설명'],
      ...list.flatMap(i => i.ls.map(x => [i.kind, x.dt, x.n, x.pn, x.an, x.tn, x.dr ? '차변' : '대변', x.m, x.r, x.k, i.note]))];
    const minor = d.issues.filter(i => i.lv === 'gry' && issIn(i)).length;
    return `<div class="note">이번 기간 전표에서 차대 불일치, 같은 날 똑같이 두 번 이상 들어간 전표, 프로젝트가 빠진 손익·선수금 줄, 적요 없는 줄을 찾아요. 확인한 건은 [확인함]을 누르면 이 PC에서 숨겨져요.</div>
      ${searchBar(`<label class="mini"><input type="checkbox" id="sm" ${st.showMinor ? 'checked' : ''}> 참고 항목 ${minor}건도 보기</label><label class="mini"><input type="checkbox" id="so" ${st.showOk ? 'checked' : ''}> 확인함 표시한 것도 보기</label>`)}
      <table><tr><th>구분</th><th>날짜</th><th>승인번호</th><th>프로젝트</th><th>계정 / 거래처</th><th class="n">금액</th><th>적요</th><th>작성자</th><th></th></tr>
      ${list.slice(0, 400).map(i => {
        const vs = i.group || [i.ls];
        return vs.map((ls, j) => ls.map((x, li) => `<tr class="${store.ok[i.id] ? 'ok' : ''}">
          <td>${j === 0 && li === 0 ? `<span class="tag ${lvTag[i.lv]}">${esc(i.kind)}</span><div class="mini">${esc(i.note)}</div>` : ''}</td>
          <td>${li === 0 ? `${x.dt.slice(4, 6)}/${x.dt.slice(6)}` : ''}</td><td style="white-space:nowrap">${li === 0 ? '#' + esc(x.n) + ' ' + go(x, '전표 ↗') : ''}</td><td>${esc(x.pn) || '<span class="tag red">없음</span>'}</td>
          <td>${x.dr ? '' : '<span class="dim">(대)</span> '}${esc(x.an)}<div class="mini">${esc(x.tn)}</div></td><td class="n">${won(x.m)}</td><td class="mini">${esc(x.r)}</td><td class="mini">${esc(x.k)}</td>
          <td>${j === 0 && li === 0 ? `<button data-ok="${esc(i.id)}">${store.ok[i.id] ? '되돌리기' : '확인함'}</button>` : ''}</td></tr>`).join('')).join('');
      }).join('') || '<tr><td colspan="9" class="dim">확인할 전표가 없어요 👍</td></tr>'}
      ${list.length > 400 ? `<tr><td colspan="9" class="dim">… 외 ${list.length - 400}건 (검색으로 좁혀 보세요)</td></tr>` : ''}</table>`;
  }
  function vCmp() {
    const d = data;
    const list = cmpFor().filter(c => (st.cmpAll || c.pl) && match(c.a, c.an));
    st.csv = [['계정코드', '계정', `당월 1~${d.D}일`, `전월 1~${d.pD}일`, '증감', '증감률(%)', '전월 전체'], ...list.map(c => [c.a, c.an, c.cv, c.pv, c.diff, isFinite(pct(c.cv, c.pv)) ? pct(c.cv, c.pv).toFixed(1) : '신규', c.pf])];
    return `<div class="note">${d.isCur ? `${d.T.m}월 1~${d.D}일과 ${d.H[0].m}월 1~${d.pD}일을 같은 기간으로 비교해요.` : `${d.T.m}월과 ${d.H[0].m}월 한 달 전체를 비교해요.`} 매출·영업외수익은 대변−차변, 비용은 차변−대변 기준. 줄을 누르면 ${d.T.m}월 전표가 나와요.</div>
      ${searchBar(`<label class="mini"><input type="checkbox" id="ca" ${st.cmpAll ? 'checked' : ''}> 재무상태 계정도 보기</label>`)}
      <table><tr><th>계정</th><th class="n">${d.T.m}월 1~${d.D}일</th><th class="n">${d.H[0].m}월 1~${d.pD}일</th><th class="n">증감</th><th class="n">증감률</th><th class="n">${d.H[0].m}월 전체</th></tr>
      ${list.map(c => { const p = pct(c.cv, c.pv); const hot = c.pl && Math.abs(c.diff) >= 5e6 && Math.abs(p) >= 30;
        return `<tr class="click" data-acct="${esc(c.a)}"><td>${hot ? '<span class="tag amb">크게 변함</span> ' : ''}${esc(c.an)} <span class="mini">${esc(c.a)}${c.pl ? '' : ' · ' + c.side}</span></td>
        <td class="n">${won(c.cv)}</td><td class="n">${won(c.pv)}</td><td class="n">${sgn(c.diff)}</td><td class="n">${pctTxt(p)}</td><td class="n dim">${won(c.pf)}</td></tr>`; }).join('')}</table>`;
  }
  function vPl() {
    const d = data;
    const list = d.pl.filter(x => inS(x.p) && match(x.pn, x.p));
    const tot = k => list.reduce((s, x) => s + x[k], 0);
    st.csv = [['구분', '프로젝트코드', '프로젝트', '매출', '매출원가', '매출총이익', '판관비', '영업이익', '영업외(순)', '경상이익', '전월 같은 기간 경상이익', '증감'],
      ...list.map(x => [x.grp, x.p, x.pn, x.rev, x.cogs, x.gp, x.sga, x.op, x.non, x.ord, x.pord, x.ord - x.pord])];
    let g = '';
    const rows = list.map(x => { const gh = x.grp !== g ? `<tr class="grp"><td colspan="10">${x.grp}</td></tr>` : ''; g = x.grp;
      return gh + `<tr class="click" data-pjt="${esc(x.p)}"><td>${esc(x.pn)} <span class="mini">${esc(x.p)}</span></td><td class="n">${won(x.rev)}</td><td class="n">${won(x.cogs)}</td><td class="n">${won(x.gp)}</td><td class="n">${won(x.sga)}</td>
        <td class="n">${won(x.op)}</td><td class="n">${won(x.non)}</td><td class="n"><b>${col(x.ord)}</b></td><td class="n dim">${won(x.pord)}</td><td class="n">${sgn(x.ord - x.pord)}</td></tr>`; }).join('');
    return `<div class="note">프로젝트(지점)별 ${d.T.m}월 1~${d.D}일 손익이에요. 영업외에는 판매장려금(VWK)·이자 등이 들어가요.
      ${d.isCur ? '<b>상품·부품 매출원가는 보통 월말에 한 번에 전표가 들어와서, 월중에는 영업 지점 이익이 크게 보여요.</b>' : ''} 줄을 누르면 일별 흐름과 계정별 내역이 나와요.</div>
      ${searchBar()}
      <table><tr><th>프로젝트</th><th class="n">매출</th><th class="n">매출원가</th><th class="n">매출총이익</th><th class="n">판관비</th><th class="n">영업이익</th><th class="n">영업외(순)</th><th class="n">경상이익</th><th class="n">${d.isCur ? '전월 같은 기간' : `${d.H[0].m}월 전체`}</th><th class="n">증감</th></tr>
      ${rows}<tr class="tot"><td>합계</td><td class="n">${won(tot('rev'))}</td><td class="n">${won(tot('cogs'))}</td><td class="n">${won(tot('gp'))}</td><td class="n">${won(tot('sga'))}</td><td class="n">${won(tot('op'))}</td><td class="n">${won(tot('non'))}</td><td class="n">${col(tot('ord'))}</td><td class="n">${won(tot('pord'))}</td><td class="n">${sgn(tot('ord') - tot('pord'))}</td></tr></table>`;
  }

  function bindBody() {
    const q = root.getElementById('q');
    if (q) { q.oninput = e => { st.q = e.target.value; const pos = e.target.selectionStart; render(); const n = root.getElementById('q'); n.focus(); n.setSelectionRange(pos, pos); }; }
    const ck = (id, k) => { const el = root.getElementById(id); if (el) el.onchange = e => { st[k] = e.target.checked; render(); }; };
    ck('sd', 'showDone'); ck('sm', 'showMinor'); ck('so', 'showOk'); ck('ca', 'cmpAll');
    bindTl();
    const csvB = root.getElementById('csv'); if (csvB) csvB.onclick = () => downloadCsv(st.csv, `아마란스현황판_${CFG.coNm}_${data.T.key}_${{ fixed: '고정비', iss: '이상전표', cmp: '전월대비', pl: '지점손익', tl: `거래처원장_${tl && tl.A ? tl.A.ac : ''}` }[st.tab]}.csv`);
    root.querySelectorAll('[data-ok]').forEach(b => b.onclick = () => { const id = b.dataset.ok; if (store.ok[id]) delete store.ok[id]; else store.ok[id] = TODAY; save(); st.keep = true; render(); });
    root.querySelectorAll('[data-acct]').forEach(r => r.onclick = () => drawAcct(r.dataset.acct));
    root.querySelectorAll('[data-pjt]').forEach(r => r.onclick = () => drawPjt(r.dataset.pjt));
    root.querySelectorAll('[data-fx]').forEach(r => r.onclick = () => { const f = data.fixed.find(x => x.k === r.dataset.fx); if (f && f.cur) drawRows(`${f.last.pn} · ${f.last.an} · ${f.last.tn}`, data.rows.filter(x => `${x.p}|${x.a}|${x.t}` === f.k && x.dr)); });
  }
  function downloadCsv(rows, name) {
    const e = v => (v == null ? '' : /[",\r\n]/.test(String(v)) ? '"' + String(v).replace(/"/g, '""') + '"' : String(v));
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['﻿' + rows.map(r => r.map(e).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' }));
    a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  }

  function closeDrawer() { const d = root.querySelector('.drawer'); if (d) d.remove(); if (st.pend) { st.pend = false; st.keep = true; render(); } }
  function drawer(title, html) {
    closeDrawer();
    const el = document.createElement('div'); el.className = 'drawer';
    el.innerHTML = `<header><h1 style="font-size:16px">${title}</h1><span class="sp"></span><button class="x" id="dx">✕</button></header><div class="main">${html}</div>`;
    box.appendChild(el); el.querySelector('#dx').onclick = closeDrawer;
    return el;
  }
  const rowsTable = ls => `<table><tr><th>날짜</th><th>승인번호</th><th>프로젝트</th><th>계정</th><th>거래처</th><th class="n">차변</th><th class="n">대변</th><th>적요</th><th>작성자</th></tr>
    ${ls.slice(0, 500).map(x => `<tr><td>${x.dt.slice(4, 6)}/${x.dt.slice(6)}</td><td style="white-space:nowrap">#${esc(x.n)} ${go(x)}</td><td>${esc(x.pn)}</td><td>${esc(x.an)}</td><td>${esc(x.tn)}</td><td class="n">${x.dr ? won(x.m) : ''}</td><td class="n">${x.dr ? '' : won(x.m)}</td><td class="mini">${esc(x.r)}</td><td class="mini">${esc(x.k)}</td></tr>`).join('')}
    ${ls.length > 500 ? `<tr><td colspan="9" class="dim">금액 큰 순 500줄만 보여요 (전체 ${won(ls.length)}줄)</td></tr>` : ''}</table>`;
  function drawRows(title, ls) {
    ls = [...ls].sort((a, b) => b.m - a.m);
    drawer(esc(title) + ` <span class="sub">${won(ls.length)}줄</span>`, rowsTable(ls));
  }
  function drawAcct(a) {
    const c = cmpFor().find(x => x.a === a);
    drawRows(`${c ? c.an : a} (${a})${st.pf ? ' · ' + pfName() : ''} · ${data.T.m}월 1~${data.D}일`, data.rows.filter(x => x.a === a && inS(x.p)));
  }
  function drawPjt(p) {
    const d = data, x = d.pl.find(y => y.p === p); if (!x) return;
    const c = d.agg.pjt[p], q = d.aggH[0].pjt[p];
    const cum = (o, n) => { const out = []; let s = 0; for (let i = 1; i <= n; i++) { s += o ? (o.rev[i]) : 0; out.push(s); } return out; };
    const cumO = (o, n) => { const out = []; let s = 0; for (let i = 1; i <= n; i++) { s += o ? (o.rev[i] - o.cogs[i] - o.sga[i] + o.non[i]) : 0; out.push(s); } return out; };
    const chart = (title, a, b) => {
      const W = 440, Hh = 150, n = Math.max(d.T.days, d.H[0].days), all = [...a, ...b, 0], mx = Math.max(...all), mn = Math.min(...all), rg = (mx - mn) || 1;
      const X = i => 36 + (i / (n - 1)) * (W - 46), Y = v => 10 + (1 - (v - mn) / rg) * (Hh - 30);
      const path = arr => arr.map((v, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join('');
      return `<div style="background:#fbfaff;border-radius:12px;padding:10px 12px"><div style="font-weight:600;margin-bottom:2px">${title}</div>
        <div class="lg"><span><i></i>${d.T.m}월 ${won(a[a.length - 1] || 0)}</span><span><i class="p"></i>${d.H[0].m}월 ${d.isCur ? `${won(b[Math.min(a.length, b.length) - 1] || 0)} (같은 날까지)` : `${won(b[b.length - 1] || 0)} (전체)`}</span></div>
        <svg width="${W}" height="${Hh}" style="display:block"><line x1="36" x2="${W - 10}" y1="${Y(0)}" y2="${Y(0)}" stroke="#e3e0f3"/>
        <text x="0" y="${Y(mx) + 4}" font-size="10" fill="#9a97b0">${(mx / 1e6).toFixed(0)}백만</text><text x="0" y="${Y(mn) + 4}" font-size="10" fill="#9a97b0">${(mn / 1e6).toFixed(0)}백만</text>
        <path d="${path(b)}" fill="none" stroke="#a9a6bd" stroke-width="2" stroke-dasharray="5 4"/><path d="${path(a)}" fill="none" stroke="${P}" stroke-width="2.5"/>
        <text x="36" y="${Hh - 4}" font-size="10" fill="#9a97b0">1일</text><text x="${W - 30}" y="${Hh - 4}" font-size="10" fill="#9a97b0">${n}일</text></svg></div>`;
    };
    const byAcct = {};
    for (const r of d.rows) if (r.p === p && cls(r.a)) { const k = cls(r.a); const o = byAcct[r.a] || (byAcct[r.a] = { an: r.an, k, v: 0 }); o.v += ((k === 'rev' || k === 'non') ? (r.dr ? -1 : 1) : (r.dr ? 1 : -1)) * r.m; }
    const kn = { rev: '매출', cogs: '매출원가', sga: '판관비', non: '영업외' };
    const accts = Object.entries(byAcct).sort((a, b) => ['rev', 'cogs', 'sga', 'non'].indexOf(a[1].k) - ['rev', 'cogs', 'sga', 'non'].indexOf(b[1].k) || Math.abs(b[1].v) - Math.abs(a[1].v));
    const el = drawer(`${esc(x.pn)} <span class="sub">${esc(p)} · ${d.T.m}월 1~${d.D}일</span>`,
      `<div style="display:flex;gap:12px;flex-wrap:wrap;margin-bottom:12px">${chart('매출 누적', cum(c, d.D), cum(q, d.H[0].days))}${chart('경상이익 누적', cumO(c, d.D), cumO(q, d.H[0].days))}</div>
      <table><tr><th>구분</th><th>계정</th><th class="n">금액</th></tr>${accts.map(([a, o]) => `<tr class="click" data-pa="${esc(a)}"><td><span class="tag gry">${kn[o.k]}</span></td><td>${esc(o.an)} <span class="mini">${esc(a)}</span></td><td class="n">${won(o.v)}</td></tr>`).join('')}</table>`);
    el.querySelectorAll('[data-pa]').forEach(r => r.onclick = () => drawRows(`${x.pn} · ${byAcct[r.dataset.pa].an}`, d.rows.filter(y => y.p === p && y.a === r.dataset.pa)));
  }

  const FAV = [['2590001', '선수금(차량대)'], ['1200001', '미수금(일반)'], ['1080000', '외상매출금'], ['2510000', '외상매입금'], ['2530000', '미지급금']];
  function vHome() {
    if (!ytd || ytd.key !== data.T.key) ytdFill();
    const d = data, sv = st.pf; st.pf = '';
    try {
      const miss = d.fixed.filter(f => f.state === 'miss'), chg = d.fixed.filter(f => f.state === 'chg');
      const iss = d.issues.filter(i => !store.ok[i.id] && i.lv !== 'gry');
      const big = cmpFor().filter(c => c.pl && Math.abs(c.diff) >= 5e6 && Math.abs(pct(c.cv, c.pv)) >= 30).sort((a, b) => Math.abs(b.diff) - Math.abs(a.diff));
      const ord = d.pl.reduce((s, x) => s + x.ord, 0), pord = d.pl.reduce((s, x) => s + x.pord, 0);
      const n = miss.length + iss.length + big.length;
      const day = now.toLocaleDateString('ko-KR', { month: 'long', day: 'numeric', weekday: 'short' });
      const per = d.isCur ? `${d.T.m}월 1~${d.D}일` : `${d.T.label} 전체`;
      const T = (tab, t, v, cl, s) => `<div class="card" data-jt="${tab}"><div class="t">${t}</div><div class="v ${cl}">${v}</div><div class="s">${s}</div></div>`;
      const more = tab => `<span class="more" data-jt="${tab}">전체 보기 →</span>`;
      const none = t => `<div class="row" style="cursor:default"><span class="dim">${t}</span></div>`;
      const fxRows = [...miss, ...chg].slice(0, 6).map(f => `<div class="row" data-jt="fixed"><span class="tag ${f.state === 'miss' ? 'red' : 'amb'}">${f.state === 'miss' ? '전표없음' : '금액 변동'}</span>
        <span class="f">${esc(f.last.pn || '(없음)')} · ${esc(f.last.an)} · ${esc(f.last.tn)}</span><span class="n">${f.state === 'miss' ? `${won(f.arr[0].amt)} <span class="mini">보통 ${f.exp}일</span>` : sgn(f.diff)}</span></div>`).join('') || none('빠진 고정비가 없어요 👍');
      const isRows = iss.slice(0, 6).map(i => { const x = i.ls[0]; return `<div class="row" data-jt="iss"><span class="tag ${i.lv === 'red' ? 'red' : 'amb'}">${esc(i.kind)}</span>
        <span class="f">${x.dt.slice(4, 6)}/${x.dt.slice(6)} · ${esc(x.an)} · ${esc(x.tn)}</span><span class="n">${won(x.m)}</span></div>`; }).join('') || none('확인할 이상 전표가 없어요 👍');
      const cmRows = big.slice(0, 6).map(c => `<div class="row" data-ja="${esc(c.a)}"><span class="f">${esc(c.an)} <span class="mini">${esc(c.a)}</span></span><span class="n">${sgn(c.diff)} <span class="mini">${pctTxt(pct(c.cv, c.pv))}</span></span></div>`).join('') || none('크게 변한 손익 계정이 없어요');
      const brRows = grp => { const ls = d.pl.filter(x => x.grp === grp), mx = Math.max(1, ...ls.map(x => Math.abs(x.ord)));
        return ls.map(x => `<div class="row" data-jp="${esc(x.p)}"><span class="f">${esc(x.pn)}</span>
          <span class="bar2"><i style="left:0;width:${(Math.abs(x.ord) / mx * 100).toFixed(1)}%;background:${x.ord < 0 ? '#ef8fa8' : P}"></i></span><span class="n" style="width:104px;text-align:right">${col(x.ord)}</span></div>`).join('') || none(`${grp} 지점 손익이 없어요`); };
      const g = k => d.pl.filter(x => x.grp === k).reduce((s, x) => s + x.ord, 0);
      return `<div class="hero"><div class="hl"><div>안녕하세요 👋 ${esc(day)}</div>
          <div class="big">${per} 기준, 확인할 것이 ${n}건 있어요</div>
          <div class="mini">빠진 고정비 ${miss.length} · 이상 전표 ${iss.length} · 크게 변한 계정 ${big.length} &nbsp;|&nbsp; ${atTxt(d.at)} 조회 · ${AUTO_TXT} 자동 갱신 · ${d.verify.ok ? '서버 합계와 일치' : '⚠ 서버 합계와 다름'}</div></div>
        <div class="qs"><div class="t">🧾 전표 검색 <span class="mini">${d.T.m}월${d.isCur ? ` 1~${d.D}일` : ''} 전표 ${won(d.rows.length)}줄에서</span></div>
          <div style="display:flex;gap:6px"><input id="jq" placeholder="적요·거래처·고객명·차대번호·금액·승인번호" style="flex:1"><button id="jgo" class="pri">검색</button></div>
          <div class="mini" id="jmsg" style="margin-top:4px">띄어 쓰면 모두 들어간 줄만 찾아요 (예: 송파 탁송)</div></div>
        <div class="qs"><div class="t">🔎 거래처원장 바로 찾기</div>
          <div style="display:flex;gap:6px"><input id="hq" list="hacs" placeholder="계정과목 코드나 이름 (예: 선수금, 1200001)" style="flex:1"><datalist id="hacs">${acctList().map(([a, nm]) => `<option value="${esc(a)} ${esc(nm)}">`).join('')}</datalist><button id="hgo" class="pri">조회</button></div>
          <div class="mini" id="hmsg" style="margin-top:4px"></div>
          <div class="chips">${FAV.map(([a, nm]) => `<button data-fav="${a}">${esc(nm)}</button>`).join('')}</div></div></div>
      <div class="tiles">
        ${T('fixed', '빠진 월 고정비', miss.length, miss.length ? 'warn' : 'ok', `금액 변동 ${chg.length}건`)}
        ${T('iss', '확인할 이상 전표', iss.length, iss.length ? 'warn' : 'ok', '차대 불일치·중복·프로젝트 빠짐')}
        ${T('cmp', '전월보다 크게 변한 계정', big.length, big.length ? 'warn' : '', '손익 계정, 500만원·30% 이상')}
        ${T('pl', '경상이익 (회사 전체)', won(ord), ord < 0 ? 'warn' : ord > 0 ? 'ok' : '', `영업 ${won(g('영업'))} · 정비 ${won(g('정비'))} · 전월 ${won(pord)}`)}
      </div>
      <div class="panels">
        <div class="pnl w2"><h3>📌 고정비현황 ${more('fixed')}</h3>${fxRows}</div>
        <div class="pnl"><h3>⚠️ 확인할 이상 전표 ${more('iss')}</h3>${isRows}</div>
        <div class="pnl"><h3>📈 전월보다 크게 변한 계정 ${more('cmp')}</h3>${cmRows}</div>
        <div class="pnl w2"><h3>📊 월별 총 손익 <span class="mini">회사 전체</span> ${more('pl')}</h3><div id="mpl">${monthPl()}</div></div>
        <div class="pnl"><h3>🏢 영업 지점 경상이익 ${more('pl')}</h3>${brRows('영업')}</div>
        <div class="pnl"><h3>🔧 AS 지점 경상이익 ${more('pl')}</h3>${brRows('정비')}</div>
      </div>
      <div class="mini" style="margin-top:12px">홈은 지점 선택과 관계없이 회사 전체 기준이에요. 자세한 내용과 지점별 보기는 📋 전표현황판에서 볼 수 있어요.</div>`;
    } finally { st.pf = sv; }
  }

  const plTot = o => { const r = { rev: 0, cogs: 0, sga: 0, non: 0 }; for (const x of Object.values(o.pjt || {})) for (const k in r) r[k] += sumTo(x[k], 31); return r; };
  const plFin = m => { m.gp = m.rev - m.cogs; m.ord = m.gp - m.sga + m.non; return m; };
  let ytd = null; // { key, m: {YYYYMM: 합계}, need, busy, err }
  async function ytdFill() {
    const d = data, T = d.T, key = T.key, need = Math.max(0, T.m - 4);
    ytd = { key, m: {}, need, busy: need > 0 };
    const upd = () => { const el = root.getElementById('mpl'); if (el && data && data.T.key === key) el.innerHTML = monthPl(); };
    try {
      for (let mm = 1; mm <= need; mm++) {
        const M = mon(T.y, mm);
        let c = await idb.get('pl:' + M.key);
        if (!cacheOk(M, c)) { const rows = await journal(`${M.key}01`, `${M.key}${pad(M.days)}`); c = { v: AGG_V, fetched: TODAY, rows: rows.length, ...plTot(aggregate(rows)) }; await idb.set('pl:' + M.key, c); }
        if (!ytd || ytd.key !== key) return;
        ytd.m[M.key] = c; upd();
      }
    } catch (e) { if (ytd && ytd.key === key) ytd.err = String(e.message || e); }
    if (ytd && ytd.key === key) { ytd.busy = false; upd(); }
  }
  function monthPl() {
    const d = data;
    const ms = [...[2, 1, 0].map(i => plFin({ M: d.H[i], ...plTot(d.aggH[i]) })), plFin({ M: d.T, ...plTot(d.agg), part: d.isCur })];
    const yk = ytd && ytd.key === d.T.key ? ytd : null, got = yk ? Object.keys(yk.m).length : 0, need = Math.max(0, d.T.m - 4), full = got >= need;
    const Y = plFin({ rev: 0, cogs: 0, sga: 0, non: 0 });
    if (full) { for (const o of [...Object.values(yk ? yk.m : {}), ...ms]) for (const k of ['rev', 'cogs', 'sga', 'non']) Y[k] += o[k]; plFin(Y); }
    const bs = [...ms.map(m => ({ v: m.ord, lb: `${m.M.m}월`, part: m.part })), { v: full ? Y.ord : 0, lb: `${d.T.y}년 누계`, ytd: true, wait: !full }];
    const W = 640, Hh = 156, top = 20, bot = 40, plot = Hh - top - bot;
    const posMax = Math.max(0, ...bs.map(b => b.v)), negMax = Math.max(0, ...bs.map(b => -b.v)), all = (posMax + negMax) || 1;
    const zero = top + plot * posMax / all, mx = all, span = plot;
    const bw = 56, gap = W / bs.length;
    const bars = bs.map((b, i) => { const cx = gap * i + gap / 2, h = Math.abs(b.v) / mx * span, x = cx - bw / 2, y = b.v >= 0 ? zero - h : zero;
      const ly = b.v >= 0 ? y - 5 : y + h + 13;
      const GOLD = 'url(#gold)';
      const fill = b.ytd ? GOLD : (b.v < 0 ? '#ef8fa8' : P);
      const bar = b.wait ? `<text x="${cx}" y="${zero - 5}" font-size="11" text-anchor="middle" fill="#9a97b0">받는 중…</text>`
        : `<rect x="${x}" y="${y}" width="${bw}" height="${Math.max(h, 1)}" rx="6" fill="${fill}" opacity="${b.part ? .55 : 1}"/><text x="${cx}" y="${ly}" font-size="11" text-anchor="middle" fill="#5d5a78"${b.ytd ? ' font-weight="700"' : ''}>${(b.v / 1e6).toFixed(0)}백만</text>`;
      return `${b.ytd ? `<line x1="${gap * i}" x2="${gap * i}" y1="${top - 10}" y2="${Hh - 18}" stroke="#e3e0f3" stroke-dasharray="4 4"/>` : ''}${bar}
        <text x="${cx}" y="${Hh - 4}" font-size="11.5" text-anchor="middle" fill="${b.ytd ? '#a8801a' : '#77748f'}"${b.ytd ? ' font-weight="700"' : ''}>${b.lb}</text>`; }).join('');
    const svg = `<svg viewBox="0 0 ${W} ${Hh}" width="100%" style="display:block;max-height:220px"><defs><linearGradient id="gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f5d77a"/><stop offset="1" stop-color="#c9a227"/></linearGradient></defs><line x1="0" x2="${W}" y1="${zero}" y2="${zero}" stroke="#e3e0f3"/>${bars}</svg>`;
    const yc = k => full ? (k === 'ord' ? `<b>${col(Y[k])}</b>` : won(Y[k])) : `<span class="dim">${yk && yk.err ? '실패' : '…'}</span>`;
    const r = (t, k, b) => `<tr${b ? ' class="tot"' : ''}><td>${t}</td>${ms.map(m => `<td class="n">${b ? col(m[k]) : won(m[k])}</td>`).join('')}<td class="n" style="background:#f6f4ff">${yc(k)}</td></tr>`;
    const yh = `${d.T.y}년 누계 <span class="mini">1~${d.T.m}월${d.isCur ? ` ${d.D}일` : ''}</span>`;
    const ynote = full ? '' : yk && yk.err ? ` · <span class="neg">누계 계산 실패: ${esc(yk.err)}</span>` : ` · 누계용 1~${need}월 손익을 받는 중 (${got}/${need}개월, 처음 한 번만 받고 이 PC에 저장해요)`;
    return `${svg}<table style="margin-top:18px"><tr><th></th>${ms.map(m => `<th class="n">${m.M.m}월${m.part ? ` <span class="mini">1~${d.D}일</span>` : ''}</th>`).join('')}<th class="n" style="background:#e9e5ff">${yh}</th></tr>
      ${r('매출', 'rev')}${r('매출원가', 'cogs')}${r('매출총이익', 'gp')}${r('판관비', 'sga')}${r('영업외(순)', 'non')}${r('경상이익', 'ord', 1)}</table>
      <div class="mini" style="margin-top:4px">막대 = 경상이익${d.isCur ? ' · 이번 달은 아직 진행 중이라 흐리게 표시 (매출원가는 보통 월말에 들어와요)' : ''}${ynote}</div>`;
  }
  function searchRows(q) {
    const ws = q.toLowerCase().split(/\s+/).filter(Boolean), num = /^[\d,]+$/.test(q.trim()) ? Number(q.replace(/,/g, '')) : null;
    return data.rows.filter(x => (num != null && x.m === num) || ws.every(w => `${x.r} ${x.tn} ${x.t} ${x.an} ${x.a} ${x.pn} ${x.n} ${x.k}`.toLowerCase().includes(w)));
  }

  function drawSearch(v, all) {
    const cnt = {}, pn = {};
    for (const x of all) { cnt[x.p] = (cnt[x.p] || 0) + 1; pn[x.p] = x.pn; }
    const ps = Object.keys(cnt).map(p => ({ p, pn: pn[p] || '(프로젝트 없음)', g: grpOf(p, pn[p]) }));
    const G = ['영업', '정비', '중고차', '본사·기타'].filter(g => ps.some(x => x.g === g));
    const gc = g => ps.filter(x => x.g === g).reduce((s, x) => s + cnt[x.p], 0);
    const opts = `<option value="">전체 프로젝트 (${won(all.length)}줄)</option>` + G.map(g => `<optgroup label="${g}"><option value="g:${g}">${g} 전체 (${won(gc(g))}줄)</option>${ps.filter(x => x.g === g).sort((a, b) => (a.p || 'zz').localeCompare(b.p || 'zz')).map(x => `<option value="p:${esc(x.p)}">${esc(x.pn)}${x.p ? ' ' + esc(x.p) : ''} (${won(cnt[x.p])}줄)</option>`).join('')}</optgroup>`).join('');
    const el = drawer(`전표 검색 '${esc(v)}' <span class="sub">${data.T.m}월${data.isCur ? ` 1~${data.D}일` : ''}</span>`,
      `<div class="bar"><select id="spf">${opts}</select><span class="mini" id="scnt"></span><span class="sp"></span><button id="scsv">이 결과 CSV로 저장</button></div><div id="sres"></div>`);
    let cur = all;
    const show = () => {
      const f = el.querySelector('#spf').value;
      cur = all.filter(x => !f || (f.startsWith('g:') ? grpOf(x.p, x.pn) === f.slice(2) : x.p === f.slice(2))).sort((a, b) => b.m - a.m);
      const dr = cur.filter(x => x.dr).reduce((s, x) => s + x.m, 0), cr = cur.filter(x => !x.dr).reduce((s, x) => s + x.m, 0);
      el.querySelector('#spf').classList.toggle('on', !!f);
      el.querySelector('#scnt').innerHTML = `${won(cur.length)}줄 · 차변 ${won(dr)} · 대변 ${won(cr)}`;
      el.querySelector('#sres').innerHTML = rowsTable(cur);
    };
    el.querySelector('#spf').onchange = show;
    el.querySelector('#scsv').onclick = () => downloadCsv([['날짜', '승인번호', '프로젝트코드', '프로젝트', '계정코드', '계정', '거래처코드', '거래처', '차변', '대변', '적요', '작성자'],
      ...cur.map(x => [x.dt, x.n, x.p, x.pn, x.a, x.an, x.t, x.tn, x.dr ? x.m : '', x.dr ? '' : x.m, x.r, x.k])], `아마란스현황판_${CFG.coNm}_${data.T.key}_전표검색_${v}.csv`);
    show();
  }
  function bindHome() {
    const runAc = ac => { st.pf = ''; store.pf = ''; store.tlAc = ac; tlRun(ac); goPage('jp', 'tl'); };
    const q = root.getElementById('hq');
    const go1 = () => { const ac = findAcct(q.value); if (!ac) { root.getElementById('hmsg').textContent = '그런 계정을 못 찾았어요. 7자리 코드로 넣어 보세요.'; return; } runAc(ac); };
    root.getElementById('hgo').onclick = go1;
    q.onkeydown = e => { if (e.key === 'Enter') { e.stopPropagation(); go1(); } };
    root.querySelectorAll('[data-fav]').forEach(b => b.onclick = () => runAc(b.dataset.fav));
    const jq = root.getElementById('jq');
    const js = () => { const v = jq.value.trim(); if (!v) return; const ls = searchRows(v);
      if (!ls.length) { root.getElementById('jmsg').textContent = `'${v}'이(가) 들어간 전표가 없어요`; return; }
      drawSearch(v, ls); };
    root.getElementById('jgo').onclick = js;
    jq.onkeydown = e => { if (e.key === 'Enter') { e.stopPropagation(); js(); } };
    root.querySelectorAll('[data-jt]').forEach(el => el.onclick = e => { e.stopPropagation(); st.pf = ''; store.pf = ''; goPage('jp', el.dataset.jt); });
    root.querySelectorAll('[data-ja]').forEach(el => el.onclick = () => { st.pf = ''; drawAcct(el.dataset.ja); });
    root.querySelectorAll('[data-jp]').forEach(el => el.onclick = () => drawPjt(el.dataset.jp));
  }

  function acctList() {
    const m = {};
    for (const o of [data.agg, ...(data.aggH || [])]) if (o && o.acct) for (const [a, x] of Object.entries(o.acct)) if (!m[a]) m[a] = x.an;
    return Object.entries(m).sort((a, b) => a[0].localeCompare(b[0]));
  }
  function findAcct(q) {
    q = String(q || '').trim(); if (!q) return null;
    const m = q.match(/^\d{7}/); if (m) return m[0];
    const ls = acctList(), lo = q.toLowerCase();
    const hit = ls.find(([, n]) => n.toLowerCase() === lo) || ls.find(([, n]) => n.toLowerCase().includes(lo));
    return hit ? hit[0] : null;
  }
  const tlKey = ac => `${ac}|${data.T.key}|${data.to}`;
  async function tlRun(ac) {
    const key = tlKey(ac), from = `${data.T.key}01`, to = data.to;
    tl = { key, ac, loading: true }; st.keep = false; if (st.tab === 'tl') render();
    try {
      const A = await tlAcct(ac, from, to);
      if (!A) throw new Error(`계정 ${ac}을(를) 찾지 못했어요`);
      const rows = await tlBalance(A, from, to);
      if (tl.key === key) tl = { key, ac, A, rows };
    } catch (e) { if (tl.key === key) tl = { key, ac, err: String(e.message || e) }; }
    if (st.tab === 'tl') { st.keep = true; render(); }
  }
  function vTl() {
    const d = data;
    if (!tl && store.tlAc) tlRun(store.tlAc);
    else if (tl && tl.ac && !tl.loading && tl.key !== tlKey(tl.ac)) tlRun(tl.ac); // 다른 달을 고른 경우
    const opts = acctList().map(([a, n]) => `<option value="${esc(a)} ${esc(n)}">`).join('');
    const cur = tl && tl.A ? `${tl.A.ac} ${tl.A.an}` : (tl && tl.ac) || store.tlAc || '';
    const bar = `<div class="bar"><input id="tlq" list="tlacs" placeholder="계정과목 (코드 또는 이름, 예: 1200001 · 미수금 · 선수금)" value="${esc(st.tlQ || cur)}" style="width:360px"><datalist id="tlacs">${opts}</datalist>
      <button id="tlgo" class="pri">조회</button><span class="mini" id="tlmsg"></span><span class="sp"></span>
      <input id="q" placeholder="거래처 검색" value="${esc(st.q)}" style="width:180px"><button id="csv">이 표 CSV로 저장</button></div>`;
    const note = `<div class="note">아마란스 <b>거래처원장(세목별)</b>과 같은 조회예요. 기간은 ${d.T.m}월 1일 ~ ${d.to.slice(4, 6)}/${d.to.slice(6)}, 잔액은 회계연도 처음부터 쌓인 금액이에요.
      ${d.T.m}월말 잔액이 0인 거래처는 아마란스 화면처럼 빠져요. 위의 지점(프로젝트) 선택은 이 탭에 적용되지 않아요. 줄을 누르면 최근 3개월 원장 전표가 나와요.</div>`;
    if (!tl) { st.csv = [[]]; return note + bar + `<div class="empty">계정과목을 넣고 [조회]를 누르세요.</div>`; }
    if (tl.loading) { st.csv = [[]]; return note + bar + `<div class="empty">${esc(tl.ac)} 거래처원장을 불러오는 중…</div>`; }
    if (tl.err) { st.csv = [[]]; return note + bar + `<div class="empty"><span class="tag red">조회 실패</span> ${esc(tl.err)}</div>`; }
    const so = st.tlSort; // { k, dir: 1 오름 / -1 내림 }. 없으면 잔액 크기순
    const cmpK = (a, b) => typeof a[so.k] === 'number' ? a[so.k] - b[so.k] : String(a[so.k]).localeCompare(String(b[so.k]), 'ko', { numeric: true });
    const list = tl.rows.filter(x => match(x.t, x.tn, x.reg)).sort(so ? (a, b) => so.dir * cmpK(a, b) : (a, b) => Math.abs(b.rest) - Math.abs(a.rest));
    const th = (k, t, n) => `<th class="${n ? 'n ' : ''}srt" data-srt="${k}" title="눌러서 정렬">${t}${so && so.k === k ? (so.dir > 0 ? ' ▲' : ' ▼') : ''}</th>`;
    const tot = k => list.reduce((s, x) => s + x[k], 0);
    st.csv = [['계정코드', '계정', '거래처코드', '거래처', '사업자번호', '전월이월', '증가', '감소', '잔액'], ...list.map(x => [tl.A.ac, tl.A.an, x.t, x.tn, x.reg, x.prev, x.inc, x.dec, x.rest])];
    return note + bar + `<div class="mini" style="margin:-4px 0 8px">${esc(tl.A.an)} (${esc(tl.A.ac)}) · ${tl.A.fg === '2' ? '대변' : '차변'} 계정 · 증가/감소는 잔액이 늘고 준 금액 · 거래처 ${won(list.length)}곳</div>
      <table><tr>${th('t', '거래처코드')}${th('tn', '거래처')}${th('reg', '사업자번호')}${th('prev', '전월이월', 1)}${th('inc', '증가', 1)}${th('dec', '감소', 1)}${th('rest', '잔액', 1)}</tr>
      ${list.slice(0, 1000).map(x => `<tr class="click" data-tl="${esc(x.t)}"><td class="mini">${esc(x.t)}</td><td>${esc(x.tn)}</td><td class="mini">${esc(x.reg)}</td><td class="n">${won(x.prev)}</td><td class="n">${won(x.inc)}</td><td class="n">${won(x.dec)}</td><td class="n"><b>${won(x.rest)}</b></td></tr>`).join('') || '<tr><td colspan="7" class="dim">잔액이 있는 거래처가 없어요</td></tr>'}
      ${list.length > 1000 ? `<tr><td colspan="7" class="dim">… 외 ${won(list.length - 1000)}곳 (검색으로 좁혀 보세요. CSV에는 전부 들어가요)</td></tr>` : ''}
      <tr class="tot"><td colspan="3">합계</td><td class="n">${won(tot('prev'))}</td><td class="n">${won(tot('inc'))}</td><td class="n">${won(tot('dec'))}</td><td class="n">${won(tot('rest'))}</td></tr></table>`;
  }
  function bindTl() {
    const q = root.getElementById('tlq'); if (!q) return;
    const run = () => {
      const ac = findAcct(q.value), msg = root.getElementById('tlmsg');
      if (!ac) { msg.textContent = '그런 계정을 못 찾았어요. 7자리 코드로 넣어 보세요.'; return; }
      st.tlQ = ''; store.tlAc = ac; save(); tlRun(ac);
    };
    q.oninput = () => { st.tlQ = q.value; };
    q.onkeydown = e => { if (e.key === 'Enter') { e.stopPropagation(); run(); } };
    root.getElementById('tlgo').onclick = run;
    root.querySelectorAll('[data-tl]').forEach(r => r.onclick = () => drawTl(r.dataset.tl));
    root.querySelectorAll('[data-srt]').forEach(h => h.onclick = () => {
      const k = h.dataset.srt, so = st.tlSort;
      st.tlSort = !so || so.k !== k ? { k, dir: 1 } : so.dir > 0 ? { k, dir: -1 } : null;
      st.keep = true; render();
    });
  }
  async function drawTl(t) {
    const d = data, A = tl.A, x = tl.rows.find(y => y.t === t) || { tn: t, rest: 0 };
    const from = `${d.H[2].key}01`;
    const title = `${esc(x.tn)} <span class="sub">${esc(t)} · ${esc(A.an)} · ${d.H[2].m}월 ~ ${d.T.m}월</span>`;
    const el = drawer(title, '<div class="empty">원장을 불러오는 중…</div>');
    let ls;
    try { ls = await tlLedger(t, A, from, d.to); } catch (e) { el.querySelector('.main').innerHTML = `<div class="empty"><span class="tag red">조회 실패</span> ${esc(e.message || e)}</div>`; return; }
    if (!el.isConnected) return;
    const N = v => Number(v || 0), dt = r => String(r.fillDt || r.isuDt || '');
    let last = null, body = '';
    for (const r of ls) {
      const g = String(r.grp);
      if (g === '0') { last = N(r.acctAmRest); body += `<tr class="grp"><td colspan="4">${d.H[2].m}월 1일 이전 합계 (이월 잔액)</td><td class="n"></td><td class="n"></td><td class="n"><b>${won(last)}</b></td><td></td></tr>`; }
      else if (g === '1') { last = N(r.acctAmRest);
        const v = { dc: r.deptCd || '', ec: r.empCd || '', idt: String(r.isuDt || ''), isq: N(r.isuSq), l: r.lnSq };
        body += `<tr><td>${dt(r).slice(4, 6)}/${dt(r).slice(6, 8)}</td><td style="white-space:nowrap">${r.fillNb ? '#' + esc(r.fillNb) + ' ' : ''}${go(v)}</td><td>${esc(r.pjtName || r.pjtNm || '')}</td><td class="mini">${esc(r.rmkDc || '')}</td>
          <td class="n">${N(r.acctAmDr) ? won(N(r.acctAmDr)) : ''}</td><td class="n">${N(r.acctAmCr) ? won(N(r.acctAmCr)) : ''}</td><td class="n">${won(last)}</td><td class="mini">${esc(r.korNm || r.empNm || '')}</td></tr>`; }
      else if (g === '2') body += `<tr class="tot"><td colspan="4">${esc(r.rmkDc || '월계')}</td><td class="n">${won(N(r.acctAmDr))}</td><td class="n">${won(N(r.acctAmCr))}</td><td class="n"></td><td></td></tr>`;
    }
    const ok = last == null || Math.round(last) === Math.round(x.rest);
    el.querySelector('.main').innerHTML = `<div class="note">아마란스 거래처원장 원장 탭과 같은 내용이에요. ${d.H[2].m}월 1일보다 앞선 전표는 이월 잔액 한 줄로 합쳤어요.
      ${ok ? '' : `<br><span class="tag amb">확인</span> 마지막 잔액 ${won(last)}원이 잔액 표 ${won(x.rest)}원과 달라요.`}</div>
      <table><tr><th>날짜</th><th>전표</th><th>프로젝트</th><th>적요</th><th class="n">차변</th><th class="n">대변</th><th class="n">잔액</th><th>작성자</th></tr>${body || '<tr><td colspan="8" class="dim">전표가 없어요</td></tr>'}</table>`;
  }

  start();
})();