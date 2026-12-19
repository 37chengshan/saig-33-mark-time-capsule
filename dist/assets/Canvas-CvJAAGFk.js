import{r as c,j as e,K as $}from"./index-DmKAMdZw.js";const Z=new TextEncoder,le=t=>crypto.getRandomValues(new Uint8Array(t)),X="mark-2036-v1",z="2036-01-01",J=t=>{const a=new Uint8Array(t);let o="";for(let i=0;i<a.length;i++)o+=String.fromCharCode(a[i]);return btoa(o)},A=t=>Uint8Array.from(atob(t),a=>a.charCodeAt(0)),ee=async t=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",t)),a=>a.toString(16).padStart(2,"0")).join("");async function xe(t,a){const o=await crypto.subtle.importKey("raw",Z.encode(t),"PBKDF2",!1,["deriveKey"]);return crypto.subtle.deriveKey({name:"PBKDF2",salt:a,iterations:6e5,hash:"SHA-256"},o,{name:"AES-GCM",length:256},!1,["encrypt","decrypt"])}function H(t=z){const o=String(t||z).trim().slice(0,10);if(!/^\d{4}-\d{2}-\d{2}$/.test(o))throw Error("开启日期格式无效");const i=`${o}T00:00:00+08:00`,d=Date.parse(i);if(!Number.isFinite(d))throw Error("开启日期格式无效");return{unlockDate:o,unlockIso:i,unlockTs:d}}const Ee=Date.parse("2036-01-01T00:00:00+08:00"),Ie=t=>Z.encode(t?`${X}|unlock:${t}`:X),te=(t,a)=>({name:"AES-GCM",iv:t,additionalData:Ie(a)}),W=[{id:"yellow-crane",label:"黄鹤楼暮光",src:"/card-yellow-crane-tower-700.webp",accent:"#9a5b13"},{id:"jianghanguan",label:"江汉关钟声",src:"/card-jianghanguan-700.webp",accent:"#365880"},{id:"river-bridge",label:"长江大桥晚风",src:"/card-river-bridge-700.webp",accent:"#8b3a2b"},{id:"east-lake",label:"东湖凌波门",src:"/card-east-lake-700.webp",accent:"#236c5e"},{id:"bagong",label:"巴公房子秋光",src:"/card-bagong-700.webp",accent:"#9d432f"}];async function De(t,a,o={}){if(typeof t!="string"||t.length<8||!Array.isArray(a)||a.length!==3||a.some(x=>!String(x||"").trim()||String(x).length>1500))throw Error("请写完三问并设置至少八位密码");const{unlockDate:i}=H(o.unlockAt||z),d=le(16),j=le(12),f=await xe(t,d),g=await crypto.subtle.encrypt(te(j,i),f,Z.encode(JSON.stringify(a))),b={id:X,unlockAt:i,s:J(d),v:J(j),d:J(g),stamp:await ee(g),art:o.art||"yellow-crane",sealedAt:o.sealedAt||new Date().toISOString().slice(0,10)};if(typeof o.customImage=="string"&&o.customImage.startsWith("data:image/")){const x=le(12),N=await crypto.subtle.encrypt(te(x,i),f,Z.encode(o.customImage));b.ivImg=J(x),b.dImg=J(N),b.imgStamp=await ee(N)}return b}async function he(t){if(!t||t.id!==X||A(t.s).length!==16||A(t.v).length!==12||await ee(A(t.d))!==t.stamp)throw Error("文件已损坏");let a;if(t.unlockAt!==void 0&&(a=H(t.unlockAt).unlockDate),t.dImg&&(!t.ivImg||A(t.ivImg).length!==12||await ee(A(t.dImg))!==t.imgStamp))throw Error("配图密文已损坏");return{id:X,...a?{unlockAt:a}:{},s:t.s,v:t.v,d:t.d,stamp:t.stamp,...t.art?{art:t.art}:{},...t.sealedAt?{sealedAt:t.sealedAt}:{},...t.dImg?{ivImg:t.ivImg,dImg:t.dImg,imgStamp:t.imgStamp}:{}}}async function ue(t,a,o=Date.now()){const i=a?.unlockAt?H(a.unlockAt).unlockTs:Ee;if(o<i)throw Error("未到开启时间");await he(a);const d=await xe(t,A(a.s)),j=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt(te(A(a.v),a.unlockAt),d,A(a.d))));let f="";return a.dImg&&a.ivImg&&(f=new TextDecoder().decode(await crypto.subtle.decrypt(te(A(a.ivImg),a.unlockAt),d,A(a.dImg)))),{answers:j,art:a.art||"yellow-crane",customImage:f,unlockAt:a.unlockAt||z}}function _(t){return String(t??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function Me(t,a={}){if(!t||!t.d||!t.s||!t.v||!t.stamp)throw Error("缺少有效封存密文包");const{unlockDate:o,unlockTs:i}=H(t.unlockAt||z),d=o.slice(0,4),j=W.find(b=>b.id===t.art)||W[0],f=JSON.stringify(t).replace(/<\//g,"<\\/"),g=a.alias?String(a.alias).slice(0,24):`致 ${d} 年的自己`;return`<!doctype html>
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
      <span class="kicker">NFC 时间胶囊 · 纪念画面：${_(j.label)}</span>
      <h1>${_(g)}</h1>
      <p class="sub">封存日期：${_(t.sealedAt||"2026-12-18")} · 约定开启：${_(o)} 00:00（北京时间）</p>
      <div class="seal">
        <span>算法：PBKDF2-SHA256 (600,000) + AES-256-GCM（开启期 AAD 防篡改绑定）</span>
        <span>指纹：SHA256 #${_(t.stamp.slice(0,24))}…</span>
      </div>
    </header>

    <section class="sec">
      <div style="font-size:12px;color:#71717a">距离 ${_(o)} 开启倒计时</div>
      <div class="timer" id="timer">计算中…</div>
      <small style="color:#71717a;font-size:11.5px">注：倒计时基于本机设备时钟校验；约定开启日已写入 AES-GCM AAD 认证数据，任何修改均会触发验签拒绝。</small>
      <div class="dial" role="tablist" aria-label="时间校核模式">
        <button type="button" id="m-real" class="on">真实设备时间</button>
        <button type="button" id="m-sim">${_(o)} 演练验签</button>
      </div>
    </section>

    <section class="sec">
      <b style="font-size:13.5px">本人开启口令验签</b>
      <form class="row" id="f-open">
        <input id="pwd" type="password" placeholder="输入封存时设置的 ≥8 位开启密码" autocomplete="current-password" />
        <button class="act" type="submit">拆封信件</button>
      </form>
      <div class="msg" id="status" role="status"></div>
      <div class="letter" id="letter"></div>
    </section>

    <footer class="foot">Mark 印时间胶囊 · 纯本机离线解密 · 零字节上传云端</footer>
  </main>
  <script>
    const PACK = ${f};
    const UNLOCK_DATE = ${JSON.stringify(o)};
    const UNLOCK = ${i};
    let simFuture = false;
    const dec = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
    const enc = new TextEncoder();

    function updateClock() {
      const now = simFuture ? UNLOCK + 1000 : Date.now();
      const left = Math.max(0, Math.floor((UNLOCK - now) / 1000));
      const el = document.getElementById('timer');
      if (left === 0) {
        el.textContent = simFuture ? '已拨至 ' + UNLOCK_DATE + ' · 可输入密码验签' : '已到开启时间 · 可拆封';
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
      document.getElementById('status').textContent = '已切换至 ' + UNLOCK_DATE + ' 演练时钟，可输入封存密码测试端侧解密。';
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
        st.textContent = '未到 ' + UNLOCK_DATE + ' 开启时间（如需现场核验密文，可点击上方“' + UNLOCK_DATE + ' 演练验签”）。';
        return;
      }
      const pass = document.getElementById('pwd').value;
      if (!pass || pass.length < 8) {
        st.textContent = '请输入至少 8 位开启密码。';
        return;
      }
      st.textContent = '正在本机执行 600,000 次 PBKDF2 密钥派生与完整性校验…';
      try {
        const cipher = dec(PACK.d);
        if ((await sha256Hex(cipher)) !== PACK.stamp) throw new Error('密文哈希不匹配，文件已被篡改或损坏');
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
        st.textContent = '✓ SHA-256 完整性与 AES-GCM 认证通过，已原样还原信件。';
      } catch (err) {
        st.textContent = err.name === 'OperationError' ? '开启密码不匹配或开启日期/密文认证失败。' : err.message;
      }
    };
  <\/script>
