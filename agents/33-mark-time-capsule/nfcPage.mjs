// 生成可写入 NFC 卡 / 碰一碰离线打开的自包含单文件加密胶囊页（零明文、零外部网络依赖、内联 WebCrypto AES-256-GCM 验签解密）
import { WUHAN_ARTS, DEFAULT_UNLOCK_DATE, parseUnlockAt } from './crypto.mjs'

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

export function buildNfcCapsuleHtml(pack, opts = {}) {
  if (!pack || !pack.d || !pack.s || !pack.v || !pack.stamp) {
    throw Error('缺少有效封存密文包')
  }
  const { unlockDate, unlockTs } = parseUnlockAt(pack.unlockAt || DEFAULT_UNLOCK_DATE)
  const unlockYear = unlockDate.slice(0, 4)
  const artMeta = WUHAN_ARTS.find((a) => a.id === pack.art) || WUHAN_ARTS[0]
  const safeJson = JSON.stringify(pack).replace(/<\//g, '<\\/')
  const alias = opts.alias ? String(opts.alias).slice(0, 24) : `致 ${unlockYear} 年的自己`

  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Mark 印 · ${esc(unlockYear)} 时间胶囊纪念卡（#${esc(pack.stamp.slice(0, 8).toUpperCase())}）</title>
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
      <span class="kicker">NFC 时间胶囊 · 纪念画面：${esc(artMeta.label)}</span>
      <h1>${esc(alias)}</h1>
      <p class="sub">封存日期：${esc(pack.sealedAt || '2026-12-18')} · 约定开启：${esc(unlockDate)} 00:00（北京时间）</p>
      <div class="seal">
        <span>算法：PBKDF2-SHA256 (600,000) + AES-256-GCM（开启期 AAD 防篡改绑定）</span>
        <span>指纹：SHA256 #${esc(pack.stamp.slice(0, 24))}…</span>
      </div>
    </header>

    <section class="sec">
      <div style="font-size:12px;color:#71717a">距离 ${esc(unlockDate)} 开启倒计时</div>
      <div class="timer" id="timer">计算中…</div>
      <small style="color:#71717a;font-size:11.5px">注：倒计时基于本机设备时钟校验；约定开启日已写入 AES-GCM AAD 认证数据，任何修改均会触发验签拒绝。</small>
      <div class="dial" role="tablist" aria-label="时间校核模式">
        <button type="button" id="m-real" class="on">真实设备时间</button>
        <button type="button" id="m-sim">${esc(unlockDate)} 演练验签</button>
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
    const PACK = ${safeJson};
    const UNLOCK_DATE = ${JSON.stringify(unlockDate)};
    const UNLOCK = ${unlockTs};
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
  </script>
</body>
</html>`
}
