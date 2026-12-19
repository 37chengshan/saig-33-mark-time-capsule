<p align="center"><img src="docs/icon.svg" width="64" alt=""></p>
<h1 align="center">Mark 印 · 写给十年后的自己</h1>

[在线写信](https://mark.citygenius.top/) · [数命平台总站](https://hub.citygenius.top/) · [演示视频（有效至 2026-12-26）](https://c.wss.ink/f/wimftx3oybn) · [系统架构图](docs/architecture.png)

回答三个问题，选一张照片，给十年后的自己留一封能离线打开的信。

[离线胶囊页](samples/mark-2036-nfc-capsule.html) · [封存包](samples/mark-2036-sealed.json)

## 多人同时访问

写信区的原文和口令只在当前页面处理，同一浏览器的标签页会共用已封存的密文和普通对话记录。共用电脑请使用不同浏览器，私信和口令不要填入普通对话。对话中的图片识别繁忙时请稍后重试。

![Mark 印 · 写给十年后的自己架构图](docs/architecture.png)

[交互架构图（下载后打开）](docs/architecture.html)

## 三分钟写一封信

写信人沿着三个问题回忆当天的经历、想留下的细节和给未来自己的话。页面提供三分钟计时，把回答按原话排成信件。封存前可以逐句修改，核对后由本人确认。

## 配图与封存

从武汉城市风景中选一张卡面，或使用自己的照片。设置开启日期和至少八位的口令后，浏览器在本机加密信件。公开纪念封面需要另行同意，导出的封面不含正文。

## 离线阅读与 NFC

下载 HTML 离线页和 JSON 封存包，分开保管文件与口令。到约定日期后，在浏览器中打开离线页并输入口令。日期由设备时钟判断，平台不保存口令。

支持 Web NFC 的设备可在安全连接下写入容量足够的标签。文件较大或设备不支持写卡时，可直接保留离线页。[示例文件](samples/) 展示了两种导出格式。

## 项目结构

[src](src/) 提供 React 工作台，[写信模块](agents/33-mark-time-capsule/) 负责三问、卡面、封存和离线页生成。[server](server/) 提供页面与可选对话服务。

## 本地运行

使用 Node.js 24 和 npm。核心操作无需模型密钥。在线对话使用 OpenDesign 的 deepseek-v4.1-flash-eco，配置见 [环境变量示例](.env.example)。

```bash
npm install
npm run build
npm start
```

浏览器打开 [本地工作台](http://127.0.0.1:4180/studio)。端口可通过 `PORT` 修改。

运行 `npm test` 执行 [单元测试](test/)，运行 `npm run lint` 检查代码。