</body>
</html>`}const Fe=[{id:"holo",label:"镭射"},{id:"prism",label:"棱镜"},{id:"gold",label:"烫金"},{id:"cosmos",label:"星云"},{id:"aurora",label:"极光"}];function ie(t,a,o){return Math.max(a,Math.min(o,t))}function Pe({imprinting:t,stampShort:a}){return e.jsxs("div",{className:"s33-wax-medallion"+(t?" is-imprinting":""),role:"status","aria-label":`火漆金章已封存，指纹 ${a}`,children:[e.jsx("span",{className:"s33-wax-halo","aria-hidden":"true"}),e.jsxs("svg",{width:"32",height:"32",viewBox:"0 0 36 36","aria-hidden":"true",children:[e.jsx("defs",{children:e.jsxs("radialGradient",{id:"s33WaxFill",cx:"35%",cy:"30%",r:"70%",children:[e.jsx("stop",{offset:"0%",stopColor:"#ca4432"}),e.jsx("stop",{offset:"60%",stopColor:"#992519"}),e.jsx("stop",{offset:"100%",stopColor:"#6c170f"})]})}),e.jsx("circle",{cx:"18",cy:"18",r:"16.5",fill:"url(#s33WaxFill)",stroke:"#f5d58a",strokeWidth:"1.2"}),e.jsx("circle",{cx:"18",cy:"18",r:"12.8",fill:"none",stroke:"rgba(255, 240, 194, 0.75)",strokeWidth:"0.9",strokeDasharray:"2.2 1.4"}),e.jsx("text",{x:"18",y:"19",textAnchor:"middle",dominantBaseline:"middle",fill:"#fff3c9",fontSize:"11",fontWeight:"700",fontFamily:'"Songti SC", "STSong", serif',children:"封"}),e.jsx("path",{d:"M13 25.2h10",stroke:"#f4d488",strokeWidth:"0.9",strokeLinecap:"round"})]}),e.jsxs("span",{className:"s33-wax-meta",children:[e.jsx("b",{children:"火漆已烙印"}),e.jsxs("small",{children:["#",a.slice(0,8).toUpperCase()]})]})]})}function _e({artSrc:t,artLabel:a,sealed:o,stamp:i="",ritualSeq:d=0,unlockDate:j="2036-01-01"}){const f=c.useRef(null),[g,b]=c.useState("holo"),[x,N]=c.useState(!1),[C,U]=c.useState(!1),[E,q]=c.useState(!1),y=c.useRef({px:64,py:34,tx:64,ty:34,rx:5.5,ry:-4.2,trx:5.5,try:-4.2,hover:!1,dragging:!1,moved:!1,downX:0,downY:0});c.useEffect(()=>{if(!d)return;q(!0);const l=setTimeout(()=>q(!1),1100);return()=>clearTimeout(l)},[d]),c.useEffect(()=>{const l=typeof window<"u"&&window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;let m=0;const D=performance.now(),K=(p,n,M,F,v,Y)=>{const S=(n-50)/50,T=(M-50)/50,se=ie(Math.hypot(S,T),0,1),V=37+n/100*26,Q=33+M/100*34;p.style.setProperty("--pointer-x",`${n.toFixed(2)}%`),p.style.setProperty("--pointer-y",`${M.toFixed(2)}%`),p.style.setProperty("--background-x",`${V.toFixed(2)}%`),p.style.setProperty("--background-y",`${Q.toFixed(2)}%`),p.style.setProperty("--pointer-from-left",(n/100).toFixed(3)),p.style.setProperty("--pointer-from-top",(M/100).toFixed(3)),p.style.setProperty("--pointer-from-center",se.toFixed(3)),p.style.setProperty("--pointer-dx",S.toFixed(3)),p.style.setProperty("--pointer-dy",T.toFixed(3)),p.style.setProperty("--rotate-x",`${F.toFixed(2)}deg`),p.style.setProperty("--rotate-y",`${v.toFixed(2)}deg`),p.style.setProperty("--tilt-x",F.toFixed(2)),p.style.setProperty("--tilt-y",v.toFixed(2)),p.style.setProperty("--card-opacity",Y?"1":"0.84")},h=p=>{const n=y.current,M=f.current;if(M){if(!n.hover&&!n.dragging)if(l)n.tx=64,n.ty=34,n.trx=4,n.try=-3;else{const v=(p-D)*85e-5;n.tx=50+Math.sin(v*1.15)*26,n.ty=46+Math.cos(v*.85)*20,n.trx=Math.sin(v*1.15)*6.5,n.try=-Math.cos(v*.85)*5}const F=n.hover||n.dragging?.16:.08;n.px+=(n.tx-n.px)*F,n.py+=(n.ty-n.py)*F,n.rx+=(n.trx-n.rx)*F,n.ry+=(n.try-n.ry)*F,K(M,n.px,n.py,n.rx,n.ry,n.hover||n.dragging)}l||(m=requestAnimationFrame(h))};return l&&f.current?K(f.current,64,34,4,-3,!1):m=requestAnimationFrame(h),()=>cancelAnimationFrame(m)},[]);const I=l=>{const m=f.current;if(!m)return;const D=m.getBoundingClientRect(),K=ie((l.clientX-D.left)/D.width*100,0,100),h=ie((l.clientY-D.top)/D.height*100,0,100),p=y.current;p.tx=K,p.ty=h,p.trx=-((K-50)/3.1),p.try=(h-50)/3.4},G=String(j||"2036-01-01").slice(0,4),B=String(j||"2036-01-01").replace(/-/g,"."),O=(i||"MARK2036").slice(0,10).toUpperCase();return e.jsxs("div",{className:"s33-holo-stage"+(o?" is-sealed":"")+(E?" is-imprinting":""),children:[e.jsx("div",{className:"s33-holo-scene",children:e.jsx("div",{ref:f,className:"holo-card"+(C?" is-interacting":"")+" is-flipping","data-effect":g,style:{"--flip-y":x?"180deg":"0deg"},role:"button",tabIndex:0,"aria-label":`Mark 印 3D 全息闪卡：${a}，点击翻转查看背面`,onPointerEnter:l=>{y.current.hover=!0,U(!0),I(l)},onPointerMove:l=>{const m=y.current;m.dragging&&Math.hypot(l.clientX-m.downX,l.clientY-m.downY)>8&&(m.moved=!0),I(l)},onPointerDown:l=>{const m=y.current;m.dragging=!0,m.moved=!1,m.downX=l.clientX,m.downY=l.clientY,U(!0),I(l)},onPointerUp:()=>{const l=y.current;l.dragging&&!l.moved&&N(m=>!m),l.dragging=!1},onPointerLeave:()=>{y.current.hover=!1,y.current.dragging=!1,U(!1)},onKeyDown:l=>{(l.key==="Enter"||l.key===" ")&&(l.preventDefault(),N(m=>!m))},children:e.jsxs("div",{className:"holo-card__rotator",children:[e.jsxs("div",{className:"holo-card__face holo-card__front",children:[e.jsx("img",{className:"holo-card__image",src:t,alt:a,draggable:!1}),e.jsx("div",{className:"holo-card__vignette"}),e.jsx("div",{className:"holo-card__foil-rim"}),e.jsx("div",{className:"holo-card__shine"}),e.jsx("div",{className:"holo-card__glare"}),e.jsxs("div",{className:"holo-card__top-bar",children:[e.jsxs("span",{className:"holo-card__badge",children:[e.jsx("span",{className:"holo-card__badge-dot","aria-hidden":"true"}),"MARK 印"]}),e.jsx("span",{className:"holo-card__badge",children:G})]}),e.jsxs("div",{className:"holo-card__plate",children:[e.jsxs("b",{children:["致 ",G," 年的我"]}),e.jsx("small",{children:o?`${B} · #${O.slice(0,8)}`:`${B} · ${a}`})]}),o&&e.jsx(Pe,{imprinting:E,stampShort:O})]}),e.jsxs("div",{className:"holo-card__face holo-card__back",children:[e.jsx("div",{className:"holo-card__shine"}),e.jsx("div",{className:"holo-card__glare"}),e.jsxs("div",{className:"holo-back__frame",children:[e.jsx("span",{className:"holo-back__kicker",children:"MARK · WUHAN CAPSULE"}),e.jsx("div",{className:"holo-back__emblem",children:o?"封":"印"}),e.jsxs("div",{className:"holo-back__meta",children:[e.jsx("b",{children:a}),e.jsxs("code",{children:[B," 开启 · #",O.slice(0,8)]})]})]})]})]})})}),e.jsxs("div",{className:"s33-foil-bar",role:"group","aria-label":"全息闪卡工艺切换",children:[Fe.map(l=>e.jsx("button",{type:"button",className:"s33-foil-pill"+(g===l.id?" is-on":""),onClick:()=>b(l.id),children:l.label},l.id)),e.jsx("button",{type:"button",className:"s33-foil-pill"+(x?" is-on":""),onClick:()=>N(l=>!l),children:x?"看正面":"翻面"})]})]})}const Ue=[{year:"2027",date:"2027-01-01",label:"2027 元旦"},{year:"2030",date:"2030-01-01",label:"2030 元旦"},{year:"2036",date:"2036-01-01",label:"2036 十年"}],ce=[{id:"wuhan",label:"武汉今日瞬间",qs:["今天在武汉有哪个很小的画面或声音，你怕十年后忘了？","想把哪句不加修饰的大实话原样留给此刻的自己？","2036 年元旦拆信那天，你希望自己还守着什么小习惯？"]},{id:"maker",label:"创业与作品",qs:["眼下正在死磕的这件事里，哪一刻让你觉得值了？","如果十年后的你回头看今天，最想提醒自己别丢掉什么？","十年后你理想中普通的一天是怎么度过的？"]},{id:"family",label:"身边重要的人",qs:["最近和家人或朋友在一起时，哪句随口说的话让你记到现在？","有什么现在不好意思当面讲、想留到十年后再核对的心里话？","2036 年再聚时，你希望带他们去哪里坐坐？"]}],Ke=["2026年12月18日傍晚走过黎黄陂路，巴公房子红砖墙角飘着现烤蛋黄酥和手冲咖啡的香味，风有点凉，但心里特别踏实。","别总等万事俱备才动手，哪怕今天只写好一个小工具、帮到一位摊主，也是实打实的脚印。","希望2036年的我还在做喜欢的产品，眼睛没花，还能和老朋友们在江滩吹着晚风聊通宵。"];function de(t,a){const o=URL.createObjectURL(a),i=document.createElement("a");i.href=o,i.download=t,i.click(),setTimeout(()=>URL.revokeObjectURL(o),2e4)}function Te(t){return new Promise((a,o)=>{const i=URL.createObjectURL(t),d=new Image;d.onload=()=>{URL.revokeObjectURL(i);const f=Math.min(1,360/Math.max(d.naturalWidth,d.naturalHeight)),g=Math.max(1,Math.round(d.naturalWidth*f)),b=Math.max(1,Math.round(d.naturalHeight*f)),x=document.createElement("canvas");x.width=g,x.height=b,x.getContext("2d").drawImage(d,0,0,g,b),a(x.toDataURL("image/jpeg",.82))},d.onerror=()=>{URL.revokeObjectURL(i),o(new Error("无法读取所选图片"))},d.src=i})}function Oe({c:t,change:a,open:o}){const[i,d]=c.useState(["","",""]),[j,f]=c.useState("wuhan"),[g,b]=c.useState(""),[x,N]=c.useState(z),[C,U]=c.useState("yellow-crane"),[E,q]=c.useState(""),[y,I]=c.useState(""),[G,B]=c.useState(!1),[O,l]=c.useState(!1),[m,D]=c.useState(!1),[K,h]=c.useState(""),[p,n]=c.useState(!1),[M,F]=c.useState(Date.now),[v,Y]=c.useState(!1),[S,T]=c.useState(null),[se,V]=c.useState(0),[Q,fe]=c.useState(0),ge=c.useRef(Date.now()),me=c.useRef(null),u=t.sealed,P=(()=>{try{return H(u?.unlockAt||x).unlockDate}catch{return z}})(),R=P.slice(0,4),ae=H(P).unlockTs,pe=v?ae+1e3:M,ne=Math.max(0,Math.floor((ae-pe)/1e3));c.useEffect(()=>{t.suggestedArt&&W.some(s=>s.id===t.suggestedArt)&&!u&&U(t.suggestedArt)},[t.suggestedArt]),c.useEffect(()=>{typeof window<"u"&&window.innerWidth>900&&o?.();const s=setInterval(()=>{F(Date.now()),fe(Math.floor((Date.now()-ge.current)/1e3))},1e3);return()=>clearInterval(s)},[]);const re=ce.find(s=>s.id===j)||ce[0],be=[g||re.qs[0],re.qs[1],re.qs[2].replace(/2036/g,R)],ye=u?u.art||"yellow-crane":C,oe=W.find(s=>s.id===ye)||W[0],ve=!u&&C==="custom"&&E?E:S?.customImage?S.customImage:oe.src,we=C==="custom"&&!u||S?.customImage?"本人本机纪念照片":oe.label;async function L(s){D(!0),h(""),n(!1);try{await s()}catch(r){n(!1),h(r.name==="OperationError"?"开启密码不匹配或密文认证失败":r.message)}finally{D(!1)}}function je(){d([...Ke]),I("Wuhan2036!"),B(!0),n(!0),h("已在本机内存填入演示三问原话与示例口令（Wuhan2036!），可直接点击“本人确认 · 加密封存”体验全流程。")}async function Ne(s){const r=s.target.files?.[0];s.target.value="",r&&await L(async()=>{if(r.size>10*1024*1024)throw Error("纪念图片请控制在 10 MB 以内");const w=await Te(r);q(w),U("custom"),n(!0),h("纪念照片已在本机内存完成缩略处理（0 字节上传服务器），封存时将随信件一同 AES-256-GCM 加密。")})}function Ce(){if(!u||!O)return;const s=document.createElement("canvas");s.width=640,s.height=360;const r=s.getContext("2d"),w=r.createLinearGradient(0,0,640,360);w.addColorStop(0,"#fdf6e7"),w.addColorStop(1,"#f4efe4"),r.fillStyle=w,r.fillRect(0,0,640,360),r.strokeStyle="#8d6218",r.lineWidth=3,r.strokeRect(18,18,604,324),r.fillStyle="#18181b",r.font='700 26px "Songti SC", "PingFang SC", serif',r.fillText("Mark 印时间胶囊 · 2036 吉尼斯挑战纪念封面",42,82),r.fillStyle="#52525b",r.font='500 15px -apple-system, "PingFang SC", sans-serif',r.fillText(`纪念画面：${oe.label} · 封存日期：${u.sealedAt||"2026-12-18"}`,42,128),r.fillText("隐私状态：信件正文已在本机 AES-256-GCM 加密锁存，本卡不含任何私密文字",42,162),r.fillStyle="#8d6218",r.font="600 14px ui-monospace, monospace",r.fillText(`SHA-256 封存指纹：#${u.stamp.slice(0,32)}`,42,220),r.fillText(`约定开启时间：${P} 00:00:00 (UTC+8)`,42,252),s.toBlob(k=>{k&&de(`Mark印公开打卡封面-${u.stamp.slice(0,8)}.png`,k)},"image/png")}const Se=String(Math.floor(Math.min(180,Q)/60)).padStart(2,"0"),ke=String(Math.min(180,Q)%60).padStart(2,"0");return e.jsxs("div",{className:"page s33-root",children:[e.jsxs("div",{className:"s33-topbar noPrint",children:[e.jsxs("div",{className:"s33-topbar-left",children:[e.jsxs("span",{className:"s33-title-wrap",children:[e.jsx($,{name:"sparkles",size:16,tone:"amber"}),e.jsxs("b",{children:["致 ",R," 年的我"]})]}),e.jsxs("span",{className:"s33-pill is-priv",children:[e.jsx($,{name:"circle-check",size:12,tone:"emerald"}),"纯本机加密 · 零服务端留痕"]}),!u&&e.jsxs("span",{className:"s33-pill hub-num",children:[e.jsx($,{name:"clock",size:12,tone:"amber"}),"三问慢聊 ",Se,":",ke," / 03:00"]})]}),u?e.jsx("button",{type:"button",className:"s33-btn-line",onClick:()=>{T(null),Y(!1),I(""),h(""),a({sealed:null})},children:"新建另一枚胶囊"}):e.jsx("button",{type:"button",className:"s33-btn-line",onClick:je,children:"填入演示原话体验封存"})]}),e.jsx(_e,{artSrc:ve,artLabel:we,sealed:!!u,stamp:u?.stamp||"",ritualSeq:se,unlockDate:P}),u?e.jsxs(e.Fragment,{children:[e.jsxs("div",{className:"s33-wax-receipt",role:"status","aria-live":"polite",children:[e.jsxs("div",{className:"s33-wax-receipt-left",children:[e.jsx("span",{className:"s33-wax-dot","aria-hidden":"true"}),e.jsxs("span",{children:[e.jsx("b",{children:"火漆金章已封存"})," · 约定 ",P," 开启 · 内存明文已擦除"]})]}),e.jsx("span",{className:"s33-wax-cipher",children:"端侧加密已锁定"})]}),e.jsxs("section",{className:"s33-box","aria-label":"NFC写卡与密文导出",children:[e.jsxs("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:8},children:[e.jsxs("div",{children:[e.jsxs("small",{className:"s33-muted-block",children:["距离 ",P,"（北京时间）开启"]}),e.jsx("div",{className:"s33-countdown",children:ne>0?`${Math.floor(ne/86400)} 天 ${new Date(ne%86400*1e3).toISOString().slice(11,19)}`:v?`${P} 00:00 · 演练时钟已就绪`:"已到开启时间"})]}),e.jsxs("span",{className:"s33-stamp",children:["封存指纹 #",u.stamp.slice(0,10).toUpperCase()]})]}),e.jsx("small",{className:"s33-muted-copy",children:"已生成离线自包含页面，请妥善备份文件并记牢口令。"}),e.jsxs("div",{style:{display:"flex",gap:7,flexWrap:"wrap"},children:[e.jsx("button",{type:"button",className:"s33-btn-accent",onClick:()=>{const s=Me(u);de(`mark-${R}-capsule-${u.stamp.slice(0,8)}.html`,new Blob([s],{type:"text/html;charset=utf-8"})),n(!0),h("已导出可写 NFC 卡的自包含离线解密单页（.html），手机碰卡打开即可看到纪念卡与密码解锁框。")},children:"下载可写 NFC 胶囊单页 (.html)"}),e.jsx("button",{type:"button",className:"s33-btn-line",onClick:()=>de(`mark-${R}-${u.stamp.slice(0,8)}.json`,new Blob([JSON.stringify(u,null,2)],{type:"application/json"})),children:"下载密文 (.json)"}),typeof window<"u"&&"NDEFReader"in window?e.jsx("button",{type:"button",className:"s33-btn-line",disabled:m,onClick:()=>L(async()=>{h("请将 NTAG215/216 NFC 卡贴近手机背面感应区…"),await new window.NDEFReader().write(JSON.stringify(u),{signal:AbortSignal.timeout(3e4)}),n(!0),h("✓ 已收到设备硬件回执：成功写入 NFC 标签。")}),children:"直接写入 NFC 标签"}):e.jsx("span",{className:"s33-pill s33-pill-muted",children:"下载 .html 即可写 NFC 卡"}),O&&e.jsx("button",{type:"button",className:"s33-btn-line",onClick:Ce,children:"导出无正文公开纪念封面 (.png)"})]})]}),e.jsxs("section",{className:"s33-box","aria-label":"开启时间拨盘与解密验签",children:[e.jsx("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:6},children:e.jsxs("b",{style:{fontSize:12.5},children:[R," 验签与拆封演练"]})}),e.jsxs("div",{className:"s33-seg",role:"tablist","aria-label":"选择校验时钟",children:[e.jsx("button",{type:"button",role:"tab","aria-selected":!v,className:v?"":"is-on",onClick:()=>{Y(!1),T(null),h("")},children:"真实设备时间（2026 锁定态）"}),e.jsxs("button",{type:"button",role:"tab","aria-selected":v,className:v?"is-on":"",onClick:()=>{Y(!0),n(!0),h(`已拨至 ${P} 00:00 演练时钟，输入开启密码（演示口令 Wuhan2036!）即可当场核验解密。`)},children:["演练拨盘：拨至 ",P]})]}),e.jsxs("div",{className:"fields",children:[e.jsx("input",{type:"password","aria-label":"输入开启密码验签",placeholder:"输入封存时设置的开启密码",value:y,onChange:s=>I(s.target.value)}),e.jsx("button",{type:"button",className:"s33-btn-accent",disabled:m,onClick:()=>L(async()=>{const s=await ue(y,u,pe);T(s),n(!0),h("✓ SHA-256 完整性与 AES-256-GCM 认证通过，三段原话已一字不差还原。")}),children:"验签并拆封"}),e.jsx("button",{type:"button",className:"s33-btn-line",disabled:m,title:"在不破坏原密文的前提下模拟篡改 1 字节密文测试防伪拦截",onClick:()=>L(async()=>{const s={...u,d:(u.d[0]==="A"?"B":"A")+u.d.slice(1)};await ue(y||"Wuhan2036!",s,ae+1e3)}),children:"测试篡改 1 字节拦截"})]}),S&&e.jsxs("div",{className:"s33-letter-out","aria-live":"polite",children:[e.jsxs("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center"},children:[e.jsxs("b",{className:"s33-letter-title",children:[R," 拆封信笺"]}),e.jsx("span",{className:"s33-stamp",children:"验签通过"})]}),S.answers.map((s,r)=>e.jsxs("div",{className:"s33-para",children:[e.jsxs("small",{className:"s33-muted-block",style:{marginBottom:2},children:["第 ",r+1," 段原话："]}),s]},r)),S.customImage&&e.jsx("img",{src:S.customImage,alt:"解密还原的纪念配图",className:"s33-unsealed-img"})]})]})]}):e.jsxs(e.Fragment,{children:[e.jsxs("section",{className:"s33-box","aria-label":"选择胶囊纪念配图",children:[e.jsx("div",{className:"s33-sec-head",children:e.jsxs("span",{className:"s33-sec-title",children:[e.jsx($,{name:"compass",size:15,tone:"sky"}),e.jsx("b",{children:"1. 选纪念画面"})]})}),e.jsxs("div",{className:"s33-arts s33-photo-picker",role:"radiogroup","aria-label":"武汉五景纪念画片",children:[W.map((s,r)=>{const w=C===s.id;return e.jsxs("div",{role:"radio",tabIndex:0,"aria-checked":w,style:{"--card-tilt":(r%2===0?-1.6:1.4)+"deg","--art-accent":s.accent},className:"s33-art-card "+(w?"is-active":""),onClick:()=>U(s.id),onKeyDown:k=>{(k.key==="Enter"||k.key===" ")&&(k.preventDefault(),U(s.id))},children:[e.jsx("span",{className:"s33-art-thumb",children:e.jsx("img",{src:s.src,alt:s.label,loading:"lazy"})}),e.jsx("span",{className:"s33-art-label",children:s.label})]},s.id)}),e.jsxs("label",{className:"s33-art-card s33-art-upload "+(C==="custom"?"is-active":""),children:[e.jsx("span",{className:"s33-art-thumb s33-art-thumb-upload",children:E?e.jsx("img",{src:E,alt:"本机照片"}):e.jsx($,{name:"circle-plus",size:16,tone:"amber"})}),e.jsx("span",{className:"s33-art-label",children:E?"本机照片":"本机选图"}),e.jsx("input",{hidden:!0,type:"file",accept:"image/png,image/jpeg,image/webp",onChange:Ne})]})]})]}),e.jsxs("section",{className:"s33-box","data-patch-key":"question","aria-label":"三问写信编辑区",children:[e.jsxs("div",{className:"s33-sec-head",children:[e.jsxs("span",{className:"s33-sec-title",children:[e.jsx($,{name:"message-circle-heart",size:15,tone:"coral"}),e.jsxs("b",{children:["2. 写给 ",R," 年的三段原话"]})]}),e.jsx("div",{style:{display:"flex",gap:5},children:ce.map(s=>e.jsx("button",{type:"button",className:"s33-chip "+(j===s.id&&!g?"is-active":""),style:{height:24,fontSize:11},onClick:()=>{f(s.id),b("")},children:s.label},s.id))})]}),t.question&&e.jsxs("div",{className:"s33-evoke-bar",role:"region","aria-label":"对话唤醒的写信提示",children:[e.jsxs("span",{children:[e.jsx("b",{className:"s33-strong",children:"灵感唤醒："}),t.question]}),e.jsx("button",{type:"button",className:"s33-chip "+(g===t.question?"is-active":""),style:{height:25,fontSize:11},onClick:()=>{b(t.question),me.current?.focus()},children:g===t.question?"✓ 已设为「问 1」标题":"一键填入「问 1」标题"})]}),i.map((s,r)=>e.jsxs("label",{className:"field",children:[e.jsxs("span",{className:"s33-q-label",children:["问 ",r+1,"：",be[r]]}),e.jsx("textarea",{ref:r===0?me:void 0,rows:2,disabled:m,value:s,maxLength:1500,placeholder:"写下你的原话…",onChange:w=>d(i.map((k,Ae)=>Ae===r?w.target.value:k))})]},r))]}),e.jsxs("section",{className:"s33-box","aria-label":"原话核对与加密封存",children:[e.jsxs("span",{className:"s33-sec-title",children:[e.jsx($,{name:"award",size:15,tone:"amber"}),e.jsx("b",{children:"3. 核对并加密封存"})]}),i.some(s=>s.trim())&&e.jsxs("div",{className:"s33-review-box",children:[e.jsx("small",{className:"s33-review-head",children:"封存前核对："}),i.map((s,r)=>e.jsxs("div",{className:s.trim()?"s33-review-line":"s33-review-empty",children:["[",r+1,"] ",s.trim()||"（尚未填写）"]},r))]}),e.jsxs("div",{className:"field",children:[e.jsx("span",{children:"约定开启日期"}),e.jsxs("div",{className:"s33-unlock-row",role:"group","aria-label":"约定开启时间选择",children:[Ue.map(s=>e.jsx("button",{type:"button",className:"s33-chip "+(x===s.date?"is-active":""),onClick:()=>N(s.date),children:s.label},s.year)),e.jsx("input",{type:"date",className:"s33-date-in","aria-label":"自定义开启日期",min:"2026-12-19",max:"2099-12-31",value:x,onChange:s=>{s.target.value&&N(s.target.value)}})]})]}),e.jsxs("label",{className:"field",children:[e.jsx("span",{children:"开启口令（至少 8 位 · 平台不存密码）"}),e.jsx("input",{type:"password",autoComplete:"new-password",value:y,onChange:s=>I(s.target.value),placeholder:"输入至少 8 位开启密码"})]}),e.jsxs("label",{className:"s33-check-row",children:[e.jsx("input",{type:"checkbox",checked:G,onChange:s=>B(s.target.checked)}),e.jsxs("span",{children:[e.jsx("b",{children:"本人确认封存："}),"确认以上为本人原话，仅在本机加密保存。"]})]}),e.jsxs("label",{className:"s33-check-row",children:[e.jsx("input",{type:"checkbox",checked:O,onChange:s=>l(s.target.checked)}),e.jsxs("span",{children:[e.jsx("b",{children:"公开纪念封面（可选）："}),"额外生成不含正文的图片封面。"]})]}),e.jsxs("div",{style:{display:"flex",gap:8,alignItems:"center",flexWrap:"wrap",marginTop:2},children:[e.jsx("button",{type:"button",className:"s33-btn-accent",disabled:m||!G,onClick:()=>L(async()=>{const s=await De(y,i,{art:C==="custom"?"yellow-crane":C,customImage:C==="custom"?E:"",unlockAt:x});a({sealed:s}),V(r=>r+1),d(["","",""]),q(""),I(""),T(null),n(!0),h(`✓ 火漆烫金封存完成（约定 ${x} 开启）！内存明文已清空，可导出自包含 NFC 页面或演练验签。`)}),children:"本人确认 · 加密封存 →"}),e.jsxs("label",{className:"s33-btn-line",style:{display:"inline-flex",alignItems:"center",cursor:"pointer"},children:["导入已有密文 (.json)",e.jsx("input",{hidden:!0,type:"file",accept:".json",onChange:s=>{const r=s.target.files?.[0];s.target.value="",r&&L(async()=>{if(r.size>512*1024)throw Error("密文文件超出大小限制");const w=await he(JSON.parse(await r.text()));a({sealed:w}),w.unlockAt&&N(w.unlockAt),V(k=>k+1),T(null),n(!0),h("✓ 密文完整性 SHA-256 校验通过，已载入胶囊。")})}})]})]})]})]}),K&&e.jsxs("div",{role:"status",className:"s33-status "+(p?"is-ok":""),children:[e.jsx($,{name:p?"circle-check":"circle-alert",size:14,tone:p?"emerald":"amber"}),e.jsx("span",{children:K})]})]})}export{Oe as default};
