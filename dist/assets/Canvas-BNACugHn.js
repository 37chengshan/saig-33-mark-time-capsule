import{r as c,j as e,G as Me,L as Pe,S as Fe,K as z}from"./index-Cno7CTns.js";const se=new TextEncoder,ce=t=>crypto.getRandomValues(new Uint8Array(t)),X="mark-2036-v1",B="2036-01-01",J=t=>{const a=new Uint8Array(t);let r="";for(let i=0;i<a.length;i++)r+=String.fromCharCode(a[i]);return btoa(r)},F=t=>Uint8Array.from(atob(t),a=>a.charCodeAt(0)),ae=async t=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",t)),a=>a.toString(16).padStart(2,"0")).join("");async function he(t,a){const r=await crypto.subtle.importKey("raw",se.encode(t),"PBKDF2",!1,["deriveKey"]);return crypto.subtle.deriveKey({name:"PBKDF2",salt:a,iterations:6e5,hash:"SHA-256"},r,{name:"AES-GCM",length:256},!1,["encrypt","decrypt"])}function Y(t=B){const r=String(t||B).trim().slice(0,10);if(!/^\d{4}-\d{2}-\d{2}$/.test(r))throw Error("开启日期格式无效");const i=`${r}T00:00:00+08:00`,d=Date.parse(i);if(!Number.isFinite(d))throw Error("开启日期格式无效");return{unlockDate:r,unlockIso:i,unlockTs:d}}const Ue=Date.parse("2036-01-01T00:00:00+08:00"),Ke=t=>se.encode(t?`${X}|unlock:${t}`:X),ne=(t,a)=>({name:"AES-GCM",iv:t,additionalData:Ke(a)}),W=[{id:"yellow-crane",label:"黄鹤楼暮光",intro:"蛇山之巅 · 登楼望长江千古落日",src:"/card-yellow-crane-tower-700.webp",accent:"#9a5b13"},{id:"jianghanguan",label:"江汉关钟声",intro:"1924 汉口江滩 · 百年报时钟楼",src:"/card-jianghanguan-700.webp",accent:"#365880"},{id:"river-bridge",label:"长江大桥晚风",intro:"1957 万里长江第一桥 · 龟蛇暮云",src:"/card-river-bridge-700.webp",accent:"#8b3a2b"},{id:"east-lake",label:"东湖凌波门",intro:"珞珈山麓 · 栈桥晨光水天一色",src:"/card-east-lake-700.webp",accent:"#236c5e"},{id:"bagong",label:"巴公房子秋光",intro:"1910 俄式红砖公寓 · 黎黄陂路历史街区",src:"/card-bagong-700.webp",accent:"#9d432f"}];async function Te(t,a,r={}){if(typeof t!="string"||t.length<8||!Array.isArray(a)||a.length!==3||a.some(p=>!String(p||"").trim()||String(p).length>1500))throw Error("请写完三问并设置至少八位密码");const{unlockDate:i}=Y(r.unlockAt||B),d=ce(16),w=ce(12),v=await he(t,d),g=await crypto.subtle.encrypt(ne(w,i),v,se.encode(JSON.stringify(a))),x={id:X,unlockAt:i,s:J(d),v:J(w),d:J(g),stamp:await ae(g),art:r.art||"yellow-crane",sealedAt:r.sealedAt||new Date().toISOString().slice(0,10)};if(typeof r.customImage=="string"&&r.customImage.startsWith("data:image/")){const p=ce(12),C=await crypto.subtle.encrypt(ne(p,i),v,se.encode(r.customImage));x.ivImg=J(p),x.dImg=J(C),x.imgStamp=await ae(C)}return x}async function be(t){if(!t||t.id!==X||F(t.s).length!==16||F(t.v).length!==12||await ae(F(t.d))!==t.stamp)throw Error("文件已损坏");let a;if(t.unlockAt!==void 0&&(a=Y(t.unlockAt).unlockDate),t.dImg&&(!t.ivImg||F(t.ivImg).length!==12||await ae(F(t.dImg))!==t.imgStamp))throw Error("配图文件已损坏");return{id:X,...a?{unlockAt:a}:{},s:t.s,v:t.v,d:t.d,stamp:t.stamp,...t.art?{art:t.art}:{},...t.sealedAt?{sealedAt:t.sealedAt}:{},...t.dImg?{ivImg:t.ivImg,dImg:t.dImg,imgStamp:t.imgStamp}:{}}}async function ge(t,a,r=Date.now()){const i=a?.unlockAt?Y(a.unlockAt).unlockTs:Ue;if(r<i)throw Error("未到开启时间");await be(a);const d=await he(t,F(a.s)),w=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt(ne(F(a.v),a.unlockAt),d,F(a.d))));let v="";return a.dImg&&a.ivImg&&(v=new TextDecoder().decode(await crypto.subtle.decrypt(ne(F(a.ivImg),a.unlockAt),d,F(a.dImg)))),{answers:w,art:a.art||"yellow-crane",customImage:v,unlockAt:a.unlockAt||B}}function _(t){return String(t??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function Oe(t,a={}){if(!t||!t.d||!t.s||!t.v||!t.stamp)throw Error("缺少有效的封存文件");const{unlockDate:r,unlockTs:i}=Y(t.unlockAt||B),d=r.slice(0,4),w=W.find(x=>x.id===t.art)||W[0],v=JSON.stringify(t).replace(/<\//g,"<\\/"),g=a.alias?String(a.alias).slice(0,24):`致 ${d} 年的自己`;return`<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Mark 印 · ${_(d)} 时间胶囊纪念卡（#${_(t.stamp.slice(0,8).toUpperCase())}）</title>
<style>
  :root {
    --gold: #8d6218;
    --gold-soft: #fdf6e7;
    --ink: #18181b;
    --muted: #52525b;
    --line: #e4e4e7;
  }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    background: #f6f5f2;
    color: var(--ink);
    font: 14px/1.65 -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif;
    padding: 22px 14px 48px;
  }
  .card {
    max-width: 460px;
    margin: 0 auto;
    background: #ffffff;
    border: 1px solid var(--line);
    border-radius: 18px;
    overflow: hidden;
    box-shadow: 0 12px 34px rgba(24, 24, 27, 0.06);
  }
  .art-head {
    padding: 24px 22px 20px;
    background: linear-gradient(155deg, var(--gold-soft), #ffffff 82%);
    border-bottom: 1px solid var(--line);
    position: relative;
  }
  .kicker {
    display: inline-flex; align-items: center; gap: 6px;
    padding: 2px 9px; border-radius: 999px; font-size: 11px; font-weight: 600;
    border: 1px solid var(--gold); color: var(--gold); background: #ffffff;
  }
  h1 { margin: 10px 0 4px; font-size: 20px; letter-spacing: -0.01em; }
  .sub { margin: 0; font-size: 12.5px; color: var(--muted); }
  .seal {
    margin-top: 14px; padding: 10px 12px; border-radius: 10px;
    border: 1px dashed #d6c39e; background: rgba(255,255,255,0.86);
    font-family: ui-monospace, SFMono-Regular, monospace; font-size: 11.5px; color: #5c4213;
    display: grid; gap: 3px;
  }
  .sec { padding: 18px 22px; border-top: 1px solid var(--line); }
  .sec:first-of-type { border-top: 0; }
  .timer { font-size: 20px; font-weight: 650; font-variant-numeric: tabular-nums; color: var(--ink); margin: 4px 0 6px; }
  .dial {
    display: flex; gap: 6px; padding: 3px; border-radius: 8px;
    background: #f4f4f5; border: 1px solid var(--line); margin-top: 10px;
  }
  .dial button {
    flex: 1; height: 30px; border: 0; border-radius: 6px; font: inherit; font-size: 12px;
    background: transparent; color: var(--muted); cursor: pointer;
  }
  .dial button.on { background: #ffffff; color: var(--ink); font-weight: 600; box-shadow: 0 1px 2px rgba(0,0,0,0.08); }
  .row { display: flex; gap: 8px; margin-top: 10px; }
  input[type="password"] {
    flex: 1; height: 36px; padding: 0 11px; border: 1px solid #d4d4d8; border-radius: 8px; font: inherit;
  }
  button.act {
    height: 36px; padding: 0 15px; border-radius: 8px; font: inherit; font-size: 13px; font-weight: 600;
    border: 1px solid var(--gold); background: var(--gold-soft); color: var(--gold); cursor: pointer;
  }
  .msg { margin-top: 10px; font-size: 12.5px; color: #b45309; }
  .letter {
    margin-top: 12px; padding: 14px; border-radius: 11px; background: #fcfbfa;
    border: 1px solid var(--line); display: none; gap: 12px;
  }
  .letter.open { display: grid; }
  .para { white-space: pre-wrap; font-size: 13.5px; padding-bottom: 10px; border-bottom: 1px dashed var(--line); }
  .para:last-child { border-bottom: 0; padding-bottom: 0; }
  .photo { max-width: 100%; border-radius: 10px; border: 1px solid var(--line); }
  .foot { padding: 13px 20px; background: #fafafa; border-top: 1px solid var(--line); font-size: 11.5px; color: #71717a; text-align: center; }
</style>
</head>
<body>
  <main class="card">
    <header class="art-head">
      <span class="kicker">NFC 时间胶囊 · 纪念画面：${_(w.label)}</span>
      <h1>${_(g)}</h1>
      <p class="sub">封存日期：${_(t.sealedAt||"2026-12-18")} · 约定开启：${_(r)} 00:00（北京时间）</p>
      <div class="seal">
        <span>封存方式：本地加密保存，开启日期绑定校验</span>
        <span>封存指纹：#${_(t.stamp.slice(0,24))}…</span>
      </div>
    </header>

    <section class="sec">
      <div style="font-size:12px;color:#71717a">距离 ${_(r)} 开启倒计时</div>
      <div class="timer" id="timer">计算中…</div>
      <small style="color:#71717a;font-size:11.5px">注：倒计时以当前设备时间为准；约定开启日期已绑定在加密文件中，任何改动都会导致校验不通过。</small>
      <div class="dial" role="tablist" aria-label="时间校核模式">
        <button type="button" id="m-real" class="on">当前时间</button>
        <button type="button" id="m-sim">${_(r)} 体验拆封</button>
      </div>
    </section>

    <section class="sec">
      <b style="font-size:13.5px">输入开启口令</b>
      <form class="row" id="f-open">
        <input id="pwd" type="password" placeholder="输入封存时设置的 ≥8 位开启密码" autocomplete="current-password" />
        <button class="act" type="submit">拆封信件</button>
      </form>
      <div class="msg" id="status" role="status"></div>
      <div class="letter" id="letter"></div>
    </section>

    <footer class="foot">Mark 印时间胶囊 · 本地离线打开 · 不会上传云端</footer>
  </main>
  <script>
    const PACK = ${v};
    const UNLOCK_DATE = ${JSON.stringify(r)};
    const UNLOCK = ${i};
    let simFuture = false;
    const dec = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
    const enc = new TextEncoder();

    function updateClock() {
      const now = simFuture ? UNLOCK + 1000 : Date.now();
      const left = Math.max(0, Math.floor((UNLOCK - now) / 1000));
      const el = document.getElementById('timer');
      if (left === 0) {
        el.textContent = simFuture ? '已切换至 ' + UNLOCK_DATE + ' · 可输入密码拆封' : '已到开启时间 · 可拆封';
      } else {
        const d = Math.floor(left / 86400);
        const hms = new Date((left % 86400) * 1000).toISOString().slice(11, 19);
        el.textContent = d + ' 天 ' + hms;
      }
    }
    setInterval(updateClock, 1000);
    updateClock();

    document.getElementById('m-real').onclick = () => {
      simFuture = false;
      document.getElementById('m-real').className = 'on';
      document.getElementById('m-sim').className = '';
      document.getElementById('letter').className = 'letter';
      document.getElementById('status').textContent = '';
      updateClock();
    };
    document.getElementById('m-sim').onclick = () => {
      simFuture = true;
      document.getElementById('m-sim').className = 'on';
      document.getElementById('m-real').className = '';
      document.getElementById('status').textContent = '已切换至 ' + UNLOCK_DATE + '，可输入封存密码体验拆封。';
      updateClock();
    };

    async function sha256Hex(bytes) {
      const buf = await crypto.subtle.digest('SHA-256', bytes);
      return Array.from(new Uint8Array(buf), b => b.toString(16).padStart(2, '0')).join('');
    }

    document.getElementById('f-open').onsubmit = async (e) => {
      e.preventDefault();
      const st = document.getElementById('status');
      const box = document.getElementById('letter');
      box.className = 'letter';
      box.textContent = '';
      const now = simFuture ? UNLOCK + 1000 : Date.now();
      if (now < UNLOCK) {
        st.textContent = '未到 ' + UNLOCK_DATE + ' 开启时间（如想提前体验拆封，可点击上方“' + UNLOCK_DATE + ' 体验拆封”）。';
        return;
      }
      const pass = document.getElementById('pwd').value;
      if (!pass || pass.length < 8) {
        st.textContent = '请输入至少 8 位开启密码。';
        return;
      }
      st.textContent = '正在校验文件并解锁…';
      try {
        const cipher = dec(PACK.d);
        if ((await sha256Hex(cipher)) !== PACK.stamp) throw new Error('文件校验未通过，可能已被改动或损坏');
        const base = await crypto.subtle.importKey('raw', enc.encode(pass), 'PBKDF2', false, ['deriveKey']);
        const key = await crypto.subtle.deriveKey(
          { name: 'PBKDF2', salt: dec(PACK.s), iterations: 600000, hash: 'SHA-256' },
          base,
          { name: 'AES-GCM', length: 256 },
          false,
          ['decrypt']
        );
        const aad = enc.encode(PACK.unlockAt ? ('mark-2036-v1|unlock:' + PACK.unlockAt) : 'mark-2036-v1');
        const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: dec(PACK.v), additionalData: aad }, key, cipher);
        const answers = JSON.parse(new TextDecoder().decode(plain));
        const titles = ['一、怕以后忘了的瞬间', '二、留给此刻自己的一句话', '三、对 ' + UNLOCK_DATE.slice(0, 4) + ' 年的期许'];
        answers.forEach((ans, idx) => {
          const d = document.createElement('div');
          d.className = 'para';
          const b = document.createElement('b');
          b.style.display = 'block';
          b.style.fontSize = '12px';
          b.style.color = '#8d6218';
          b.textContent = titles[idx] || ('段落 ' + (idx + 1));
          d.append(b, document.createTextNode(ans));
          box.append(d);
        });
        if (PACK.dImg && PACK.ivImg) {
          const imgPlain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: dec(PACK.ivImg), additionalData: aad }, key, dec(PACK.dImg));
          const img = document.createElement('img');
          img.className = 'photo';
          img.alt = '封存纪念配图';
          img.src = new TextDecoder().decode(imgPlain);
          box.append(img);
        }
        box.className = 'letter open';
        st.textContent = '✓ 校验通过，已原样还原信件。';
      } catch (err) {
        st.textContent = err.name === 'OperationError' ? '开启密码不匹配，或文件校验未通过。' : err.message;
      }
    };
  <\/script>
