import{r as x,j as t,K as V}from"./index-EzqjDg21.js";const re=new TextEncoder,fe=a=>crypto.getRandomValues(new Uint8Array(a)),oe="mark-2036-v1",J="2036-01-01",ae=a=>{const n=new Uint8Array(a);let e="";for(let p=0;p<n.length;p++)e+=String.fromCharCode(n[p]);return btoa(e)},q=a=>Uint8Array.from(atob(a),n=>n.charCodeAt(0)),ie=async a=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",a)),n=>n.toString(16).padStart(2,"0")).join("");async function ve(a,n){const e=await crypto.subtle.importKey("raw",re.encode(a),"PBKDF2",!1,["deriveKey"]);return crypto.subtle.deriveKey({name:"PBKDF2",salt:n,iterations:6e5,hash:"SHA-256"},e,{name:"AES-GCM",length:256},!1,["encrypt","decrypt"])}function ee(a=J){const e=String(a||J).trim().slice(0,10);if(!/^\d{4}-\d{2}-\d{2}$/.test(e))throw Error("开启日期格式无效");const p=`${e}T00:00:00+08:00`,f=Date.parse(p);if(!Number.isFinite(f))throw Error("开启日期格式无效");return{unlockDate:e,unlockIso:p,unlockTs:f}}const Ne=Date.parse("2036-01-01T00:00:00+08:00"),ze=a=>re.encode(a?`${oe}|unlock:${a}`:oe),ce=(a,n)=>({name:"AES-GCM",iv:a,additionalData:ze(n)}),Z=[{id:"yellow-crane",label:"黄鹤楼暮光",src:"/card-yellow-crane-tower-700.webp",accent:"#9a5b13"},{id:"jianghanguan",label:"江汉关钟声",src:"/card-jianghanguan-700.webp",accent:"#365880"},{id:"river-bridge",label:"长江大桥晚风",src:"/card-river-bridge-700.webp",accent:"#8b3a2b"},{id:"east-lake",label:"东湖凌波门",src:"/card-east-lake-700.webp",accent:"#236c5e"},{id:"bagong",label:"巴公房子秋光",src:"/card-bagong-700.webp",accent:"#9d432f"}];async function Re(a,n,e={}){if(typeof a!="string"||a.length<8||!Array.isArray(n)||n.length!==3||n.some(s=>!String(s||"").trim()||String(s).length>1500))throw Error("请写完三问并设置至少八位密码");const{unlockDate:p}=ee(e.unlockAt||J),f=fe(16),z=fe(12),M=await ve(a,f),A=await crypto.subtle.encrypt(ce(z,p),M,re.encode(JSON.stringify(n))),d={id:oe,unlockAt:p,s:ae(f),v:ae(z),d:ae(A),stamp:await ie(A),art:e.art||"yellow-crane",sealedAt:e.sealedAt||new Date().toISOString().slice(0,10)};if(typeof e.customImage=="string"&&e.customImage.startsWith("data:image/")){const s=fe(12),c=await crypto.subtle.encrypt(ce(s,p),M,re.encode(e.customImage));d.ivImg=ae(s),d.dImg=ae(c),d.imgStamp=await ie(c)}return d}async function be(a){if(!a||a.id!==oe||q(a.s).length!==16||q(a.v).length!==12||await ie(q(a.d))!==a.stamp)throw Error("文件已损坏");let n;if(a.unlockAt!==void 0&&(n=ee(a.unlockAt).unlockDate),a.dImg&&(!a.ivImg||q(a.ivImg).length!==12||await ie(q(a.dImg))!==a.imgStamp))throw Error("配图密文已损坏");return{id:oe,...n?{unlockAt:n}:{},s:a.s,v:a.v,d:a.d,stamp:a.stamp,...a.art?{art:a.art}:{},...a.sealedAt?{sealedAt:a.sealedAt}:{},...a.dImg?{ivImg:a.ivImg,dImg:a.dImg,imgStamp:a.imgStamp}:{}}}async function ge(a,n,e=Date.now()){const p=n?.unlockAt?ee(n.unlockAt).unlockTs:Ne;if(e<p)throw Error("未到开启时间");await be(n);const f=await ve(a,q(n.s)),z=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt(ce(q(n.v),n.unlockAt),f,q(n.d))));let M="";return n.dImg&&n.ivImg&&(M=new TextDecoder().decode(await crypto.subtle.decrypt(ce(q(n.ivImg),n.unlockAt),f,q(n.dImg)))),{answers:z,art:n.art||"yellow-crane",customImage:M,unlockAt:n.unlockAt||J}}function X(a){return String(a??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function Te(a,n={}){if(!a||!a.d||!a.s||!a.v||!a.stamp)throw Error("缺少有效封存密文包");const{unlockDate:e,unlockTs:p}=ee(a.unlockAt||J),f=e.slice(0,4),z=Z.find(d=>d.id===a.art)||Z[0],M=JSON.stringify(a).replace(/<\//g,"<\\/"),A=n.alias?String(n.alias).slice(0,24):`致 ${f} 年的自己`;return`<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Mark 印 · ${X(f)} 时间胶囊纪念卡（#${X(a.stamp.slice(0,8).toUpperCase())}）</title>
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
      <span class="kicker">NFC 时间胶囊 · 纪念画面：${X(z.label)}</span>
      <h1>${X(A)}</h1>
      <p class="sub">封存日期：${X(a.sealedAt||"2026-12-18")} · 约定开启：${X(e)} 00:00（北京时间）</p>
      <div class="seal">
        <span>算法：PBKDF2-SHA256 (600,000) + AES-256-GCM（开启期 AAD 防篡改绑定）</span>
        <span>指纹：SHA256 #${X(a.stamp.slice(0,24))}…</span>
      </div>
    </header>

    <section class="sec">
      <div style="font-size:12px;color:#71717a">距离 ${X(e)} 开启倒计时</div>
      <div class="timer" id="timer">计算中…</div>
      <small style="color:#71717a;font-size:11.5px">注：倒计时基于本机设备时钟校验；约定开启日已写入 AES-GCM AAD 认证数据，任何修改均会触发验签拒绝。</small>
      <div class="dial" role="tablist" aria-label="时间校核模式">
        <button type="button" id="m-real" class="on">真实设备时间</button>
        <button type="button" id="m-sim">${X(e)} 演练验签</button>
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
    const PACK = ${M};
    const UNLOCK_DATE = ${JSON.stringify(e)};
    const UNLOCK = ${p};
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
</html>`}const ke=`// Fragment shader adapted from holo-card-3d docs/pack-opener/js/sar_webgl.js (MIT, see vendor/holo-card-3d.LICENSE)
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform vec2 u_res;
uniform vec2 u_cardSize;
uniform float u_dCam;
uniform float u_time;
uniform float u_yaw;
uniform float u_pitch;
uniform float u_hoverY;
uniform float u_fade;
uniform float u_popAmt;
uniform float u_popPull;
uniform vec2 u_charPull;
uniform float u_cardScale;
uniform vec2 u_gyroVel;
uniform int u_holoPattern;
uniform int u_materialPreset;
uniform int u_lightingPreset;
uniform int u_bgMode;
uniform int u_breakoutOn;
uniform vec3 u_studioCol;
uniform vec2 u_astroCenter;
uniform mat3 u_R;
uniform mat3 u_RT;
uniform vec4 u_glints[15];
uniform int u_glintCount;

uniform vec3 u_edgeBase;
uniform vec3 u_edgeSpec;
uniform vec3 u_metalTint;
uniform vec3 u_auraCol;
uniform vec3 u_sandCol1;
uniform vec3 u_sandCol2;
uniform vec3 u_seqCol0;
uniform vec3 u_seqCol1;
uniform vec3 u_seqCol2;
uniform vec3 u_seqCol3;
uniform vec3 u_partCol1;
uniform vec3 u_partCol2;

uniform int u_propEnabled;
uniform vec2 u_propTip;
uniform vec3 u_propTint;
uniform float u_propGain;
uniform int u_motifKind;
uniform vec4 u_faceLock;

uniform sampler2D u_bg;
uniform sampler2D u_mid;
uniform sampler2D u_fg;
uniform sampler2D u_map;
uniform sampler2D u_spec;
uniform vec4 u_charRect;
uniform float u_holoGain;
uniform float u_glassGain;
uniform float u_sandGain;
uniform float u_depthGain;
uniform float u_glintGain;
uniform vec2 u_arm;
vec2 toChar(vec2 uv) { return u_charRect.xy + uv * u_charRect.zw; }
float inChar(vec2 uv) { vec2 c = toChar(uv); return step(0.0, c.x) * step(c.x, 1.0) * step(0.0, c.y) * step(c.y, 1.0); }
vec2 rotAbout(vec2 p, vec2 c, float a) { float s = sin(a), k = cos(a); vec2 d = p - c; return c + vec2(k * d.x - s * d.y, s * d.x + k * d.y); }
// Reaching arm: the whole arm swings about the shoulder (u_arm.x, radians) and reaches toward the viewer (u_arm.y, scale).
// A smooth warp of the character texture: rigid from the forearm out, bending through the upper sleeve, fading to 0 at the body.
// Texture space is the 1200x1500 character canvas; design pixels are offset by (100, 50).
vec2 armWarp(vec2 c) {
  vec2 p = c * vec2(1200.0, 1500.0) - vec2(100.0, 50.0);
  float w = (1.0 - smoothstep(250.0, 360.0, p.x)) * smoothstep(540.0, 600.0, p.y) * (1.0 - smoothstep(880.0, 1010.0, p.y));
  vec2 sh = vec2(350.0, 640.0);
  p = sh + rotAbout(p, sh, -u_arm.x * w) - sh;
  p = sh + (p - sh) / (1.0 + u_arm.y * w);
  return (p + vec2(100.0, 50.0)) / vec2(1200.0, 1500.0);
}
vec4 midAt(vec2 uv) { return texture2D(u_mid, clamp(armWarp(toChar(uv)), 0.0, 1.0)) * inChar(uv); }
vec4 mapAt(vec2 uv) { return texture2D(u_map, clamp(armWarp(toChar(uv)), 0.0, 1.0)) * inChar(uv); }

const float PI = 3.14159265;

// GLSL ES 1.00 pow(x, y) is undefined for x < 0 (NaN on Metal/HLSL/mobile GPUs); square explicitly instead.
float sq(float x) {
  return x * x;
}

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

vec3 hash32(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  p3 += dot(p3, p3.yxz + 33.33);
  return fract((p3.xxy + p3.yzz) * p3.zyx);
}

float sdRoundedBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

vec3 spectral(float phase) {
  float p = phase * 2.0 * PI;
  return 0.5 + 0.5 * cos(p + vec3(0.0, 2.0944, 4.1888));
}

vec2 planeUV(float zPlane, vec3 oLoc, vec3 dLoc, float cw, float ch) {
  float dz = abs(dLoc.z) < 1e-4 ? -1e-4 : dLoc.z;
  float tp = (zPlane - oLoc.z) / dz;
  vec2 p = oLoc.xy + tp * dLoc.xy;
  float comp = u_dCam / (u_dCam - zPlane);
  return vec2(0.5) + (p * comp) / vec2(cw, ch);
}

vec2 applyCharPullUV(vec2 uv) {
  float sc = 1.0 + 0.085 * max(0.0, u_popPull);
  vec2 anchor = vec2(0.5, 0.86);
  return anchor + (uv - anchor - u_charPull) / sc;
}

vec3 evalCrackedIce(vec2 uv, vec3 halfVec, float tiltShift) {
  vec2 g = uv * vec2(10.0, 13.0);
  vec2 cell = floor(g);
  float d1 = 8.0;
  float d2 = 8.0;
  vec2 bestId = cell;
  for (int dy = -1; dy <= 1; dy++) {
    for (int dx = -1; dx <= 1; dx++) {
      vec2 nc = cell + vec2(float(dx), float(dy));
      vec3 r = hash32(nc + 31.7);
      vec2 pt = nc + 0.14 + 0.72 * r.xy;
      float d = length(g - pt);
      if (d < d1) {
        d2 = d1;
        d1 = d;
        bestId = nc;
      } else if (d < d2) {
        d2 = d;
      }
    }
  }
  vec3 rCell = hash32(bestId * 2.13 + 19.4);
  vec2 nXY = (rCell.xy * 2.0 - 1.0) * 0.72;
  vec3 nLoc = normalize(vec3(nXY, sqrt(max(0.12, 1.0 - dot(nXY, nXY)))));
  vec3 nW = normalize(u_R * nLoc);
  float ndh = clamp(abs(dot(nW, halfVec)), 0.0, 1.0);
  float spec = pow(ndh, 7.5);
  float flash = smoothstep(0.32, 0.88, spec);
  float edge = exp(-sq((d2 - d1) / 0.036)) * (0.28 + 0.85 * spec);
  vec3 prism = spectral(rCell.z * 2.4 + tiltShift * 1.9 + 0.45 * ndh);
  return prism * (0.08 + 0.92 * flash) + vec3(0.98, 0.99, 1.0) * (edge * 0.58 + pow(ndh, 24.0) * 0.55);
}

