(async () => {
if (!/approval\.office\.hiworks\.com$/.test(location.hostname)) {
if (/\.hiworks\.com$/.test(location.hostname)) { location.href = 'https://approval.office.hiworks.com/vwautoplatz.co.kr/approval/document/lists/V'; return; }
alert('하이웍스에 로그인한 뒤 전자결재 화면에서 눌러 주세요.');
return;
}
const old = document.getElementById('apdash-host');
if (old) { old.remove(); return; }
const API = 'https://approval-api.office.hiworks.com/v5';
const COMP = location.pathname.split('/')[1] || 'vwautoplatz.co.kr';
const LS = 'apdash.v2';
let st = {};
try { st = JSON.parse(localStorage.getItem(LS) || '{}'); } catch (e) {}
st.tab = 'V';
st.dept = '전체';
st.skip = st.skip || {};
st.det = st.det || {};
if (typeof st.onlyRem !== 'boolean') st.onlyRem = true;
st.showHidden = !!st.showHidden;
if (typeof st.word !== 'string' || !st.word.trim()) st.word = '완료';
const DEF_OWN = {
'판교서비스': '이건진', '대전서비스': '이건진', '인사총무팀': '이건진', '대전전시장': '이건진', '송파전시장': '이건진', '안양전시장': '이건진', '영업지원팀': '이건진',
'하남서비스': '김규린', '청주서비스': '김규린', '천안서비스': '김규린', '천안전시장': '김규린', '마케팅전략팀': '김규린',
'원주서비스': '조은상', '안양서비스': '조은상', '판교전시장': '조은상', '원주전시장': '조은상',
'CR팀': '이건진', '기타': '이건진', '서비스본부': '김규린', '경영지원실': '조은상', '분당전시장': '조은상', '재무팀': '조은상'
};
const REM_ONLY = { '재무팀': 1 };
st.own = st.own || {};
st.person = null;
const NONE = '미배정';
for (const k in st.own) if (st.own[k] === '미지정') st.own[k] = NONE;   // 예전 이름 '미지정'으로 저장된 설정 이어받기
const ownerOf = node => st.own[node] || DEF_OWN[node] || NONE;
const staff = () => [...new Set([...Object.values(DEF_OWN), ...Object.values(st.own)])].filter(p => p && p !== NONE).sort((a, b) => a.localeCompare(b, 'ko'));
let cfgOpen = false;
const save = () => { try { localStorage.setItem(LS, JSON.stringify(st)); } catch (e) {} };
const host = document.createElement('div');
host.id = 'apdash-host';
host.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:rgba(40,34,64,.32);backdrop-filter:blur(6px)';
document.body.appendChild(host);
const sh = host.attachShadow({ mode: 'open' });
sh.innerHTML = `<style>
*{box-sizing:border-box;min-width:0;margin:0}
:host{--ink:#2b2540;--ink2:#6b6484;--ink3:#a39fb8;--line:#ece9f5;--bg:#f8f7fc;--acc:#7c6cf6;--acc2:#9d90ff;--accs:#efecff;--accd:#5b4bd6}
.box{position:absolute;top:28px;bottom:28px;left:50%;transform:translateX(-50%);width:min(1180px,calc(100% - 48px));background:var(--bg);color:var(--ink);border-radius:28px;display:flex;flex-direction:column;font:14px/1.55 Pretendard,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;box-shadow:0 30px 80px rgba(60,40,140,.22);overflow:hidden;animation:pop .22s ease-out}
@keyframes pop{from{opacity:0;transform:translate(-50%,10px)}to{opacity:1;transform:translate(-50%,0)}}
header{display:flex;align-items:flex-start;gap:16px;padding:30px 34px 6px}
.hi{font-size:13px;color:var(--ink2)}
.hi b{color:var(--acc);font-weight:600}
h1{font-size:26px;font-weight:700;letter-spacing:-.03em;margin-top:6px;line-height:1.3}
h1 em{font-style:normal;color:var(--acc)}
.hr{margin-left:auto;display:flex;align-items:center;gap:8px}
.ib{width:40px;height:40px;border-radius:50%;border:0;background:#fff;color:var(--ink2);cursor:pointer;display:grid;place-items:center;font-size:16px;line-height:1;box-shadow:0 2px 8px rgba(80,60,170,.08);transition:.15s}
.ib:hover{color:var(--acc);transform:translateY(-1px)}
.tools{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:16px 34px 18px}
.search{position:relative;flex:0 1 320px}
.search input{width:100%;height:42px;border:1px solid transparent;border-radius:999px;padding:0 16px 0 40px;font:inherit;color:var(--ink);background:#fff;outline:none;box-shadow:0 2px 8px rgba(80,60,170,.06);transition:.15s}
.search input::placeholder{color:var(--ink3)}
.search input:focus{border-color:var(--acc2);box-shadow:0 0 0 4px var(--accs)}
.search span{position:absolute;left:16px;top:10px;color:var(--ink3);font-size:15px}
.tg{display:inline-flex;align-items:center;gap:8px;height:42px;padding:0 16px;border-radius:999px;background:#fff;font-size:13px;color:var(--ink2);cursor:pointer;user-select:none;box-shadow:0 2px 8px rgba(80,60,170,.06)}
.tg input{display:none}
.tg i{width:32px;height:18px;border-radius:999px;background:#dcd8ea;position:relative;transition:.2s}
.tg i:after{content:"";position:absolute;top:2px;left:2px;width:14px;height:14px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.15);transition:.2s}
.tg input:checked+i{background:var(--acc)}
.tg input:checked+i:after{left:16px}
.tb{height:42px;padding:0 18px;border:0;border-radius:999px;background:#fff;font:inherit;font-size:13px;color:var(--ink2);cursor:pointer;box-shadow:0 2px 8px rgba(80,60,170,.06);transition:.15s}
.tb:hover,.tb.on{color:var(--accd);background:var(--accs)}
.tools .tb{margin-left:auto}
.body{flex:1;overflow:auto;padding:4px 34px 34px}
.stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px;margin-bottom:22px}
.stat{position:relative;border:0;border-radius:22px;padding:18px 20px;background:#fff;text-align:left;font:inherit;color:inherit;cursor:pointer;box-shadow:0 2px 10px rgba(80,60,170,.06);transition:.18s}
.stat:hover{transform:translateY(-2px);box-shadow:0 8px 22px rgba(80,60,170,.12)}
.ic{width:38px;height:38px;border-radius:12px;display:grid;place-items:center;font-size:17px;margin-bottom:14px}
.stat .k{font-size:13px;font-weight:600;color:var(--ink2)}
.stat .k em{font-style:normal;font-weight:400;color:var(--ink3);font-size:12px;margin-left:4px}
.stat .v{font-size:32px;font-weight:700;letter-spacing:-.04em;margin-top:2px;font-variant-numeric:tabular-nums;line-height:1.2}
.stat .v small{font-size:14px;font-weight:500;color:var(--ink3);margin-left:3px;letter-spacing:0}
.stat.on{background:linear-gradient(135deg,var(--acc),var(--acc2));color:#fff;box-shadow:0 10px 26px rgba(124,108,246,.35)}
.stat.on .k,.stat.on .k em,.stat.on .v small{color:rgba(255,255,255,.85)}
.stat.on .ic{background:rgba(255,255,255,.22)!important;color:#fff!important}
.stat.warn{cursor:default}
.stat.warn:hover{transform:none;box-shadow:0 2px 10px rgba(80,60,170,.06)}
.i0{background:#efecff;color:#6d5ce8}.i1{background:#e3f1ff;color:#3b82c4}.i2{background:#fff1e3;color:#d9822b}.i3{background:#ffe8ee;color:#e0567a}
.card{background:#fff;border-radius:22px;padding:18px 20px;box-shadow:0 2px 10px rgba(80,60,170,.06);margin-bottom:18px}
.strip{display:flex;gap:3px;height:10px;margin-bottom:10px}
.strip span{height:100%;border-radius:999px}
.b0{background:#b9e6d3}.b1{background:#b6d3f7}.b2{background:#fdcfa0}.b3{background:#f7a8bb}
.legend{display:flex;flex-wrap:wrap;gap:16px;font-size:12px;color:var(--ink2);margin-bottom:16px}
.legend span{display:inline-flex;align-items:center;gap:6px}
.legend b{font-weight:700;color:var(--ink)}
.dot{width:8px;height:8px;border-radius:50%;display:inline-block}
.fl{display:flex;align-items:flex-start;gap:14px}
.fl+.fl{margin-top:10px;padding-top:12px;border-top:1px dashed var(--line)}
.lb{flex:none;width:30px;font-size:12px;font-weight:600;color:var(--ink3);line-height:34px}
.chips{display:flex;flex-wrap:wrap;gap:6px}
.chip{display:inline-flex;align-items:center;gap:6px;height:34px;padding:0 14px;border-radius:999px;border:1px solid var(--line);background:#fff;font:inherit;font-size:13px;color:var(--ink2);cursor:pointer;transition:.15s}
.chip.p{padding-left:4px}
.chip:hover{border-color:var(--acc2);color:var(--accd)}
.chip b{font-weight:600;color:var(--ink3);font-variant-numeric:tabular-nums}
.chip.on{background:var(--accs);border-color:var(--acc2);color:var(--accd);font-weight:600}
.chip.on b{color:var(--acc)}
.av{width:26px;height:26px;border-radius:50%;display:inline-grid;place-items:center;font-size:11px;font-weight:700;flex:none}
.av.s{width:20px;height:20px;font-size:10px}
.c0{background:#ffe1ea;color:#c2416b}.c1{background:#e0ecff;color:#3b6fc4}.c2{background:#dcf5e9;color:#2f8a63}.c3{background:#fff0d9;color:#b8741f}.c4{background:#ece5ff;color:#6a4fd1}.c5{background:#dff4f7;color:#23808f}.c6{background:#fde4f7;color:#b2408f}.c7{background:#eef3d9;color:#667a1f}.cn{background:#f0eef5;color:#a39fb8}
.list{display:grid;gap:8px}
.row{display:grid;grid-template-columns:64px minmax(0,1fr) auto;gap:16px;align-items:center;background:#fff;border-radius:18px;padding:14px 18px;box-shadow:0 1px 6px rgba(80,60,170,.05);transition:.15s}
.row:hover{box-shadow:0 6px 18px rgba(80,60,170,.12);transform:translateY(-1px)}
.row.hid{opacity:.5}
.age{display:grid;place-items:center;height:44px;border-radius:14px;font-size:15px;font-weight:700;font-variant-numeric:tabular-nums;line-height:1.1}
.age small{display:block;font-size:10px;font-weight:500;opacity:.8}
.g0{background:#e9f8f1;color:#2f8a63}.g1{background:#e8f1fd;color:#3b6fc4}.g2{background:#fff2e4;color:#c06b16}.g3{background:#ffe9ee;color:#d1436a}
.t a{color:var(--ink);font-size:15px;font-weight:600;text-decoration:none;letter-spacing:-.01em}
.t a:hover{color:var(--acc)}
.meta{display:flex;flex-wrap:wrap;align-items:center;gap:6px;font-size:12px;color:var(--ink3);margin-top:4px}
.meta .nm{color:var(--ink2);font-weight:500}
.side{display:flex;align-items:center;gap:8px;font-size:12px;color:var(--ink2);white-space:nowrap}
.side .when{text-align:right;line-height:1.35}
.side .when small{display:block;color:var(--ink3)}
.cc{color:var(--ink3)}
.t .cn{margin-left:4px;color:var(--acc);font-size:14px;font-weight:700}
.gh{height:32px;padding:0 12px;border-radius:999px;border:1px solid var(--line);background:#fff;font:inherit;font-size:12px;color:var(--ink3);cursor:pointer;opacity:0;transition:.15s}
.row:hover .gh,.gh.keep{opacity:1}
.gh:hover{color:var(--accd);border-color:var(--acc2)}
.empty{padding:60px 0;text-align:center;color:var(--ink3);background:#fff;border-radius:22px}
.empty .e{font-size:36px;margin-bottom:8px}
.empty b{display:block;font-size:16px;color:var(--ink);margin-bottom:4px}
.note{font-size:12px;color:var(--ink3);margin-top:18px;text-align:center}
.load{padding:90px 0;text-align:center;color:var(--ink3)}
.load i{display:block;width:34px;height:34px;margin:0 auto 14px;border-radius:50%;border:3px solid var(--accs);border-top-color:var(--acc);animation:sp .8s linear infinite}
@keyframes sp{to{transform:rotate(360deg)}}
.cfg{background:#fff;border-radius:22px;padding:20px 22px;margin-bottom:18px;box-shadow:0 2px 10px rgba(80,60,170,.06)}
.cfg h2{font-size:15px;font-weight:700;margin-bottom:2px}
.cfg p{font-size:12px;color:var(--ink3);margin-bottom:14px}
.cfg .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:8px 18px}
.cfg label{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:13px;color:var(--ink2);padding:4px 0}
.cfg select{height:32px;border:1px solid var(--line);border-radius:10px;background:var(--bg);font:inherit;font-size:13px;padding:0 8px;color:var(--ink);outline:none}
.cfg select.chg{border-color:var(--acc2);background:var(--accs)}
.cfg .act{display:flex;gap:8px;margin-top:14px}
.cfg .act .tb{box-shadow:none;background:var(--bg);height:36px}
.pb{height:32px;padding:0 14px;border-radius:999px;border:0;background:var(--accs);color:var(--accd);font:inherit;font-size:12px;font-weight:700;cursor:pointer;transition:.15s}
.pb:hover{background:var(--acc);color:#fff}
.bulk{display:flex;align-items:center;gap:10px;flex-wrap:wrap;background:#fff;border-radius:18px;padding:12px 16px;margin:0 0 12px;font-size:13px;color:var(--ink2)}
.bulk b{color:var(--ink)}.bulk .sp{flex:1}.bulk .who{display:flex;gap:6px;flex-wrap:wrap}.bulk .wp{display:inline-flex;align-items:center;gap:6px;background:#f3f1fb;border-radius:999px;padding:3px 10px 3px 3px;color:var(--ink);font-size:13px;font-weight:600}.bulk .wp b{color:var(--accd);font-weight:800}
.bulk .go{background:var(--acc);color:#fff}.bulk .go:hover{background:var(--accd)}.bulk .go:disabled{opacity:.6;cursor:default}
.bulk.ask{background:var(--accs)}.bulk .warn2{color:#d9480f;font-size:12px;font-weight:700}
.det{display:flex;flex-direction:column;gap:14px;height:100%;min-height:520px}
.dh{display:flex;align-items:center;gap:14px}
.dh .tb{flex:none}
.dt{font-size:18px;font-weight:700;letter-spacing:-.02em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dm{display:flex;flex-wrap:wrap;align-items:center;gap:6px;font-size:12px;color:var(--ink3);margin-top:2px}
a.tb{display:inline-flex;align-items:center;text-decoration:none;margin-left:auto}
.panes{flex:1;display:grid;grid-template-columns:minmax(0,var(--l,1fr)) 14px minmax(0,var(--r,1fr));min-height:0}
.split{cursor:col-resize;display:flex;align-items:center;justify-content:center;touch-action:none}
.split i{width:4px;height:48px;border-radius:4px;background:var(--line);transition:.15s}
.split:hover i,.panes.drag .split i{background:var(--acc);height:80px}
.panes.drag{cursor:col-resize;user-select:none}
.panes.drag iframe{pointer-events:none}
.panes.only-b .split,.panes.only-f .split{display:none}
.pane{background:#fff;border-radius:22px;box-shadow:0 2px 10px rgba(80,60,170,.06);display:flex;flex-direction:column;min-height:0;overflow:hidden}
.ph{display:flex;align-items:center;gap:8px;padding:14px 18px;border-bottom:1px solid var(--line);font-size:13px;font-weight:700}
.ph .amt{margin-left:auto;font-weight:500;font-size:12px;color:var(--ink2)}
.ph .amt b{font-size:15px;color:var(--accd);margin-left:4px}
.ph .amt .mu{color:var(--ink3)}
.ph .n{color:var(--ink3);font-weight:500}
.pv{flex:1;min-height:0;overflow:auto;position:relative}
.pv iframe{position:absolute;inset:0;width:100%;height:100%;border:0;display:block}
.pv img{max-width:100%;display:block;margin:12px auto;cursor:zoom-in}
.pv img.zin{max-width:none;cursor:zoom-out}
.box.wide{top:12px;bottom:12px;width:calc(100% - 24px)}
.box.wide .tools{display:none}
.zm{display:inline-flex;align-items:center;gap:2px;margin-left:8px;background:var(--bg);border-radius:999px;padding:2px}
.pf .zm{margin-left:auto}
.zm button{min-width:28px;height:26px;padding:0 8px;border:0;border-radius:999px;background:transparent;font:inherit;font-size:13px;font-weight:700;color:var(--ink2);cursor:pointer}
.zm button:hover{background:#fff;color:var(--accd)}
.zm b{min-width:42px;text-align:center;font-size:12px;color:var(--ink);font-weight:700}
.panes.only-b,.panes.only-f{grid-template-columns:minmax(0,1fr)}
.panes.only-b .pane.pf,.panes.only-f .pane.pb2{display:none}
.files{display:flex;flex-wrap:wrap;gap:6px;padding:10px 14px;border-bottom:1px solid var(--line)}
.file{display:inline-flex;align-items:center;gap:6px;max-width:100%;height:32px;padding:0 12px;border-radius:999px;border:1px solid var(--line);background:#fff;font:inherit;font-size:12px;color:var(--ink2);cursor:pointer}
.file span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.file small{color:var(--ink3)}
.file.on{background:var(--accs);border-color:var(--acc2);color:var(--accd);font-weight:600}
.msg0{padding:48px 20px;text-align:center;color:var(--ink3);font-size:13px}
.msg0 a{color:var(--acc);font-weight:600}
.acts{display:flex;flex-wrap:wrap;align-items:center;gap:10px;background:#fff;border-radius:22px;padding:12px 14px 12px 18px;box-shadow:0 2px 10px rgba(80,60,170,.06)}
.acts .grow{flex:1}
.cms{flex:none;background:#fff;border-radius:22px;box-shadow:0 2px 10px rgba(80,60,170,.06);padding:10px 18px;display:flex;gap:14px;align-items:flex-start}
.cms .ch{flex:none;font-size:13px;font-weight:700;padding-top:3px;white-space:nowrap}
.cms .ch span{color:var(--accd)}
.cms ul{flex:1;list-style:none;margin:0;padding:0;max-height:96px;overflow:auto;display:flex;flex-direction:column;gap:6px}
.cms li{display:flex;gap:8px;align-items:baseline;font-size:13px}
.cms li b{flex:none;font-weight:700;color:var(--ink)}
.cms li .cd{flex:none;font-size:11px;color:var(--ink3)}
.cms li .ct{white-space:pre-wrap;color:var(--ink);min-width:0}
.cms li.me b{color:var(--accd)}
.cms .c0{color:var(--ink3);font-size:13px;padding-top:3px}
.acts label{font-size:12px;color:var(--ink3)}
.acts input{height:40px;width:150px;border:1px solid var(--line);border-radius:999px;padding:0 14px;font:inherit;color:var(--ink);background:var(--bg);outline:none}
.acts input:focus{border-color:var(--acc2);background:#fff}
.acts .ask{font-size:13px;color:var(--ink)}
.acts .ask b{color:var(--accd)}
.btn{height:40px;padding:0 20px;border-radius:999px;border:0;font:inherit;font-weight:700;cursor:pointer;transition:.15s}
.btn.pri{background:linear-gradient(135deg,var(--acc),var(--acc2));color:#fff;box-shadow:0 6px 16px rgba(124,108,246,.3)}
.btn.sec{background:var(--accs);color:var(--accd)}
.btn.ghost{background:none;color:var(--ink2)}
.btn:disabled{opacity:.55;cursor:default}
.toast{position:absolute;left:50%;bottom:26px;transform:translate(-50%,10px);background:#2b2540;color:#fff;padding:11px 20px;border-radius:999px;font-size:13px;opacity:0;transition:.25s;pointer-events:none;max-width:80%;text-align:center}
.toast.on{opacity:1;transform:translate(-50%,0)}
.toast.bad{background:#d1436a}
@media (max-width:900px){.stats{grid-template-columns:repeat(2,minmax(0,1fr))}.side .when{display:none}.panes{grid-template-columns:1fr;gap:14px}.split{display:none}}
</style>
<div class="box">
<header>
<div><div class="hi" id="hi">지결 현황판</div><h1 id="head">진행 중인 문서를 살펴보고 있어요</h1></div>
<div class="hr"><button class="ib" id="re" title="새로고침">↻</button><button class="ib" id="close" title="닫기 (Esc)">✕</button></div>
</header>
<div class="tools">
<label class="search"><span>⌕</span><input id="q" placeholder="제목, 부서, 기안자로 찾기"></label>
<label class="tg"><input type="checkbox" id="rem"><i></i>지출결의서만</label>
<label class="tg"><input type="checkbox" id="sh"><i></i>숨긴 건도 보기</label>
<button class="tb" id="cfgb">⚙ 담당 설정</button>
</div>
<div class="body" id="body"><div class="load"><i></i><span id="msg">진행 중인 문서함을 불러오고 있어요</span></div></div>
<div class="toast" id="toast"></div>
</div>`;
const $ = id => sh.getElementById(id);
$('rem').checked = st.onlyRem;
$('sh').checked = st.showHidden;
const close = () => { host.remove(); document.removeEventListener('keydown', onKey, true); };
const onKey = e => { if (e.key !== 'Escape') return; if (detail) { detail = null; render(); } else close(); };
document.addEventListener('keydown', onKey, true);
$('close').onclick = close;
host.addEventListener('click', e => { if (e.composedPath()[0] === host) close(); });
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const txt = h => (new DOMParser().parseFromString(String(h ?? ''), 'text/html').body.textContent || '').replace(/\s+/g, ' ').trim();
const given = n => n && n.length === 3 ? n.slice(1) : (n || '');
const avc = n => { if (n === NONE) return 'cn'; const i = staff().indexOf(n); return 'c' + ((i < 0 ? 0 : i) % 8); };
const av = (n, s) => `<span class="av ${s ? 's' : ''} ${avc(n)}">${esc(n === NONE ? '?' : (given(n) || n).slice(0, 2))}</span>`;
const TABS = { V: '확인', P: '진행', E: '예정' };
const DESC = { V: '처리할 문서(결재완료)', P: '확인 누른 문서', E: '결재 중' };
const ICON = { V: '✓', P: '↻', E: '◷' };
const WK = ['일', '월', '화', '수', '목', '금', '토'];
let lists = { V: [], P: [], E: [] };
let me = '';
let myNo = '';
let loadedAt = null;
let detail = null;
let rowMap = {}, bulkList = [];
const docUrl = id => `https://approval.office.hiworks.com/${COMP}/approval/document/view/${id}`;
let tt;
const toast = (m, bad) => { const t = $('toast'); t.textContent = m; t.className = 'toast on' + (bad ? ' bad' : ''); clearTimeout(tt); tt = setTimeout(() => { t.className = 'toast'; }, 3200); };
const stampText = () => { const d = loadedAt || new Date(); return `${d.getMonth() + 1}월 ${d.getDate()}일 ${WK[d.getDay()]}요일 · ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')} 기준`; };
const setHi = () => { $('hi').innerHTML = (me ? `안녕하세요, <b>${esc(given(me))}님</b> · ` : '') + esc(stampText()); };
setHi();
fetch('https://cache-api.office.hiworks.com/me', { credentials: 'include' }).then(r => r.json()).then(j => { const u = j.data || j; me = u.name || ''; myNo = String(u.office_user_no || ''); setHi(); if (loadedAt && !detail) render(); }).catch(() => {});
async function getList(status) {
const rows = [];
for (let page = 1; page <= 50; page++) {
const body = new URLSearchParams({ order_key: 'document_regdate', order_value: 'ASC', page: String(page), pStatus: status, pMenu: 'get_document_list', pCallback: 'x' });
const r = await fetch('/' + COMP + '/approval/document_ajax/', { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8', 'X-Requested-With': 'XMLHttpRequest' }, body });
if (!r.ok) throw new Error(r.status);
const j = await r.json();
if (j.resultCode !== 'SUCCESS') throw new Error(j.message || 'list');
const res = j.result || [];
res.forEach(x => {
const id = (String(x.link || '').match(/getView\('(\d+)'/) || [])[1];
if (!id) return;
const code = txt(x.document_code);
const raw = txt(x.title).replace(/첨부 파일 표시/g, '').trim();
const cc = +((raw.match(/\(\s*(\d+)\s*\)$/) || [])[1] || 0);
rows.push({ id, code, title: raw.replace(/\(\s*\d+\s*\)$/, '').trim(), cc, reg: txt(x.register), type: txt(x.type), regdate: txt(x.document_regdate_title) || txt(x.document_regdate), node: (code.match(/^[A-Z]+-(.+)-\d{8}-\d+$/) || [])[1] || '' });
});
const total = +((txt(j.paging).match(/문서 수\s*:\s*([\d,]+)/) || [])[1] || '0').replace(/,/g, '');
if (!res.length || rows.length >= total) break;
}
return rows;
}
async function load() {
$('body').innerHTML = '<div class="load"><i></i><span id="msg">진행 중인 문서함을 불러오고 있어요</span></div>';
const [V, P, E] = await Promise.all(['V', 'P', 'E'].map(getList));
lists = { V, P, E };
const need = [...V, ...P].filter(d => !st.det[d.id] || !st.det[d.id].c);
let i = 0, n = 0;
const worker = async () => {
while (i < need.length) {
const d = need[i++];
try {
const r = await fetch(API + '/documents/' + d.id, { credentials: 'include' });
const j = await r.json(); const x = j.data || j;
st.det[d.id] = { f: x.form_title || '', t: x.document_type || '', n: txt(x.node_name || ''), c: x.complete_date || '' };
} catch (e) {}
n++;
const m = $('msg'); if (m) m.textContent = `문서 정보를 확인하고 있어요 (${n} / ${need.length})`;
}
};
await Promise.all([1, 2, 3, 4, 5, 6].map(worker));
const live = new Set([...V, ...P, ...E].map(d => d.id));
for (const k in st.det) if (!live.has(k)) delete st.det[k];
for (const k in st.skip) if (!live.has(k)) delete st.skip[k];
save();
loadedAt = new Date();
setHi();
render();
}
function render() {
sh.querySelector('.box').classList.remove('wide');
const now = Date.now();
const q = ($('q').value || '').trim().toLowerCase();
const isRem = d => { const x = st.det[d.id]; return x ? x.t === 'remittance' || /지출결의/.test(x.f) : /지출|지결/.test(d.title); };
const notMoney = d => { const x = st.det[d.id]; return x && x.f ? !(x.t === 'remittance' || /지출결의/.test(x.f)) : /휴가|연차|반차|출장|교육|품의/.test(d.title); };
const enrich = d => {
const x = st.det[d.id] || {};
const base = (x.c || d.regdate || '').replace(' ', 'T');
return { ...d, node: x.n || d.node || '기타', form: x.f || '', done: x.c || '', base, age: base ? Math.max(0, Math.floor((now - new Date(base)) / 864e5)) : 0, hid: !!st.skip[d.id] };
};
const view = k => lists[k].map(enrich).map(d => ({ ...d, box: k, own: REM_ONLY[d.node] && notMoney(d) ? NONE : ownerOf(d.node) })).filter(d => !st.onlyRem || k === 'E' || isRem(d));
const all = { V: view('V'), P: view('P'), E: view('E') };
const people = staff();
let person = st.person ?? (me && people.includes(me) ? me : '전체');
if (person !== '전체' && person !== NONE && !people.includes(person)) person = '전체';
const inView = (d, p) => p === '전체' || d.own === p || (p !== NONE && d.own === NONE);
const pf = d => inView(d, person);
const cnt = k => all[k].filter(d => !d.hid && pf(d)).length;
const pool = all[st.tab].filter(d => st.showHidden || !d.hid);
const pcount = p => pool.filter(d => inView(d, p)).length;
const pchips = ['전체', ...people, NONE];
const cur = pool.filter(pf);
const depts = Object.entries(cur.reduce((m, d) => (m[d.node] = (m[d.node] || 0) + 1, m), {})).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'ko'));
if (st.dept !== '전체' && !depts.some(([p]) => p === st.dept)) st.dept = '전체';
const rows = cur.filter(d => st.dept === '전체' || d.node === st.dept)
.filter(d => !q || (d.title + d.node + d.reg + d.code).toLowerCase().includes(q))
.sort((a, b) => b.age - a.age || a.base.localeCompare(b.base));
rowMap = {}; rows.forEach(d => { rowMap[d.id] = d; });
const mineView = person === me || person === NONE;
bulkList = st.tab === 'V' && me ? (mineView ? pool : rows).filter(d => !d.hid && d.own !== me && d.own !== NONE) : [];
const bulkBy = Object.entries(bulkList.reduce((m, d) => (m[d.own] = (m[d.own] || 0) + 1, m), {})).map(([p, n]) => `<span class="wp">${av(p, 1)}${esc(p)} <b>${n}</b></span>`).join('');
const bulkWarn = mineView ? '⚠ 전체나 담당자를 눌러 리스트를 먼저 확인하세요' : '⚠ 꼭 아래 리스트를 먼저 확인하세요';
const bulkHtml = st.tab !== 'V' || !me ? '' : `<div class="bulk" id="bulk"><span>다른 담당 지결 <b>${bulkList.length}건</b></span><span class="who">${bulkBy}</span><span class="sp"></span>${bulkList.length ? `<span class="warn2">${bulkWarn}</span>` : ''}<button class="pb go" id="bulkgo" title="의견은 달지 않고 확인만 눌러요" ${bulkList.length ? '' : 'disabled'}>확인만 일괄 처리</button></div>`;
const bk = a => a <= 1 ? 0 : a <= 3 ? 1 : a <= 7 ? 2 : 3;
const agg = [0, 0, 0, 0]; cur.forEach(d => agg[bk(d.age)]++);
const tot = Math.max(1, cur.length);
const isE = st.tab === 'E';
const from = isE ? '기안 후' : '결재 완료 후';
const url = id => `https://approval.office.hiworks.com/${COMP}/approval/document/view/${id}`;
const hidN = all[st.tab].filter(d => d.hid).length;
const allN = k => all[k].filter(d => !d.hid).length;
const late = all.V.filter(d => !d.hid && d.age >= 4).length;
const labels = ['1일 이내', '2~3일', '4~7일', '8일 이상'];
const who = person === '전체' ? '팀 전체' : person === me ? '' : person === NONE ? '담당 미배정' : person + '님 담당';
const nV = cnt('V');
$('head').innerHTML = nV ? `${who ? esc(who) + ' ' : ''}확인할 지결이 <em>${nV}건</em> 있어요` : `${who ? esc(who) + ' ' : ''}확인할 지결을 모두 처리했어요 🎉`;
const nodes = [...new Set([...Object.keys(DEF_OWN), ...Object.keys(st.own), ...['V', 'P', 'E'].flatMap(k => all[k].map(d => d.node))])].filter(n => n && n !== '기타').sort((a, b) => a.localeCompare(b, 'ko'));
const cfgHtml = !cfgOpen ? '' : `<div class="cfg"><h2>부서별 담당</h2><p>부서마다 처리하는 재무팀원을 정해요. 바꾼 내용은 이 PC에만 저장돼요. 기본값은 최근 '완료' 의견 기록으로 추정한 거예요.</p>
<div class="grid">${nodes.map(n => { const v = ownerOf(n); return `<label>${esc(n)}<select data-node="${esc(n)}" class="${st.own[n] ? 'chg' : ''}">${[...people, NONE].map(p => `<option ${p === v ? 'selected' : ''}>${esc(p)}</option>`).join('')}<option value="__add">직접 입력…</option></select></label>`; }).join('')}</div>
<div class="act"><button class="tb" id="cfgreset">기본값으로</button><button class="tb" id="cfgdone">닫기</button></div></div>`;
$('body').innerHTML = `${cfgHtml}
<div class="stats">
${['V', 'P', 'E'].map((k, i) => `<button class="stat ${k === st.tab ? 'on' : ''}" data-tab="${k}"><div class="ic i${i}">${ICON[k]}</div><div class="k">${TABS[k]}<em>${DESC[k]}</em></div><div class="v">${allN(k)}<small>건</small></div></button>`).join('')}
<div class="stat warn"><div class="ic i3">!</div><div class="k">4일 넘은 확인<em>결재 완료 후</em></div><div class="v">${late}<small>건</small></div></div>
</div>
<div class="card">
${cur.length ? `<div class="strip">${agg.map((v, i) => v ? `<span class="b${i}" style="flex:${v}" title="${labels[i]} ${v}건"></span>` : '').join('')}</div>
<div class="legend"><span>${from}</span>${agg.map((v, i) => `<span><i class="dot b${i}"></i>${labels[i]} <b>${v}</b></span>`).join('')}</div>` : ''}
<div class="fl"><span class="lb">담당</span><div class="chips">${pchips.map(p => `<button class="chip ${p === '전체' ? '' : 'p'} ${p === person ? 'on' : ''}" data-who="${esc(p)}">${p === '전체' ? '' : av(p)}${esc(p === '전체' ? '전체' : p === me ? p + ' (나)' : p)}<b>${pcount(p)}</b></button>`).join('')}</div></div>
${depts.length > 1 ? `<div class="fl"><span class="lb">부서</span><div class="chips">${[['전체', cur.length], ...depts].map(([p, n]) => `<button class="chip ${p === st.dept ? 'on' : ''}" data-p="${esc(p)}">${esc(p)}<b>${n}</b></button>`).join('')}</div></div>` : ''}
</div>
${bulkHtml}
${rows.length ? `<div class="list">${rows.map(d => `<div class="row ${d.hid ? 'hid' : ''}">
<div class="age g${bk(d.age)}"><span>${d.age}일<small>${isE ? '기안 후' : '지남'}</small></span></div>
<div class="t"><a href="${url(d.id)}" target="_blank" rel="noopener">${esc(d.title)}</a>${d.cc ? `<span class="cn" title="의견 ${d.cc}개">(${d.cc})</span>` : ''}
<div class="meta">${av(d.own, 1)}<span class="nm">${esc(d.own)}</span><span>·</span><span>${esc(d.node)}</span><span>·</span><span>${esc(d.reg)}</span><span>·</span><span>${esc(d.form || d.type)}</span></div></div>
<div class="side"><div class="when">${esc((isE ? d.regdate : d.done || d.regdate).slice(5, 16).replace('-', '/'))}<small>${isE ? '기안' : '결재 완료'}</small></div><button class="pb" data-open="${d.id}" title="본문과 증빙을 보고 완료 처리">확인</button><button class="pb" data-print="${d.id}" title="지결과 첨부 증빙을 바로 인쇄">🖨 인쇄</button>${d.hid ? `<button class="gh keep" data-un="${d.id}">다시 보기</button>` : `<button class="gh" data-hide="${d.id}" title="처리할 필요 없는 건이면 숨겨요 (내 PC에만 저장)">숨기기</button>`}</div>
</div>`).join('')}</div>` : `<div class="empty"><div class="e">${q ? '🔍' : '🌿'}</div><b>${q ? '찾는 문서가 없어요' : TABS[st.tab] + ' 문서가 없어요'}</b>${!q && st.tab === 'V' ? '지금은 처리할 지결이 없어요. 수고하셨어요!' : ''}</div>`}
<p class="note">하이웍스 '진행 중인 문서'함을 ${esc(me || '내')} 계정 기준으로 보여 드려요. 담당별로 볼 때 담당 미배정 지결(회색 ?)도 함께 나와요. 미배정만 보려면 맨 끝 '미배정'을 누르세요. ${hidN ? `숨긴 건 ${hidN}건 · ` : ''}${st.onlyRem ? '확인·진행은 지출결의서만 · ' : ''}'완료 처리'·'확인만 누르기'·'확인만 일괄 처리'를 누를 때만 하이웍스에 기록돼요.</p>`;
sh.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { st.tab = b.dataset.tab; st.dept = '전체'; render(); });
sh.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { st.dept = b.dataset.p; render(); });
sh.querySelectorAll('[data-who]').forEach(b => b.onclick = () => { st.person = b.dataset.who; st.dept = '전체'; render(); });
sh.querySelectorAll('[data-node]').forEach(s => s.onchange = () => {
const n = s.dataset.node;
let v = s.value;
if (v === '__add') { v = (prompt('담당자 이름을 입력하세요') || '').trim(); if (!v) { render(); return; } }
if (v === (DEF_OWN[n] || NONE)) delete st.own[n]; else st.own[n] = v;
save(); render();
});
const cr = $('cfgreset'); if (cr) cr.onclick = () => { st.own = {}; save(); render(); };
const cd = $('cfgdone'); if (cd) cd.onclick = () => { cfgOpen = false; $('cfgb').classList.remove('on'); render(); };
sh.querySelectorAll('[data-hide]').forEach(b => b.onclick = () => { st.skip[b.dataset.hide] = 1; save(); render(); });
sh.querySelectorAll('[data-un]').forEach(b => b.onclick = () => { delete st.skip[b.dataset.un]; save(); render(); });
sh.querySelectorAll('[data-open]').forEach(b => b.onclick = () => openDoc(b.dataset.open).catch(e => toast('문서를 열지 못했어요 (' + e.message + ')', 1)));
sh.querySelectorAll('[data-print]').forEach(b => b.onclick = () => { const d = rowMap[b.dataset.print]; if (d) printDoc(d, null); });
const bg = $('bulkgo'); if (bg) bg.onclick = askBulk;
}
const MIME = { pdf: 'application/pdf', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', gif: 'image/gif', bmp: 'image/bmp', webp: 'image/webp' };
const extOf = n => ((String(n).match(/\.([a-z0-9]+)$/i) || [])[1] || '').toLowerCase();
const fmtSize = n => n > 1048576 ? (n / 1048576).toFixed(1) + 'MB' : Math.max(1, Math.round(n / 1024)) + 'KB';
const getData = async u => { const r = await fetch(u, { credentials: 'include' }); if (!r.ok) throw new Error(r.status); const j = await r.json(); return j.data ?? j; };
const blobs = {};
async function getBlob(docId, f) {
if (blobs[f.id]) return blobs[f.id];
const r = await fetch(`https://approval-storage-api.office.hiworks.com/download/documents/${docId}/files/${f.id}`, { credentials: 'include' });
if (!r.ok) throw new Error(r.status);
const buf = await r.arrayBuffer();
const type = MIME[extOf(f.file_name)] || 'application/octet-stream';
const blob = new Blob([buf], { type });
return (blobs[f.id] = { buf, blob, type, url: URL.createObjectURL(blob) });
}
function amountOf(html) {
const t = txt(html);
if (!t) return null;
return (t.match(/₩\s*([\d,]{3,})/) || [])[1] || (t.match(/합\s*계[^\d₩]{0,15}₩?\s*([\d,]{3,})/) || [])[1] || null;
}
const post = async params => {
const r = await fetch('/' + COMP + '/approval/process_ajax/', { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8', 'X-Requested-With': 'XMLHttpRequest' }, body: new URLSearchParams(params) });
if (!r.ok) throw new Error(r.status);
const j = await r.json();
if (j.resultCode !== 'SUCCESS') throw new Error(txt(j.message || '') || '하이웍스가 처리하지 않았어요');
return j;
};
const zmHtml = k => `<span class="zm"><button data-zo="${k}-" title="작게">−</button><b id="z${k}">맞춤</b><button data-zo="${k}+" title="크게">+</button><button data-zo="${k}big" id="big${k}" title="이 칸만 크게 보기">⤢</button>${k === 'f' ? '<button data-zo="fnew" title="새 창에서 원래 크기로 보기">↗</button>' : ''}</span>`;
async function openDoc(id) {
const d = rowMap[id];
if (!d) return;
detail = d;
sh.querySelector('.box').classList.add('wide');
const isE = d.box === 'E';
$('body').scrollTop = 0;
$('body').innerHTML = `<div class="det">
<div class="dh"><button class="tb" id="back">← 목록</button>
<div style="min-width:0"><div class="dt">${esc(d.title)}</div><div class="dm">${av(d.own, 1)}<span>${esc(d.own)}</span><span>·</span><span>${esc(d.node)}</span><span>·</span><span>${esc(d.reg)}</span><span>·</span><span>${esc(d.code)}</span><span>·</span><span>${esc(TABS[d.box])}함</span></div></div>
<a class="tb" href="${docUrl(d.id)}" target="_blank" rel="noopener">하이웍스에서 열기 ↗</a></div>
<div class="panes">
<div class="pane pb2"><div class="ph">지결 본문<span class="amt" id="amt"></span>${zmHtml('b')}</div><div class="pv" id="bodyv"><div class="load"><i></i>불러오고 있어요</div></div></div>
<div class="split" id="split" title="끌어서 두 칸 너비 조절 · 두 번 누르면 반반"><i></i></div>
<div class="pane pf"><div class="ph">첨부 증빙 <span class="n" id="fcnt"></span>${zmHtml('f')}</div><div class="files" id="files"></div><div class="pv" id="filev"><div class="load"><i></i>불러오고 있어요</div></div></div>
</div>
<div class="cms" id="cms"><div class="ch">💬 의견</div><div class="c0">불러오고 있어요</div></div>
<div class="acts" id="acts"></div>
</div>`;
$('back').onclick = () => { detail = null; render(); };
const pn = sh.querySelector('.panes');
const setSplit = r => { r = Math.max(0.2, Math.min(0.8, r)); pn.style.setProperty('--l', r + 'fr'); pn.style.setProperty('--r', (1 - r) + 'fr'); return r; };
setSplit(typeof st.split === 'number' ? st.split : 0.5);
const sp = $('split');
sp.onpointerdown = e => {
e.preventDefault(); sp.setPointerCapture(e.pointerId); pn.classList.add('drag');
const rc = pn.getBoundingClientRect();
sp.onpointermove = ev => { st.split = setSplit((ev.clientX - rc.left) / rc.width); };
sp.onpointerup = () => { sp.onpointermove = sp.onpointerup = null; pn.classList.remove('drag'); save(); };
};
sp.ondblclick = () => { st.split = setSplit(0.5); save(); };
const acts = () => {
const canCheck = d.box !== 'P'; // 진행함은 이미 확인한 문서라 '확인만'이 필요 없음
$('acts').innerHTML = `<button class="btn sec" id="print">🖨 지결·증빙 인쇄</button><span class="grow"></span>${canCheck ? `<button class="btn sec" id="chk" title="의견 없이 확인만 눌러요">확인만 누르기</button>` : ''}<label for="word">남길 의견</label><input id="word" value="${esc(st.word)}"><button class="btn pri" id="done">완료 처리</button>`;
$('word').onchange = () => { st.word = $('word').value.trim() || '완료'; $('word').value = st.word; save(); };
$('print').onclick = () => printDoc(d, files);
$('done').onclick = askDone;
if (canCheck) $('chk').onclick = askCheck;
};
const askCheck = () => {
$('acts').innerHTML = `<span class="ask">이 지결에 의견 없이 <b>확인</b>만 누를게요. 내 확인함에서 빠지고 되돌릴 수 없어요. 진행할까요?</span><span class="grow"></span><button class="btn ghost" id="no">취소</button><button class="btn pri" id="yes">네, 확인만 할게요</button>`;
$('no').onclick = acts;
$('yes').onclick = () => checkOnly(d);
};
const askDone = () => {
st.word = ($('word').value || '').trim() || '완료'; save();
const doCheck = d.box !== 'P';
$('acts').innerHTML = `<span class="ask">이 지결에 <b>'${esc(st.word)}'</b> 의견을 달고${doCheck ? ' <b>확인</b>도 누를게요' : '게요 (이미 확인한 문서예요)'}. 진행할까요?</span><span class="grow"></span><button class="btn ghost" id="no">취소</button><button class="btn pri" id="yes">네, 처리할게요</button>`;
$('no').onclick = acts;
$('yes').onclick = () => completeDoc(d, doCheck);
};
let files = [];
const zoom = { b: 1, f: 1 }; let curFile = null, ifr = null;
const STEPS = [0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3, 4];
const applyZoom = k => {
const z = zoom[k];
const lab = $('z' + k); if (lab) lab.textContent = z === 1 ? '맞춤' : Math.round(z * 100) + '%';
if (k === 'b' && ifr) { try { ifr.contentDocument.documentElement.style.zoom = z; } catch (e) {} }
if (k === 'f' && curFile) {
const img = $('filev').querySelector('img');
if (img) { img.classList.toggle('zin', z !== 1); img.style.width = z === 1 ? '' : (z * 100) + '%'; }
const fr = $('filev').querySelector('iframe');
if (fr) { const u = curFile.url + (z === 1 ? '' : '#zoom=' + Math.round(z * 100)); fr.src = 'about:blank'; setTimeout(() => { fr.src = u; }, 30); }
}
};
const step = (k, dir) => { const i = STEPS.indexOf(zoom[k]); zoom[k] = STEPS[Math.max(0, Math.min(STEPS.length - 1, (i < 0 ? 2 : i) + dir))]; applyZoom(k); };
sh.querySelectorAll('[data-zo]').forEach(b => b.onclick = () => {
const v = b.dataset.zo, k = v[0], a = v.slice(1);
if (a === '+') step(k, 1);
else if (a === '-') step(k, -1);
else if (a === 'big') {
const pn = sh.querySelector('.panes'), cls = 'only-' + k, on = !pn.classList.contains(cls);
pn.classList.remove('only-b', 'only-f'); if (on) pn.classList.add(cls);
['b', 'f'].forEach(x => { const bt = $('big' + x); if (bt) { bt.textContent = pn.classList.contains('only-' + x) ? '⤡' : '⤢'; bt.title = pn.classList.contains('only-' + x) ? '나란히 보기로 돌아가기' : '이 칸만 크게 보기'; } });
} else if (a === 'new') { if (curFile) window.open(curFile.url, '_blank'); else toast('먼저 첨부파일을 골라 주세요', 1); }
});
acts();
$('print').disabled = true;
getData(API + '/documents/' + id + '/comments').then(cm => {
if (detail !== d) return;
const list = (Array.isArray(cm) ? cm : []).slice().sort((a, b) => String(a.regist_date).localeCompare(String(b.regist_date)));
const text = c => txt(String(c.comment || '').replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|div)>/gi, '\n')).trim();
const when = s => String(s || '').replace('T', ' ').slice(5, 16).replace('-', '/');
$('cms').innerHTML = `<div class="ch">💬 의견 <span>${list.length}</span></div>` + (list.length
? `<ul>${list.map(c => `<li class="${c.user_name === me ? 'me' : ''}"><b>${esc(c.user_name || '')}</b><span class="cd">${esc(when(c.regist_date))}</span><span class="ct">${esc(text(c))}</span></li>`).join('')}</ul>`
: '<div class="c0">아직 달린 의견이 없어요</div>');
const ul = $('cms').querySelector('ul'); if (ul) ul.scrollTop = ul.scrollHeight;
}).catch(e => { if (detail === d) $('cms').innerHTML = `<div class="ch">💬 의견</div><div class="c0">의견을 불러오지 못했어요 (${esc(e.message)})</div>`; });
const [doc, fl] = await Promise.all([getData(API + '/documents/' + id), getData(API + '/documents/' + id + '/attached-files').catch(() => [])]);
if (detail !== d) return;
files = Array.isArray(fl) ? fl : [];
const p = $('print'); if (p) p.disabled = false;
ifr = document.createElement('iframe');
ifr.setAttribute('sandbox', 'allow-same-origin allow-popups');
ifr.onload = () => applyZoom('b');
ifr.srcdoc = `<!doctype html><html><head><meta charset="utf-8"><base href="${location.origin}/" target="_blank"><style>body{margin:18px;font:13px/1.5 "Malgun Gothic",sans-serif;color:#222}img{max-width:100%;height:auto}table{max-width:100%}</style></head><body>${doc.content || ''}</body></html>`;
$('bodyv').replaceChildren(ifr);
const amt = amountOf(doc.content);
$('amt').innerHTML = amt ? `본문 금액<b>₩${esc(amt)}</b>` : `<span class="mu">본문이 이미지예요 · 금액은 눈으로 확인해 주세요</span>`;
$('fcnt').textContent = files.length ? files.length + '개' : '';
if (!files.length) { $('files').style.display = 'none'; $('filev').innerHTML = '<div class="msg0">첨부파일이 없어요</div>'; return; }
const icon = n => ({ pdf: '📄', jpg: '🖼', jpeg: '🖼', png: '🖼', gif: '🖼', bmp: '🖼', webp: '🖼', xls: '📊', xlsx: '📊' }[extOf(n)] || '📎');
$('files').innerHTML = files.map((f, i) => `<button class="file" data-f="${i}" title="${esc(f.file_name)}">${icon(f.file_name)}<span>${esc(f.file_name)}</span><small>${fmtSize(f.file_size)}</small></button>`).join('');
const show = async i => {
sh.querySelectorAll('[data-f]').forEach(b => b.classList.toggle('on', +b.dataset.f === i));
$('filev').innerHTML = '<div class="load"><i></i>불러오고 있어요</div>';
try {
const b = await getBlob(id, files[i]);
if (detail !== d) return;
curFile = b;
if (b.type.startsWith('image/')) {
$('filev').innerHTML = `<img src="${b.url}" alt="" title="클릭하면 2배로 크게 / 다시 누르면 맞춤">`;
$('filev').querySelector('img').onclick = () => { zoom.f = zoom.f === 1 ? 2 : 1; applyZoom('f'); };
applyZoom('f');
}
else if (b.type === 'application/pdf') { $('filev').innerHTML = `<iframe></iframe>`; applyZoom('f'); }
else $('filev').innerHTML = `<div class="msg0">이 파일은 미리보기를 할 수 없어요<br><br><a href="${b.url}" download="${esc(files[i].file_name)}">내려받기</a></div>`;
} catch (e) { $('filev').innerHTML = `<div class="msg0">파일을 불러오지 못했어요 (${esc(e.message)})</div>`; }
};
sh.querySelectorAll('[data-f]').forEach(b => b.onclick = () => show(+b.dataset.f));
show(0);
}
function askBulk() {
const list = bulkList.slice();
const box = $('bulk'); if (!box || !list.length) return;
box.classList.add('ask');
box.innerHTML = `<span><b>${list.length}건</b>에 의견 없이 <b>확인</b>만 눌러요. 내 확인함에서 빠지고 되돌릴 수 없어요.</span><span class="sp"></span><button class="tb" id="bulkno">취소</button><button class="pb go" id="bulkyes">확인 처리</button>`;
$('bulkno').onclick = () => render();
$('bulkyes').onclick = () => runBulk(list);
}
async function runBulk(list) {
const y = $('bulkyes'), n = $('bulkno');
if (y) y.disabled = true; if (n) n.disabled = true;
if (!myNo) { toast('내 사용자 번호를 찾지 못해 확인을 누르지 못했어요', 1); render(); return; }
let ok = 0; const fail = [];
for (const d of list) {
if (y) y.textContent = `확인하고 있어요 ${ok + fail.length + 1}/${list.length}`;
try { await post({ pMenu: 'check_action', pNo: d.id, pNext: 'false', pUserNo: myNo, pCallback: 'x' }); ok++; }
catch (e) { fail.push(d.title.slice(0, 20) + ' (' + e.message + ')'); }
}
toast(fail.length ? `✓ ${ok}건 확인 · ${fail.length}건 실패: ${fail.join(', ')}` : `✓ ${ok}건 확인을 눌렀어요`, fail.length ? 1 : 0);
await load();
}
async function completeDoc(d, doCheck) {
const y = $('yes'); if (y) { y.disabled = true; y.textContent = '처리하고 있어요…'; }
const word = st.word || '완료';
const steps = [];
try {
const cm = await getData(API + '/documents/' + d.id + '/comments').catch(() => []);
if ((cm || []).some(c => c.user_name === me && txt(c.comment) === word)) steps.push('의견은 이미 있어요');
else { await post({ pMenu: 'add_approval_comment', pNo: d.id, pComment: word, pCallback: 'x' }); steps.push(`'${word}' 의견을 달았어요`); }
if (doCheck) {
if (!myNo) throw new Error('내 사용자 번호를 찾지 못해 확인은 누르지 못했어요');
await post({ pMenu: 'check_action', pNo: d.id, pNext: 'false', pUserNo: myNo, pCallback: 'x' });
steps.push('확인을 눌렀어요');
}
toast('✓ ' + steps.join(' · '));
detail = null;
await load();
} catch (e) {
toast((steps.length ? steps.join(' · ') + ' · 하지만 ' : '') + '처리하지 못했어요: ' + e.message, 1);
if (y) { y.disabled = false; y.textContent = '다시 시도'; }
}
}
async function checkOnly(d) {
const y = $('yes'); if (y) { y.disabled = true; y.textContent = '확인하고 있어요…'; }
try {
if (!myNo) throw new Error('내 사용자 번호를 찾지 못했어요');
await post({ pMenu: 'check_action', pNo: d.id, pNext: 'false', pUserNo: myNo, pCallback: 'x' });
toast('✓ 확인을 눌렀어요');
detail = null;
await load();
} catch (e) {
toast('확인을 누르지 못했어요: ' + e.message, 1);
if (y) { y.disabled = false; y.textContent = '다시 시도'; }
}
}
async function printDoc(d, files) {
const w = window.open('', '_blank', 'width=1000,height=900');
if (!w) { toast('팝업이 막혀 있어요. 주소창 오른쪽에서 이 사이트의 팝업을 허용해 주세요', 1); return; }
w.document.write('<p style="font:14px Malgun Gothic,sans-serif;padding:28px;color:#6b6484">인쇄할 내용을 모으고 있어요…</p>');
try {
if (!files) { const fl = await getData(API + '/documents/' + d.id + '/attached-files').catch(() => []); files = Array.isArray(fl) ? fl : []; }
let html = await (await fetch(`/${COMP}/approval/addons/document_print/${d.id}/normal`, { credentials: 'include' })).text();
html = html.replace(/<script[\s\S]*?<\/script>/gi, '');
const imgs = [], pdfs = [], others = [];
for (const f of files) { const e = extOf(f.file_name); if ((MIME[e] || '').startsWith('image/')) imgs.push(f); else if (e === 'pdf') pdfs.push(f); else others.push(f); }
const toData = b => new Promise(ok => { const fr = new FileReader(); fr.onload = () => ok(fr.result); fr.readAsDataURL(b.blob); });
const imgHtml = [];
for (const f of imgs) { const b = await getBlob(d.id, f); imgHtml.push(`<div class="apd-page"><div class="apd-cap">첨부 · ${esc(f.file_name)}</div><img src="${await toData(b)}"></div>`); }
const pdfData = [];
for (const f of pdfs) { const b = await getBlob(d.id, f); pdfData.push({ name: f.file_name, buf: b.buf }); }
const css = `<style>.apd-page{break-before:page;page-break-before:always;text-align:center;padding-top:8px}.apd-page img{max-width:100%;max-height:92vh}.apd-cap{font:11px "Malgun Gothic",sans-serif;color:#888;text-align:left;margin-bottom:6px}#apd-bar{position:fixed;right:18px;top:18px;z-index:2147483000;width:300px;background:#fff;border-radius:18px;box-shadow:0 10px 30px rgba(60,40,140,.22);padding:16px;font:13px/1.5 "Malgun Gothic",sans-serif;color:#2b2540}#apd-bar p{color:#6b6484;margin:4px 0 10px}#apd-bar button{display:block;width:100%;margin-top:6px;min-height:36px;padding:6px 12px;border:0;border-radius:999px;background:#efecff;color:#5b4bd6;font:600 12px "Malgun Gothic",sans-serif;cursor:pointer;text-align:left;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#apd-bar button.m{background:linear-gradient(135deg,#7c6cf6,#9d90ff);color:#fff;text-align:center}@media print{#apd-bar{display:none!important}}</style>`;
const bar = `<div id="apd-bar"><b>🖨 인쇄</b><p>${pdfData.length ? '지결' + (imgs.length ? '과 이미지 증빙' : '') + '을 먼저 인쇄해요. PDF 증빙은 아래 버튼으로 하나씩 인쇄해 주세요.' : '지결' + (imgs.length ? '과 첨부 이미지를' : '을') + ' 함께 인쇄해요.'}${others.length ? '<br>인쇄할 수 없는 파일: ' + others.map(f => esc(f.file_name)).join(', ') : ''}</p><button class="m" id="apd-main">지결${imgs.length ? ' + 이미지 ' + imgs.length + '장' : ''} 인쇄</button>${pdfData.map((p, i) => `<button data-pdf="${i}" title="${esc(p.name)}">📄 ${esc(p.name)}</button>`).join('')}</div>`;
html = html.replace(/<head([^>]*)>/i, `<head$1><base href="${location.origin}/">`).replace(/<\/head>/i, css + '</head>').replace(/<\/body>/i, imgHtml.join('') + bar + '</body>');
w.document.open(); w.document.write(html); w.document.close();
const wd = w.document;
await Promise.all([...wd.images].map(im => im.complete ? 0 : new Promise(ok => { im.onload = im.onerror = ok; })));
wd.getElementById('apd-main').onclick = () => w.print();
wd.querySelectorAll('[data-pdf]').forEach(bt => bt.onclick = () => {
const p = pdfData[+bt.dataset.pdf];
const u = w.URL.createObjectURL(new w.Blob([p.buf], { type: 'application/pdf' }));
const fr = wd.createElement('iframe');
fr.style.cssText = 'position:fixed;right:0;bottom:0;width:1px;height:1px;border:0;opacity:0';
fr.onload = () => { try { fr.contentWindow.focus(); fr.contentWindow.print(); } catch (e) { w.open(u, '_blank'); } };
fr.src = u;
wd.body.appendChild(fr);
});
w.focus();
if (!window.__apdNoAutoPrint) setTimeout(() => w.print(), 300);
} catch (e) {
w.document.body.innerHTML = '<p style="padding:28px;font:14px Malgun Gothic,sans-serif">인쇄 화면을 만들지 못했어요. (' + esc(e.message) + ')</p>';
}
}
const ready = () => !!loadedAt;
$('rem').onchange = () => { st.onlyRem = $('rem').checked; save(); ready() && render(); };
$('sh').onchange = () => { st.showHidden = $('sh').checked; save(); ready() && render(); };
$('re').onclick = () => load().catch(err);
$('cfgb').onclick = () => { cfgOpen = !cfgOpen; $('cfgb').classList.toggle('on', cfgOpen); ready() && render(); if (cfgOpen) $('body').scrollTop = 0; };
let qt; $('q').oninput = () => { clearTimeout(qt); qt = setTimeout(() => ready() && render(), 150); };
function err(e) { $('body').innerHTML = '<div class="empty"><div class="e">😥</div><b>불러오지 못했어요</b>하이웍스에 로그인되어 있는지 확인해 주세요. (' + esc(e && e.message) + ')</div>'; }
load().catch(err);
})();