</body>
</html>`}const $e=[{id:"holo",label:"镭射"},{id:"prism",label:"棱镜"},{id:"gold",label:"烫金"},{id:"cosmos",label:"星云"},{id:"aurora",label:"极光"}];function de(t,a,r){return Math.max(a,Math.min(r,t))}function _e({artSrc:t,artLabel:a,artIntro:r="",sealed:i,stamp:d="",ritualSeq:w=0,unlockDate:v="2036-01-01"}){const g=c.useRef(null),[x,p]=c.useState("holo"),[C,h]=c.useState(!1),[E,k]=c.useState(!1),[y,N]=c.useState(!1),S=c.useRef({px:64,py:34,tx:64,ty:34,rx:5.5,ry:-4.2,trx:5.5,try:-4.2,hover:!1,dragging:!1,moved:!1,downX:0,downY:0});c.useEffect(()=>{if(!w)return;N(!0);const o=setTimeout(()=>N(!1),1100);return()=>clearTimeout(o)},[w]),c.useEffect(()=>{const o=typeof window<"u"&&window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;let f=0;const U=performance.now(),b=(m,l,T,A,D,O)=>{const P=(l-50)/50,V=(T-50)/50,Q=de(Math.hypot(P,V),0,1),Z=37+l/100*26,ee=33+T/100*34;m.style.setProperty("--pointer-x",`${l.toFixed(2)}%`),m.style.setProperty("--pointer-y",`${T.toFixed(2)}%`),m.style.setProperty("--background-x",`${Z.toFixed(2)}%`),m.style.setProperty("--background-y",`${ee.toFixed(2)}%`),m.style.setProperty("--pointer-from-left",(l/100).toFixed(3)),m.style.setProperty("--pointer-from-top",(T/100).toFixed(3)),m.style.setProperty("--pointer-from-center",Q.toFixed(3)),m.style.setProperty("--pointer-dx",P.toFixed(3)),m.style.setProperty("--pointer-dy",V.toFixed(3)),m.style.setProperty("--rotate-x",`${A.toFixed(2)}deg`),m.style.setProperty("--rotate-y",`${D.toFixed(2)}deg`),m.style.setProperty("--tilt-x",A.toFixed(2)),m.style.setProperty("--tilt-y",D.toFixed(2)),m.style.setProperty("--card-opacity",O?"1":"0.84")},K=m=>{const l=S.current,T=g.current;if(T){if(!l.hover&&!l.dragging)if(o)l.tx=64,l.ty=34,l.trx=4,l.try=-3;else{const D=(m-U)*85e-5;l.tx=50+Math.sin(D*1.15)*26,l.ty=46+Math.cos(D*.85)*20,l.trx=Math.sin(D*1.15)*6.5,l.try=-Math.cos(D*.85)*5}const A=l.hover||l.dragging?.16:.08;l.px+=(l.tx-l.px)*A,l.py+=(l.ty-l.py)*A,l.rx+=(l.trx-l.rx)*A,l.ry+=(l.try-l.ry)*A,b(T,l.px,l.py,l.rx,l.ry,l.hover||l.dragging)}o||(f=requestAnimationFrame(K))};return o&&g.current?b(g.current,64,34,4,-3,!1):f=requestAnimationFrame(K),()=>cancelAnimationFrame(f)},[]);const q=o=>{const f=g.current;if(!f)return;const U=f.getBoundingClientRect(),b=de((o.clientX-U.left)/U.width*100,0,100),K=de((o.clientY-U.top)/U.height*100,0,100),m=S.current;m.tx=b,m.ty=K,m.trx=-((b-50)/3.1),m.try=(K-50)/3.4},M=String(v||"2036-01-01").slice(0,4),H=String(v||"2036-01-01").replace(/-/g,"."),R=(d||"MARK2036").slice(0,10).toUpperCase();return e.jsxs("div",{className:"s33-holo-stage"+(i?" is-sealed":"")+(y?" is-imprinting":""),children:[e.jsx("div",{className:"s33-holo-scene",children:e.jsx("div",{ref:g,className:"holo-card"+(E?" is-interacting":"")+" is-flipping","data-effect":x,style:{"--flip-y":C?"180deg":"0deg"},role:"button",tabIndex:0,"aria-label":`Mark 印全息闪卡：${a}，点击翻转背面`,onPointerEnter:o=>{S.current.hover=!0,k(!0),q(o)},onPointerMove:o=>{const f=S.current;f.dragging&&Math.hypot(o.clientX-f.downX,o.clientY-f.downY)>8&&(f.moved=!0),q(o)},onPointerDown:o=>{const f=S.current;f.dragging=!0,f.moved=!1,f.downX=o.clientX,f.downY=o.clientY,k(!0),q(o)},onPointerUp:()=>{const o=S.current;o.dragging&&!o.moved&&h(f=>!f),o.dragging=!1},onPointerLeave:()=>{S.current.hover=!1,S.current.dragging=!1,k(!1)},onKeyDown:o=>{(o.key==="Enter"||o.key===" ")&&(o.preventDefault(),h(f=>!f))},children:e.jsxs("div",{className:"holo-card__rotator",children:[e.jsxs("div",{className:"holo-card__face holo-card__front",children:[e.jsx("img",{className:"holo-card__image",src:t,alt:a,draggable:!1}),e.jsx("div",{className:"holo-card__shine"}),e.jsx("div",{className:"holo-card__glare"})]}),e.jsxs("div",{className:"holo-card__face holo-card__back",children:[e.jsx("div",{className:"holo-card__shine"}),e.jsx("div",{className:"holo-card__glare"}),e.jsxs("div",{className:"holo-back__frame",children:[e.jsx("span",{className:"holo-back__kicker",children:"MARK · WUHAN"}),e.jsx("div",{className:"holo-back__emblem",children:i?"封":"印"}),e.jsxs("div",{className:"holo-back__meta",children:[e.jsx("b",{children:a}),e.jsxs("code",{children:[H," · #",R.slice(0,8)]})]})]})]})]})})}),e.jsxs("div",{className:"s33-plaque",children:[e.jsxs("div",{className:"s33-plaque-row",children:[e.jsx("span",{className:"s33-plaque-title",children:a}),e.jsx("span",{className:"s33-plaque-seal",children:i?`已封存 · #${R.slice(0,6)}`:`${M} · 启封`})]}),e.jsx("div",{className:"s33-plaque-intro",children:r||`致 ${M} 年的自己 · ${H} 约定开启`})]}),e.jsxs("div",{className:"s33-foil-bar",role:"group","aria-label":"全息闪卡工艺切换",children:[e.jsx("div",{className:"s33-foil-seg",children:$e.map(o=>e.jsx("button",{type:"button",className:"s33-foil-pill"+(x===o.id?" is-on":""),onClick:()=>p(o.id),children:o.label},o.id))}),e.jsx("button",{type:"button",className:"s33-flip-btn"+(C?" is-on":""),onClick:()=>h(o=>!o),children:C?"正面":"背面"})]})]})}function Re(){const[t,a]=c.useState([]),r=c.useRef(0);function i(...x){const p=++r.current;let C=performance.now(),h=0;const E=x.map((y,N)=>({id:String(N),label:y,title:y,status:N?"pending":"running",startedAt:N?null:Date.now(),logs:[]})),k=()=>{p===r.current&&a(E.map(y=>({...y})))};return k(),y=>{if(!E[h]||p!==r.current)return;const N=performance.now();Object.assign(E[h],{status:y?"error":"done",ms:N-C,logs:[{text:typeof y=="string"?y:E[h].label+(y?"未完成":"完成"),tone:y?"err":"ok"}]}),C=N,!y&&E[++h]&&Object.assign(E[h],{status:"running",startedAt:Date.now()}),k()}}const d=t.find(x=>x.status==="error"||x.status==="running"),w=d?.status||"done",v=t.reduce((x,p)=>x+(p.ms||0),0),g=t.length>0&&e.jsx("div",{className:"task-progress noPrint","aria-live":"polite",children:w==="running"?e.jsxs("div",{className:"steps-pill is-running",role:"status",children:[e.jsx(Me,{size:17,look:Pe.working,active:!0}),d.label," · ",1+t.indexOf(d),"/",t.length]}):e.jsx(Fe,{steps:t,status:w,totalMs:v,defaultCollapsed:w==="done"},r.current)});return[i,g]}const ze=[{year:"2027",date:"2027-01-01",label:"2027 元旦"},{year:"2030",date:"2030-01-01",label:"2030 元旦"},{year:"2036",date:"2036-01-01",label:"2036 十年"}],me=[{id:"wuhan",label:"武汉今日瞬间",qs:["今天在武汉有哪个很小的画面或声音，你怕十年后忘了？","想把哪句不加修饰的大实话原样留给此刻的自己？","2036 年元旦拆信那天，你希望自己还守着什么小习惯？"]},{id:"maker",label:"创业与作品",qs:["眼下正在死磕的这件事里，哪一刻让你觉得值了？","如果十年后的你回头看今天，最想提醒自己别丢掉什么？","十年后你理想中普通的一天是怎么度过的？"]},{id:"family",label:"身边重要的人",qs:["最近和家人或朋友在一起时，哪句随口说的话让你记到现在？","有什么现在不好意思当面讲、想留到十年后再核对的心里话？","2036 年再聚时，你希望带他们去哪里坐坐？"]}],Le=["2026年12月18日傍晚走过黎黄陂路，巴公房子红砖墙角飘着现烤蛋黄酥和手冲咖啡的香味，风有点凉，但心里特别踏实。","别总等万事俱备才动手，哪怕今天只写好一个小工具、帮到一位摊主，也是实打实的脚印。","希望2036年的我还在做喜欢的产品，眼睛没花，还能和老朋友们在江滩吹着晚风聊通宵。"];function ue(t,a){const r=URL.createObjectURL(a),i=document.createElement("a");i.href=r,i.download=t,i.click(),setTimeout(()=>URL.revokeObjectURL(r),2e4)}function Be(t){return new Promise((a,r)=>{const i=URL.createObjectURL(t),d=new Image;d.onload=()=>{URL.revokeObjectURL(i);const v=Math.min(1,360/Math.max(d.naturalWidth,d.naturalHeight)),g=Math.max(1,Math.round(d.naturalWidth*v)),x=Math.max(1,Math.round(d.naturalHeight*v)),p=document.createElement("canvas");p.width=g,p.height=x,p.getContext("2d").drawImage(d,0,0,g,x),a(p.toDataURL("image/jpeg",.82))},d.onerror=()=>{URL.revokeObjectURL(i),r(new Error("无法读取所选图片"))},d.src=i})}function He({c:t,change:a,open:r}){const[i,d]=c.useState(["","",""]),[w,v]=c.useState("wuhan"),[g,x]=c.useState(""),[p,C]=c.useState(B),[h,E]=c.useState("yellow-crane"),[k,y]=c.useState(""),[N,S]=c.useState(""),[q,M]=c.useState(!1),[H,R]=c.useState(!1),[o,f]=c.useState(!1),[U,b]=c.useState(""),[K,m]=c.useState(!1),[l,T]=c.useState(Date.now),[A,D]=c.useState(!1),[O,P]=c.useState(null),[V,Q]=c.useState(0),[Z,ee]=c.useState(0),pe=c.useRef(Date.now()),fe=c.useRef(null),u=t.sealed;c.useEffect(()=>{M(!1),R(!1)},[p,h,k]);const $=(()=>{try{return Y(u?.unlockAt||p).unlockDate}catch{return B}})(),L=$.slice(0,4),re=Y($).unlockTs,xe=A?re+1e3:l,oe=Math.max(0,Math.floor((re-xe)/1e3));c.useEffect(()=>{t.suggestedArt&&W.some(s=>s.id===t.suggestedArt)&&!u&&E(t.suggestedArt)},[t.suggestedArt]),c.useEffect(()=>{typeof window<"u"&&window.innerWidth>900&&r?.();const s=setInterval(()=>{T(Date.now()),ee(Math.floor((Date.now()-pe.current)/1e3))},1e3);return()=>clearInterval(s)},[]);const le=me.find(s=>s.id===w)||me[0],ye=[g||le.qs[0],le.qs[1],le.qs[2].replace(/2036/g,L)],we=u?u.art||"yellow-crane":h,te=W.find(s=>s.id===we)||W[0],ve=!u&&h==="custom"&&k?k:O?.customImage?O.customImage:te.src,je=h==="custom"&&!u||O?.customImage?"本人本机纪念照片":te.label,[Ne,Ce]=Re(),ie=c.useRef(!1);async function G(s,n="核验胶囊"){if(ie.current)return;ie.current=!0;const j=Ne(n);f(!0),b(""),m(!1);try{await s(),j()}catch(I){j(!0),m(!1),b(I.name==="OperationError"?"开启密码不匹配或密文认证失败":I.message)}finally{ie.current=!1,f(!1)}}function ke(){d([...Le]),M(!1),R(!1),m(!0),b("示例已填入，请核对后再确认。")}async function Se(s){const n=s.target.files?.[0];s.target.value="",n&&await G(async()=>{if(n.size>10*1024*1024)throw Error("纪念图片请控制在 10 MB 以内");const j=await Be(n);y(j),E("custom"),m(!0),b("纪念照片已在本机内存完成缩略处理（0 字节上传服务器），封存时将随信件一同 AES-256-GCM 加密。")})}function Ae(){if(!u||!H)return;const s=document.createElement("canvas");s.width=640,s.height=360;const n=s.getContext("2d"),j=n.createLinearGradient(0,0,640,360);j.addColorStop(0,"#fdf6e7"),j.addColorStop(1,"#f4efe4"),n.fillStyle=j,n.fillRect(0,0,640,360),n.strokeStyle="#8d6218",n.lineWidth=3,n.strokeRect(18,18,604,324),n.fillStyle="#18181b",n.font='700 26px "Songti SC", "PingFang SC", serif',n.fillText("Mark 印时间胶囊 · 2036 吉尼斯挑战纪念封面",42,82),n.fillStyle="#52525b",n.font='500 15px -apple-system, "PingFang SC", sans-serif',n.fillText(`纪念画面：${te.label} · 封存日期：${u.sealedAt||"2026-12-18"}`,42,128),n.fillText("隐私状态：信件正文已在本机 AES-256-GCM 加密锁存，本卡不含任何私密文字",42,162),n.fillStyle="#8d6218",n.font="600 14px ui-monospace, monospace",n.fillText(`SHA-256 封存指纹：#${u.stamp.slice(0,32)}`,42,220),n.fillText(`约定开启时间：${$} 00:00:00 (UTC+8)`,42,252),s.toBlob(I=>{I&&ue(`Mark印公开打卡封面-${u.stamp.slice(0,8)}.png`,I)},"image/png")}const Ee=String(Math.floor(Math.min(180,Z)/60)).padStart(2,"0"),Ie=String(Math.min(180,Z)%60).padStart(2,"0");return e.jsxs("div",{className:"page s33-root"+(u?" is-packed":" is-writing"),children:[e.jsxs("div",{className:"s33-topbar noPrint",children:[e.jsxs("div",{className:"s33-topbar-left",children:[e.jsxs("span",{className:"s33-title-wrap",children:[e.jsx(z,{name:"sparkles",size:16,tone:"amber"}),e.jsxs("b",{children:["致 ",L," 年的我"]})]}),e.jsxs("span",{className:"s33-pill is-priv",children:[e.jsx(z,{name:"circle-check",size:12,tone:"emerald"}),"仅本机"]}),!u&&e.jsxs("span",{className:"s33-pill hub-num",children:[e.jsx(z,{name:"clock",size:12,tone:"amber"}),e.jsx("span",{className:"letter-meter","aria-hidden":"true",children:i.map((s,n)=>e.jsx("i",{className:s.trim()?"written":""},n))})," ",i.filter(s=>s.trim()).length,"/3 · ",Ee,":",Ie]})]}),u?e.jsx("button",{type:"button",className:"s33-btn-line",onClick:()=>{P(null),D(!1),S(""),b(""),M(!1),R(!1),d(["","",""]),y(""),ee(0),pe.current=Date.now(),a({sealed:null})},children:"新建另一枚胶囊"}):e.jsx("button",{type:"button",className:"s33-btn-line",onClick:ke,children:"试填示例"})]}),e.jsx(_e,{artSrc:ve,artLabel:je,artIntro:te.intro||"",sealed:!!u,stamp:u?.stamp||"",ritualSeq:V,unlockDate:$}),u?e.jsxs(e.Fragment,{children:[e.jsxs("div",{className:"s33-wax-receipt",role:"status","aria-live":"polite",children:[e.jsxs("div",{className:"s33-wax-receipt-left",children:[e.jsx("span",{className:"s33-wax-dot","aria-hidden":"true"}),e.jsxs("span",{children:[e.jsx("b",{children:"火漆金章已封存"})," · 约定 ",$," 开启 · 内存明文已擦除"]})]}),e.jsx("span",{className:"s33-wax-cipher",children:"端侧加密已锁定"})]}),e.jsxs("section",{className:"s33-box","aria-label":"NFC写卡与密文导出",children:[e.jsxs("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:8},children:[e.jsxs("div",{children:[e.jsxs("small",{className:"s33-muted-block",children:["距离 ",$,"（北京时间）开启"]}),e.jsx("div",{className:"s33-countdown",children:oe>0?`${Math.floor(oe/86400)} 天 ${new Date(oe%86400*1e3).toISOString().slice(11,19)}`:A?`${$} 00:00 · 演练时钟已就绪`:"已到开启时间"})]}),e.jsxs("span",{className:"s33-stamp",children:["封存指纹 #",u.stamp.slice(0,10).toUpperCase()]})]}),e.jsx("small",{className:"s33-muted-copy",children:"可导出离线页面。请备份文件并记牢口令。"}),e.jsxs("div",{style:{display:"flex",gap:7,flexWrap:"wrap"},children:[e.jsx("button",{type:"button",className:"s33-btn-accent",onClick:()=>{const s=Oe(u);ue(`mark-${L}-capsule-${u.stamp.slice(0,8)}.html`,new Blob([s],{type:"text/html;charset=utf-8"})),m(!0),b("已导出可写 NFC 卡的自包含离线解密单页（.html），手机碰卡打开即可看到纪念卡与密码解锁框。")},children:"下载可写 NFC 胶囊单页 (.html)"}),e.jsx("button",{type:"button",className:"s33-btn-line",onClick:()=>ue(`mark-${L}-${u.stamp.slice(0,8)}.json`,new Blob([JSON.stringify(u,null,2)],{type:"application/json"})),children:"下载密文 (.json)"}),typeof window<"u"&&"NDEFReader"in window?e.jsx("button",{type:"button",className:"s33-btn-line",disabled:o,onClick:()=>G(async()=>{b("请将 NTAG215/216 NFC 卡贴近手机背面感应区…"),await new window.NDEFReader().write(JSON.stringify(u),{signal:AbortSignal.timeout(3e4)}),m(!0),b("✓ 已收到设备硬件回执：成功写入 NFC 标签。")}),children:"直接写入 NFC 标签"}):e.jsx("span",{className:"s33-pill s33-pill-muted",children:"下载 .html 即可写 NFC 卡"}),H&&e.jsx("button",{type:"button",className:"s33-btn-line",onClick:Ae,children:"导出无正文公开纪念封面 (.png)"})]})]}),e.jsxs("section",{className:"s33-box","aria-label":"开启时间拨盘与解密验签",children:[e.jsx("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:6},children:e.jsxs("b",{style:{fontSize:12.5},children:[L," 验签与拆封演练"]})}),e.jsxs("div",{className:"s33-seg",role:"tablist","aria-label":"选择校验时钟",children:[e.jsx("button",{type:"button",role:"tab","aria-selected":!A,className:A?"":"is-on",onClick:()=>{D(!1),P(null),b("")},children:"真实设备时间（2026 锁定态）"}),e.jsxs("button",{type:"button",role:"tab","aria-selected":A,className:A?"is-on":"",onClick:()=>{D(!0),m(!0),b(`已拨至 ${$} 00:00 演练时钟，输入你封存时设置的开启密码即可当场核验解密。`)},children:["演练拨盘：拨至 ",$]})]}),e.jsxs("div",{className:"fields",children:[e.jsx("input",{type:"password","aria-label":"输入开启密码验签",placeholder:"输入封存时设置的开启密码",value:N,onChange:s=>{P(null),S(s.target.value)}}),e.jsx("button",{type:"button",className:"s33-btn-accent",disabled:o,onClick:()=>G(async()=>{P(null);const s=await ge(N,u,xe);P(s),m(!0),b("✓ SHA-256 完整性与 AES-256-GCM 认证通过，三段原话已一字不差还原。")}),children:"验签并拆封"}),e.jsx("button",{type:"button",className:"s33-btn-line",disabled:o,title:"在不破坏原密文的前提下模拟篡改 1 字节密文测试防伪拦截",onClick:()=>G(async()=>{const s={...u,d:(u.d[0]==="A"?"B":"A")+u.d.slice(1)};if(!N)throw new Error("请先输入你设置的开启密码");await ge(N,s,re+1e3)}),children:"测试篡改 1 字节拦截"})]}),O&&e.jsxs("div",{className:"s33-letter-out","aria-live":"polite",children:[e.jsxs("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center"},children:[e.jsxs("b",{className:"s33-letter-title",children:[L," 拆封信笺"]}),e.jsx("span",{className:"s33-stamp",children:"验签通过"})]}),O.answers.map((s,n)=>e.jsxs("div",{className:"s33-para",children:[e.jsxs("small",{className:"s33-muted-block",style:{marginBottom:2},children:["第 ",n+1," 段原话："]}),s]},n)),O.customImage&&e.jsx("img",{src:O.customImage,alt:"解密还原的纪念配图",className:"s33-unsealed-img"})]})]})]}):e.jsxs(e.Fragment,{children:[e.jsxs("section",{className:"s33-box","aria-label":"选择胶囊纪念配图",children:[e.jsx("div",{className:"s33-sec-head",children:e.jsxs("span",{className:"s33-sec-title",children:[e.jsx(z,{name:"compass",size:15,tone:"sky"}),e.jsx("b",{children:"选择画面"})]})}),e.jsxs("div",{className:"s33-arts s33-photo-picker",role:"radiogroup","aria-label":"武汉五景纪念画片",children:[W.map((s,n)=>{const j=h===s.id;return e.jsxs("div",{role:"radio",tabIndex:0,"aria-checked":j,style:{"--card-tilt":(n%2===0?-1.6:1.4)+"deg","--art-accent":s.accent},className:"s33-art-card "+(j?"is-active":""),onClick:()=>E(s.id),onKeyDown:I=>{(I.key==="Enter"||I.key===" ")&&(I.preventDefault(),E(s.id))},children:[e.jsx("span",{className:"s33-art-thumb",children:e.jsx("img",{src:s.src,alt:s.label,loading:"lazy"})}),e.jsx("span",{className:"s33-art-label",children:s.label})]},s.id)}),e.jsxs("label",{className:"s33-art-card s33-art-upload "+(h==="custom"?"is-active":""),children:[e.jsx("span",{className:"s33-art-thumb s33-art-thumb-upload",children:k?e.jsx("img",{src:k,alt:"本机照片"}):e.jsx(z,{name:"circle-plus",size:16,tone:"amber"})}),e.jsx("span",{className:"s33-art-label",children:k?"本机照片":"本机选图"}),e.jsx("input",{hidden:!0,type:"file",accept:"image/png,image/jpeg,image/webp",onChange:Se})]})]})]}),e.jsxs("section",{className:"s33-box","data-patch-key":"question","aria-label":"三问写信编辑区",children:[e.jsxs("div",{className:"s33-sec-head",children:[e.jsxs("span",{className:"s33-sec-title",children:[e.jsx(z,{name:"message-circle-heart",size:15,tone:"coral"}),e.jsxs("b",{children:["写给 ",L," 年的我"]})]}),e.jsx("div",{style:{display:"flex",gap:5},children:me.map(s=>e.jsx("button",{type:"button",className:"s33-chip "+(w===s.id&&!g?"is-active":""),style:{height:24,fontSize:11},onClick:()=>{v(s.id),x("")},children:s.label},s.id))})]}),t.question&&e.jsxs("div",{className:"s33-evoke-bar",role:"region","aria-label":"对话唤醒的写信提示",children:[e.jsxs("span",{children:[e.jsx("b",{className:"s33-strong",children:"灵感唤醒："}),t.question]}),e.jsx("button",{type:"button",className:"s33-chip "+(g===t.question?"is-active":""),style:{height:25,fontSize:11},onClick:()=>{x(t.question),fe.current?.focus()},children:g===t.question?"✓ 已设为「问 1」标题":"一键填入「问 1」标题"})]}),i.map((s,n)=>e.jsxs("label",{className:"field",children:[e.jsxs("span",{className:"s33-q-label",children:["问 ",n+1,"：",ye[n]]}),e.jsx("textarea",{ref:n===0?fe:void 0,rows:2,disabled:o,value:s,maxLength:1500,placeholder:"写下你的原话…",onChange:j=>{M(!1),d(i.map((I,De)=>De===n?j.target.value:I))}})]},n))]}),e.jsxs("section",{className:"s33-box","aria-label":"原话核对与加密封存",children:[e.jsxs("span",{className:"s33-sec-title",children:[e.jsx(z,{name:"award",size:15,tone:"amber"}),e.jsx("b",{children:"核对与封存"})]}),i.some(s=>s.trim())&&e.jsxs("div",{className:"s33-review-box",children:[e.jsx("small",{className:"s33-review-head",children:"封存前核对："}),i.map((s,n)=>e.jsxs("div",{className:s.trim()?"s33-review-line":"s33-review-empty",children:["[",n+1,"] ",s.trim()||"（尚未填写）"]},n))]}),e.jsxs("div",{className:"field",children:[e.jsx("span",{children:"约定开启日期"}),e.jsxs("div",{className:"s33-unlock-row",role:"group","aria-label":"约定开启时间选择",children:[ze.map(s=>e.jsx("button",{type:"button",className:"s33-chip "+(p===s.date?"is-active":""),onClick:()=>C(s.date),children:s.label},s.year)),e.jsx("input",{type:"date",className:"s33-date-in","aria-label":"自定义开启日期",min:"2026-12-19",max:"2099-12-31",value:p,onChange:s=>{s.target.value&&C(s.target.value)}})]})]}),e.jsxs("label",{className:"field",children:[e.jsx("span",{children:"开启口令（至少 8 位 · 平台不存密码）"}),e.jsx("input",{type:"password",autoComplete:"new-password",value:N,onChange:s=>S(s.target.value),placeholder:"输入至少 8 位开启密码"})]}),e.jsxs("label",{className:"s33-check-row",children:[e.jsx("input",{type:"checkbox",checked:q,onChange:s=>M(s.target.checked)}),e.jsxs("span",{children:[e.jsx("b",{children:"本人确认封存："}),"确认以上为本人原话，仅在本机加密保存。"]})]}),e.jsxs("label",{className:"s33-check-row",children:[e.jsx("input",{type:"checkbox",checked:H,onChange:s=>R(s.target.checked)}),e.jsxs("span",{children:[e.jsx("b",{children:"公开纪念封面（可选）："}),"额外生成不含正文的图片封面。"]})]}),e.jsxs("div",{style:{display:"flex",gap:8,alignItems:"center",flexWrap:"wrap",marginTop:2},children:[e.jsx("button",{type:"button",className:"s33-btn-accent",disabled:o||!q,onClick:()=>G(async()=>{const s=await Te(N,i,{art:h==="custom"?"yellow-crane":h,customImage:h==="custom"?k:"",unlockAt:p});a({sealed:s}),Q(n=>n+1),M(!1),d(["","",""]),y(""),S(""),P(null),m(!0),b(`✓ 火漆烫金封存完成（约定 ${p} 开启）！内存明文已清空，可导出自包含 NFC 页面或演练验签。`)},"加密封存"),children:"本人确认 · 加密封存 →"}),e.jsxs("label",{className:"s33-btn-line",style:{display:"inline-flex",alignItems:"center",cursor:"pointer"},children:["导入已有密文 (.json)",e.jsx("input",{hidden:!0,type:"file",accept:".json",onChange:s=>{const n=s.target.files?.[0];s.target.value="",n&&G(async()=>{if(n.size>512*1024)throw Error("密文文件超出大小限制");const j=await be(JSON.parse(await n.text()));M(!1),R(!1),d(["","",""]),y(""),S(""),D(!1),a({sealed:j}),j.unlockAt&&C(j.unlockAt),Q(I=>I+1),P(null),m(!0),b("✓ 密文完整性 SHA-256 校验通过，已载入胶囊。")})}})]})]})]})]}),Ce,U&&e.jsxs("div",{role:"status",className:"s33-status "+(K?"is-ok":""),children:[e.jsx(z,{name:K?"circle-check":"circle-alert",size:14,tone:K?"emerald":"amber"}),e.jsx("span",{children:U})]})]})}export{He as default};