vec3 evalHoloPattern(vec2 uv, int patId, float tiltShift, vec3 halfVec, float aspect) {
  vec2 dAstro = (uv - u_astroCenter) * vec2(1.0, aspect);
  float safeAtanX = (abs(dAstro.x) + abs(dAstro.y) < 1e-4) ? 1.0 : dAstro.x;
  float angA = atan(dAstro.y, safeAtanX);
  float radA = length(dAstro);
  if (patId == 1) {
    vec2 g = uv * vec2(9.0, 12.0);
    vec2 tid = floor(g);
    vec2 tf = fract(g);
    float tileMask = smoothstep(0.0, 0.08, tf.x) * smoothstep(0.0, 0.08, 1.0 - tf.x)
                   * smoothstep(0.0, 0.08, tf.y) * smoothstep(0.0, 0.08, 1.0 - tf.y);
    float cph = hash12(tid + 7.13);
    float sh = pow(max(0.0, 0.5 + 0.5 * cos(cph * 6.283 + u_yaw * 0.20 + u_pitch * 0.15)), 2.2);
    vec3 col = spectral(cph * 1.9 + tiltShift * 1.8);
    float gridLine = (1.0 - tileMask) * 0.25;
    return col * (tileMask * (0.12 + 0.95 * sh)) + vec3(0.95, 0.98, 1.0) * gridLine;
  } else if (patId == 2) {
    float wave = pow(max(0.0, 0.5 + 0.5 * sin(radA * 32.0 - angA * 4.0 + u_yaw * 0.18)), 2.3);
    vec3 col = spectral(radA * 2.1 - tiltShift * 1.5 + 0.18 * wave);
    return col * (0.10 + 0.95 * wave);
  } else if (patId == 3) {
    return evalCrackedIce(uv, halfVec, tiltShift);
  } else if (patId == 4) {
    float diag = uv.x - uv.y * 1.35;
    float band = pow(max(0.0, 0.5 + 0.5 * cos(diag * 24.0 + u_yaw * 0.22 + u_pitch * 0.12)), 2.4);
    float brush = 0.72 + 0.28 * sin((uv.x * 95.0 + uv.y * 125.0) * PI);
    vec3 col = spectral(diag * 1.55 + tiltShift * 1.85);
    return col * (0.10 + 0.95 * band * brush);
  } else if (patId == 5) {
    float d1 = abs(sin((uv.x * 11.0 + uv.y * 14.5) * PI));
    float d2 = abs(sin((uv.x * 11.0 - uv.y * 14.5) * PI));
    float ridge = max(1.0 - smoothstep(0.0, 0.24, d1), 1.0 - smoothstep(0.0, 0.24, d2));
    float sweepMod = 0.35 + 0.65 * pow(max(0.0, 0.5 + 0.5 * cos((uv.x * 5.0 - uv.y * 6.5) * PI + u_yaw * 0.18)), 1.6);
    vec3 col = spectral(uv.x * 1.35 + uv.y * 1.10 + tiltShift * 1.7);
    return col * (ridge * sweepMod * 1.05);
  }
  float rays = pow(max(0.0, 0.5 + 0.5 * cos(angA * 24.0 + u_yaw * 0.14)), 2.4);
  float micro = 0.76 + 0.24 * sin((uv.x * 110.0 + uv.y * 145.0) * PI + u_yaw * 0.14);
  vec3 col = spectral(angA / (2.0 * PI) + radA * 1.35 + tiltShift * 1.6);
  return col * (0.10 + 0.95 * rays * micro);
}

vec3 pickSeqCol(float sel) {
  if (sel < 0.35) return u_seqCol0;
  if (sel < 0.68) return u_seqCol1;
  if (sel < 0.85) return u_seqCol2;
  return u_seqCol3;
}

vec3 evalQuicksandSequins(vec2 uv, vec2 grid, vec3 lightDir, vec3 halfVec, float ang, vec2 extraGrav) {
  vec2 grav = vec2(0.026 * sin(radians(u_yaw)), 0.020 * sin(radians(u_pitch))) + extraGrav;
  vec2 guv = (uv + grav) * grid;
  vec2 baseCell = floor(guv - 0.5);
  vec3 acc = vec3(0.0);
  for (int dy = 0; dy <= 1; dy++) {
    for (int dx = 0; dx <= 1; dx++) {
      vec2 nc = baseCell + vec2(float(dx), float(dy));
      if (nc.x < 0.0 || nc.x >= grid.x || nc.y < 0.0 || nc.y >= grid.y) continue;
      vec3 r3 = hash32(nc + 17.3);
      if (r3.x < 0.08) continue;
      float speed = r3.y > 0.65 ? 2.0 : 1.0;
      float ph = r3.z * 2.0 * PI;
      float zShift = (r3.x - 0.5) * 0.35;
      vec2 center = nc + vec2(0.24 + 0.52 * r3.y, 0.24 + 0.52 * r3.z)
                  + grav * zShift * grid
                  + vec2(0.14 * sin(ang * speed + ph), 0.14 * cos(ang * speed + ph));
      vec2 delta = center - guv;
      float dist2 = dot(delta, delta);
      float rad = 0.09 + 0.07 * hash12(nc + 9.1);
      if (dist2 > rad * rad * 8.0) continue;
      float spot = exp(-dist2 / (2.0 * rad * rad));
      vec3 rn = hash32(nc * 3.17 + 41.0) * 2.0 - 1.0;
      rn.z = abs(rn.z) + 0.35;
      vec3 nWorld = normalize(u_R * normalize(rn));
      float spec = pow(clamp(abs(dot(nWorld, halfVec)), 0.0, 1.0), 34.0);
      float diff = 0.22 + 0.78 * clamp(abs(dot(nWorld, lightDir)), 0.0, 1.0);
      float br = diff * 0.36 + spec * 1.80;
      acc += spot * pickSeqCol(r3.y) * br * 1.15;
    }
  }
  return acc;
}

vec4 evalBespokeMotif(vec2 dp, float sizePx, float rotAngle, float tumblePhase, float seedId, float isSubBubble) {
  float cR = cos(rotAngle);
  float sR = sin(rotAngle);
  vec2 rp = vec2(dp.x * cR + dp.y * sR, -dp.x * sR + dp.y * cR);
  float foreshorten = 0.48 + 0.52 * abs(cos(tumblePhase));
  rp.y /= max(0.35, foreshorten);

  float aa = max(1.0, sizePx * 0.095);
  float fillA = 0.0;
  float rimGlow = 0.0;
  float gradT = 0.5;

  if (u_motifKind == 0) {
    if (isSubBubble > 0.5) {
      float r = length(rp);
      float rad = sizePx * 0.58;
      float ring = exp(-sq((r - rad) / max(1.1, sizePx * 0.14)));
      vec2 hiD = rp - vec2(-rad * 0.38, -rad * 0.38);
      float hi = exp(-dot(hiD, hiD) / max(1.0, sq(rad * 0.28)));
      fillA = clamp(ring * 0.72 + hi * 0.85, 0.0, 1.0);
      rimGlow = hi * 0.9;
      gradT = 0.25 + 0.75 * hi;
    } else {
      float x = rp.x / max(sizePx * 1.15, 1.0);
      if (abs(x) <= 1.05) {
        float y = rp.y / max(sizePx * 0.38, 1.0) - 0.34 * (x * x);
        float profile = max(0.0, 1.0 - x * x);
        float d = (abs(y) - profile) * sizePx * 0.38;
        fillA = 1.0 - smoothstep(-aa, aa, d);
        rimGlow = exp(-(y * y) / 0.032) * profile * 0.55;
        gradT = clamp(0.5 + 0.5 * x, 0.0, 1.0);
      }
    }
  } else if (u_motifKind == 1) {
    vec2 q = abs(rp) / max(sizePx * 0.96, 1.0);
    if (q.x < 1.25 && q.y < 1.25) {
      float ast = pow(max(q.x, 1e-4), 0.56) + pow(max(q.y, 1e-4), 0.56);
      float d = (ast - 1.0) * sizePx * 0.75;
      fillA = 1.0 - smoothstep(-aa, aa, d);
      rimGlow = exp(-dot(q, q) * 9.0) * 0.65;
      gradT = clamp(0.5 + 0.5 * (rp.x - rp.y) / max(sizePx, 1.0), 0.0, 1.0);
    }
  } else if (u_motifKind == 2) {
    float x = rp.x / max(sizePx * 1.12, 1.0);
    if (abs(x) <= 1.08) {
      float y = rp.y / max(sizePx * 0.44, 1.0);
      float w = clamp(1.0 - x * x, 0.0, 1.0) * (0.64 + 0.36 * sin((x + 1.0) * 1.35)) * (1.0 - 0.14 * exp(-sq((x - 0.92) / 0.22)));
      float d = (abs(y) - w) * sizePx * 0.44;
      fillA = 1.0 - smoothstep(-aa, aa, d);
      rimGlow = exp(-(y * y) / 0.045) * w * 0.35;
      gradT = clamp(0.5 + 0.5 * x, 0.0, 1.0);
    }
  } else if (u_motifKind == 3) {
    vec2 q = vec2(abs(rp.x) / max(sizePx * 1.15, 1.0), abs(rp.y) / max(sizePx * 0.45, 1.0));
    float d = (q.x + q.y - 1.0) * sizePx * 0.45;
    fillA = 1.0 - smoothstep(-aa, aa, d);
    rimGlow = exp(-dot(q, q) * 5.0) * 0.75;
    gradT = clamp(q.x, 0.0, 1.0);
  } else {
    float r = length(rp);
    if (r < sizePx * 1.15) {
      float safeX = (abs(rp.x) + abs(rp.y) < 1e-4) ? 1.0 : rp.x;
      float a6 = mod(atan(rp.y, safeX) + PI / 6.0, PI / 3.0) - PI / 6.0;
      vec2 p6 = r * vec2(cos(a6), abs(sin(a6)));
      float arm = max(p6.x - sizePx, p6.y - sizePx * 0.11);
      float barb = max(abs(p6.x - 0.55 * sizePx - p6.y * 0.7) - sizePx * 0.08, p6.y - 0.38 * sizePx);
      float d = min(arm, barb);
      fillA = 1.0 - smoothstep(-aa, aa, d);
      rimGlow = exp(-(r * r) / max(1.0, sq(sizePx * 0.25))) * 0.6;
      gradT = clamp(r / max(sizePx, 1.0), 0.0, 1.0);
    }
  }

  vec3 baseCol = mix(u_partCol1, u_partCol2, gradT);
  float shimmer = 0.72 + 0.28 * sin(u_time * 2.0 + seedId * 3.1 + tumblePhase);
  vec3 col = clamp(baseCol * (0.85 + 0.35 * shimmer) + vec3(0.98, 0.98, 1.0) * rimGlow * 0.42, 0.0, 1.0);
  return vec4(col, fillA);
}

vec2 charHit(vec3 oLoc, vec3 dLoc, float cw, float ch, float pullLift, out float hit) {
  float liveBreath = 0.004 * cw * sin(u_time * 1.4);
  float zMidBase = mix(-0.022, -0.004, u_popAmt) * cw + 0.038 * pullLift * cw + liveBreath;
  float zMidAmp = mix(0.036, 0.070, u_popAmt) * cw * u_depthGain + 0.024 * pullLift * cw;
  float zStart = zMidBase + zMidAmp;
  float dzStep = -zMidAmp / 10.0;
  float zLo = zMidBase;
  float zHi = zStart;
  hit = 0.0;
  for (int i = 0; i <= 10; i++) {
    float zTest = zStart + float(i) * dzStep;
    vec2 ut = applyCharPullUV(planeUV(zTest, oLoc, dLoc, cw, ch));
    // thin shell instead of a solid extrusion: a ray that slips past the edge does not hit the side wall,
    // which would smear the edge colour sideways (worst on fingers held out in front of the card)
    float zS = zMidBase + mapAt(ut).r * zMidAmp;
    if (hit < 0.5 && zTest <= zS && zTest >= zS + 1.6 * dzStep && midAt(ut).a > 0.14) {
      hit = 1.0;
      zLo = zTest;
      zHi = zTest - dzStep;
    }
  }
  if (hit > 0.5) {
    for (int b = 0; b < 4; b++) {
      float zMidB = 0.5 * (zLo + zHi);
      vec2 ut = applyCharPullUV(planeUV(zMidB, oLoc, dLoc, cw, ch));
      if (zMidB <= zMidBase + mapAt(ut).r * zMidAmp && midAt(ut).a > 0.14) zLo = zMidB;
      else zHi = zMidB;
    }
  }
  return applyCharPullUV(planeUV(0.5 * (zLo + zHi), oLoc, dLoc, cw, ch));
}

