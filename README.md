<h1 align="center">
 <p>ChattyPlay-Agent</p>
 <a href="https://trendshift.io/repositories/20110" target="_blank"><img src="https://trendshift.io/api/badge/repositories/13630" alt="ChattyPlay-Agent | Trendshift" style="width: 250px; height: 55px;" width="250" height="55"/></a>
 <p>
  <img alt="Github Stargazers" src="https://img.shields.io/github/stars/P1Kaj1uu/ChattyPlay-Agent.svg?label=%e6%98%9f%e6%a0%87&logo=github&logoColor=white&labelColor=black&color=gold&style=for-the-badge&cacheSeconds=10">
  <img alt="Github Forks" src="https://img.shields.io/github/forks/P1Kaj1uu/ChattyPlay-Agent?label=%e5%a4%8d%e5%88%bb&logo=github&logoColor=white&labelColor=black&color=grey&style=for-the-badge&cacheSeconds=10">
   <img alt="Github Licence" src="https://img.shields.io/github/license/P1Kaj1uu/ChattyPlay-Agent?label=%e8%ae%b8%e5%8f%af&logo=github&logoColor=white&labelColor=black&color=grey&style=for-the-badge&cacheSeconds=10">
  <br />
  <img src="https://img.shields.io/badge/支持平台-Windows_|_Mac_|_Linux_|_iPhone_|_Android-blueviolet.svg?style=for-the-badge" alt="支持平台">
 </p>
</h1>

## 📄 免责声明

### 本项目提供AI相关功能、音乐、影视解析及下载、实时黄金及K线图、动漫漫画、Hugging Face论文、Latex和Markdown编辑、本地/SSH终端、思维导图、闲鱼助手、2D/3D演唱会座位、实时新闻资讯和ChatGPT相关服务，仅供学习使用，请勿用于任何商业用途。如你有更好的想法、建议、或不解的问题，欢迎提PR或Issues！如有侵权，请联系我！

