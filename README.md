<p align="center"><img src="docs/icon.svg" width="64" alt=""></p>
<h1 align="center">Mark 印 · 写给十年后的自己</h1>

用三个问题记住今天的自己。逐句核对后，把原话和照片封成一份可以离线保管的信。

[▶ 在线体验](https://mark.citygenius.top/) · [🏠 数命平台总站](https://hub.citygenius.top/) · ▶ 演示视频：待补

## 对照赛题

| 要求 | 实现方式 | 状态 |
| --- | --- | :---: |
| 陪用户聊 3 分钟，帮他整理出一段写给十年后的话 | 三问编辑区提供 180 秒计时，按顺序整理本人回答，封存前能逐句修改；实际耗时取决于填写者。 | ✅ |
| 配一张图，生成可写入 NFC 卡的页面 | 可选武汉五景或本机照片，导出离线 HTML。兼容浏览器可将封存包写入标签；未验证实体卡容量与碰卡打开页面。 | ⚠️ |
| 本人确认后才保存 | 手写内容须勾选确认，再设置口令并点击封存；示例会预勾确认，仍须手动点击封存。 | ✅ |

### 验收标准

| 标准 | 分值 | 实测证据 |
| --- | ---: | --- |
| 3 分钟内完成 | 30 | 计时上限 180 秒；`node --test test/order33.test.mjs` 本次 4/4 通过，未计真人写信时间。 |
| 文字是用户自己的意思 | 30 | [原话核对区](agents/33-mark-time-capsule/Canvas.jsx) 将三段回答交给封存函数；[专项测试](test/order33.test.mjs) 核对恢复结果。 |
| 页面好看 | 20 | 5 张武汉主题卡面，也可使用本地图片；视觉效果请以实际预览为准。 |
| 说明完整 | 20 | [离线页生成器](agents/33-mark-time-capsule/nfcPage.mjs) 和测试覆盖 HTML 输出、日期校验与配图封存。 |

## 架构

![Mark 印 · 写给十年后的自己架构图](docs/architecture.png)

[下载交互图源](docs/architecture.html)（保存后用浏览器打开）

- 前端：React 三问编辑区、卡面和口令确认由浏览器处理。
- 后端：Node.js 与 Hono 提供页面和通用对话接口，私人写信区的封存操作不依赖服务器。
- 存储：通过浏览器 Web Crypto 在本机加密，导出 HTML 或 JSON。保管好文件与口令，刷新前完成下载。
- 模型：通用聊天可由 OpenDesign 的 `deepseek-v4.1-flash-eco` 提供提问灵感，正文在私人编辑区按原话整理，配图不需要在线生图。

## 快速开始

准备 Node.js 24 和 npm。脚本读取进程环境；如需在线对话，请在启动前将 `OPENDESIGN_API_KEY` 导出到服务端环境。多项目并行时用 `PORT` 区分，独立包默认 4180。变量名及示例见 [.env.example](.env.example)。

```bash
npm install
npm run build
bash start.sh
```

打开 [本地页面](http://127.0.0.1:4180/studio)。用虚构内容填写三问，选图，核对原话并确认封存。下载 HTML 后离线打开，确认显示口令框。写卡须有支持 Web NFC 的安全上下文、设备和足够容量的标签。

## 目录结构

```text
.
├── Kubai-LICENSE
├── README.md
├── agents/
│   └── 33-mark-time-capsule/
├── dist/
│   ├── assets/
│   ├── card-bagong-700.webp
│   ├── card-east-lake-700.webp
│   ├── card-jianghanguan-700.webp
│   ├── card-river-bridge-700.webp
│   ├── card-yellow-crane-tower-700.webp
│   ├── fonts/
│   ├── index.html
│   └── mascot/
├── docs/
│   ├── architecture.html
│   ├── architecture.png
│   └── icon.svg
├── env.example
├── index.html
├── package.json
├── public/
│   ├── card-bagong-700.webp
│   ├── card-east-lake-700.webp
│   ├── card-jianghanguan-700.webp
│   ├── card-river-bridge-700.webp
│   ├── card-yellow-crane-tower-700.webp
│   ├── fonts/
│   └── mascot/
├── server/
│   ├── guard.mjs
│   ├── main.mjs
│   ├── portal.mjs
│   ├── provider.mjs
│   ├── review.mjs
│   └── runtime.mjs
├── src/
│   ├── KubaiIcon.tsx
│   ├── Machine.jsx
│   ├── Mascot.jsx
│   ├── ObjectIcon.jsx
│   ├── Penguin.jsx
│   ├── Portal.jsx
│   ├── Resizer.jsx
│   ├── Sidebar.jsx
│   ├── StepsCard.jsx
│   ├── Studio.jsx
│   ├── Think.jsx
│   ├── Welcome.jsx
│   ├── clean-orb.jsx
│   ├── common.jsx
│   ├── dark.css
│   ├── data/
│   ├── hub.css
│   ├── icons.jsx
│   ├── kubai-data.ts
│   ├── main.jsx
│   ├── portal.css
│   ├── privacy.mjs
│   ├── remarkGfmTable.mjs
│   ├── sidebar.css
│   ├── single.jsx
│   ├── steps.css
│   ├── studio.css
│   ├── theme.js
│   ├── think.css
│   └── welcome.css
├── start.sh
├── test/
│   ├── manifests.mjs
│   └── order33.test.mjs
└── vite.config.mjs
```

## 合规与红线

- **内容只本人可见，公开须本人同意**：公开纪念封面默认关闭，另行同意后才可导出不含正文的封面。私人正文和口令只填在本机写信区，不要发到普通聊天。文件与口令分开保管，解锁依据口令，并非实名身份核验。

## 截图

仓库未收录界面截图。可在 [时间胶囊](https://mark.citygenius.top/) 用示例查看三问、卡面和封存预览。