void main() {
  float cw = u_cardSize.x * u_cardScale;
  float ch = u_cardSize.y * u_cardScale;
  float cornerR = 0.045 * cw;
  float tNorm = u_time / (2.0 * PI);
  float cyc = fract(tNorm);
  float pullLift = max(0.0, u_popPull);

  vec2 pxBase = vec2(gl_FragCoord.x - 0.5 * u_res.x, (u_res.y - gl_FragCoord.y) - 0.5 * u_res.y);
  vec2 radNorm = pxBase / (u_res * 0.62);
  float vig = clamp(1.0 - 0.62 * pow(length(radNorm), 1.55), 0.08, 1.0);
  vec2 spotUV = vec2(pxBase.x / max(u_res.x * 0.44, 1.0), (pxBase.y + u_res.y * 0.30) / max(u_res.y * 0.72, 1.0));
  float overheadCone = exp(-dot(spotUV, spotUV) * 1.55);
  vec3 studioNeutral = mix(vec3(0.026, 0.028, 0.036), vec3(0.072, 0.078, 0.092), clamp(0.42 * vig + 0.58 * overheadCone, 0.0, 1.0));
  vec3 studioWhisper = u_studioCol * (0.14 + 0.24 * overheadCone) + u_auraCol * (0.03 * overheadCone);
  vec3 bgStudio = clamp(studioNeutral + studioWhisper, 0.0, 1.0);
  float floorSheen = exp(-sq((pxBase.y - u_res.y * 0.34) / max(u_res.y * 0.20, 1.0))) * 0.040;
  vec3 bgObsidian = mix(vec3(0.008, 0.009, 0.012), vec3(0.024, 0.026, 0.032), clamp(0.45 * vig + 0.55 * overheadCone, 0.0, 1.0)) + vec3(floorSheen * 0.55);
  vec3 bgGallery = mix(vec3(0.872, 0.884, 0.906), vec3(0.960, 0.964, 0.974), clamp(0.32 * vig + 0.68 * overheadCone, 0.0, 1.0));
  vec3 backdrop = u_bgMode == 2 ? bgGallery : (u_bgMode == 1 ? bgObsidian : bgStudio);

  float shCy = 0.5 * ch + 0.095 * cw;
  vec2 shRad = vec2(cw * 0.44, 0.056 * cw);
  vec2 shDelta = vec2(pxBase.x + u_yaw * (cw / 510.0) * 1.4, pxBase.y - shCy) / shRad;
  float shD2 = dot(shDelta, shDelta);
  float groundSh = (exp(-shD2 * 2.2) * 0.62 + exp(-shD2 * 0.72) * 0.38) * (u_bgMode == 2 ? 0.25 : 0.64);

  vec2 auraDelta = vec2(pxBase.x / (cw * 0.60), (pxBase.y - u_hoverY) / (ch * 0.56));
  float auraPulse = 0.82 + 0.18 * sin(2.0 * u_time);
  float aura = exp(-dot(auraDelta, auraDelta) / 0.62) * (0.14 + 0.08 * pullLift) * auraPulse;
  vec3 canvasCol = backdrop * (1.0 - groundSh) + u_auraCol * aura * (u_bgMode == 2 ? 0.0 : (u_bgMode == 1 ? 0.40 : 1.0));

  bool insideBox = abs(pxBase.x) <= cw * 0.80 && abs(pxBase.y - u_hoverY) <= ch * 0.80;
  if (insideBox) {
    vec3 lightDir = normalize(vec3(
      0.36 * cos(u_time) - 0.25 * sin(u_time) + 0.28 * sin(radians(u_yaw)),
      -0.42 + 0.14 * sin(2.0 * u_time) - 0.20 * sin(radians(u_pitch)),
      0.84
    ));
    vec3 lightLoc = normalize(u_RT * lightDir);
    vec3 halfCam = normalize(lightDir + vec3(0.0, 0.0, 1.0));
    vec3 dCam = normalize(vec3(pxBase.x, pxBase.y, -u_dCam));
    vec3 oLoc = u_RT * vec3(0.0, -u_hoverY, u_dCam);
    vec3 dLoc = u_RT * dCam;
    float invDlz = 1.0 / (abs(dLoc.z) < 1e-4 ? -1e-4 : dLoc.z);

    float t0 = -oLoc.z * invDlz;
    vec2 p0 = oLoc.xy + t0 * dLoc.xy;
    float sd0 = sdRoundedBox(p0, vec2(0.5 * cw, 0.5 * ch), cornerR);
    float aaW = max(1.1, cw / 450.0);
    float frontMask = 1.0 - smoothstep(-aaW, aaW, sd0);

    float matThick = u_materialPreset == 1 ? 1.85 : (u_materialPreset == 3 ? 1.14 : 1.0);
    float matHolo = u_materialPreset == 1 ? 0.35 : (u_materialPreset == 2 ? 0.85 : (u_materialPreset == 3 ? 0.65 : (u_materialPreset == 5 ? 1.45 : 1.0)));
    float matSand = u_materialPreset == 0 ? 1.0 : (u_materialPreset == 1 ? 0.78 : (u_materialPreset == 2 ? 0.15 : 0.0));
    float matSeq = u_materialPreset == 0 ? 1.0 : (u_materialPreset == 1 ? 1.85 : (u_materialPreset == 2 ? 0.30 : 0.0));
    float matEmboss = u_materialPreset == 1 ? 0.75 : (u_materialPreset == 2 ? 1.15 : (u_materialPreset == 3 ? 2.60 : (u_materialPreset == 5 ? 1.05 : 1.0)));
    float matMetal = u_materialPreset == 1 ? 0.95 : (u_materialPreset == 2 ? 1.15 : (u_materialPreset == 3 ? 1.75 : 1.05));
    float matPearl = u_materialPreset == 1 ? 0.65 : (u_materialPreset == 2 ? 0.75 : (u_materialPreset == 3 ? 0.35 : (u_materialPreset == 5 ? 0.90 : 1.0)));
    float matGlass = u_materialPreset == 1 ? 1.60 : (u_materialPreset == 2 ? 0.95 : (u_materialPreset == 3 ? 0.80 : (u_materialPreset == 5 ? 1.25 : 1.0)));
    bool useIceOverlay = (u_materialPreset == 2);
    matHolo *= u_holoGain; matSand *= u_sandGain; matSeq *= u_sandGain; matGlass *= u_glassGain;

    vec3 litKeyCol = u_lightingPreset == 1 ? vec3(0.96, 0.99, 1.05)
                   : (u_lightingPreset == 2 ? vec3(1.06, 0.96, 0.82)
                   : (u_lightingPreset == 3 ? vec3(0.86, 0.94, 1.07) : vec3(1.0)));
    float litDiffBase = u_lightingPreset == 1 ? 0.76 : (u_lightingPreset == 2 ? 0.88 : (u_lightingPreset == 3 ? 0.84 : 0.90));
    float litDiffAmp  = u_lightingPreset == 1 ? 0.32 : (u_lightingPreset == 2 ? 0.20 : (u_lightingPreset == 3 ? 0.22 : 0.16));
    float litRimStr   = u_lightingPreset == 1 ? 0.48 : (u_lightingPreset == 2 ? 0.28 : (u_lightingPreset == 3 ? 0.34 : 0.14));
    vec3 litRimCol    = u_lightingPreset == 1 ? mix(u_auraCol, u_sandCol2, 0.45)
                    : (u_lightingPreset == 2 ? vec3(1.00, 0.84, 0.48)
                    : (u_lightingPreset == 3 ? vec3(0.58, 0.82, 1.00) : u_auraCol));
    float litShadowStr = u_lightingPreset == 1 ? 0.56 : (u_lightingPreset == 2 ? 0.46 : (u_lightingPreset == 3 ? 0.52 : 0.44));

    float edgeAlpha = 0.0;
    vec3 edgeCol = vec3(0.0);
    if (frontMask < 0.995) {
      float thickness = 0.036 * cw * matThick;
      float tb = (-thickness - oLoc.z) * invDlz;
      float sdb = sdRoundedBox(oLoc.xy + tb * dLoc.xy, vec2(0.5 * cw, 0.5 * ch), cornerR);
      if (sdb <= aaW || sd0 <= aaW + thickness * 0.65) {
        vec2 edgeHitXY = vec2(0.0);
        float edgeHitS = 0.0;
        for (int s = 1; s <= 6; s++) {
          float fs = float(s) / 6.0;
          float sz = -thickness * fs;
          float ts = (sz - oLoc.z) * invDlz;
          vec2 ps = oLoc.xy + ts * dLoc.xy;
          float sds = sdRoundedBox(ps, vec2(0.5 * cw, 0.5 * ch), cornerR);
          float sm = 1.0 - smoothstep(-aaW, aaW, sds);
          float w = clamp(sm * (1.0 - edgeAlpha), 0.0, 1.0);
          edgeHitXY += ps * w;
          edgeHitS += fs * w;
          edgeAlpha = clamp(edgeAlpha + w, 0.0, 1.0);
        }
        if (edgeAlpha > 0.005) {
          vec2 nXY = sign(edgeHitXY) * smoothstep(vec2(cw * 0.42, ch * 0.42), vec2(cw * 0.5, ch * 0.5), abs(edgeHitXY));
          vec3 nEdge = normalize(vec3(nXY, 0.25 + 0.35 * (1.0 - edgeHitS)));
          vec3 hLocEdge = normalize(lightLoc - vec3(0.0, 0.0, -1.0));
          float ndotlE = clamp(dot(nEdge, lightLoc), 0.0, 1.0);
          float ndothE = clamp(dot(nEdge, hLocEdge), 0.0, 1.0);
          float grain = 0.88 + 0.12 * sin((edgeHitXY.x + edgeHitXY.y) * 0.55 + edgeHitS * 14.0);
          if (u_materialPreset == 1) {
            vec3 crystBase = mix(vec3(0.74, 0.82, 0.92), u_edgeSpec, 0.35);
            edgeCol = (crystBase * (0.48 + 0.52 * ndotlE) + vec3(0.96, 0.99, 1.0) * 1.05 * pow(ndothE, 24.0)) * (0.94 + 0.06 * grain) * (1.0 - 0.16 * edgeHitS);
          } else {
            edgeCol = (u_edgeBase * (0.45 + 0.65 * ndotlE) + u_edgeSpec * 0.85 * pow(ndothE, 18.0)) * grain * (1.0 - 0.28 * edgeHitS);
          }
        }
      }
    }

    vec3 cardCol = vec3(0.0);
    if (frontMask > 0.004) {
      vec3 vLoc = -dLoc;
      vec3 hLoc = normalize(vLoc + lightLoc);
      vec2 ug = planeUV(0.0, oLoc, dLoc, cw, ch);
      float tiltShift = 0.016 * u_yaw + 0.012 * u_pitch;

      // LAYER 1: Embossed Cast-Metal Frame using baked fgBevel normals + ridge mask
      vec3 fgAccCol = vec3(0.0);
      float fgAccA = 0.0;
      for (int fi = 0; fi < 2; fi++) {
        float zf = (fi == 0 ? 0.006 : 0.012) * cw;
        vec2 uf = planeUV(zf, oLoc, dLoc, cw, ch);
        float inFg = step(0.0, uf.x) * step(uf.x, 1.0) * step(0.0, uf.y) * step(uf.y, 1.0);
        vec2 ufc = clamp(uf, 0.0, 1.0);
        vec4 fgS = texture2D(u_fg, ufc);
        float fa = fgS.a * inFg;
        if (fa > 0.005) {
          vec3 fBev = texture2D(u_spec, ufc).rgb;
          if (fi == 1) fa *= smoothstep(0.18, 0.45, fBev.r);
          vec2 fNxy = fBev.gb * 2.0 - 1.0;
          vec3 fn = normalize(vec3(fNxy, sqrt(max(0.08, 1.0 - dot(fNxy, fNxy)))));
          float fNdotL = clamp(dot(fn, lightLoc), 0.0, 1.0);
          float fNdotH = clamp(dot(fn, hLoc), 0.0, 1.0);
          vec3 iridFg = spectral(uf.x * 0.8 + uf.y * 1.1 + 0.022 * u_yaw + 0.015 * u_pitch);
          vec3 sheenTint = 0.62 * u_metalTint + 0.22 * u_edgeSpec + 0.16 * iridFg;
          vec3 fCol = fgS.rgb * (0.76 + 0.24 * fNdotL) + sheenTint * 0.48 * pow(fNdotH, 16.0);
          fCol = mix(fCol, 0.85 + (fCol - 0.85) / (1.0 + 1.5 * max(fCol - 0.85, 0.0)), step(0.85, fCol));
          if (fi == 0) fCol *= 0.86;
          fgAccCol = mix(fgAccCol, clamp(fCol, 0.0, 1.0), fa);
          fgAccA = clamp(fgAccA + fa * (1.0 - fgAccA), 0.0, 1.0);
        }
      }

      // LAYER 2: Interactive Spring Pull-Out 3D Subject (u_mid)
      vec3 mLit = vec3(0.0);
      float mA = 0.0;
      float boM = 0.0;
      float pullBreak = 0.0;
      if (fgAccA < 0.99 || u_breakoutOn == 1 || pullLift > 0.03) {
        float liveBreath = 0.004 * cw * sin(u_time * 1.4);
        float zMidBase = mix(-0.022, -0.004, u_popAmt) * cw + 0.038 * pullLift * cw + liveBreath;
        float zMidAmp = mix(0.036, 0.070, u_popAmt) * cw * u_depthGain + 0.024 * pullLift * cw;
        float hitF = 0.0;
        vec2 um = charHit(oLoc, dLoc, cw, ch, pullLift, hitF);
        bool hitFound = hitF > 0.5;

        if (hitFound) {
          float inMid = inChar(um);
          vec2 umc = um;
          vec4 midTex = midAt(umc);
          mA = midTex.a * inMid;
          if (mA > 0.005) {
            vec2 dEps = vec2(1.0 / 192.0, 1.0 / 256.0);
            float dC = mapAt(umc).r;
            float dX = mapAt(umc + vec2(dEps.x, 0.0)).r;
            float dY = mapAt(umc + vec2(0.0, dEps.y)).r;
            vec2 mNxy = clamp(vec2((dC - dX) * 4.5, (dC - dY) * 4.5), -0.84, 0.84);
            vec3 mNorm = normalize(vec3(mNxy, sqrt(max(0.08, 1.0 - dot(mNxy, mNxy)))));
            float mMetal = 0.18;

            float halfLambert = clamp(0.5 * dot(mNorm, lightLoc) + 0.5, 0.0, 1.0);
            float diffGain = litDiffBase + litDiffAmp * halfLambert;
            float ndoth = clamp(dot(mNorm, hLoc), 0.0, 1.0);
            float ndotv = clamp(dot(mNorm, vLoc), 0.0, 1.0);

            float metalSpec = pow(ndoth, 28.0) * mMetal * 0.78 * matMetal;
            float metalBrushed = (0.5 + 0.5 * sin((um.x * 95.0 - um.y * 35.0) * PI + u_yaw * 0.1)) * mMetal * 0.14 * matMetal;
            float sarEmboss = clamp(0.42 + 0.58 * dot(mNxy, lightLoc.xy), 0.0, 1.0) * smoothstep(0.12, 0.72, mMetal + 0.25) * 0.16 * matEmboss;
            float fresnel = pow(1.0 - ndotv, 3.2);
            vec3 pearlRim = spectral(um.x + um.y + 0.015 * u_yaw) * (fresnel * 0.22 * matPearl) * 0.55;
            vec3 litRim = litRimCol * (fresnel * (litRimStr + 0.22 * pullLift));

            mLit = midTex.rgb * (diffGain * litKeyCol)
                 + u_metalTint * (metalSpec + metalBrushed)
                 + vec3(sarEmboss)
                 + pearlRim
                 + litRim;
            mLit = mix(mLit, 0.85 + (mLit - 0.85) / (1.0 + 1.4 * max(mLit - 0.85, 0.0)), step(0.85, mLit));

            vec2 ufSh = planeUV(0.009 * cw, oLoc, dLoc, cw, ch) + lightLoc.xy * 0.018;
            float fgShA = texture2D(u_fg, clamp(ufSh, 0.0, 1.0)).a * step(0.0, ufSh.x) * step(ufSh.x, 1.0) * step(0.0, ufSh.y) * step(ufSh.y, 1.0);
            if (u_breakoutOn == 1) boM = mapAt(umc).g;
            pullBreak = smoothstep(0.84, 0.66, umc.y) * smoothstep(0.06, 0.42, pullLift);
            float topOcclusion = max(boM, pullBreak);
            mLit *= (1.0 - 0.18 * fgShA * (1.0 - topOcclusion));
          }
        }
      }

      // LAYER 3: Deep Background + Holo Foil + Inner Motifs + Quicksand Streams + 3D Sequins + Dynamic Pull Shadow
      vec3 bgWithSand = vec3(0.0);
      if (fgAccA < 0.99 && mA < 0.985) {
        vec2 ub = planeUV(-0.082 * cw, oLoc, dLoc, cw, ch);
        vec2 ubOs = clamp(vec2(0.5) + (ub - 0.5) / 1.07, 0.0, 1.0);
        vec3 bgCol = texture2D(u_bg, ubOs).rgb;
        float rHoloMask = max(0.30, mapAt(ubOs).b);
        vec3 holoPatBg = evalHoloPattern(ubOs, u_holoPattern, tiltShift, halfCam, ch / cw);
        vec3 bgLit = bgCol + holoPatBg * (rHoloMask * 0.52 * matHolo);
        if (useIceOverlay && u_holoPattern != 3) {
          bgLit += evalCrackedIce(ubOs, halfCam, tiltShift) * (rHoloMask * 0.42 * u_holoGain);
        }

        if (u_motifKind >= 0) {
          vec2 udMotif = planeUV(-0.044 * cw, oLoc, dLoc, cw, ch);
          for (int db = 0; db < 2; db++) {
            float fdb = float(db);
            float dirX = u_motifKind == 2 ? -1.0 : (u_motifKind == 1 ? 1.0 : 0.0);
            float dirY = (u_motifKind == 0 || u_motifKind == 3) ? -1.0 : 1.0;
            vec2 posUv = vec2(
              0.12 + 0.76 * fract(hash12(vec2(fdb, 11.3)) + tNorm * dirX + ((u_motifKind == 0 || u_motifKind == 3) ? 0.03 * sin(u_time + fdb * 2.0) : 0.0)),
              0.12 + 0.76 * fract(hash12(vec2(fdb, 23.7)) + tNorm * dirY)
            );
            vec2 dpUv = (udMotif - posUv) * vec2(cw, ch);
            float sz = (0.014 + 0.005 * hash12(vec2(fdb, 3.1))) * cw;
            if (abs(dpUv.x) < sz * 2.2 && abs(dpUv.y) < sz * 2.2) {
              float rotA = hash12(vec2(fdb, 5.2)) * 6.283 + u_time * (db == 0 ? 1.0 : -1.0);
              vec4 mRes = evalBespokeMotif(dpUv, sz, rotA, u_time + fdb * 1.7, fdb, 0.0);
              bgLit = mix(bgLit, mRes.rgb, mRes.a * 0.72);
            }
          }
        }

        vec2 us1 = planeUV(-0.058 * cw, oLoc, dLoc, cw, ch);
        vec3 sandStreams = vec3(0.0);
        if (matSand > 0.01) {
          vec2 us2 = planeUV(-0.036 * cw, oLoc, dLoc, cw, ch);
          vec2 grav = vec2(0.028 * sin(radians(u_yaw)), 0.022 * sin(radians(u_pitch))) + u_gyroVel * 0.018 + u_charPull * 0.45;
          float f1 = sin((us1.x + grav.x) * 18.0 + us1.y * 9.0 + u_time) * cos((us1.y + grav.y) * 14.0 - us1.x * 7.0 - u_time);
          float silk1 = pow(clamp(0.5 + 0.5 * f1, 0.0, 1.0), 3.2) * (0.4 + 0.6 * rHoloMask);
          float f2 = sin((us2.x - grav.x * 1.3) * 24.0 - us2.y * 13.0 - 2.0 * u_time) * cos((us2.y + grav.y * 1.2) * 19.0 + us2.x * 11.0 + u_time);
          float silk2 = pow(clamp(0.5 + 0.5 * f2, 0.0, 1.0), 3.6) * (0.35 + 0.65 * rHoloMask);
          sandStreams = (silk1 * u_sandCol1 * 0.24 + silk2 * u_sandCol2 * 0.22) * matSand;
        }

        vec3 seq = vec3(0.0);
        if (matSeq > 0.01) {
          vec2 seqGrid = u_materialPreset == 1 ? vec2(17.0, 22.0) : vec2(14.0, 18.0);
          seq = evalQuicksandSequins(us1, seqGrid, lightDir, halfCam, u_time, u_gyroVel * 0.015 + u_charPull * 0.35) * (0.85 * matSeq);
        }
        bgWithSand = bgLit + sandStreams + seq;

        vec2 shBase = applyCharPullUV(us1) + lightLoc.xy * (0.042 + 0.036 * pullLift) * vec2(1.0, cw / ch);
        float inSh = step(0.0, shBase.x) * step(shBase.x, 1.0) * step(0.0, shBase.y) * step(shBase.y, 1.0);
        float shBlur = mapAt(clamp(shBase, 0.0, 1.0)).a * inSh;
        bgWithSand *= (1.0 - litShadowStr * shBlur);
      }

      // LAYER 4: Composite bg -> mid -> fg -> BREAKOUT & PULLED SUBJECT OVER FRAME!
      cardCol = mix(bgWithSand, clamp(mLit, 0.0, 1.0), mA);
      cardCol = mix(cardCol, fgAccCol, fgAccA);
      float effBo = max(boM, pullBreak);
      if (u_breakoutOn == 1 || pullLift > 0.03) {
        vec2 ubo = clamp(applyCharPullUV(ug) + lightLoc.xy * (0.014 + 0.018 * pullLift), 0.0, 1.0);
        float boSh = mapAt(ubo).a * max(mapAt(ubo).g, smoothstep(0.06, 0.45, pullLift));
        cardCol *= 1.0 - 0.38 * boSh * fgAccA * (1.0 - mA * effBo);
        cardCol = mix(cardCol, clamp(mLit, 0.0, 1.0), mA * effBo);
      }

      vec3 preLam = cardCol;
      float handEdge = mA * effBo * smoothstep(-0.10 * cw, -0.004 * cw, sd0);
      // LAYER 5: Face-protected Top Holo Lamination + Craft Coat
      vec2 ugC = clamp(ug, 0.0, 1.0);
      vec2 fCenC = 0.5 * (u_faceLock.xy + u_faceLock.zw);
      vec2 fRadC = max(0.5 * (u_faceLock.zw - u_faceLock.xy), vec2(0.08));
      float faceProtect = smoothstep(0.66, 1.38, length((ugC - fCenC) / fRadC));
      float sweepU = 0.62 + 0.78 * sin(u_time);
      float bandD = (ug.x * 0.72 + ug.y * 0.52) - sweepU;
      float broadSweep = 0.28 + 0.72 * exp(-(bandD * bandD) / 0.14);

      float topHoloBase = u_materialPreset == 5 ? 0.44 : (u_materialPreset == 1 ? 0.12 : (u_materialPreset == 3 ? 0.16 : 0.28));
      vec3 topHoloRgb = evalHoloPattern(ugC, u_holoPattern, tiltShift, halfCam, ch / cw);
      float topHoloAmt = topHoloBase * faceProtect * broadSweep * u_holoGain;
      cardCol += topHoloRgb * topHoloAmt * (1.0 - 0.52 * cardCol);

      if (u_materialPreset == 1) {
        float innerGlass = smoothstep(-15.0, -1.2, sd0) * (1.0 - smoothstep(-1.5, 0.5, sd0));
        vec3 prismRim = mix(vec3(0.92, 0.97, 1.0), spectral(ug.x * 2.0 + ug.y * 2.0 + tiltShift * 2.5), 0.38);
        cardCol += prismRim * innerGlass * (0.28 + 0.35 * broadSweep);
        vec2 uFront = planeUV(0.015 * cw, oLoc, dLoc, cw, ch);
        vec3 frontGlitter = evalQuicksandSequins(uFront, vec2(11.0, 15.0), lightDir, halfCam, u_time + 1.4, u_gyroVel * 0.018);
        cardCol += frontGlitter * (0.62 * faceProtect * u_sandGain);
      } else if (u_materialPreset == 2) {
        vec3 iceTop = evalCrackedIce(ugC, halfCam, tiltShift);
        float iceAmt = (0.32 + 0.16 * (1.0 - mA)) * faceProtect * u_holoGain;
        cardCol += iceTop * iceAmt * (1.0 - 0.56 * cardCol);
      } else if (u_materialPreset == 3) {
        float dTop = mapAt(ugC).r;
        float lumaTop = dot(cardCol, vec3(0.299, 0.587, 0.114));
        float ridgeWave = sin(dTop * 130.0 + (ugC.x * 20.0 - ugC.y * 16.0) + lumaTop * 14.0 + u_yaw * 0.14);
        float etchLine = pow(max(0.0, 0.5 + 0.5 * ridgeWave), 5.0);
        vec3 foilCol = mix(u_metalTint, u_edgeSpec, 0.45);
        cardCol += foilCol * (etchLine * faceProtect * (0.22 + 0.44 * broadSweep) * u_holoGain);
      }

      float glassBand = exp(-(bandD * bandD) / 0.0085) * 0.11 + exp(-(bandD * bandD) / 0.0009) * 0.13;
      if (u_materialPreset == 1) {
        float bandD2 = (ug.x * 0.72 + ug.y * 0.52) - (sweepU - 0.24);
        glassBand += exp(-(bandD2 * bandD2) / 0.0022) * 0.14;
      }
      vec2 spotC = vec2(0.5 + 0.28 * sin(u_time), 0.44 + 0.22 * cos(2.0 * u_time));
      vec2 spotD = (ug - spotC) * vec2(1.0, ch / cw);
      float spotlight = exp(-dot(spotD, spotD) / 0.16) * 0.08;
      float bevelRim = smoothstep(-4.5, -0.5, sd0) * (0.09 + 0.20 * max(0.0, sin(u_time) * (ug.x - 0.5) * 2.0 + 0.5));
      vec3 sheenCol = vec3(0.92, 0.96, 1.0) * ((glassBand + spotlight + bevelRim) * matGlass);
      cardCol = clamp(cardCol + sheenCol * (1.0 - 0.72 * cardCol), 0.0, 1.0);
      cardCol = mix(cardCol, preLam, handEdge);
    }

    float totalCardA = clamp(frontMask + edgeAlpha * (1.0 - frontMask), 0.0, 1.0);
    vec3 totalCardCol = mix(edgeCol, cardCol, frontMask);

    // LAYER 6: 15x 3D Spatial Cross-Star Glints & Prop/Staff Tip Flare
    if (totalCardA > 0.005) {
      float sweepU = 0.62 + 0.78 * sin(u_time);
      for (int i = 0; i < 15; i++) {
        if (i >= u_glintCount) break;
        vec4 g = u_glints[i];
        float zg = g.w < 0.0 ? -0.082 * cw : (g.w > 0.5 ? 0.012 * cw : 0.016 * cw);
        float compG = (u_dCam - zg) / u_dCam;
        vec3 gLoc = vec3((g.x - 0.5) * cw * compG, (g.y - 0.5) * ch * compG, zg);
        vec3 gCam = u_R * gLoc;
        vec2 gPx = vec2(gCam.x, gCam.y + u_hoverY) * (u_dCam / (u_dCam - gCam.z));
        float arm = g.z * cw;
        vec2 d = pxBase - gPx;
        if (abs(d.x) < arm * 1.4 && abs(d.y) < arm * 1.4) {
          float distBand = abs((g.x * 0.72 + g.y * 0.52) - sweepU);
          float sweepTrig = exp(-(distBand * distBand) / 0.018);
          float twinkle = 0.25 + 0.75 * (0.5 + 0.5 * sin(2.0 * u_time + abs(g.w) * 6.283));
          float glintCap = u_propEnabled == 1 ? 0.92 : 1.35;
          float inten = min(glintCap, (u_propEnabled == 1 ? 0.20 : 0.28) * twinkle + (u_propEnabled == 1 ? 0.68 : 1.05) * sweepTrig);
          float curArm = arm * (0.65 + 0.55 * sweepTrig);
          float sig = max(1.1, curArm * 0.045);
          float ah = exp(-(d.y * d.y) / (2.0 * sig * sig)) * exp(-abs(d.x) / (curArm * 0.36));
          float av = exp(-(d.x * d.x) / (2.0 * sig * sig)) * exp(-abs(d.y) / (curArm * 0.36));
          float core = exp(-dot(d, d) / (2.0 * sq(curArm * 0.14)));
          vec3 tint = g.w < 0.0 ? vec3(0.82, 0.95, 1.0) : vec3(1.0, 0.96, 0.86);
          totalCardCol += clamp((ah + av + core * 1.1) * inten * u_glintGain, 0.0, glintCap) * tint * totalCardA;
        }
      }
      canvasCol = mix(canvasCol, clamp(totalCardCol, 0.0, 1.0), totalCardA * u_fade);

      if (u_propEnabled == 1) {
        float fLife = (cyc - 0.43) / 0.22;
        if (fLife > 0.0 && fLife < 1.0) {
          float zf = 0.018 * cw;
          float compF = (u_dCam - zf) / u_dCam;
          vec3 fLoc = vec3((u_propTip.x - 0.5) * cw * compF, (u_propTip.y - 0.5) * ch * compF, zf);
          vec3 fCam = u_R * fLoc;
          vec2 fPx = vec2(fCam.x, fCam.y + u_hoverY) * (u_dCam / (u_dCam - fCam.z));
          vec2 df = pxBase - fPx;
          float distF = length(df);
          if (distF < 0.16 * cw) {
            float fadeIn = smoothstep(0.0, 0.10, fLife);
            float fadeOut = pow(1.0 - fLife, 1.75);
            float ringStr = fadeIn * fadeOut * u_propGain;
            float curR = (0.014 + 0.105 * pow(fLife, 0.58)) * cw;
            float ringW = max(1.1, cw * 0.0018);
            float safeDfX = (abs(df.x) + abs(df.y) < 1e-4) ? 1.0 : df.x;
            float ang = atan(df.y, safeDfX);
            float arcMod = 0.70 + 0.30 * sin(ang * 2.0 + 0.65 + u_time);
            float ring = exp(-sq((distF - curR) / ringW)) * arcMod * ringStr * 0.62;
            float flareEnv = fadeIn * pow(1.0 - fLife, 2.05) * u_propGain;
            float cArm = (0.052 + 0.075 * (1.0 - fLife)) * cw;
            float cSig = max(0.85, cArm * 0.022);
            float needleH = exp(-(df.y * df.y) / (2.0 * cSig * cSig)) * exp(-abs(df.x) / (cArm * 0.44));
            float needleV = exp(-(df.x * df.x) / (2.0 * cSig * cSig)) * exp(-abs(df.y) / (cArm * 0.44));
            float pinhole = exp(-dot(df, df) / (2.0 * sq(max(1.2, cArm * 0.042))));
            vec3 flareTint = mix(u_propTint, vec3(1.0, 0.99, 0.96), 0.55);
            vec3 propAdd = ring * u_propTint + clamp(needleH + needleV + pinhole * 0.65, 0.0, 0.92) * flareTint * flareEnv * 0.94;
            canvasCol += propAdd * u_fade;
          }
        }
      }
    }

    // LAYER 6B: Out-of-Border Pop-Out Character Silhouette! (extends beyond rounded edge when pulled)
    if (frontMask < 0.995 && (pullLift > 0.03 || u_breakoutOn == 1)) {
      float hitO = 0.0;
      vec2 uOut = charHit(oLoc, dLoc, cw, ch, pullLift, hitO);
      if (hitO > 0.5) {
        vec4 outTex = midAt(uOut);
        float outMask = outTex.a * max(smoothstep(0.84, 0.68, uOut.y) * smoothstep(0.03, 0.24, pullLift), u_breakoutOn == 1 ? mapAt(uOut).g : 0.0);
        if (outMask > 0.01) {
          vec2 dEpsO = vec2(1.0 / 192.0, 1.0 / 256.0);
          float dCO = mapAt(uOut).r;
          float dXO = mapAt(uOut + vec2(dEpsO.x, 0.0)).r;
          float dYO = mapAt(uOut + vec2(0.0, dEpsO.y)).r;
          vec2 oNxy = clamp(vec2((dCO - dXO) * 4.5, (dCO - dYO) * 4.5), -0.84, 0.84);
          vec3 oNorm = normalize(vec3(oNxy, sqrt(max(0.08, 1.0 - dot(oNxy, oNxy)))));
          float oHL = clamp(0.5 * dot(oNorm, lightLoc) + 0.5, 0.0, 1.0);
          float oDiff = litDiffBase + litDiffAmp * oHL;
          vec3 oH = normalize(-dLoc + lightLoc);
          float oNdh = clamp(dot(oNorm, oH), 0.0, 1.0);
          float oNdv = clamp(dot(oNorm, -dLoc), 0.0, 1.0);
          float oMet = 0.18;
          float oFr = pow(1.0 - oNdv, 3.2);
          vec3 outLit = outTex.rgb * (oDiff * litKeyCol)
            + u_metalTint * (pow(oNdh, 28.0) * oMet * 0.78 * matMetal + (0.5 + 0.5 * sin((uOut.x * 95.0 - uOut.y * 35.0) * PI + u_yaw * 0.1)) * oMet * 0.14 * matMetal)
            + vec3(clamp(0.42 + 0.58 * dot(oNxy, lightLoc.xy), 0.0, 1.0) * smoothstep(0.12, 0.72, oMet + 0.25) * 0.16 * matEmboss)
            + spectral(uOut.x + uOut.y + 0.015 * u_yaw) * (oFr * 0.22 * matPearl) * 0.55
            + litRimCol * (oFr * (litRimStr + 0.22 * pullLift));
          outLit = mix(outLit, 0.85 + (outLit - 0.85) / (1.0 + 1.4 * max(outLit - 0.85, 0.0)), step(0.85, outLit));
          outLit = clamp(outLit, 0.0, 1.0);
          canvasCol = mix(canvasCol, outLit, outMask * clamp((1.0 - frontMask) * 4.0, 0.0, 1.0) * u_fade);
        }
      }
    }
  }

  // LAYER 7: 4x Bespoke Floating Motifs IN FRONT OF THE GLASS (+0.024 * cw)
  if (u_motifKind >= 0 && u_fade > 0.1) {
    for (int fp = 0; fp < 4; fp++) {
      float ffp = float(fp);
      float isBubble = (u_motifKind == 0 && fp >= 2) ? 1.0 : 0.0;
      float dirX = u_motifKind == 2 ? -1.0 : (u_motifKind == 1 ? 1.0 : 0.0);
      float dirY = (u_motifKind == 0 || u_motifKind == 3) ? -1.0 : 1.0;
      vec2 fpUv = vec2(
        0.08 + 0.84 * fract(hash12(vec2(ffp, 4.1)) + tNorm * dirX + ((u_motifKind == 0 || u_motifKind == 3) ? 0.035 * sin(u_time + ffp * 1.9) : 0.0)),
        0.08 + 0.84 * fract(hash12(vec2(ffp, 8.9)) + tNorm * dirY)
      );
      vec2 fCen = 0.5 * (u_faceLock.xy + u_faceLock.zw);
      vec2 fRad = max(0.5 * (u_faceLock.zw - u_faceLock.xy), vec2(0.08));
      float faceSafe = mix(0.14, 1.0, smoothstep(0.85, 1.55, length((fpUv - fCen) / fRad)));
      float zp = 0.024 * cw;
      float compP = (u_dCam - zp) / u_dCam;
      vec3 pLoc = vec3((fpUv.x - 0.5) * cw * compP, (fpUv.y - 0.5) * ch * compP, zp);
      vec3 pCam = u_R * pLoc;
      vec2 pPx = vec2(pCam.x, pCam.y + u_hoverY) * (u_dCam / (u_dCam - pCam.z));
      vec2 dp = pxBase - pPx;
      float pSize = (isBubble > 0.5 ? 0.011 : (0.016 + 0.005 * hash12(vec2(ffp, 2.3)))) * cw;
      if (abs(dp.x) < pSize * 2.0 && abs(dp.y) < pSize * 2.0) {
        float rotA = hash12(vec2(ffp, 7.1)) * 6.283 + u_time * (mod(ffp, 2.0) < 0.5 ? 1.0 : -1.0);
        vec4 mRes = evalBespokeMotif(dp, pSize, rotA, u_time + ffp * 2.1, ffp + 3.0, isBubble);
        canvasCol = mix(canvasCol, mRes.rgb, mRes.a * faceSafe * 0.90 * u_fade);
      }
    }
  }

  float dither = (hash12(gl_FragCoord.xy) - 0.5) * (1.2 / 255.0);
  gl_FragColor = vec4(clamp(canvasCol + dither, 0.0, 1.0), 1.0);
}`,me=["u_bg","u_mid","u_fg","u_map","u_spec"];function je(a,n){const e=a.getContext("webgl",{alpha:!1,antialias:!0,depth:!1,stencil:!1,preserveDrawingBuffer:!0})||a.getContext("experimental-webgl");if(!e)throw new Error("WebGL1 unavailable");const p=(i,v)=>{const b=e.createShader(i);if(!b)throw new Error("createShader failed");if(e.shaderSource(b,v),e.compileShader(b),!e.getShaderParameter(b,e.COMPILE_STATUS)){const L=e.getShaderInfoLog(b)||"shader compile failed";throw e.deleteShader(b),new Error(L)}return b},f=e.createProgram();if(!f)throw new Error("createProgram failed");const z=p(e.VERTEX_SHADER,"attribute vec2 a_pos;void main(){gl_Position=vec4(a_pos,0.0,1.0);}"),M=p(e.FRAGMENT_SHADER,ke);if(e.attachShader(f,z),e.attachShader(f,M),e.linkProgram(f),!e.getProgramParameter(f,e.LINK_STATUS))throw new Error(e.getProgramInfoLog(f)||"link failed");e.useProgram(f);const A=e.createBuffer();e.bindBuffer(e.ARRAY_BUFFER,A),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),e.STATIC_DRAW);const d=e.getAttribLocation(f,"a_pos");e.enableVertexAttribArray(d),e.vertexAttribPointer(d,2,e.FLOAT,!1,0,0);const s=new Map,c=i=>(s.has(i)||s.set(i,e.getUniformLocation(f,i)),s.get(i)??null),m=(i,v)=>e.uniform3f(c(i),v[0],v[1],v[2]);m("u_edgeBase",n.edgeBase),m("u_edgeSpec",n.edgeSpec),m("u_metalTint",n.metalTint),m("u_auraCol",n.aura),m("u_sandCol1",n.sand1),m("u_sandCol2",n.sand2),m("u_studioCol",n.studio),n.sequins.forEach((i,v)=>m("u_seqCol"+v,i)),m("u_partCol1",n.part1),m("u_partCol2",n.part2),e.uniform2f(c("u_astroCenter"),n.astro[0],n.astro[1]),e.uniform1i(c("u_motifKind"),n.motif),e.uniform1i(c("u_breakoutOn"),1),e.uniform1i(c("u_propEnabled"),0),e.uniform2f(c("u_propTip"),.5,.25),m("u_propTint",n.edgeSpec),e.uniform1f(c("u_propGain"),0);const R=new Float32Array(60);n.glints.slice(0,15).forEach((i,v)=>R.set(i,v*4)),e.uniform4fv(c("u_glints[0]"),R),e.uniform1i(c("u_glintCount"),Math.min(15,n.glints.length)),e.uniform4f(c("u_charRect"),...n.charRect);const T=new Map;me.forEach((i,v)=>{e.uniform1i(c(i),v);const b=e.createTexture();T.set(i,b),e.activeTexture(e.TEXTURE0+v),e.bindTexture(e.TEXTURE_2D,b),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,new Uint8Array([240,236,228,255]))}),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1);const O=new Float32Array(9),U=new Float32Array(9);function j(i,v,b){const L=Math.PI/180,r=Math.cos(i*L),k=Math.sin(i*L),E=Math.cos(v*L),y=Math.sin(v*L),S=Math.cos(b*L),o=Math.sin(b*L),h=S*r-o*y*k,w=-o*E,C=S*k+o*y*r,N=o*r+S*y*k,P=S*E,I=o*k-S*y*r,G=-E*k,H=y,W=E*r;O.set([h,N,G,w,P,H,C,I,W]),U.set([h,w,C,N,P,I,G,H,W])}return{upload(i,v){const b=me.indexOf(i);b<0||(e.activeTexture(e.TEXTURE0+b),e.bindTexture(e.TEXTURE_2D,T.get(i)??null),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,v))},draw(i){const v=a.width,b=a.height,L=v*n.cardWidth,r=L*n.aspect,k=Math.max(-1,Math.min(1,i.yaw/24));j(i.yaw,i.pitch,1.5*k),e.viewport(0,0,v,b),me.forEach((E,y)=>{e.activeTexture(e.TEXTURE0+y),e.bindTexture(e.TEXTURE_2D,T.get(E)??null)}),e.uniform2f(c("u_res"),v,b),e.uniform2f(c("u_cardSize"),L,r),e.uniform1f(c("u_dCam"),3.8*L),e.uniform1f(c("u_time"),i.time),e.uniform1f(c("u_yaw"),i.yaw),e.uniform1f(c("u_pitch"),i.pitch),e.uniform1f(c("u_hoverY"),-.01*b*k),e.uniform1f(c("u_fade"),1),e.uniform1f(c("u_popAmt"),1),e.uniform1f(c("u_popPull"),i.pull||0),e.uniform2f(c("u_charPull"),i.pullX||0,i.pullY||0),e.uniform1f(c("u_cardScale"),i.scale||1),e.uniform2f(c("u_gyroVel"),i.gx||0,i.gy||0),e.uniform1i(c("u_holoPattern"),i.pattern??4),e.uniform1i(c("u_materialPreset"),i.material??1),e.uniform1i(c("u_bgMode"),i.bgMode??2),e.uniform1f(c("u_holoGain"),i.holo??.9),e.uniform1f(c("u_glassGain"),i.glass??1.1),e.uniform1f(c("u_sandGain"),i.sand??1.15),e.uniform1f(c("u_depthGain"),i.depth??.85),e.uniform1f(c("u_glintGain"),i.glint??.85),e.uniform4f(c("u_faceLock"),.25,.22,.75,.56),e.uniform2f(c("u_arm"),0,0),e.uniform1i(c("u_lightingPreset"),n.lighting),e.uniform1i(c("u_motifKind"),n.motif),e.uniformMatrix3fv(c("u_R"),!1,O),e.uniformMatrix3fv(c("u_RT"),!1,U),e.drawArrays(e.TRIANGLE_STRIP,0,4)},dispose(){T.forEach(i=>e.deleteTexture(i)),e.deleteBuffer(A),e.deleteProgram(f)}}}const Ie={cardWidth:.64,aspect:1.38,charRect:[0,0,1,1],glints:[[.18,.14,.042,.2],[.82,.16,.038,.6],[.5,.22,.046,.85],[.2,.76,.04,.4],[.8,.78,.044,.75],[.5,.86,.048,.95]],motif:1,lighting:2,edgeBase:[.58,.45,.23],edgeSpec:[1,.92,.68],metalTint:[1,.85,.48],aura:[.95,.78,.4],sand1:[1,.88,.5],sand2:[.94,.68,.3],studio:[.95,.94,.92],astro:[.5,.38],part1:[1,.96,.82],part2:[.96,.8,.42],sequins:[[1,.9,.52],[.98,.78,.36],[1,.97,.84],[1,1,1]]};function ne(a,n){const e=document.createElement("canvas");return e.width=a,e.height=n,[e,e.getContext("2d")]}function De({imgEl:a,artLabel:n,sealed:e,stampShort:p,sealRitual:f,unlockDate:z="2036-01-01"}){const M=String(z||"2036-01-01").slice(0,4),A=String(z||"2036-01-01").replace(/-/g,"."),d=512,s=706,[c,m]=ne(d,s),R=m.createLinearGradient(0,0,d,s);if(R.addColorStop(0,"#2c221b"),R.addColorStop(1,"#1a1614"),m.fillStyle=R,m.fillRect(0,0,d,s),a&&a.naturalWidth>0){const o=a.naturalWidth/a.naturalHeight,h=d/s;let w=d,C=s,N=0,P=0;o>h?(C=s,w=s*o,N=(d-w)*.5):(w=d,C=d/o,P=(s-C)*.5),m.save(),e&&(m.globalAlpha=.88),m.drawImage(a,N,P,w,C),m.restore()}const T=m.createRadialGradient(d*.5,s*.44,d*.24,d*.5,s*.5,s*.68);T.addColorStop(0,"rgba(18, 14, 10, 0)"),T.addColorStop(.76,"rgba(18, 14, 10, 0.14)"),T.addColorStop(1,"rgba(14, 11, 8, 0.46)"),m.fillStyle=T,m.fillRect(0,0,d,s);const O=m.createLinearGradient(0,s*.72,0,s);O.addColorStop(0,"rgba(16, 12, 9, 0)"),O.addColorStop(1,"rgba(14, 11, 8, 0.72)"),m.fillStyle=O,m.fillRect(0,s*.72,d,s*.28);const[U,j]=ne(d,s),[i,v]=ne(d,s);v.fillStyle="#008080",v.fillRect(0,0,d,s);const b=j.createLinearGradient(0,0,d,s);b.addColorStop(0,"#fff2c6"),b.addColorStop(.35,"#e6b85c"),b.addColorStop(.7,"#fff6d6"),b.addColorStop(1,"#c59237"),j.strokeStyle=b,j.lineWidth=1.5,j.strokeRect(10,10,d-20,s-20),v.strokeStyle="#dca898",v.lineWidth=2.5,v.strokeRect(10,10,d-20,s-20);const[L,r]=ne(d,s),[k,E]=ne(d/2,s/2);if(E.fillStyle="rgba(0, 0, 90, 0)",E.fillRect(0,0,d/2,s/2),r.fillStyle="rgba(18, 14, 11, 0.62)",r.beginPath(),r.roundRect(24,s-102,d-48,78,10),r.fill(),r.strokeStyle="rgba(243, 210, 133, 0.55)",r.lineWidth=1.2,r.stroke(),r.textAlign="center",r.fillStyle="#fff6dc",r.font='700 24px "Songti SC", "PingFang SC", serif',r.fillText(`致 ${M} 年的我`,d/2,s-64),r.fillStyle="#e7c57a",r.font='500 12.5px ui-monospace, SFMono-Regular, -apple-system, "PingFang SC", sans-serif',r.fillText(e?`${A} 开启 · #${p.slice(0,8).toUpperCase()}`:`${A} · ${n}`,d/2,s-38),e||f){r.save(),r.translate(d-108,s-232),r.rotate(-.11),r.fillStyle="#7c2116";for(let h=0;h<16;h++){const w=h/16*Math.PI*2,C=48+(h%2===0?2.4:-1.2);r.beginPath(),r.arc(Math.cos(w)*4.5,Math.sin(w)*4.5,C-3.5,0,Math.PI*2),r.fill()}const o=r.createRadialGradient(-10,-10,5,0,0,50);o.addColorStop(0,"#c4412f"),o.addColorStop(.58,"#98271b"),o.addColorStop(1,"#68170f"),r.fillStyle=o,r.beginPath(),r.arc(0,0,47,0,Math.PI*2),r.fill(),r.strokeStyle="#f8dc94",r.lineWidth=2.2,r.beginPath(),r.arc(0,0,39,0,Math.PI*2),r.stroke(),r.lineWidth=1,r.beginPath(),r.arc(0,0,34,0,Math.PI*2),r.stroke(),r.fillStyle="#fff1c2",r.font='700 25px "Songti SC", serif',r.fillText("火漆",0,2),r.font="600 11px ui-monospace, monospace",r.fillText(`SEAL ${M}`,0,21),r.restore()}E.save(),E.scale(.5,.5),E.drawImage(L,0,0);const y=E.getImageData(0,0,d/2,s/2),S=y.data;for(let o=0;o<S.length;o+=4){const h=S[o+3];h>20?(S[o]=220,S[o+1]=0,S[o+2]=240,S[o+3]=Math.min(205,Math.round(h*.74))):(S[o]=0,S[o+1]=0,S[o+2]=178,S[o+3]=0)}return E.putImageData(y,0,0),E.restore(),{bg:c,mid:L,fg:U,map:k,spec:i}}function xe({imprinting:a,stampShort:n}){return t.jsxs("div",{className:"s33-wax-medallion"+(a?" is-imprinting":""),role:"status","aria-label":`火漆金章已封存，指纹 ${n}`,children:[t.jsx("span",{className:"s33-wax-halo","aria-hidden":"true"}),t.jsxs("svg",{width:"34",height:"34",viewBox:"0 0 36 36","aria-hidden":"true",children:[t.jsx("defs",{children:t.jsxs("radialGradient",{id:"s33WaxFill",cx:"35%",cy:"30%",r:"70%",children:[t.jsx("stop",{offset:"0%",stopColor:"#ca4432"}),t.jsx("stop",{offset:"60%",stopColor:"#992519"}),t.jsx("stop",{offset:"100%",stopColor:"#6c170f"})]})}),t.jsx("circle",{cx:"18",cy:"18",r:"16.5",fill:"url(#s33WaxFill)",stroke:"#f5d58a",strokeWidth:"1.2"}),t.jsx("circle",{cx:"18",cy:"18",r:"12.8",fill:"none",stroke:"rgba(255, 240, 194, 0.75)",strokeWidth:"0.9",strokeDasharray:"2.2 1.4"}),t.jsx("text",{x:"18",y:"19",textAnchor:"middle",dominantBaseline:"middle",fill:"#fff3c9",fontSize:"11",fontWeight:"700",fontFamily:'"Songti SC", "STSong", serif',children:"封"}),t.jsx("path",{d:"M13 25.2h10",stroke:"#f4d488",strokeWidth:"0.9",strokeLinecap:"round"})]}),t.jsxs("span",{className:"s33-wax-meta",children:[t.jsx("b",{children:"火漆已烙印"}),t.jsxs("small",{children:["#",n.slice(0,8).toUpperCase()]})]})]})}function Be({artSrc:a,artLabel:n,sealed:e=!1,stamp:p="",ritualSeq:f=0,unlockDate:z="2036-01-01"}){const M=x.useRef(null),A=x.useRef(null),d=x.useRef(null),s=x.useRef({yaw:6,pitch:-3,mx:54,my:38,angle:132,active:!1}),c=x.useRef({yaw:6,pitch:-3,vy:0,vp:0,mx:54,my:38,angle:132}),m=x.useRef(0),R=x.useRef(0),[T,O]=x.useState(!0),[U,j]=x.useState(null),[i,v]=x.useState(!1);x.useEffect(()=>{if(!a){j(null);return}let o=!0;const h=new Image;return h.crossOrigin="anonymous",h.onload=()=>o&&j(h),h.onerror=()=>o&&j(null),h.src=a,()=>{o=!1}},[a]),x.useEffect(()=>{if(f<=0)return;v(!0);const o=setTimeout(()=>v(!1),1150);return()=>clearTimeout(o)},[f]),x.useEffect(()=>{const o=M.current;if(o)try{const h=je(o,Ie);return d.current=h,O(!0),()=>{cancelAnimationFrame(m.current),h.dispose(),d.current=null}}catch{O(!1)}},[]);function b(o,h){const w=A.current;if(!w)return;const C=Math.min(1,Math.hypot(o.yaw/16,o.pitch/11)),N=(h?.24:.12)+C*.34;w.style.setProperty("--rx",`${(o.pitch*.48).toFixed(2)}deg`),w.style.setProperty("--ry",`${(o.yaw*.48).toFixed(2)}deg`),w.style.setProperty("--mx",`${o.mx.toFixed(1)}%`),w.style.setProperty("--my",`${o.my.toFixed(1)}%`),w.style.setProperty("--holo-a",`${o.angle.toFixed(1)}deg`),w.style.setProperty("--glare-o",N.toFixed(3)),w.style.setProperty("--sx",`${(-o.yaw*.7).toFixed(1)}px`),w.style.setProperty("--sy",`${(16-o.pitch*.65).toFixed(1)}px`)}function L(){const o=d.current;if(typeof matchMedia=="function"&&matchMedia("(prefers-reduced-motion: reduce)").matches){b({yaw:s.current.yaw,pitch:s.current.pitch,mx:s.current.mx,my:s.current.my,angle:s.current.angle},s.current.active),o&&o.draw({time:.8,yaw:s.current.yaw,pitch:s.current.pitch,scale:1,pattern:e?4:3,material:1,bgMode:2});return}if(m.current)return;let w=performance.now();const C=N=>{const P=Math.min(.05,(N-w)/1e3);w=N;let I=s.current.yaw,G=s.current.pitch,H=s.current.mx,W=s.current.my,se=s.current.angle;if(R.current>0){const D=(N-R.current)/920;if(D<1){const $=1-D;I+=Math.sin(D*Math.PI*2)*15*$,G+=Math.cos(D*Math.PI*1.5)*-7*$,H=20+D*66,W=26+D*48,se=110+D*210}else R.current=0}const g=c.current,te=220,_=21;g.vy+=((I-g.yaw)*te-g.vy*_)*P,g.vp+=((G-g.pitch)*te-g.vp*_)*P,g.yaw+=g.vy*P,g.pitch+=g.vp*P;const F=Math.min(1,P*14);g.mx+=(H-g.mx)*F,g.my+=(W-g.my)*F;let Y=(se-g.angle+540)%360-180;if(g.angle=(g.angle+Y*F+360)%360,b(g,s.current.active||R.current>0),o){const D=Math.min(1,Math.hypot(g.yaw/18,g.pitch/12)),$=Math.min(.4,Math.hypot(g.vy,g.vp)*.008);o.draw({time:N*.0012,yaw:g.yaw,pitch:g.pitch,gx:g.vy*.045,gy:g.vp*.045,pull:.16+D*.34,pullX:g.yaw/18*.032,pullY:-g.pitch/12*.032,holo:(e?1.04:.88)+D*.28,glint:.84+D*.38,sand:1.15+$,scale:1,pattern:e?4:3,material:1,bgMode:2})}R.current===0&&Math.abs(I-g.yaw)<.06&&Math.abs(G-g.pitch)<.06&&Math.abs(g.vy)<.12&&Math.abs(g.vp)<.12&&Math.abs(H-g.mx)<.25&&Math.abs(W-g.my)<.25?m.current=0:m.current=requestAnimationFrame(C)};m.current=requestAnimationFrame(C)}x.useEffect(()=>{const o=d.current;if(o){const h=De({imgEl:U,artLabel:n||"黄鹤楼暮光",sealed:e,stampShort:(p||"MARK2036").slice(0,12),sealRitual:f>0,unlockDate:z});o.upload("u_bg",h.bg),o.upload("u_mid",h.mid),o.upload("u_fg",h.fg),o.upload("u_map",h.map),o.upload("u_spec",h.spec)}f>0&&(R.current=performance.now(),s.current={yaw:-4.6,pitch:2.6,mx:66,my:62,angle:156,active:!1}),L()},[U,n,e,p,f,z]);function r(o,h,w){const C=o.getBoundingClientRect(),N=Math.max(0,Math.min(1,(h-C.left)/Math.max(1,C.width))),P=Math.max(0,Math.min(1,(w-C.top)/Math.max(1,C.height))),I=N*2-1,G=P*2-1,H=(Math.atan2(G,I)*(180/Math.PI)+180)%360;s.current={yaw:Math.max(-18,Math.min(18,I*16)),pitch:Math.max(-12,Math.min(12,-G*11)),mx:N*100,my:P*100,angle:H,active:!0},L()}function k(o){r(o.currentTarget,o.clientX,o.clientY)}function E(o){const h=o.touches?.[0];h&&r(o.currentTarget,h.clientX,h.clientY)}function y(){s.current=e?{yaw:-4.6,pitch:2.6,mx:66,my:62,angle:156,active:!1}:{yaw:6,pitch:-3,mx:54,my:38,angle:132,active:!1},L()}const S=(p||"MARK2036").slice(0,12);return T?t.jsxs("div",{className:"s33-holo-stage"+(e?" is-sealed":"")+(i?" is-imprinting":""),onPointerDown:k,onPointerMove:k,onPointerLeave:y,onPointerUp:y,onPointerCancel:y,onTouchMove:E,onTouchEnd:y,"aria-label":`3D 亚克力流沙烫金纪念卡（${n}），移动鼠标或触摸滑动可查看动态全息光斑与倾角折射`,children:[t.jsxs("div",{ref:A,className:"s33-tilt-rig",children:[t.jsx("canvas",{ref:M,width:520,height:420}),t.jsx("span",{className:"s33-holo-prism","aria-hidden":"true"}),t.jsx("span",{className:"s33-holo-glare","aria-hidden":"true"}),e&&t.jsx(xe,{imprinting:i,stampShort:S})]}),t.jsxs("small",{className:"s33-holo-caption",children:["轻移鼠标或手指体验 3D 倾角流光折射 · ",e?"朱砂描金火漆章已烙印锁存":"配图预览仅留存本机内存"]})]}):t.jsx("div",{className:"s33-holo-stage"+(e?" is-sealed":""),onPointerMove:k,onPointerLeave:y,onTouchMove:E,onTouchEnd:y,children:t.jsxs("div",{ref:A,className:"s33-tilt-rig s33-fallback-rig",children:[t.jsxs("div",{className:"s33-fallback-card",role:"img","aria-label":`时间胶囊纪念卡：${n}`,children:[a&&t.jsx("img",{src:a,alt:n}),t.jsxs("div",{className:"s33-fallback-meta",children:[t.jsxs("b",{children:["致 2036 年的我 · ",n]}),t.jsx("small",{children:e?`已本机加密封存 · #${p.slice(0,10)}`:"本人确认后本机封存"})]})]}),t.jsx("span",{className:"s33-holo-prism","aria-hidden":"true"}),t.jsx("span",{className:"s33-holo-glare","aria-hidden":"true"}),e&&t.jsx(xe,{imprinting:i,stampShort:S})]})})}const Ue=[{year:"2027",date:"2027-01-01",label:"2027 元旦"},{year:"2030",date:"2030-01-01",label:"2030 元旦"},{year:"2036",date:"2036-01-01",label:"2036 十年"}],pe=[{id:"wuhan",label:"武汉今日瞬间",qs:["今天在武汉有哪个很小的画面或声音，你怕十年后忘了？","想把哪句不加修饰的大实话原样留给此刻的自己？","2036 年元旦拆信那天，你希望自己还守着什么小习惯？"]},{id:"maker",label:"创业与作品",qs:["眼下正在死磕的这件事里，哪一刻让你觉得值了？","如果十年后的你回头看今天，最想提醒自己别丢掉什么？","十年后你理想中普通的一天是怎么度过的？"]},{id:"family",label:"身边重要的人",qs:["最近和家人或朋友在一起时，哪句随口说的话让你记到现在？","有什么现在不好意思当面讲、想留到十年后再核对的心里话？","2036 年再聚时，你希望带他们去哪里坐坐？"]}],Fe=["2026年12月18日傍晚走过黎黄陂路，巴公房子红砖墙角飘着现烤蛋黄酥和手冲咖啡的香味，风有点凉，但心里特别踏实。","别总等万事俱备才动手，哪怕今天只写好一个小工具、帮到一位摊主，也是实打实的脚印。","希望2036年的我还在做喜欢的产品，眼睛没花，还能和老朋友们在江滩吹着晚风聊通宵。"];function he(a,n){const e=URL.createObjectURL(n),p=document.createElement("a");p.href=e,p.download=a,p.click(),setTimeout(()=>URL.revokeObjectURL(e),2e4)}function Oe(a){return new Promise((n,e)=>{const p=URL.createObjectURL(a),f=new Image;f.onload=()=>{URL.revokeObjectURL(p);const M=Math.min(1,360/Math.max(f.naturalWidth,f.naturalHeight)),A=Math.max(1,Math.round(f.naturalWidth*M)),d=Math.max(1,Math.round(f.naturalHeight*M)),s=document.createElement("canvas");s.width=A,s.height=d,s.getContext("2d").drawImage(f,0,0,A,d),n(s.toDataURL("image/jpeg",.82))},f.onerror=()=>{URL.revokeObjectURL(p),e(new Error("无法读取所选图片"))},f.src=p})}function He({c:a,change:n,open:e}){const[p,f]=x.useState(["","",""]),[z,M]=x.useState("wuhan"),[A,d]=x.useState(""),[s,c]=x.useState(J),[m,R]=x.useState("yellow-crane"),[T,O]=x.useState(""),[U,j]=x.useState(""),[i,v]=x.useState(!1),[b,L]=x.useState(!1),[r,k]=x.useState(!1),[E,y]=x.useState(""),[S,o]=x.useState(!1),[h,w]=x.useState(Date.now),[C,N]=x.useState(!1),[P,I]=x.useState(null),[G,H]=x.useState(0),[W,se]=x.useState(0),g=x.useRef(Date.now()),te=x.useRef(null),_=a.sealed,F=(()=>{try{return ee(_?.unlockAt||s).unlockDate}catch{return J}})(),Y=F.slice(0,4),le=ee(F).unlockTs,D=C?le+1e3:h,$=Math.max(0,Math.floor((le-D)/1e3));x.useEffect(()=>{a.suggestedArt&&Z.some(l=>l.id===a.suggestedArt)&&!_&&R(a.suggestedArt)},[a.suggestedArt]),x.useEffect(()=>{typeof window<"u"&&window.innerWidth>900&&e?.();const l=setInterval(()=>{w(Date.now()),se(Math.floor((Date.now()-g.current)/1e3))},1e3);return()=>clearInterval(l)},[]);const de=pe.find(l=>l.id===z)||pe[0],ye=[A||de.qs[0],de.qs[1],de.qs[2].replace(/2036/g,Y)],_e=_?_.art||"yellow-crane":m,ue=Z.find(l=>l.id===_e)||Z[0],we=!_&&m==="custom"&&T?T:P?.customImage?P.customImage:ue.src,Ce=m==="custom"&&!_||P?.customImage?"本人本机纪念照片":ue.label;async function Q(l){k(!0),y(""),o(!1);try{await l()}catch(u){o(!1),y(u.name==="OperationError"?"开启密码不匹配或密文认证失败":u.message)}finally{k(!1)}}function Se(){f([...Fe]),j("Wuhan2036!"),v(!0),o(!0),y("已在本机内存填入演示三问原话与示例口令（Wuhan2036!），可直接点击“本人确认 · 加密封存”体验全流程。")}async function Ae(l){const u=l.target.files?.[0];l.target.value="",u&&await Q(async()=>{if(u.size>10*1024*1024)throw Error("纪念图片请控制在 10 MB 以内");const B=await Oe(u);O(B),R("custom"),o(!0),y("纪念照片已在本机内存完成缩略处理（0 字节上传服务器），封存时将随信件一同 AES-256-GCM 加密。")})}function Pe(){if(!_||!b)return;const l=document.createElement("canvas");l.width=640,l.height=360;const u=l.getContext("2d"),B=u.createLinearGradient(0,0,640,360);B.addColorStop(0,"#fdf6e7"),B.addColorStop(1,"#f4efe4"),u.fillStyle=B,u.fillRect(0,0,640,360),u.strokeStyle="#8d6218",u.lineWidth=3,u.strokeRect(18,18,604,324),u.fillStyle="#18181b",u.font='700 26px "Songti SC", "PingFang SC", serif',u.fillText("Mark 印时间胶囊 · 2036 吉尼斯挑战纪念封面",42,82),u.fillStyle="#52525b",u.font='500 15px -apple-system, "PingFang SC", sans-serif',u.fillText(`纪念画面：${ue.label} · 封存日期：${_.sealedAt||"2026-12-18"}`,42,128),u.fillText("隐私状态：信件正文已在本机 AES-256-GCM 加密锁存，本卡不含任何私密文字",42,162),u.fillStyle="#8d6218",u.font="600 14px ui-monospace, monospace",u.fillText(`SHA-256 封存指纹：#${_.stamp.slice(0,32)}`,42,220),u.fillText(`约定开启时间：${F} 00:00:00 (UTC+8)`,42,252),l.toBlob(K=>{K&&he(`Mark印公开打卡封面-${_.stamp.slice(0,8)}.png`,K)},"image/png")}const Le=String(Math.floor(Math.min(180,W)/60)).padStart(2,"0"),Ee=String(Math.min(180,W)%60).padStart(2,"0");return t.jsxs("div",{className:"page s33-root",children:[t.jsxs("div",{className:"s33-topbar noPrint",children:[t.jsxs("div",{className:"s33-topbar-left",children:[t.jsxs("span",{className:"s33-title-wrap",children:[t.jsx(V,{name:"sparkles",size:16,tone:"amber"}),t.jsxs("b",{children:["致 ",Y," 年的我"]})]}),t.jsxs("span",{className:"s33-pill is-priv",children:[t.jsx(V,{name:"circle-check",size:12,tone:"emerald"}),"纯本机加密 · 零服务端留痕"]}),!_&&t.jsxs("span",{className:"s33-pill hub-num",children:[t.jsx(V,{name:"clock",size:12,tone:"amber"}),"三问慢聊 ",Le,":",Ee," / 03:00"]})]}),_?t.jsx("button",{type:"button",className:"s33-btn-line",onClick:()=>{I(null),N(!1),j(""),y(""),n({sealed:null})},children:"新建另一枚胶囊"}):t.jsx("button",{type:"button",className:"s33-btn-line",onClick:Se,children:"填入演示原话体验封存"})]}),t.jsx(Be,{artSrc:we,artLabel:Ce,sealed:!!_,stamp:_?.stamp||"",ritualSeq:G,unlockDate:F}),_?t.jsxs(t.Fragment,{children:[t.jsxs("div",{className:"s33-wax-receipt",role:"status","aria-live":"polite",children:[t.jsxs("div",{className:"s33-wax-receipt-left",children:[t.jsx("span",{className:"s33-wax-dot","aria-hidden":"true"}),t.jsxs("span",{children:[t.jsx("b",{children:"火漆金章已封存"})," · 约定 ",F," 开启 · 内存明文已擦除"]})]}),t.jsx("span",{className:"s33-wax-cipher",children:"端侧加密已锁定"})]}),t.jsxs("section",{className:"s33-box","aria-label":"NFC写卡与密文导出",children:[t.jsxs("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:8},children:[t.jsxs("div",{children:[t.jsxs("small",{className:"s33-muted-block",children:["距离 ",F,"（北京时间）开启"]}),t.jsx("div",{className:"s33-countdown",children:$>0?`${Math.floor($/86400)} 天 ${new Date($%86400*1e3).toISOString().slice(11,19)}`:C?`${F} 00:00 · 演练时钟已就绪`:"已到开启时间"})]}),t.jsxs("span",{className:"s33-stamp",children:["封存指纹 #",_.stamp.slice(0,10).toUpperCase()]})]}),t.jsx("small",{className:"s33-muted-copy",children:"已生成离线自包含页面，请妥善备份文件并记牢口令。"}),t.jsxs("div",{style:{display:"flex",gap:7,flexWrap:"wrap"},children:[t.jsx("button",{type:"button",className:"s33-btn-accent",onClick:()=>{const l=Te(_);he(`mark-${Y}-capsule-${_.stamp.slice(0,8)}.html`,new Blob([l],{type:"text/html;charset=utf-8"})),o(!0),y("已导出可写 NFC 卡的自包含离线解密单页（.html），手机碰卡打开即可看到纪念卡与密码解锁框。")},children:"下载可写 NFC 胶囊单页 (.html)"}),t.jsx("button",{type:"button",className:"s33-btn-line",onClick:()=>he(`mark-${Y}-${_.stamp.slice(0,8)}.json`,new Blob([JSON.stringify(_,null,2)],{type:"application/json"})),children:"下载密文 (.json)"}),typeof window<"u"&&"NDEFReader"in window?t.jsx("button",{type:"button",className:"s33-btn-line",disabled:r,onClick:()=>Q(async()=>{y("请将 NTAG215/216 NFC 卡贴近手机背面感应区…"),await new window.NDEFReader().write(JSON.stringify(_),{signal:AbortSignal.timeout(3e4)}),o(!0),y("✓ 已收到设备硬件回执：成功写入 NFC 标签。")}),children:"直接写入 NFC 标签"}):t.jsx("span",{className:"s33-pill s33-pill-muted",children:"下载 .html 即可写 NFC 卡"}),b&&t.jsx("button",{type:"button",className:"s33-btn-line",onClick:Pe,children:"导出无正文公开纪念封面 (.png)"})]})]}),t.jsxs("section",{className:"s33-box","aria-label":"开启时间拨盘与解密验签",children:[t.jsx("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:6},children:t.jsxs("b",{style:{fontSize:12.5},children:[Y," 验签与拆封演练"]})}),t.jsxs("div",{className:"s33-seg",role:"tablist","aria-label":"选择校验时钟",children:[t.jsx("button",{type:"button",role:"tab","aria-selected":!C,className:C?"":"is-on",onClick:()=>{N(!1),I(null),y("")},children:"真实设备时间（2026 锁定态）"}),t.jsxs("button",{type:"button",role:"tab","aria-selected":C,className:C?"is-on":"",onClick:()=>{N(!0),o(!0),y(`已拨至 ${F} 00:00 演练时钟，输入开启密码（演示口令 Wuhan2036!）即可当场核验解密。`)},children:["演练拨盘：拨至 ",F]})]}),t.jsxs("div",{className:"fields",children:[t.jsx("input",{type:"password","aria-label":"输入开启密码验签",placeholder:"输入封存时设置的开启密码",value:U,onChange:l=>j(l.target.value)}),t.jsx("button",{type:"button",className:"s33-btn-accent",disabled:r,onClick:()=>Q(async()=>{const l=await ge(U,_,D);I(l),o(!0),y("✓ SHA-256 完整性与 AES-256-GCM 认证通过，三段原话已一字不差还原。")}),children:"验签并拆封"}),t.jsx("button",{type:"button",className:"s33-btn-line",disabled:r,title:"在不破坏原密文的前提下模拟篡改 1 字节密文测试防伪拦截",onClick:()=>Q(async()=>{const l={..._,d:(_.d[0]==="A"?"B":"A")+_.d.slice(1)};await ge(U||"Wuhan2036!",l,le+1e3)}),children:"测试篡改 1 字节拦截"})]}),P&&t.jsxs("div",{className:"s33-letter-out","aria-live":"polite",children:[t.jsxs("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center"},children:[t.jsxs("b",{className:"s33-letter-title",children:[Y," 拆封信笺"]}),t.jsx("span",{className:"s33-stamp",children:"验签通过"})]}),P.answers.map((l,u)=>t.jsxs("div",{className:"s33-para",children:[t.jsxs("small",{className:"s33-muted-block",style:{marginBottom:2},children:["第 ",u+1," 段原话："]}),l]},u)),P.customImage&&t.jsx("img",{src:P.customImage,alt:"解密还原的纪念配图",className:"s33-unsealed-img"})]})]})]}):t.jsxs(t.Fragment,{children:[t.jsxs("section",{className:"s33-box","aria-label":"选择胶囊纪念配图",children:[t.jsx("div",{className:"s33-sec-head",children:t.jsxs("span",{className:"s33-sec-title",children:[t.jsx(V,{name:"compass",size:15,tone:"sky"}),t.jsx("b",{children:"1. 选纪念画面"})]})}),t.jsxs("div",{className:"s33-arts s33-photo-picker",role:"radiogroup","aria-label":"武汉五景纪念画片",children:[Z.map((l,u)=>{const B=m===l.id;return t.jsxs("div",{role:"radio",tabIndex:0,"aria-checked":B,style:{"--card-tilt":(u%2===0?-1.6:1.4)+"deg","--art-accent":l.accent},className:"s33-art-card "+(B?"is-active":""),onClick:()=>R(l.id),onKeyDown:K=>{(K.key==="Enter"||K.key===" ")&&(K.preventDefault(),R(l.id))},children:[t.jsx("span",{className:"s33-art-thumb",children:t.jsx("img",{src:l.src,alt:l.label,loading:"lazy"})}),t.jsx("span",{className:"s33-art-label",children:l.label})]},l.id)}),t.jsxs("label",{className:"s33-art-card s33-art-upload "+(m==="custom"?"is-active":""),children:[t.jsx("span",{className:"s33-art-thumb s33-art-thumb-upload",children:T?t.jsx("img",{src:T,alt:"本机照片"}):t.jsx(V,{name:"circle-plus",size:16,tone:"amber"})}),t.jsx("span",{className:"s33-art-label",children:T?"本机照片":"本机选图"}),t.jsx("input",{hidden:!0,type:"file",accept:"image/png,image/jpeg,image/webp",onChange:Ae})]})]})]}),t.jsxs("section",{className:"s33-box","data-patch-key":"question","aria-label":"三问写信编辑区",children:[t.jsxs("div",{className:"s33-sec-head",children:[t.jsxs("span",{className:"s33-sec-title",children:[t.jsx(V,{name:"message-circle-heart",size:15,tone:"coral"}),t.jsxs("b",{children:["2. 写给 ",Y," 年的三段原话"]})]}),t.jsx("div",{style:{display:"flex",gap:5},children:pe.map(l=>t.jsx("button",{type:"button",className:"s33-chip "+(z===l.id&&!A?"is-active":""),style:{height:24,fontSize:11},onClick:()=>{M(l.id),d("")},children:l.label},l.id))})]}),a.question&&t.jsxs("div",{className:"s33-evoke-bar",role:"region","aria-label":"对话唤醒的写信提示",children:[t.jsxs("span",{children:[t.jsx("b",{className:"s33-strong",children:"灵感唤醒："}),a.question]}),t.jsx("button",{type:"button",className:"s33-chip "+(A===a.question?"is-active":""),style:{height:25,fontSize:11},onClick:()=>{d(a.question),te.current?.focus()},children:A===a.question?"✓ 已设为「问 1」标题":"一键填入「问 1」标题"})]}),p.map((l,u)=>t.jsxs("label",{className:"field",children:[t.jsxs("span",{className:"s33-q-label",children:["问 ",u+1,"：",ye[u]]}),t.jsx("textarea",{ref:u===0?te:void 0,rows:2,disabled:r,value:l,maxLength:1500,placeholder:"写下你的原话…",onChange:B=>f(p.map((K,Me)=>Me===u?B.target.value:K))})]},u))]}),t.jsxs("section",{className:"s33-box","aria-label":"原话核对与加密封存",children:[t.jsxs("span",{className:"s33-sec-title",children:[t.jsx(V,{name:"award",size:15,tone:"amber"}),t.jsx("b",{children:"3. 核对并加密封存"})]}),p.some(l=>l.trim())&&t.jsxs("div",{className:"s33-review-box",children:[t.jsx("small",{className:"s33-review-head",children:"封存前核对："}),p.map((l,u)=>t.jsxs("div",{className:l.trim()?"s33-review-line":"s33-review-empty",children:["[",u+1,"] ",l.trim()||"（尚未填写）"]},u))]}),t.jsxs("div",{className:"field",children:[t.jsx("span",{children:"约定开启日期"}),t.jsxs("div",{className:"s33-unlock-row",role:"group","aria-label":"约定开启时间选择",children:[Ue.map(l=>t.jsx("button",{type:"button",className:"s33-chip "+(s===l.date?"is-active":""),onClick:()=>c(l.date),children:l.label},l.year)),t.jsx("input",{type:"date",className:"s33-date-in","aria-label":"自定义开启日期",min:"2026-12-19",max:"2099-12-31",value:s,onChange:l=>{l.target.value&&c(l.target.value)}})]})]}),t.jsxs("label",{className:"field",children:[t.jsx("span",{children:"开启口令（至少 8 位 · 平台不存密码）"}),t.jsx("input",{type:"password",autoComplete:"new-password",value:U,onChange:l=>j(l.target.value),placeholder:"输入至少 8 位开启密码"})]}),t.jsxs("label",{className:"s33-check-row",children:[t.jsx("input",{type:"checkbox",checked:i,onChange:l=>v(l.target.checked)}),t.jsxs("span",{children:[t.jsx("b",{children:"本人确认封存："}),"确认以上为本人原话，仅在本机加密保存。"]})]}),t.jsxs("label",{className:"s33-check-row",children:[t.jsx("input",{type:"checkbox",checked:b,onChange:l=>L(l.target.checked)}),t.jsxs("span",{children:[t.jsx("b",{children:"公开纪念封面（可选）："}),"额外生成不含正文的图片封面。"]})]}),t.jsxs("div",{style:{display:"flex",gap:8,alignItems:"center",flexWrap:"wrap",marginTop:2},children:[t.jsx("button",{type:"button",className:"s33-btn-accent",disabled:r||!i,onClick:()=>Q(async()=>{const l=await Re(U,p,{art:m==="custom"?"yellow-crane":m,customImage:m==="custom"?T:"",unlockAt:s});n({sealed:l}),H(u=>u+1),f(["","",""]),O(""),j(""),I(null),o(!0),y(`✓ 火漆烫金封存完成（约定 ${s} 开启）！内存明文已清空，可导出自包含 NFC 页面或演练验签。`)}),children:"本人确认 · 加密封存 →"}),t.jsxs("label",{className:"s33-btn-line",style:{display:"inline-flex",alignItems:"center",cursor:"pointer"},children:["导入已有密文 (.json)",t.jsx("input",{hidden:!0,type:"file",accept:".json",onChange:l=>{const u=l.target.files?.[0];l.target.value="",u&&Q(async()=>{if(u.size>512*1024)throw Error("密文文件超出大小限制");const B=await be(JSON.parse(await u.text()));n({sealed:B}),B.unlockAt&&c(B.unlockAt),H(K=>K+1),I(null),o(!0),y("✓ 密文完整性 SHA-256 校验通过，已载入胶囊。")})}})]})]})]})]}),E&&t.jsxs("div",{role:"status",className:"s33-status "+(S?"is-ok":""),children:[t.jsx(V,{name:S?"circle-check":"circle-alert",size:14,tone:S?"emerald":"amber"}),t.jsx("span",{children:E})]})]})}export{He as default};