> License：ChattyPlay-Agent is licensed under the Apache-2.0 License. See the [LICENSE](https://github.com/P1kaj1uu/ChattyPlay-Agent/blob/master/LICENSE) file for more information.

> 项目描述参考信息可跳转WiKi：https://github.com/P1kaj1uu/ChattyPlay-Agent/wiki/%E4%BD%BF%E7%94%A8%E6%96%87%E6%A1%A3

> PC端、移动端均已适配

## 🚀 在线体验

- 体验地址：<a href="https://chatty-play-agent.vercel.app" target="_blank">在线体验</a>（需要科学上网工具访问）
- 视频预览：<a href="https://www.bilibili.com/video/BV1DmFYzbEQp/?share_source=copy_web&vd_source=1c9f57ed1dd7f17c0142ea7c34926f1e" target="_blank">录频视频</a>
- 备注：如使用ChatGPT服务，我的APIKey配额有限，希望大家能省点用谢谢！

## 📦 相关项目

如果您觉得我这个项目还不错，下面这些也是我认真做的，可以一并看看：

- **[ChattyPlay-Agent-Terminal](https://github.com/P1kaj1uu/ChattyPlay-Agent-Terminal)**
  **终端 AI 编程助手**，在 shell 里直接调用 AI 写代码、改 bug、解释代码、操作文件...
- **[ChattyPlay-Paper-MCP](https://github.com/P1kaj1uu/ChattyPlay-Paper-MCP)**
  **论文 MCP**，支持搜索Hugging Face的每日论文、获取论文详情和关联资源...
- **[ChattyPlay-Paper-PPT-Skills](https://github.com/P1kaj1uu/p1kaj1uu-paper-pptx-skills)**
  **PPT + 绘图 Skills**，面向所有主流AI agent的PPTX / 论文架构图生产技能，输入大纲、参考图或项目代码，输出可逐元素编辑的PowerPoint与可溯源的论文架构图...

## 📖 版本迭代

- v5.5重构助手模块，新增本机/SSH终端、完善AI相关功能和游戏，并修改其他bug（2026.12.4-2026.12.7）
- v5.4新增演唱会座位2D和3D视角查看、筛选场馆等功能，并且修改存在的bug（2026.10.26-2026.11.2）
- v5.3新增新闻资讯功能，可查看最新动态和公告（2026.9.20-2026.9.21灰度测试，2026.9.22全量上线）
- v5.2修改bug优化用户体验，重构动漫漫画相关接口和功能（2026.9.15-2026.9.16）
- v5.1新增Markdown编辑和分享链接的相关功能（2026.9.12-2026.9.15）
- v5.0修复生产环境闲鱼服务接口和websocket连接问题，使用JWT_SECRET验证hugging space闲鱼后端（2026.8.20-2026.8.30）
- v4.9新增Latex编辑功能（2026.5.2-2026.5.8），完善上传压缩包并自动解压功能（2026.7.4-2026.7.5），国外用户接入Adsterra广告弹窗服务（2026.7.11）
- v4.8新增支付功能（2026.4.28-2026.4.29）
- v4.7新增cloudflare turnstile防恶意请求和爬虫（2026.4.25-2026.4.27）
- v4.6新增hcaptcha防机器人验证码（2026.4.12）
- v4.5优化注册登录功能，jwt token无感刷新token，redis存储用户信息，cloudflare托管vercel（2026.3.22-2026.3.26）
- v4.4封装浏览器指纹SDK、GIF图片埋点SDK，接入Google Analytics分析工具（2026.3.15-2026.3.16）
- v4.3解析下载无水印1080P视频（2026.3.13-2026.3.14）
- v4.2思维导图和Markdown格式预览及编辑，导出图片。论文PDF预览及AI问答（2026.3.9-2026.3.11）
- v4.1闲鱼助手，可自动回复、自动发货等（2026.2.26-2026.3.7）
- v4.0重构项目完成，修改相关的bug，页面结构样式重新设计，增加实时黄金及k线图、动漫漫画和Hugging Face论文功能，优化用户体验，并完成移动端和PC端的适配，添加版本检测弹窗更新功能，接入SDK、MCP、Agent、谷歌和Github授权登录等服务，同时系统整体架构将Vue2替换为React + TypeScript + Hono + Vite + Tailwind CSS + i18n国际化 + live2d看板娘 + nginx + Docker容器化管理（2025.12.16-2026.2.10）
- v3.0全新版本上线，优化markdown代码块格式，并接入文生图、亚马逊爬虫服务，发布浏览器插件（2023.7.24-2023.8.13）
- v2.9版本整体优化代码，修复bug，并抽离封装部分函数和组件，降低复杂度，实现高内聚低耦合（2023.6.10-2023.6.20）
- v2.8版本优化加载效果，增加网站访问次数统计和版本更新提醒用户功能（2023.5.26-2023.5.27）
- v2.7版本前端也做限流处理，增加验证功能，防止接口被恶意多次请求（2023.5.24晚上）
- v2.6版本接入文心一言基础服务，增加语音聊天、语音朗读功能（2023.5.20-2023.5.21）
- v2.5版本输出代码高亮显示，流式处理EventStream，并支持会话存储（2023.5.13-2023.5.14）
- v2.4版本代仓本地的部分接口隐藏不对外开放（2023.5.7晚上）
- v2.3版本优化ChatGPT服务，检测自动换行，并支持上下文对话（2023.5.6-2023.5.7）
- v2.2版本接入ChatGPT服务，可无需再代理和APIkey（2023.5.1-2023.5.3）
- v2.1版本增加论文降重功能（2023.4.30全天）
- v2.0版本优化页面样式，增加首页听音乐功能（2023.4.22下午）
- v1.8版本浏览器兼容判断浏览器类型（2023.1.20晚上）
- v1.7版本增加并优化解析视频接口（2023.1.19下午）
- v1.6版本禁止F12查看源代码（2023.1.19上午）
- v1.5版本增加多个能用的视频解析接口（2023.1.14晚上）
- v1.4版本优化分离加载爱心跳动效果（2023.1.9上午）
- v1.3版本优化帮助内容页面（2023.1.8下午）
- v1.2版本优化解析接口（2023.1.8下午）
- v1.1版本优化观看页面的提示内容（2023.1.7上午）
- v1.0版本已完成（2023.1.7凌晨）

## 最新版本V5.5（推荐）

> 本地调试时，可注释掉限制调用控制台的代码。参照说明修改package.json、email.config.js、index.html、.env.development、.env.production和docker-compose.yml文件。

## 🛠️ 系统架构

<img width="1345" height="750" alt="Image" src="https://github.com/user-attachments/assets/c52fe4e9-a04c-4712-b635-a7191712cbf4" />
<img width="1345" height="750" alt="Image" src="https://github.com/user-attachments/assets/30aa8602-e8c0-4e0c-8165-0a4061f39d64" />

## 🤝 优选伙伴 · 特别赞助

- Infistar 无限星河AI
  - <img alt="b2e08f21770754cfe9e060245b2115c5" src="https://github.com/user-attachments/assets/2eed1fae-bbee-466c-b1b0-f64faa8cb144" />
  - ChattyPlay × Infistar 无限星河AI｜Claude、GPT、Gemini、Grok、DeepSeek 等全家桶，一个 Key，官方价的零头
    💥 低至官方 0.1 折，省 99%：同样的模型，只花官方价的零头
    ✅ 官方渠道，100% 官方纯血模型：不降智、不掺水，每个模型都能验真
    ⚡ 上千线路安全冗余自动切换：一条线出问题马上换下一条，不再总是报错
    🧩 200+ 个模型、16 个品牌：文本、图片、视频一个 Key 全搞定
    🏆 100+ 顶级开源项目都在推荐，最高 10 万+ star
    🎯 对话、文生图和论文问答一个 Key 全搞定，不再心疼额度
    🎁 ChattyPlay用户专属：通过专属链接 https://www.infistar.cc/register?aff=CHATTYPLAYAGENT&ref_source=link 注册直接送 ¥5

- 腾讯云（国际站）
  - 【腾讯云国际站】热门云产品精选：Lighthouse、CVM 云服务器、数据库等爆款限时特惠，低至 $1.68/月起
    https://www.tencentcloud.com/act/pro/cps?intl_cps_key=9fe638c13ee06d545bc34e7a55704b7d
  - 【腾讯云国际站】全站云产品大促专区：轻量服务器、对象存储、智能体开发平台等多款福利一站购齐
    https://www.tencentcloud.com/act/pro/promo?intl_cps_key=9fe638c13ee06d545bc34e7a55704b7d
  - 【腾讯云国际站】轻量应用服务器新客低至 2 折，一键秒级部署 OpenClaw，200Mbps 不限流量套餐轻松上手
    https://www.tencentcloud.com/act/pro/lighthouse?from=30720&intl_cps_key=9fe638c13ee06d545bc34e7a55704b7d
  - 【腾讯云国际站】CVM 云服务器新客首单专属价，覆盖全球 22 地域 64 可用区，高网络性能实例，新老用户享全年特惠
    https://www.tencentcloud.com/act/pro/cvm?from=30721&intl_cps_key=9fe638c13ee06d545bc34e7a55704b7d
  - 【腾讯云国际站】EdgeOne 边缘安全加速，全球加速覆盖中国大陆，平台级 DDoS 防护与基础 WAF，不限流量安心用
    https://www.tencentcloud.com/act/pro/edgeone_anniversary?from=30722&intl_cps_key=9fe638c13ee06d545bc34e7a55704b7d
  - 【腾讯云国际站】COS 对象存储免费试用 50GB 标准存储 6 个月，图片、媒体、文档处理享免费额度，资源包最高省 75%
    https://www.tencentcloud.com/act/pro/cos?from=30723&intl_cps_key=9fe638c13ee06d545bc34e7a55704b7d

## 🔰 项目概述

✅ 技术栈及主要功能

- Python + SQLite + Redis + React + TypeScript + Vite + Hono + WebSocket + Tailwind CSS + Docker + Nginx + Vercel + i18n国际化 + live2d看板娘
- 适配移动端和PC端
- Three.js 3D 模型加载动画效果
- MD5加密，验证码，网站访问次数统计
- Markdown语法解析，highlight代码高亮显示
- 基于HLS协议进行HTTP分片传输，结合自适应码流动态切换画质，由播放器完成下载、解码与渲染
- 处理EventStream流数据，实时更新数据
- 金融基金K线图
- 实时版本检测更新
- 限制终端控制台调用
- 组件库使用Antd
- 接入fundebug SDK和OPen AI SDK
- Hugging Face今日论文和热搜论文、预览PDF及对PDF的AI解答
- 接入MCP、Agent相关服务
- 接入谷歌和Github授权登录
- 闲鱼助手，可自动回复、自动发货等
- 思维导图和Markdown格式预览及编辑，导出图片
- 解析下载无水印1080P视频
- 本机/SSH终端
- 小王子单机游戏
- iztro个人命盘运势解析
- 2D/3D演唱会座位模型
- 全屏烟花艺术字效果
- 封装浏览器指纹SDK、GIF图片埋点SDK
- 接入Google Analytics分析工具
- jwt token无感刷新token
- redis存储用户信息
- cloudflare托管vercel
- hcaptcha防机器人验证码
- cloudflare turnstile防恶意请求和爬虫
- 支付宝支付功能
- Latex编辑，可替代overleaf使用
- Markdown编辑，分享链接，换肤，自定义模板
- 实现虚拟列表，只渲染可视区，优化长列表性能
- 图片懒加载搭配骨架屏占位，图片进入视口时才发起请求，有效减少首屏网络开销
- 支持上传压缩包并自动解压功能
- 国外用户接入Adsterra广告弹窗服务
- 代码自动同步部署集成 (CI/CD)

✅ 音乐播放

- 无需登录，可快速上手使用
- 支持歌曲/歌手的模糊搜索，播放歌曲和查看热评
- 支持歌曲倍速播放

✅ 视频解析

- 无需会员，可在线解析视频，解析速度快
- 包含海量视频资源，提供多个可用的解析接口
- 支持全屏、倍速播放，画质超清及以上
- 解析下载无水印1080P视频

✅ 实时黄金

- 页面水印，版权认证
- 实时获取黄内金价和国外金价数据
- TradingView实时k线图数据波动
- 支持切换日期范围选择、复制图片、下载图片

✅ 论文文献

- Hugging Face今日论文和热搜论文
- 筛选论文，项目主页，代码地址，arXiv论文等
- PC端和移动端适配预览论文PDF
- 对论文PDF进行AI解答

✅ Latex编辑

- 支持overleaf的90%功能，编译不受限制
- 编辑本地保存，不会上传到服务器，信息安全
- 支持导出PDF文件
- 支持自定义模板

✅ Markdown编辑

- 支持Markdown语法，代码高亮，代码复制，公式和图表展示
- 支持分享链接，内容压缩在链接里，不上传服务器
- 支持导出和自定义模板
- 适配PC端和移动端

✅ 思维导图

- 生成对应内容的思维导图和Markdown内容，可导出SVG图片和PNG图片
- 支持拖拽、放大、缩小、全屏
- 适配PC端和移动端

✅ ChatGPT

- 集成OpenAi API (DeepSeek V4模型)，无需再代理，可快速使用
- 支持markdown格式，代码高亮，代码复制，公式和图表展示
- 无限轮聊天 + 带上下文逻辑
- 流式输出，可中断输出，实时会话存储管理，导出聊天记录
- 语音聊天 + 语音播放

✅ 文生图

- 接入文生图模型（MidJourney / Stable Diffusion Model）
- 支持大量多语言的AI绘图
- 提供20+种生成的图片风格

✅ AI算命

- 支持iztro个人命盘运势解析
- 支持分享解析，可快速重定位到指定命盘
- 使用AI深度解析，但结果仅供参考，不构成专业建议

✅ 本地/SSH终端

- 支持本地/SSH终端，可执行命令、查看输出结果等
- 适配MacOS、Windows、Linux等操作系统

✅ 动漫漫画

- 有9个热门榜单，上万本图漫，包括新作榜、男生榜、女生榜、国漫榜、日漫榜、韩漫榜、宝藏榜、完结榜、原创榜
- 支持漫画名/漫画作者/漫画内容的模糊搜索，可快速切换漫画上一章、下一章

✅ 新闻资讯

- 提供8个资讯频道，包括全部、精选、热点、模型、产品、行业、论文、观点
- 每次访问自动获取最新内容，热点频道支持来源溯源，点击可跳转原文查看详细内容
- 支持按分类筛选、关键词防抖搜索、时间轴浏览、分页加载更多

✅ 演唱会

- 支持2D/3D演唱会座位模型，可查看演唱会座位布局
- 可放大、缩小、旋转座位模型，查看不同角度的座位布局
- 可搜索、筛选演唱会，查看不同演唱会的座位布局

## ➰ 效果展示

- ### 关于我

<img width="1467" height="715" alt="image" src="https://github.com/user-attachments/assets/5e555c62-f21d-48b4-9f74-f9693b7062cf" />
<img width="1470" height="792" alt="Image" src="https://github.com/user-attachments/assets/0e293ff8-dedd-47a8-a51f-22f0211e944e" />
<img width="1470" height="793" alt="Image" src="https://github.com/user-attachments/assets/32c04cc5-4a05-4b8e-962b-fbedcf0af228" />

- ### 版本检测

<img width="734" height="674" alt="Image" src="https://github.com/user-attachments/assets/e2bc2706-b137-47bd-b24a-46585f6a9349" />
<img width="1017" height="677" alt="Image" src="https://github.com/user-attachments/assets/464e4219-57ea-46bc-8267-8abbc90bc752" />

- ### 登录页面

<img width="1214" height="763" alt="Image" src="https://github.com/user-attachments/assets/2a55a46d-af30-4122-b417-5425288ef3ac" />
<img width="1312" height="791" alt="Image" src="https://github.com/user-attachments/assets/2714de5f-471c-40f5-af41-dbe4b21a3813" />
<img width="1413" height="708" alt="Image" src="https://github.com/user-attachments/assets/19d1df96-4fad-4c22-b720-10d1deed48b3" />
<img width="1276" height="659" alt="Image" src="https://github.com/user-attachments/assets/9570cfd9-8189-4e5e-b3d0-9f3ab81b888e" />

- ### 爱心跳动

  ![image](https://github.com/P1kaj1uu/VIP-Video-Parsing/assets/94435057/02b9367e-0b6e-4cde-8157-36b5731aa518)

- ### 主页

<img width="1470" height="794" alt="Image" src="https://github.com/user-attachments/assets/e745dfcf-e04d-49bf-b2dc-bb19cf66ded0" />
<img width="1470" height="795" alt="Image" src="https://github.com/user-attachments/assets/82a34ebe-00eb-4c37-8b90-82f53f604a44" />
<img width="667" height="708" alt="Image" src="https://github.com/user-attachments/assets/4711dbd6-4a24-4d28-a47e-db95f6934d3e" />
<img width="663" height="694" alt="Image" src="https://github.com/user-attachments/assets/90a5388e-2008-47d6-afcd-939277aa4086" />

- ### 观看页面

<img width="1470" height="794" alt="Image" src="https://github.com/user-attachments/assets/d085b162-3bd2-4444-9dd7-ada732efd689" />
<img width="1467" height="787" alt="Image" src="https://github.com/user-attachments/assets/65b9e758-818d-4e49-9936-808070ab45c0" />
<img width="1470" height="792" alt="Image" src="https://github.com/user-attachments/assets/2153eb1a-3ae5-4ff9-9583-11329bde77e2" />
<img width="1470" height="789" alt="Image" src="https://github.com/user-attachments/assets/a7bf05d8-f5d3-419c-b0ee-0013e925b00e" />
<img width="1470" height="789" alt="Image" src="https://github.com/user-attachments/assets/54fdfd8b-35c7-4e8e-839e-0df12beb02ef" />
<img width="695" height="776" alt="Image" src="https://github.com/user-attachments/assets/956e3d33-c4b4-471f-b004-6beac7bc32a2" />
<img width="1470" height="795" alt="Image" src="https://github.com/user-attachments/assets/b26084b3-1a26-4b21-8fc5-e38b9ad50540" />
<img width="1470" height="719" alt="Image" src="https://github.com/user-attachments/assets/02f91f09-9d14-4cd3-a101-8d004ef1cebb" />
<img width="493" height="720" alt="Image" src="https://github.com/user-attachments/assets/e4b9f98a-b053-47bc-94a5-32cc615314ce" />

- ### 论文文献

<img width="1470" height="794" alt="Image" src="https://github.com/user-attachments/assets/29a0ba7d-13de-425a-9de3-fe1d272a140f" />
<img width="1470" height="793" alt="Image" src="https://github.com/user-attachments/assets/26c8630a-4329-48d6-bad6-9846a708fcef" />
<img width="1470" height="795" alt="Image" src="https://github.com/user-attachments/assets/8d08a59c-b673-430e-99de-0230ed0db149" />
<img width="675" height="779" alt="Image" src="https://github.com/user-attachments/assets/ec888e37-8bb5-42ba-bbb6-10ef2123fd39" />
<img width="664" height="721" alt="Image" src="https://github.com/user-attachments/assets/0063a312-700c-46a8-ae34-f601b53fecf9" />
<img width="699" height="709" alt="Image" src="https://github.com/user-attachments/assets/ff1eeb84-337e-4b9d-87b7-a37e2ffa4125" />

- ### Latex编辑

<img width="1470" height="797" alt="Image" src="https://github.com/user-attachments/assets/d81e4592-e9b9-4e0e-8e2b-17ea6625fe0e" />
<img width="495" height="724" alt="Image" src="https://github.com/user-attachments/assets/5c55ff60-53e4-40c3-8c1a-2148d78d2a00" />

- ### Markdown编辑

<img width="1469" height="794" alt="Image" src="https://github.com/user-attachments/assets/27cafb1f-8990-4b77-89a2-9264dba5e613" />
<img width="495" height="718" alt="Image" src="https://github.com/user-attachments/assets/439a6d76-4665-4366-93c9-43fedac60b05" />
<img width="493" height="719" alt="Image" src="https://github.com/user-attachments/assets/c561e4a6-cff9-40f9-81cc-3b58ef5d9234" />

- ### 热门资讯

<img width="1465" height="716" alt="image" src="https://github.com/user-attachments/assets/c0bc58e9-d111-4f26-983f-4dbb93dbaa5a" />
<img width="496" height="713" alt="image" src="https://github.com/user-attachments/assets/703e4f47-37e2-437c-af55-5341932938b8" />

- ### 思维导图

<img width="1470" height="794" alt="Image" src="https://github.com/user-attachments/assets/0d3008fd-f418-4925-85c1-90d87928f850" />
<img width="1470" height="797" alt="Image" src="https://github.com/user-attachments/assets/fae232f3-1a1d-4092-ad2d-ab9eb99bb79f" />
<img width="495" height="726" alt="Image" src="https://github.com/user-attachments/assets/b6182a74-9197-4fd6-bca2-eeb23741b1af" />
<img width="498" height="724" alt="Image" src="https://github.com/user-attachments/assets/f40703e9-7f68-4aa5-88ba-3a07a29c02b0" />

- ### 动漫漫画

<img width="1470" height="790" alt="Image" src="https://github.com/user-attachments/assets/b7f974aa-84ab-48a1-ab42-4fd7ebb5b0e0" />
<img width="1470" height="790" alt="Image" src="https://github.com/user-attachments/assets/1124277a-eb5b-4f6c-8b07-24ce7b672581" />
<img width="1470" height="796" alt="Image" src="https://github.com/user-attachments/assets/21caccf3-be96-4133-a992-81aabe5dfb32" />
<img width="696" height="771" alt="Image" src="https://github.com/user-attachments/assets/3cb4b72b-9806-40cd-a1d1-b7d24a4d7744" />
<img width="727" height="773" alt="Image" src="https://github.com/user-attachments/assets/a324e6d7-e8e5-48a6-a8c9-9585787d26eb" />
<img width="687" height="780" alt="Image" src="https://github.com/user-attachments/assets/a5cc1133-e29e-4d2f-bbda-af9c533378e8" />

- ### 实时黄金

<img width="1470" height="794" alt="Image" src="https://github.com/user-attachments/assets/d3a8e9c0-adc1-40f1-9de9-f79c14f483a4" />
<img width="1470" height="795" alt="Image" src="https://github.com/user-attachments/assets/b17a1d6d-d8e8-48f6-96f6-a49968d4be71" />
<img width="660" height="700" alt="Image" src="https://github.com/user-attachments/assets/41da09a3-8c84-434c-a001-fc81b5624217" />

- ### 新闻资讯

<img width="1470" height="791" alt="Image" src="https://github.com/user-attachments/assets/b4892e2c-eec5-4192-a83a-ed4666e5afa6" />
<img width="491" height="718" alt="Image" src="https://github.com/user-attachments/assets/3f4707da-88cb-44d6-ae4e-7f40b48a7d55" />

- ### ChatGPT页面

<img width="1470" height="794" alt="Image" src="https://github.com/user-attachments/assets/d47c6638-b2e5-4b86-b973-61717c6c207a" />
<img width="1470" height="791" alt="Image" src="https://github.com/user-attachments/assets/7378bfbc-f23a-44d5-b575-1f44c3c477e0" />
<img width="1470" height="795" alt="Image" src="https://github.com/user-attachments/assets/56c03b75-1a42-4002-bc20-48c5661feec8" />
<img width="701" height="770" alt="Image" src="https://github.com/user-attachments/assets/fa617f4c-cd29-4902-ada4-10cdff51637f" />

- ### 音乐页面

<img width="1470" height="789" alt="Image" src="https://github.com/user-attachments/assets/72f44648-1e81-435a-b4ea-98ce4f21f6c2" />
<img width="1470" height="794" alt="Image" src="https://github.com/user-attachments/assets/086ee166-1702-43bc-92b8-3a5baead925f" />
<img width="1470" height="791" alt="Image" src="https://github.com/user-attachments/assets/a243878b-838d-464a-8953-98342ed1c8b4" />
<img width="671" height="791" alt="Image" src="https://github.com/user-attachments/assets/004c7a1a-4f48-4e5d-a918-ad3168ef2170" />

- ### 闲鱼助手

<img width="1470" height="793" alt="Image" src="https://github.com/user-attachments/assets/f2502814-f88b-44ee-94a3-47b0180b6e1e" />
<img width="487" height="716" alt="Image" src="https://github.com/user-attachments/assets/a4d1de7e-6375-4d4d-b10c-749c14b21449" />

- ### 文生图页面

<img width="1470" height="794" alt="Image" src="https://github.com/user-attachments/assets/95ca9824-d33a-4d51-ab72-9c9df4f80df5" />
<img width="1470" height="795" alt="Image" src="https://github.com/user-attachments/assets/cae32b98-c081-4d46-a7e0-2c676727a668" />

- ### 本地/SSH终端

<img width="1464" height="639" alt="image" src="https://github.com/user-attachments/assets/330b783d-7e0d-4b16-9cac-8af13afdfb6e" />
<img width="1470" height="643" alt="image" src="https://github.com/user-attachments/assets/5be72157-b83f-411c-b6c0-f2d173d93f37" />
<img width="493" height="712" alt="image" src="https://github.com/user-attachments/assets/bdb2c508-73d2-4d3a-9849-2aea5aefe6a2" />

- ### AI算命

<img width="1469" height="712" alt="image" src="https://github.com/user-attachments/assets/b0e3e6f0-3a43-4ee0-9d23-cdafc8910f5e" />
<img width="1469" height="700" alt="image" src="https://github.com/user-attachments/assets/bfd7da8b-7d48-469b-ae58-bdf9d341ba31" />
<img width="495" height="703" alt="image" src="https://github.com/user-attachments/assets/40049860-ba4c-41fb-a31e-a8a172e09ea4" />

- ### Agent监工

<img width="1470" height="716" alt="Image" src="https://github.com/user-attachments/assets/c8fa1f0c-da2a-4357-9aa4-7da65dd734b7" />

- ### 404页面

<img width="1470" height="792" alt="Image" src="https://github.com/user-attachments/assets/efd0425b-1879-42a1-9c1e-eb71baea8bfe" />

## ⚡ 网站性能

<img width="1395" height="693" alt="Image" src="https://github.com/user-attachments/assets/8b49676b-116c-4746-adb8-fc44461c07b8" />
<img width="1470" height="793" alt="Image" src="https://github.com/user-attachments/assets/468c753d-5f3f-43ff-b3d0-e86a66064319" />
<img width="1373" height="788" alt="Image" src="https://github.com/user-attachments/assets/b159956b-599a-439a-a05c-33cd25def60a" />
<img width="1470" height="755" alt="Image" src="https://github.com/user-attachments/assets/746890e5-d67b-491f-af1f-957b0f832040" />
<img width="1276" height="713" alt="Image" src="https://github.com/user-attachments/assets/179ffd95-19a5-41aa-a389-89d7385410a9" />
<img width="1276" height="720" alt="Image" src="https://github.com/user-attachments/assets/7ca5f088-78d2-43b0-a5d8-9b39868f4da0" />
<img width="1276" height="648" alt="Image" src="https://github.com/user-attachments/assets/2ff7eb2b-2c7a-4138-b627-ca59f48493d2" />

<details>

<summary>历史版本V3.0</summary>

> 切换commit版本：bbcb9d9146edcb1230adb874d67c2bb38aac1e69

## 🔰 项目概述

✅ 技术栈

- 前端：Vue2，Vuex，JQuery，Three.js，axios，fetch，路由前置全局守卫，MD5加密，验证码，网站访问次数统计，Markdown语法解析，highlight代码高亮显示，处理EventStream流，PC端屏幕适配，组件库使用ElementUI和Layui
- 后端：Java，开发框架SpringBoot，数据库MySQL，中间件Redis，第三方API接入Openai-ChatGPT，接入文生图模型（MidJourney / Stable Diffusion Model），核心技术包含拦截器、过滤器、本地缓存Caffeine LoadingCache、算法（双端队列 + 滑动窗口 + 轮询负载均衡等）、Stream流、全局异常处理器、定时任务、锁机制、Swagger
- 部署：Nginx，服务器开代理模式

✅ 音乐播放

- 无需登录，可快速上手使用
- 支持歌曲/歌手的模糊搜索，播放歌曲和对应MV
- 支持歌曲倍速播放，MV可下载

✅ 视频解析

- 无需会员，可在线解析视频，解析速度快
- 包含海量视频资源，提供多个可用的解析接口
- 支持全屏、倍速播放，画质超清及以上

✅ ChatGPT

- 集成OpenAi API (ChatGPT3.5)，无需再代理，可快速使用
- 支持markdown格式，代码高亮，代码复制，公式和图表展示
- 无限轮聊天 + 带上下文逻辑
- 流式输出，会话存储管理
- 语音聊天 + 语音播放

✅ 文生图

- 接入文生图模型（MidJourney / Stable Diffusion Model）
- 支持大量多语言的AI绘图
- 提供20+种生成的图片风格

## ➰ 效果展示

- ### 检测页面

  ![image](https://github.com/P1kaj1uu/VIP-Video-Parsing/assets/94435057/47f44a74-6901-4c0a-bd28-a69ff2423dae)

- ### 登录页面

  ![image](https://github.com/P1kaj1uu/VIP-Video-Parsing/assets/94435057/9a994b55-b7af-4ee2-98b1-7ec3844be75b)

- ### 404页面

  ![image](https://github.com/P1kaj1uu/VIP-Video-Parsing/assets/94435057/8b1bc61b-a5ff-4dcb-80e8-4459680f8da7)

- ### 爱心跳动

  ![image](https://github.com/P1kaj1uu/VIP-Video-Parsing/assets/94435057/02b9367e-0b6e-4cde-8157-36b5731aa518)

- ### 音乐页面

  ![image](https://github.com/P1kaj1uu/VIP-Video-Parsing/assets/94435057/a02a52f6-15e8-4503-922b-2af207419c15)
  ![image](https://github.com/P1kaj1uu/VIP-Video-Parsing/assets/94435057/1bbd4733-f5fa-43ed-bd4d-a2c30a5b8f52)
  ![image](https://github.com/P1kaj1uu/VIP-Video-Parsing/assets/94435057/1321776c-1942-4ab4-b911-5569759b80d3)
  ![image](https://github.com/P1kaj1uu/VIP-Video-Parsing/assets/94435057/0b7d8db6-d8ad-4e6e-a103-427e66deba33)

- ### 观看页面

  ![image](https://github.com/P1kaj1uu/VIP-Video-Parsing/assets/94435057/8d26a5d2-9cb9-4671-8612-a65e1dd1adda)
  ![image](https://github.com/P1kaj1uu/VIP-Video-Parsing/assets/94435057/c02fafa0-2f08-4f09-bb92-bf4480dcf7e2)
  ![image](https://github.com/P1kaj1uu/VIP-Video-Parsing/assets/94435057/2dc87edc-068e-48f4-8655-d7c05ff91086)
  ![image](https://github.com/P1kaj1uu/VIP-Video-Parsing/assets/94435057/0464986a-b635-4114-9b41-84e7786fdabb)
  ![image](https://github.com/P1kaj1uu/VIP-Video-Parsing/assets/94435057/43d7a201-0473-4d29-bc3c-d1fd03898e85)
  ![image](https://github.com/P1kaj1uu/VIP-Video-Parsing/assets/94435057/3f77676f-fd12-497e-ba5b-857429a60dbb)

- ### 降重页面

  ![image](https://github.com/P1kaj1uu/VIP-Video-Parsing/assets/94435057/05dc42f5-15ed-49e7-9141-dead78fd5a5b)

- ### ChatGPT页面

  ![image](https://github.com/P1kaj1uu/VIP-Video-Parsing/assets/94435057/112e3eb6-158f-47e5-9bb4-7e104af38088)
  ![image](https://github.com/P1kaj1uu/VIP-Video-Parsing/assets/94435057/f219dc3a-2540-4c87-8ac3-1d030ca88f7e)
  ![image](https://github.com/P1kaj1uu/VIP-Video-Parsing/assets/94435057/d44844db-fd03-430c-8bc7-ebbbdf6abed2)
  ![image](https://github.com/P1kaj1uu/VIP-Video-Parsing/assets/94435057/fe6d07d7-4564-458b-aa11-d05b1d7119ec)

- ### 文生图页面
  ![image](https://github.com/P1kaj1uu/VIP-Video-Parsing/assets/94435057/26a6ac68-a3c9-49f1-b53d-47582480b107)
  ![image](https://github.com/P1kaj1uu/VIP-Video-Parsing/assets/94435057/fcf5de85-6a43-42a0-88e7-ca1bc2d8e6bb)
  ![image](https://github.com/P1kaj1uu/VIP-Video-Parsing/assets/94435057/05f02f4a-836a-4d68-879d-5b2d7264bf02)
  ![image](https://github.com/P1kaj1uu/VIP-Video-Parsing/assets/94435057/61f8d79d-13b6-4700-98e5-e316023c2e16)

## ⚡ 网站性能

![image](https://github.com/P1kaj1uu/VIP-Video-Parsing/assets/94435057/8bf28d51-e295-4eb7-bf81-d89ba65d2527)
![image](https://github.com/P1kaj1uu/VIP-Video-Parsing/assets/94435057/f0300dc2-945c-4f49-8b62-083dd3d5911b)
![image](https://github.com/P1kaj1uu/VIP-Video-Parsing/assets/94435057/f8ff05cf-c2f8-4967-a5f5-2975b2d729c0)

</details>

## 🖋 参与贡献

<a href="https://github.com/P1Kaj1uu/VIP-Video-Parsing/graphs/contributors"> <img src="https://contrib.rocks/image?repo=P1Kaj1uu/VIP-Video-Parsing" /></a>

## 🍺 赞助

如果你认为我的项目对你很有帮助，而且情况允许的话，那么请考虑支持我的项目。我将非常感激任何的支持，哪怕只是一点点的资助，也能激励我持续开发和改进这个项目。

您可以通过以下几种方式支持我的项目：

- 赞助我：您可以通过贡献资金来支持我的项目，这将帮助我支付服务器、工具和其他开发成本。您可以在下方找到资助方式。

- 分享项目：如果您不能贡献资金，但是您认为我的项目非常有价值，那么请考虑分享项目链接给您的朋友和同事。这将有助于我的项目得到更多的关注和支持。如果可以请给一个小小的star！

- 提供反馈：您可以通过提交Issues或者Pull Requests来帮助改进我的项目。如果您发现了任何错误或者您认为我的项目可以改进的地方，欢迎随时向我提供反馈。

总之，非常感谢您对我的项目的支持，我将努力不懈地改进和提高这个项目的质量，让它更好地为您和其他用户服务。

<br />

联系我（WeChat：Dveiklokk）：

<img width="274" height="381" alt="Image" src="https://github.com/user-attachments/assets/16f145fa-af7f-4ef2-9e36-7051c619eaa9" />

WeChat Pay：

<img width="263" height="375" alt="Image" src="https://github.com/user-attachments/assets/b3174698-024c-4be4-bd9b-7cc219503344" />

## ⏰ Star History

[![Star History Chart](https://star-history.dera.page/svg?repos=P1kaj1uu/ChattyPlay-Agent&type=Timeline)](https://star-history.dera.page/#P1kaj1uu/ChattyPlay-Agent&Timeline)
