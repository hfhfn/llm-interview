# 随时随地 Vibe Coding：Happy Coder 工具链

Happy Coder 是一款专为Codex 及 Gemini 等 AI 命令行助手打造的开源免费的远程控制工具。

它的核心愿景并非取代你的电脑，而是通过先进的端到端加密技术，将强大的终端能力”装进你的口袋”。通过 Happy Coder，你可以随时随地在移动端设备上实时遥控电脑端的 AI 编程代理，让原本受限于桌面的 AI 开发工作流，进化为跨时空、全场景的移动生产力。

> 甚至可以在 Happy App 中使用 语言输入动动嘴就能实现 AI 编程

![图片展示了Claude Code的跨平台连接功能，标题为“随时随地连接到Claude Code”。画面中有Android、iOS、Linux、Windows、Chrome OS等操作系统的图标。下方展示了多款手机和电脑屏幕，手机屏幕显示代码编辑界面，电脑屏幕则有代码编辑和聊天对话内容。右侧有三块内容板块，分别说明所有平台支持、实时语音交互、端到端加密等特性。该图片与文档中介绍Happy Coder支持多种平台、可随时随地连接到Claude Code的内容相契合。](../../assets/OLyjb9tggo34N8xUequcQdo6nfg.webp)

## 一、为什么它是 AI 时代的开发神器

在2026年的开发者圈子里，Happy Coder 能够被称为“神器”，主要是因为它跳出了单纯的“写代码”的逻辑，进化出了一个跨平台的智能研发中枢。

它只是一个集成在编辑器里的插件，却解决了AI时代开发者最头疼的三个痛点：多端同步、隐私安全、以及“重任务”执行。

- 真正的“生产力”：移动端良好
- 极致的隐私安全（信号级加密）
- 从“对话框”到“命令行”的降维打击
- 2026年的“开发者唤醒器”
- 从此做一个快乐的程序员：在电梯、咖啡厅、吃饭、火车上、飞机上、甚至户外步行都可以随时监控代码开发进度

> Happy Coder 的神不在于它的模型比别人强，而在于它让 AI 开发变得像呼吸一样随时随地，而且像保险柜一样安全。



### 1、Happy Coder 解决了什么痛点

传统 AI 编程开发模式 与 Happy Coder 开发模式的痛点对比

<sheet sheet-id="BpFe3c" token="Lh3RspZd6h80jMtQsbBcLT7jnD4"></sheet>

<callout emoji="💡">

**核心价值：**
- 对于个人开发者：它是你的“远程大脑控制器”，让你不再被椅子绑架
- 对于团队 Leader：它让你在开会或巡视时，依然能随时介入复杂的代码执行流程
- 对于硬核 Geek：它提供了最安全的、零配置的 AI Agent 远程交互方案
</callout>

### 2、Happy Coder 工作原理解析

Happy Coder 采用了 “三位一体” 的协作系统架构，即 ”三剑客架构“ ：

![图片展示了Happy Coder的“三剑客”协作架构，包括Happy CLI（电脑端“大脑”）、Relay Server（云端“管道”中转站）和Happy App（手机端数据终点）。Happy CLI负责加密信息并打包发送，Relay Server通过WebSocket实现双工信令中转，Happy App采集指令回传。图片以盲人快递员、私人秘书等比喻，直观呈现各组件功能，与上下文对Happy Coder工作原理解析相呼应，帮助理解其协作机制。](../../assets/PCzCbn3ghoeigNx4Jm3cJiTMnQc.webp)

- Happy CLI（电脑端的“大脑”）：它是包裹在 AI 助手（如 Claude Code、Gemini、CodeX）外的“智能外壳”。负责把终端屏幕上的内容瞬间加密并打包发走

> 通俗理解：它是你的\*\*“私人秘书”\*\*，在电脑旁盯着屏幕，把信息塞进保险箱寄出去

- Relay Server（云端的“管道” 中转站）：基于 WebSocket 的双工信令中转 它是连接电脑与手机的数字桥梁，解决了复杂网络环境下的“穿透”难题。负责把电脑的数据传给手机，无论你在 5G 网络还是咖啡店 Wi-Fi，都能实现“电脑打字，手机秒显”
- 利用 WebSocket 的协议特性，通过电脑端‘主动发起’的加密长连接，巧妙绕过防火墙对外部入侵的拦截，实现任何网络环境下的即时穿透。

> 通俗理解：它是\*\*“盲人快递员”\*\*，只负责搬运保险箱，由于没有钥匙，他完全看不见里面的代码，放心使用 ！

- Happy App (手机端)：这是数据的终点。它负责本地解密并呈现美观的界面，同时采集你的语音或打字指令。支持 iOS、Android 和 Web

> 通俗理解：它是你的“远程监视器+遥控器”，让你在几千公里外也能像坐在电脑前一样操作

### 3、Happy Coder 的 运行逻辑

为了让我们在逻辑上彻底理解 Happy Coder 的运行机制，我们需要深入拆解它的底层通信逻辑、安全加密方案 以及 AI 协作模型。

- 标准终端：用户 ↔ 终端 ↔ Claude Code。
- Happy 模式：用户 ↔ Happy CLI ↔ Claude Code。
- 当 `Claude Code` 在屏幕上输出一行字时，Happy CLI 会瞬间捕捉到这行字，将其转化为加密数据流。

> 下图精髓：电脑是真大脑（Source of Truth），手机是远程遥控器（Shadow View），而中转服务器只是一个看不见内容的搬运工。Happy Coder 是一款专为 Claude Code、Codex 及 Gemini 等 AI 命令行助手打造的开源免费的远程控制工具。

![图片展示了Happy Coder的运行逻辑。手机虚拟输入通过Happy App发送指令，经Happy CLI代理，建立WebSocket长连接，生成明文与QR交换，再经加密同步握手，建立加密二进制通道，最后到达Relay服务器。手机端的影子视图通过私钥解密，形成指令密文，经App解密后显示在手机端。同时，物理键盘输入可高优先级中断手机端输入，手机端指令密文经CLI加密、密文转发，到达Relay服务器，再经加密引擎，最终返回Claude Code/Shell。](../../assets/YN6EbOYMxojxEExSKuhcQIVhnRc.webp)

上图中核心逻辑拆解：

核心链路：影子控制流

手机虚拟输入 ↔ Happy App ↔ Relay 服务器 ↔ Happy CLI ↔ Claude Code

> 通俗说：手机端通过 App 发送指令，经过中转和加密代理，最终“模拟”成键盘敲击传递给 AI 助手

安全链路：端到端加密流 （E2EE）

本地数据 ↔ CLI 加密 ↔ 密文转发 (Relay) ↔ App 解密 ↔ 用户视觉

> 通俗说：数据在离开电脑前变身“乱码”，中转服务器只负责搬运，只有你的手机拥有解开乱码的私钥

冲突链路：抢占机制 （Preemption）

物理键盘输入 → Happy CLI 强制拦截 → 挂起远程输入

> 通俗说：当你在电脑前亲手打字时，系统会自动切断手机端的输入权限，确保本地操作的最高优先级

协作链路：远程感知闭环

AI 执行产生结果 → Happy CLI 捕获输出 → 手机 App 异步通知 → 用户决策介入

> 通俗说：将“发送指令”与“等待结果”解耦，即使你关掉手机屏幕，AI 在电脑端跑完后依然会通过该链路推送到你的手心里

### 4、安全与隐私

> 很多同学担心：*“我的代码经过它们的服务器，安全吗？”*

官方承诺：Happy 采用的是零知识架构 (Zero-Knowledge Architecture)

- 端到端加密：配对时 通过二维码 或 URL 交换密钥，数据在离开你的电脑前已加密
- 中转站角色：Happy Server 只是一个搬运工只负责转发加密后的“数据块”，它只能看到加密后的二进制块，完全无法解密你的内容
- 自托管选项：如果你是极客，甚至可以根据 [官方指南](https://happy.engineering/docs/guides/self-hosting/) 在自己的 VPS 上部署私有的 Happy Server
- 开源透明：你可以随时在 [GitHub](https://github.com/slopus/happy) 审查所有源代码

### 5、安全性 与 FAQ

- Q：电脑休眠了还能连吗 ？

A：不行。电脑必须保持运行且联网，建议在长任务期间调高系统的休眠时间 或 直接使用云主机就能保证长时间链接

- Q：我的代码会被上传吗 ？

A：不会。Happy 仅通过中转站传递加密后的“二进制块”，它不存储、也无法读取你的源代码

- Q：运行 `happy` 报错怎么办 ？

A：检查是否已全局安装了 `claude-code`。如果是权限问题，尝试在命令前加 `sudo`（Mac）或 以管理员身份运行（Win）

## 二、使用 Happy Coder 前的准备工作

本教程以 Windows 系统为主作为基础环境（为照顾到大多数同学）当然 Mac / Linux 也类似 不用担心。

### 1、环境支持

确保你的电脑满足以下条件：

- 安装了 Node.js（建议版本 18 或更高）
- 安装了 Claude Code（或其他支持的 CLI 工具）
- 有一台智能手机（用于安装 App）
- 安装 Git （非必须，主要用于项目开发 与 Happy Coder 无关）

### 1.1、Node.js 安装

![图片展示的是Node.js的下载页面，适用于Windows系统。页面上方有“获取适用于”下拉框，可选择操作系统，当前选中Windows。下方有“且使用”下拉框，可选择Docker和npm，当前选中Docker。页面中间有代码示例，介绍如何在Docker中安装Node.js。底部有“Windows安装程序(msi)”和“独立文件(zip)”下载按钮。图片下方有红色箭头和文字提示，建议根据系统选择不同版本下载，下一步安装即可。](../../assets/XP5tbwW1Nob6DWxuC6McuEOdnVf.webp)

执行以下命令来验证版本

```Plain Text
node -v# 终端输出类似 v24.11.1 版本号，说明安装成功
```

### 1.2、Git 安装

在使用 Git 前我们得需要先安装 Git，Git 目前支持 Linux/Unix、Solaris、Mac 和 Windows 平台上运行。

- Git 各系统安装包下载地址：[https://git-scm.com/install/windows](https://git-scm.com/install/windows)
- 完成安装之后，就可以使用命令行的 git 工具（已经自带了 ssh 客户端）了，另外还有一个图形界面的 Git 项目管理工具
- 在开始菜单里找到`Git -> Git Bash`，会弹出 Git 命令窗口，你可以在该窗口进行 Git 操作

![图片展示的是Git官方网站上“Install”页面，页面左侧有导航栏，右侧是安装指南。关键信息是“Windows”“macOS”“Linux”“Build from Source”四个安装选项，其中“Windows”选项被红色框突出显示。页面还提供了Windows系统下Git的下载链接，标注为最新版本2.52.0，发布于2025年11月17日，以及其它Git for Windows下载选项。该图片与文档中“Git各系统安装包下载地址”上下文相关，直观呈现了Git安装包的下载位置。](../../assets/Rezvbl8lNoQ0k6xNXWRcvtoMnnY.webp)

执行以下命令来验证版本

```Plain Text
git -v# 终端输出类似 git version 2.52.0.windows.1 版本号，说明安装成功
```

### 1.3、Claude Code 安装

【此步骤在 Windows PowerShell】卸载已安装的 Claude Code（未安装请跳过）

```Plain Text
npm uninstall -g @anthropic-ai/claude-code
```

【此步骤在 Windows PowerShell】安装官方原版包，详细查阅 [Claude Code 官方文档](https://code.claude.com/docs/en/quickstart)

```Plain Text
# 全局安装 Claude Codenpm install -g @anthropic-ai/claude-code
```

启动 Claude Code，终端输入 `claude` 指令，回车

![图片展示了在Claude Code终端中输入`claude`指令后的界面。界面上方显示Claude Code版本信息，包括版本号、API版本号及API使用计费信息。下方有“Welcome to Opus 4.5”提示，以及两条指令提示，分别是“try 'write a test for <filepath>’”和“? for shortcuts”。该图片与文档中“1.3、Claude Code安装”步骤相关，用于说明启动Claude Code后终端输入`claude`指令并回车后的显示效果。](../../assets/KpHHbBPKPojYX8xV7hDcumxGnzf.webp)

> 注：文件夹地址栏输“cmd”进入命令行的方式使用 Claude code，更方便，更便捷

### 1.4、模型获取

国内模型用到最多的几大模型服务商

<sheet sheet-id="4u9iRD" token="Lh3RspZd6h80jMtQsbBcLT7jnD4"></sheet>

国际模型用到最多的几大模型服务商

<sheet sheet-id="YMwhpr" token="Lh3RspZd6h80jMtQsbBcLT7jnD4"></sheet>

### 1.5、一定要购买模型的 API 服务吗

- 注：Happy Coder 本身是免费开源的。不需要任何费用 ！
- 但它调用的 Claude Code 、Gemini、CodeX 还是会消耗你原本在 模型厂商的 Token 额度 或 费用，所以必须购买模型服务才能使用
- Happy Coder 官方支持 Claude Code（默认）、Gemini、CodeX 这几个 CLI 终端
- 如：常用的 Claude Code 中也可以接入国产模型（GLM、Qwen、DeepSeek、Kimi、MiniMax 等）

## 三、Happy Coder 用法

深入浅出 Happy CLI 安装、授权登录、在浏览器端使用 Happy Coder 操作 Claude Code 终端、在 手机 App 端连接 Claude Code 终端，包括任意终端都可以任意接管。

### 1、在电脑上安装 Happy CLI

- 你需要在运行代码的电脑（或服务器）上安装 Happy Coder 的命令行工具
- 安装工具： 确保你已安装 Node.js 18 或更高版本

打开你常用的终端（Terminal 或 PowerShell），输入以下命令：

```Plain Text
npm install -g happy-coder
```

### 2、启动 Happy Coder（默认启动 Claude Code）

在终端输入

```Plain Text
happy# 或happy claude
```

以 Windows 为例

![图片展示了在Windows PowerShell终端中运行`happy claude`指令的界面。终端显示当前路径为D:\\web\\ai-knowledge\\anywhere，输入指令后，终端右侧有红色箭头指向“happy claude”指令。该图片对应文档中“启动Happy Coder（默认启动Claude Code）”部分，用于说明在终端输入`happy claude`指令后，选择`Web Browser`时的界面情况，是Happy Coder用法步骤中的一个示例展示。](../../assets/Yz22bnVmZotwEExtRFkcmpIMn2b.webp)

运行 `happy claude` 指令后，选择什么终端进行身份验证（Mobile App 或 Web Browser）

![图片展示的是在Windows PowerShell终端中，Happy Coder命令行工具启动时的认证界面。界面上方显示“管理员: Windows PowerShell”。下方提示“你希望如何进行认证？”，并列出两个选项：1. Mobile App（移动应用）和2. Web Browser（网页浏览器），还说明可用箭头或1-2选择，按Enter确认。该图片与文档中“启动Happy Coder（默认启动Claude Code）”部分相关，用于说明在终端输入`happy claude`指令后，选择Web Browser时的认证界面情况。](../../assets/Eq5AbyvRBoNL5ixRaJoc3dKRnSe.webp)

注：

- 选项 1：Mobile App 移动应用，用于手机端连接 电脑端的 Happy Coder 命令行终端
- 选项 2：Web Browser 网页浏览器，用于在浏览器网页中连接 Happy Coder 命令行终端

### 3、选择 Web Browser 网页浏览器

选择 Web Browser，即可在浏览器网页中使用 Claude Code

- 创建账户，完成授权
- 开启会话，即可完成在浏览器网页中使用 Claude Code 的一切

在终端输入 `happy claude` 指令回车后，选择 `Web Browser`

![图片展示的是在Windows PowerShell终端中，Happy Coder命令行工具启动时的认证界面。界面上方显示“管理员: Windows PowerShell”。下方提示“你希望以何种方式认证？”，并给出两个选项：1. Mobile App和2. Web Browser，当前选中的是Web Browser。界面底部提示“使用箭头或1 - 2选择，Enter确认”。该图片与文档中“选择Web Browser网页浏览器”部分内容对应，直观呈现了选择Web Browser进行身份验证时的终端界面情况。](../../assets/KAXcbyW0KoLEZtxlAa5crmIknnd.webp)

当选择 `Web Browser` 后，会自动跳转弹出浏览器窗口，如下图

![图片展示了在电脑上安装Happy CLI后，选择Web Browser网页浏览器启动Happy Coder时的界面。左侧为浏览器窗口，显示“连接终端”页面，有“接受连接”和“拒绝”按钮，下方有公钥和加密信息。右侧为终端窗口，显示Web Authentication相关指令及等待授权信息。该图片与文档中“选择Web Browser，即可在浏览器网页中使用Claude Code”内容对应，直观呈现了选择Web Browser后终端和浏览器的交互界面情况。](../../assets/NWb1b5plooEiPlxy0wic2X6Tn0b.webp)

### 3.1、第一次接受连接会失败

第一次点击 “接受连接” 可能会连接终端失败，不过不要慌 ！

![图片展示了在浏览器网页中使用Claude Code时，第一次点击“接受连接”可能连接终端失败的情况。左侧浏览器窗口显示“连接终端”页面，有“接受连接”和“拒绝”按钮，下方弹出“错误”框，提示“连接终端失败”。右侧Windows PowerShell窗口显示“Web Authentication”内容，提示正在打开浏览器并等待认证。该图片与文档中“第一次接受连接会失败”内容对应，直观呈现了失败场景，帮助用户了解并解决此问题。](../../assets/SeFSb1aowok2HPxJzmhcGoSqnNb.webp)

只需要打开 Happy Coder 的官网 [https://happy.engineering](https://happy.engineering/) 点击 “Launch Web App” （启动 Web 应用）

![图片展示了在浏览器网页中使用Claude Code的操作界面。左侧为Happy Coder官网页面，有“Launch Web App”按钮，下方提示“Hands - free control with voice agent - not just dictation”等信息。右侧是Windows PowerShell终端界面，显示“Web Authentication”内容，提示浏览器已打开，正在等待身份验证。该图片与文档中“选择Web Browser，即可在浏览器网页中使用Claude Code”部分对应，直观呈现了在浏览器网页中使用Claude Code时的界面情况。](../../assets/BcwPbVqt8oWw1kxdVBycg8UEnAe.webp)

### 3.2、创建账户

点击 “Launch Web App” 按钮后会跳转 应用登录页面，先创建账户

![该图片左侧是Happy Coder的网页登录界面，显示“HAPPY”字样、“Codex和Claude Code移动客户端”的说明，以及“使用移动应用登录”按钮，页面下方配有红色箭头和文字标注“点击‘创建账户’”，指向对应按钮区域。图片右侧是Windows PowerShell终端界面，正在进行Web身份验证，界面显示“Opening your browser..”“Waiting for authentication...”等内容，要求在浏览器窗口完成验证，或在浏览器未打开时复制对应链接进行操作。该图片对应文档中创建账户的步骤，展示了操作的起始页面与配套的验证终端界面。](../../assets/VIs0bqYgNoEDKTx1tnfcFCLrnXV.webp)

点击 “创建账户” 后，会进入 “Web Browser” （网页浏览器）模式，会显示终端连接成功

![图片展示的是Happy - Claude Code Mobile应用界面。界面上方显示“Happy - Claude Code Mobile”等信息。中间区域提示“在浏览器中，显示成功连接终端”，并有“启动新会话”按钮。下方显示“No active sessions”，提示“Open a new terminal on your computer to start session”，并有“启动新会话”按钮。图片与上下文关系紧密，直观呈现了在浏览器中连接终端后的界面状态及操作提示，为后续开启会话等操作提供指引。](../../assets/K7EPbZk57o2mE8xAvbzc2XHVnMc.webp)

点击 “启动新会话” 后，在文本框中输入 “你好” 测试，错误提示 “选择一台设备以启动会话”

![图片展示的是Happy - Claude Code Mobile应用界面。左侧显示“Happy”状态为“已连接”，并有“启动新会话”按钮。右侧是“启动新会话”页面，提示“请选择一台设备以启动会话”，下方有“确定”按钮。页面底部有“你好”和“Claude”选项。图片与上下文关系为：在文档中介绍Happy Coder用法时，提到点击“启动新会话”后，在文本框中输入“你好”测试，会显示此界面，且有红色箭头指向“确定”按钮，提示需重新选择一台设备以启动会话。](../../assets/MTM6b783zoz7WSx2rAecOzfcnbb.webp)

再返回浏览器 “连接终端页面”，右键选择 “重新加载” 刷新一次当前页面，再次点击 “连接终端” 按钮

![这张图对应文档中刷新浏览器页面的操作步骤，画面左侧是应用的“连接终端”页面，右侧是网页右键唤出的菜单，菜单中红色框标注了“重新加载”选项，对应上下文里要求在返回浏览器的连接终端页面后，右键选择该选项刷新页面再点击“连接终端”按钮的操作，页面还同步显示了Web Authentication相关的终端连接提示内容，用于辅助完成终端连接成功的前置刷新步骤。](../../assets/BgpKbdY1foHQgExQN8hcpVi3njc.webp)

### 3.2、终端连接成功

刷新浏览器页面后，重新点击 “接受连接” 按钮，显示 “终端连接成功”，终端也发生了变化

![图片展示了Happy Coder终端连接成功后的界面。左侧为Happy Coder登录页面，显示“连接终端”按钮，右键点击后弹出“终端连接成功”提示框。右侧是Claude Code终端界面，显示“欢迎回来！”，并有“API Key”和“Billing”信息，下方有“/model to try Opus 4.5”指令及“? for shortcuts”提示。该图片与上下文紧密相关，直观呈现了终端连接成功后，Happy Coder与Claude Code的交互界面情况。](../../assets/XRZubaNXco0aSrxQXIhc5Uconwc.webp)

当点击 “确定按钮” 后，再次点击左侧对话列表中的，当前终端目录就可以进入对话模式

![图片展示了Happy - Claude Code Mobile应用界面。左侧对话列表中显示“D:\\web\\ai-knowledge\\anywhere”路径，右上角有“连接成功”标识。右侧终端显示“D:\\web\\ai-knowledge\\anywhere”路径。画面右上角有红色箭头指向该路径，旁边文字说明“点击该对话队列，即可进入对话模式”。该图片与文档中“3.2、终端连接成功”部分内容对应，直观呈现了终端连接成功后界面状态及操作指引。](../../assets/SBn9bHlBioG0eExj7jWcnCYmnbh.webp)

### 3.3、开启会话，发送指令即可在浏览器中随意使用 Claude Code

点击左侧列表的当前对话后，页面即进入对话模式，同时终端也会实时同步

![图片展示了Happy Coder终端连接成功后的界面。左侧是网页端，显示“连接终端成功”，并有“启动新会话”按钮。右侧是终端界面，显示“Remote Mode - Claude Messages”，有“Starting new Claude session...”等信息，下方有Claude模型的相关内容。终端界面中还出现“Press space to switch to local mode”提示。图片与上下文关系紧密，直观呈现了终端连接成功后的状态，辅助说明了在浏览器中随意使用Claude Code的操作流程。](../../assets/GExDbvgj7odbv7xPXbicgMcfnDd.webp)

接下来就跟之前在 Claude Code 终端中开发项目一样，就不用那个黑窗口终端了（记住：终端不能关闭）

![图片展示了Happy Coder终端连接成功后的界面。左侧为Happy Coder应用界面，显示“Python 鸡兔同笼算法”内容，下方有代码实现。右侧是Claude Code终端界面，显示“Remote Mode - Claude Messages”，有Claude助手与用户对话记录，如助手询问是否需要更改聊天主题等。底部有“启动新会话”按钮。该图与上下文关系紧密，直观呈现了终端连接成功后，用户在Happy Coder应用中进行代码开发及与Claude助手交流的场景。](../../assets/Qhlab3XnaoBJHdxjAxBcicbcn5b.webp)

当我们在终端按下 `Ctrl + C` 时，happy claude 就会退出会话，同时浏览器网页端也会退出会话

![图片展示了Happy Coder终端连接成功后的界面。左侧为代码编辑区域，显示Python鸡兔同笼算法代码。中间是代码运行结果，输出鸡兔数量。下方有运行测试代码、解释算法原理、写入文件保存等选项。右侧是终端界面，显示“Exiting...”字样，下方有PS提示符及代码路径。图片与上下文关系紧密，直观呈现了终端连接成功后在浏览器和终端的显示情况，辅助说明了在浏览器中随意使用Claude Code的操作体验。](../../assets/D3Pwbgaryo5kmXxCq5Wci8tfnws.webp)

再次连接，只需要在终端输入 `happy claude` 指令，浏览器端就会自动连接开启会话，终端也会自动进入 Claude Code 开启会话，无需再做任何验证。

![该图片展示了Happy Coder工具链的操作界面，分为左右两部分：左侧是账户选择区域，红框标注了名为“D:\\web\\lai-knowledge\\anywhere”的账户，并有红色箭头标注“重新开启新的连接”，下方是名为“Python 鸡兔同笼算法”的项目列表，底部设有“启动新会话”按钮；右侧是浏览器端的Claude Code界面，顶部提示“Welcome back!”，标注“输入指令，就能启动 Claude Code”，红框内有相关使用说明，界面还显示了终端状态和调试信息，整体呈现了使用Happy Coder连接Claude Code工具的操作场景。](../../assets/PJQUb8dFQoGpgpx6JEAc3h7bnac.webp)

> 现在，就可以继续在浏览器中使用 Claude Code 了

### 3.4、随时可接管

- 当浏览器处于会话状态，Claude Code 终端默认会是锁定（观察模式）状态（可看到生成内容与浏览器是实时同步的）
- 当需要在命令行终端人工接管时，光标在终端按下任意键即可接管，在终端即可再次输入指令
- 同时，在浏览器的对话框中继续输入指令发送后，浏览器端继续接管回来。则 Claude Code 终端继续回到锁定（观察模式）状态

### 4、选择 Mobile app 移动应用

如果你之前连接过其他终端（如：浏览器端），此时需要先退出登录后，才能再次进入移动端的连接

```Plain Text
# Happy coder 退出登录happy auth logout
```

输入指令后，终端提示 “您需要重新认证才能再次使用 Happy，您确定要注销吗？(y/N)”

![图片展示的是Windows PowerShell终端界面，显示了Claude Code v2.1.15的相关信息。界面中突出显示了“happy auth logout”指令，下方有黄色箭头指向的黄色文字提示“这将使你退出Happy”，并询问“你确定要退出吗？(y/N)”，用户输入“y”确认。该图片与文档中“随时可接管”部分上下文对应，直观呈现了在终端输入指令退出Happy的操作界面及提示信息。](../../assets/SgVZbQuroo1ElIx2FU8cSimwnJh.webp)

选择 "y" ，确认退出登录

![图片展示的是Windows PowerShell终端界面，显示了Claude Code v2.1.15欢迎信息及操作提示。下方有“Are you sure you want to log out? (y/N)”的确认提示，箭头指向“y”选项，表明用户选择“y”以确认退出登录。终端还提示“Successfully logged out”，并建议运行“happy auth login”重新认证。该图片与文档中“随时可接管”部分上下文对应，直观呈现了退出登录操作后的终端反馈情况。](../../assets/A7PmbAM7Uo2UpJx73LEcGDY1nEx.webp)

退出登录后，终端再次输入启动 Happy Coder 指令

```Plain Text
happy claude
```

在终端输入 `happy claude` 指令

![图片展示了在Windows PowerShell终端中输入指令的操作界面。终端显示当前路径为D:\\web\\ai-knowledge\\anywhere>，并有红色箭头指向终端输入处，提示输入“happy claude”指令。该图片与文档中“随时可接管”部分上下文相关，对应在终端输入启动Happy Coder指令的操作步骤，直观呈现了输入指令的场景。](../../assets/TvTcbHiJrog4XjxN3M8cuMn2n4b.webp)

运行 `happy claude` 指令后，选择 Mobile App 终端进行身份验证，回车确认

![图片展示的是终端界面，提示用户选择身份验证方式。界面上方显示“管理员: Windows PowerShell”。下方文字询问用户如何进行身份验证，选项为1. Mobile App和2. Web Browser，箭头指向“1. Mobile App”选项。下方提示使用箭头或1-2选择，Enter确认。该图片与文档中“随时可接管”部分的“选择”步骤相关，对应选择“Mobile App”后生成移动端认证二维码和URL地址进行身份验证的环节。](../../assets/CjPbbowWWoeyRjxAwO5c0XcZnQf.webp)

选择 ”Mobile App“ 后，会生成移动端认证二维码 和 URL 地址，进行身份验证

- 使用 Happy 手机端 App 扫描二维码
- 或 手动输入 URL 进行身份验证

![图片展示的是Happy Coder终端身份验证界面。界面上方显示“Claude Code v2.1.15”，中间有“Mobile Authentication”字样，提示使用Happy手机端App扫描下方二维码进行身份验证，或手动输入URL进行验证。下方有一个二维码，底部写着“Waiting for authentication.”。该图片与文档中“随时可接管”部分的“选择”“Mobile App”后生成移动端认证二维码和URL地址，进行身份验证的内容相关，直观呈现了身份验证操作的界面。](../../assets/PiXmbZkLSo9Zq4xDNpLcSdDdndf.webp)

### 4.1、 安装 Happy App

- 安卓端：[Happy Coder](https://play.google.com/store/apps/details?id=com.ex3ndr.happy) Google Play 下载
- IOS 端：[Happy Coder](https://apps.apple.com/us/app/happy-codex-claude-code-app/id6748571505) Apple App Store 下载

> 安装成功后，直接打开 Happy App 不需要注册登录

![图片展示的是Happy Coder iOS端连接电脑终端后的界面。界面上方显示“终端 已连接”，中间有“准备开始编程？”字样，下方列出安装Happy CLI、运行它、扫描二维码等步骤，底部有“打开相机”和“手动输入URL”两个按钮。该图片与文档中“通过App连接电脑终端”部分内容对应，直观呈现了连接成功后的界面状态及操作指引。](../../assets/OIwIbw7UdoulKXxEmM0c2Cs5n3g.webp)

### 4.2、通过 App 连接电脑终端

- 点击 App 中 “打开相机” 按钮，扫描终端的二维码
- 点击手动输入 URL，复制终端中 “Or manually enter this URL” 后的连接地址，手动输入

![图片展示的是Happy Coder iOS端连接电脑终端后的界面。界面上方显示网址“D:web\\ai-knowledge\\anywhere”，右上角有紫色图标。中间部分显示“DESKTOP - 8539920”及网址，下方提示“No messages yet Created 4分钟前”。底部有“输入消息...”输入框，以及设置、信息、麦克风图标。该图片与文档中“通过App连接电脑终端”内容相关，直观呈现了连接后的界面状态。](../../assets/Sogdb4Jf7oI58px6DnQcp1I2nPn.webp)

### 4.3、开启 Claude Code 和 Happy App 实时会话

- 在手机端 Happy App 中可以文字输入
- 同时，也可以语音输入
- 移动端 和 电脑端 无需同一网络，随时随地都可以保持实时会话

![图片展示了移动端Happy App与Claude Code的实时会话界面。左侧显示用户询问“现在北京时间几点了”，右侧显示Claude Code回复“根据系统信息，今天的日期是2026年1月26日，但我无法获取当前的实时时间。我只知道日期，不知具体时刻。你可以查看电脑或手机上的时间，或者告诉我你想做什么，我来帮你”。右侧还呈现了“Python 鸡兔同笼算法”的代码示例。该图片与上下文紧密相关，直观呈现了移动端发出指令后，实时同步到电脑端Claude Code完成会话的情况。](../../assets/VWMubWBgQo8iDmxRKiecXgPtnWh.webp)

当用户在移动端发出指令后，会实时同步到电脑端的 Claude Code 完成与模型的会话

![图片展示的是移动端Happy App与电脑端Claude Code实时会话的界面。移动端Happy App中输入指令“免同笔画经典的数学问题：已知头数和脚数，求鸡和兔各有多少只。”后，电脑端Claude Code显示“Successfully changed chat title to: “Python 鸡兔同笼算法””，并给出相关数学问题的解答。该图片直观呈现了移动端发出指令后，实时同步到电脑端完成与模型会话的过程，与上下文介绍的移动端和电脑端实时会话功能相契合。](../../assets/MPytbKKW1oNmzRxgtDbcVjVrnvg.webp)

> 此时，就可以根据自己的需求在手机上通过 Happy App 发出指令，完成自己的任何任务

### 4.4、随时可接管

- 当你回到桌前，不需要在手机上点退出
- 只需敲击电脑键盘的任意键控制权会瞬间从手机跳回电脑终端，手机端自动进入“观察模式”
- 同时，控制权要再次回到手机端，只需要在 Happy App 的对话框输入指令即可，电脑终端再次回到“观察模式”

## 四、Happy Coder 常用命令行

Happy Coder 常用的命令不多，梳理了 主要命令、实用命令、相关子命令 等 用到时随时查阅

### 1、主要命令（启动会话）

<sheet sheet-id="i5sRax" token="Lh3RspZd6h80jMtQsbBcLT7jnD4"></sheet>

### 2、实用命令

<sheet sheet-id="XeJ1ZZ" token="Lh3RspZd6h80jMtQsbBcLT7jnD4"></sheet>

### 3、连接子命令

<sheet sheet-id="bC7yob" token="Lh3RspZd6h80jMtQsbBcLT7jnD4"></sheet>

### 4、Gemini 子命令速查表

<sheet sheet-id="Lg1SoE" token="Lh3RspZd6h80jMtQsbBcLT7jnD4"></sheet>

Gemini 最新模型建议（2026年 2月版）目前 Gemini 已经全面进化到 3.0 时代。如果你在使用 Happy Coder，建议根据任务复杂度选择以下模型：

<sheet sheet-id="29aDi6" token="Lh3RspZd6h80jMtQsbBcLT7jnD4"></sheet>

相关操作命令

```Plain Text
# 1. 切换到性能最强的 3 Pro (推荐用于复杂项目)happy gemini model set gemini-3-pro# 或者切换到速度最快的 3 Flash (推荐日常使用)happy gemini model set gemini-3-flash# 2. 验证设置是否成功happy gemini model get# 3. 开启 AI 编程会话happy gemini
```

## 五、在云端开发，使用 Happy Coder 随时随地 AI 编程

我们如果希望可随时随地通过桌面客户端、移动端或小程序等连接使用。

不受本地设备限制，满足随时开启办公、AI 开发、设计、游戏的需求。可随时切换不同规格配置的电脑，按需使用，弹性灵活的升级 和 释放。就可以选择 云主机 或 云电脑。

> 本次我们选择使用门槛最低的功能最强大的 “阿里无影云电脑 + Happy Coder” 来实现在云端实现随时随地 AI 编程

![图片展示了无影云电脑个人版的相关信息。其面向个人和家庭，是超上云电脑，可随时随地通过桌面客户端、移动端或小程序等连接使用，不受本地设备限制，满足办公、AI开发等需求，可随时切换不同规格电脑。图片中还提到热门商品低至2.1折，更有RTX 5880 GPU云电脑限时特惠。下方有“立即购买”“个人版产品文档”“客户端下载”“免费试用”“无影3步接入Moltbot”等操作选项。该图片与上下文介绍的云电脑概念及使用场景等内容相呼应，直观呈现了云电脑的特性及购买、使用途径。](../../assets/QAr8bxxkCo0yJ8xPYJ1cm4FEnkg.webp)

### 1、云电脑是什么

- 你再也看不到主机箱了，云电脑的核心部件都跑在阿里云上，你只需要准备显示屏和键鼠就行
- 正因为核心部件都在云上，所以你可以随时升降电脑配置、随地跨设备使用云电脑
- 并且只有开机期间才需要付费

![图片展示了云电脑的架构。左侧“阿里云”部分，有CPU、内存、硬盘、显卡图标，代表计算和存储资源。中间“无影客户端”部分，有Windows、iOS、Android、Mac、Linux图标，表示可运行的操作系统。右侧“你的现场”部分，有显示器、键盘、鼠标图标，代表输入输出设备。该图与上下文介绍的云电脑核心部件在阿里云上，只需显示屏和键鼠即可使用的内容相契合，直观呈现了云电脑的架构组成。](../../assets/Mw89bf30fo1U7OxIXDfcueG6ndg.webp)

### 2、云电脑的使用场景

- \*\*AI 办公 与 AI 开发：\*\*AI 模型随时接入辅助日常办公，多环境多系统，适用与AI开发
- \*\*云上设计 / 编程：\*\*可随时升降配置，实时感受高配电脑的丝滑设计体验
- AI 领域尝鲜：AI 领域发展非常迅速，几乎每天都会有新的工具
- \*\*教培学习：\*\*教学电脑内容一键共享，省去软件文件下载、配置时间
- \*\*电竞娱乐：\*\*云游戏一键开启畅玩《黑神话：悟空》《永劫无间》等超多云游戏
- \*\*出差办公：\*\*出差无需携带笨重打电脑平板、手机等随时变为办公电脑
- \*\*低配机、MacBook、手机打高端游戏：\*\*低配机随时复活变高配，MacBook、手机也畅玩 3A 大作游戏

![图片展示了云电脑的多种使用场景。左上角是AI办公与AI开发，显示AI模型辅助办公；右上角是云上设计/编程，呈现高配电脑设计体验；右中是教培学习，有家庭场景；左下是电竞娱乐，展示多台电脑；右下是出差办公，有办公场景；左下角是低配机、MacBook、手机打高端游戏，有游戏画面。这些场景与文档中介绍的云电脑使用场景相呼应，直观呈现其在不同领域的应用。](../../assets/L7D4bf37yoIm1hxAMbvcPMD1nhd.webp)

### 3、云电脑有什么优势

深入浅出从三个方面解读云电脑的优势：突破性能瓶颈、拓展设备功能、跨越平台限制

### 3.1、突破性能瓶颈

通过无影客户端，低配置的传统电脑也能运行大型软件 或 游戏，包括 编程 都可以。

> 在编程开发、AI 大模型部署 等，都可随时升级提高配置，以满足实际需求

![图片展示了一台老式电脑，配有显示器、键盘和鼠标，显示器上显示着3D建模软件界面。图片上方文字为“突破性能瓶颈”，下方文字说明通过无影客户端，低配置的传统电脑也能运行大型软件或游戏。该图片与上下文紧密相关，直观呈现了无影客户端能突破传统电脑性能瓶颈，让低配置电脑运行大型软件或游戏的实际效果，与文档中介绍无影客户端功能的内容相契合。](../../assets/U5neb1htno5nZxxJn8LcFJV3nZc.webp)

### 3.2、拓展设备功能

主打休闲娱乐的 Pad 类设备，只要装上无影云电脑客户端，也能立刻化身为办公利器，工作休闲两不误。

> 有没有发现 ？出门再也不用背电脑了！就连电视机，也可以秒变电脑。

![图片展示了一台平板电脑，其屏幕部分被拉出，露出键盘，标题为“拓展设备功能”。文字内容提到，主打休闲娱乐的Pad类设备，装上无影云电脑客户端后，可立刻化身办公利器，工作休闲两不误，出门不用背电脑，就连电视机也能秒变电脑。该图片与上下文紧密相关，直观呈现了无影云电脑客户端可拓展设备功能，让平板等设备具备办公能力，契合文档中介绍云电脑在办公场景应用的内容。](../../assets/IsO3bsWF3osBDQx0ZA2clDwJnTf.webp)

### 3.3、跨越平台限制

对于仅支持限定平台的软件或游戏，云电脑可以帮你跨越这一限制。不用捣鼓麻烦的双系统 或 虚拟机，也能在 Mac 上轻松玩 3A 游戏 ！

> 包括编程开发，需要用到 Linux 系统、Windows 等多平台测试开发时，随时切换省时省力

![图片展示了一台Mac电脑，屏幕上显示游戏《侠客风云传》的宣传图。上方文字为“跨越平台限制”，下方文字说明对于仅支持限定平台的软件或游戏，云电脑能帮你跨越这一限制，不用搞双系统或虚拟机，也能在Mac上轻松玩3A游戏。此图与上下文紧密相关，上下文在介绍云电脑功能时，强调其能突破平台限制，让Mac用户在无需复杂操作的情况下，轻松玩3A游戏。](../../assets/FDj1b9clvo3FyhxHCbBcmqjinGc.webp)

### 4、云电脑怎么用

只需安装 并 登录无影客户端，就能在客户端内一键启动云电脑。

- 电脑端：支持 Windows 客户端、macOS 客户端
- Web 端：在 Chrome、Firefox 等浏览器中支持打开 Web 端进 行登录
- 移动端：支持 iOS 端、Android 端

> 无影云电脑客户端下载地址：[https://www.aliyun.com/product/wuying/download](https://www.aliyun.com/product/wuying/download)

### 4.1、安装无影客户端（电脑端）

- 请根据您的本地设备类型和操作系统版本，下载对应的客户端版本；
- 安装成功后，即可通过客户端随时随地访问无影服务
- 推荐使用阿里系账号扫码登录即可

![图片展示的是无影云电脑的安装界面，提示欢迎使用无影云电脑，并请用户选择想要体验的版本。界面中有两个版本选项，左侧为企业版&商业版，适用于企业组织、IT管理员等；右侧为个人版，面向个人，下单后即可开通使用。右侧个人版被红色箭头突出显示，旁边有文字说明“选择个人版”。下方有一个蓝色的“>”按钮。该图片与文档中安装无影客户端（电脑端）的上下文相关，是选择云电脑版本的界面展示。](../../assets/RtWDb3H6Ko32IxxsdW6c7V1pnag.webp)

选择个人版，使用支付宝登录

![图片展示的是无影云电脑个人版登录界面。界面上方有“无影云电脑”标题及“企业版 & 商业版”“个人版”选项。中间部分有“个人版使用指南”及“立即查看”按钮，下方是二维码，可使用“无影/支付宝/微信扫码”登录。右上角有“...”图标。该图片与文档中“选择个人版，使用支付宝登录”内容相关，是个人版登录操作的展示界面。](../../assets/VhE7bsxL7obyGjxyWuNckeeFnjc.webp)

新用户第一次注册，可免费试用一个月（学习使用完全够用）

![图片展示的是无影云电脑客户端界面。画面中突出显示“新用户第一次注册不用购买！直接免费试用即可”的文字，下方有“免费试用”按钮，试用时间为200核时。此外，还有“立即参与”“极速部署OpenClaw”等按钮，以及“云电脑列表”区域。该图片与文档中“新用户第一次注册，可免费试用一个月（学习使用完全够用）”的内容相呼应，直观呈现了新用户免费试用的入口。](../../assets/B7GnbeBoFoAv2Wxf8LucDZqWnNd.webp)

确认领取并下单

- 黄金款：系统盘 60G + 数据盘 40 G + 公网带宽 10 Mbps + 40 核时算力（免费赠送一个月、到期续费 9.9元/月）
- 240 核时算力 （免费 1年有效期）

![图片展示的是Happy Coder无影云电脑的确认领取并下单页面。左侧为黄金款套餐，包含系统盘60GB、数据盘40GB、公网带宽10Mbps、40核时算力，月租4.90元，可免费试用一个月。右侧是200核时算力套餐，有效期1年，月租0元。页面底部有“我已阅读并同意（无影云电脑自动续费服务协议）”等勾选框，以及“立即下单”橙色按钮，按钮旁有红色箭头指向。该图片与上下文介绍的无影云电脑下单流程相关，是下单前的确认页面。](../../assets/JcK7bQe6Vo2BLvxItXvcSN9gnGg.webp)

设置云电脑基础信息

- 云电脑名称：自定义一个名称（类似本地电脑的名称）
- 常用地：就近原则（选择距离自己城市近的节点，理论上速度更快）

![图片展示的是无影云电脑基础信息设置界面。界面上方提示“给云电脑取一个名称”，并有“云电脑名称”输入框，示例名称为“icoding”。下方有“常用地”选项，可选择华北、华东、华南等地区，当前选中“华北地区”。右下角有“取消”和“确定”按钮。该图片与上下文紧密相关，是用户在无影客户端安装成功后，选择个人版并使用支付宝登录后，进行云电脑基础信息设置时的界面呈现，帮助用户完成云电脑名称和常用地的选择。](../../assets/FQYAbzkwko5RBTxlJ6BcLQqinAb.webp)

点击立即下单即可

![图片展示的是Happy Coder无影云电脑的确认领取并下单页面。页面中显示了黄金款和200核时算力两种套餐，分别有系统盘、数据盘、公网带宽及算力包等信息。其中，200核时算力套餐被红色框线突出显示。下方有“点击‘立即下单’即可”的提示框，内有“取消”和“立即下单”两个按钮。页面底部有勾选框，提示用户已阅读并同意相关协议，以及显示本次应付金额为0.00元，右下角有“立即下单”按钮。该图片与上下文介绍的无影云电脑下单流程相关，直观呈现了下单操作界面。](../../assets/HIUPbEFRDoozGFxAPLFc8WY8nsh.webp)

下单成功后，扫描开通免密支付

> 注：自动续费可以去支付宝取消即可。不影响新注册免费用政策，后续不用也不会继续收费，不用担心

[https://www.vibevibe.cn/assets/image-20260203235745450.BSAB05b8.png](https://www.vibevibe.cn/assets/image-20260203235745450.BSAB05b8.png)

支付宝扫码成功后，点击 “已完成开通并授权扣款” 按钮

![图片展示的是无影云电脑客户端的订购成功页面。页面上方显示“确认领取并下单”，下方有“黄金款”套餐信息，包括系统盘、数据盘、总存储、公司带宽等配置。中间弹出“已签约”窗口，显示“已签约完成”及绿色对勾标识。下方有“已签约开通并领取回家”蓝色按钮。页面底部有勾选框，同意相关协议，右下角有“立即下单”橙色按钮。该图片与上文“支付宝扫码成功后，点击‘已完成开通并授权扣款’按钮，进入订购成功页面”内容对应，直观呈现了订购成功后的页面情况。](../../assets/K6SibGXIkoCk3jxhQTKc89dunIc.webp)

进入订购成功页面

![图片展示的是无影云电脑客户端的订购成功页面。页面上方显示“订购成功”，并有“返回商城”和“查看订单”按钮。下方介绍云电脑套餐及无影云电脑特点，如可无限升级配、快速生成分享内容、支持游玩2A热核游戏等。页面还设有相关链接，包括个人版产品简介、文档、快速入门等内容。该图片与文档中介绍在云端开发时安装无影客户端（电脑端）后进入订购成功页面的内容相关，直观呈现了订购成功后的页面样式。](../../assets/CanJbhiXOoGA8TxQAE5cvDMynCf.webp)

可关闭订购成功页面，进入无影云电脑客户端首页，直接点击 “连接” 按钮 即可进入云电脑

![图片展示的是无影云电脑客户端首页界面。上方有“无影”标识及“个人版”“退出登录”选项。中间部分宣传无需Mac mini，可极速部署OpenClaw。下方云电脑列表中，iCoding云电脑被红色框突出显示，其控制模式为4核，系统为Windows，CPU为i5，内存为8GB，存储为128GB，当前状态为运行中。右侧有红色箭头指向“连接”按钮，提示点击即可进入云电脑系统。](../../assets/Xb1rb4wibooFIux3rQnciJixnH1.webp)

第一次进入默认是 Windows 系统，所有操作跟本地电脑一模一样

![图片展示的是无影云电脑客户端首页的桌面界面。桌面上有多个图标，包括iCoding、iCoding AI、iCoding IDE、iCoding AI IDE、iCoding AI IDE - Python、iCoding AI IDE - Go、iCoding AI IDE - Java、iCoding AI IDE - C++、iCoding AI IDE - C#、iCoding AI IDE - Rust、iCoding AI IDE - TypeScript、iCoding AI IDE - PHP、iCoding AI IDE - Ruby、iCoding AI IDE - Node.js、iCoding AI IDE - TypeScript、iCoding AI IDE - PHP、iCoding AI IDE - Ruby、iCoding AI IDE - Node.js、iCoding AI IDE - TypeScript、iCoding AI IDE - PHP、iCoding AI IDE - Ruby、iCoding AI IDE - Node.js、iCoding AI IDE - TypeScript、iCoding AI IDE - PHP、iCoding AI IDE - Ruby、iCoding AI IDE - Node.js、iCoding AI IDE - TypeScript、iCoding AI IDE - PHP、iCoding AI IDE - Ruby、iCoding AI IDE - Node.js、iCoding AI IDE - TypeScript、iCoding AI IDE - PHP、iCoding AI IDE - Ruby、iCoding AI IDE - Node.js、iCoding AI IDE - TypeScript、iCoding AI IDE - PHP、iCoding AI IDE - Ruby、iCoding AI IDE - Node.js、iCoding AI IDE - TypeScript、iCoding AI IDE - PHP、iCoding AI IDE - Ruby、iCoding AI IDE - Node.js、iCoding AI IDE - TypeScript、iCoding AI IDE - PHP、iCoding AI IDE - Ruby、iCoding AI IDE - Node.js、iCoding AI IDE - TypeScript、iCoding AI IDE - PHP、iCoding AI IDE - Ruby、iCoding AI IDE - Node.js、iCoding AI IDE - TypeScript、iCoding AI IDE - PHP、iCoding AI IDE - Ruby、iCoding AI IDE - Node.js、iCoding AI IDE - TypeScript、iCoding AI IDE - PHP、iCoding AI IDE - Ruby、iCoding AI IDE - Node.js、iCoding AI IDE - TypeScript、iCoding AI IDE - PHP、iCoding AI IDE - Ruby、iCoding AI IDE - Node.js、iCoding AI IDE - TypeScript、iCoding AI IDE - PHP、iCoding AI IDE - Ruby、iCoding AI IDE - Node.js、iCoding AI IDE - TypeScript、iCoding AI IDE - PHP、iCoding AI IDE - Ruby、iCoding AI IDE -](../../assets/NcTebFXcIo7cqRxxCpIcmEJynqZ.webp)

注：

- 在云电脑中安装开发环境、开发工具等与本地电脑一模一样
- 同时，关于 AI 编程相关工具安装 和 模型配置 同理

### 4.2、无影云电脑切换操作系统

- 默认是 Windows 可随时切换 Linux 系统
- 也可随时切回 Windows 系统，方法同样

![图片展示了无影云电脑的系统切换操作界面。在“管理”选项下，点击“恢复/重置镜像”后，弹出窗口中，①选择“重置为其他系统镜像”，②点击“恢复成初始镜像”，③选择“Linux Ubuntu”版本，④选择“Linux Ubuntu 22.04”版本，⑤点“确定”即可。该图片与上下文紧密相关，是对文档中“无影云电脑切换操作系统”操作步骤的直观呈现，帮助用户更清晰地了解系统切换的具体操作流程。](../../assets/ATMfb2FwGow6uVxnHvIcHIhinie.webp)

确定后，再次确认即可切换操作系统

![这张图片展示的是无影云电脑工具的系统切换操作界面，界面中弹出了“恢复/重置镜像”的弹窗，弹窗内有“确定恢复初始数据？”的提示，下方有“取消”和“确定恢复初始数据”两个选项，右侧还有标注文字说明点击“确定恢复初始数据”按钮，即可切换为选定的系统。界面左侧呈现了无影云电脑的功能栏与云电脑列表，列表中显示了icoding相关的配置信息，界面顶部还有套餐、策略等功能标签页。](../../assets/NXDMbIr2DoGVn0xc3YwcxDTInVc.webp)

系统切换成功后，进入 Linux 系统

![图片展示了无影云电脑切换到Linux系统后的桌面界面。左上角显示“黄金款”，右上角有时间“Feb 4 21:01”。左侧有多个图标，包括浏览器、邮件、文件等。桌面背景为深色，带有蓝色和绿色的抽象图案。右下角有“Home”字样。该图片与文档中“4.2、无影云电脑切换操作系统”内容相关，用于说明系统切换成功后进入Linux系统时的界面情况。](../../assets/QKiPbdofPo2Pfex79NwcT5zenRg.webp)

### 4.3、安装无影客户端（移动端）

如果在移动设备上使用

- 通过应用商店搜索下载安装 无影云电脑 App（管理 和 操作云电脑）
- 通过支付宝扫码登录后，也可以通过支付宝小程序管理 无影云电脑（只能管理不能操作云电脑）

![图片展示了手机App端的无影云电脑界面。左侧显示“云资源 - 支付宝小程序”，有“无影Mac mini”“无影云电脑”“无影部署OpenClaw”等选项，下方有云电脑列表，如“黄金款”等，可选择“租用”“电源”“操作”“组件”等功能。中间界面显示“云电脑 - 云游戏”，有“核时算力322.0”“订购”等信息，下方是“云电脑列表”，有“黄金款”等选项。右侧为手机桌面，有“手机App端”字样。该图与文档中介绍无影云电脑移动端操作的内容相关，直观呈现了手机端操作界面。](../../assets/Ikw8bkFgJob4LtxUHDicy8wPnQc.webp)

### 4.4、云电脑开机灵活选择配置

云电脑最强大一直就在于它可以在每次开机前随时选择我们需要的配置

<sheet sheet-id="12jsWy" token="Lh3RspZd6h80jMtQsbBcLT7jnD4"></sheet>

> 试用可选择最低配置，不够用时随时切换即可（配置越高 每小时消耗的核时越多）

![图片展示的是无影云电脑的配置选择界面。界面左侧有个人中心、退出登录等选项，中间是云电脑列表，右侧有无影算力、使用密码、帮助中心等。弹出的配置选择窗口中，有经济模式、流畅模式、性能模式、电竞模式四种配置，分别标注了CPU、GPU、内存等配置参数及每小时消耗的算力。窗口右下角有“记住选型”和“立即开机”按钮。该图片与上下文介绍的无影云电脑切换操作系统及配置选择相关，直观呈现了配置选择的操作界面。](../../assets/NZj0b9EuUo8uPGxujVzcjLpMneh.webp)

### 5、在云电脑上部署安装 Happy Coder 实现全面上云

- 和本地一样安装安装配置好 Claude Code 工具 与 对应的模型，保证与本地一样可以正常使用
- 在云电脑上安装 Happy Coder，具体步骤与本地一样

![图片展示了在云电脑上安装Happy Coder后，使用Claude Code进行编程开发的界面。左侧显示代码编辑区域，当前代码为Python实现鸡兔笔算问题，包含提示词、函数定义等。右侧是Claude Code的欢迎界面，提示开始时可让Claude创建新应用或克隆仓库，还显示了Opus 4.5版本信息及API使用情况。该图片与文档中“在云电脑上部署安装Happy Coder实现全面上云”部分内容相关，直观呈现了云电脑端Claude Code的使用场景。](../../assets/XCndb1J6Go7NByxZiBTcmyHHnQf.webp)

- 安装成功后，使用 `happy claude` 选择 Mobile App 终端进行身份验证，回车确认

![图片展示的是在云电脑上使用Happy Coder进行身份验证的界面。画面中显示“选择Mobile App进行身份验证”的提示，有“Mobile App”和“Web Browser”两个选项，其中“Mobile App”被红色箭头突出指向。该图片与文档中“在云电脑上部署安装Happy Coder实现全面上云”章节内容相关，对应安装成功后使用`happy claude`选择Mobile App终端进行身份验证的步骤，直观呈现了选择Mobile App进行身份验证的操作界面。](../../assets/GCveb7LSFouHiRxP9I5cKG90nZd.webp)

选择 ”Mobile App“ 后，会生成移动端认证二维码 和 URL 地址，进行身份验证

- 使用 Happy 手机端 App 扫描二维码
- 或 手动输入 URL 进行身份验证

![图片展示的是在云电脑上安装Happy Coder后，使用`happy claude`选择Mobile App终端进行身份验证时的界面。界面上方显示“Mobile Authentication”，中间有生成的移动端认证二维码，下方有手动输入URL的地址“happy://terminal%7T7T8gqH8pQc0dP7-qG5ebacrJXRSisR_v8ByGSK_ljM”。该图片与上下文紧密相关，直观呈现了身份验证时的二维码和URL地址，帮助用户了解如何使用Happy手机端App扫描二维码或手动输入URL进行身份验证。](../../assets/OHRlbiDmGoo5qpxHAJbcx8nDnRc.webp)

### 5.1、在手机端 Happy App 上连接云电脑终端

打开手机端 Happy App 通过扫描二维码 或 手动输入 URL 进行身份验证，输入提示词即可连接云电脑上 Claude Code 进行项目的开发

![图片展示了在手机端Happy App上连接云电脑终端的步骤。首先显示Happy App界面，提示“准备开始编程？”，有“打开相机”和“手动输入URL”选项。接着是手动输入URL的界面，显示“确认环境”及URL。然后是输入提示词的界面，提示“输入提示词即可连接云电脑上Claude Code进行项目的开发”。最后是Claude Code界面，显示代码编辑区域及代码内容。该图片与文档中“在手机端Happy App上连接云电脑终端”部分内容对应，直观呈现了操作流程。](../../assets/KodVbDQLHoObh3xwaePcsUZwn7c.webp)

同时云电脑端的 Claude Code 也会同步

![图片展示的是云电脑上Claude Code的界面。界面上方显示“Remote Mode - Claude Messages”，下方有“Starting new Claude session...”等信息。左侧有“Claude”“Tool”“ToolSearch”“ToolEdit”“ToolFetch”“ToolEdit”“ToolFetch”“ToolEdit”“ToolSearch”等选项。右侧有代码编辑区域，显示了部分Python代码，如`def bubble_sort(arr):`等。界面底部有“Press space to switch to local mode * Ctrl-C to exit”提示。该图与文档中介绍在云电脑上部署安装Happy Coder实现全面上云的内容相关，展示了云电脑端Claude Code的运行状态。](../../assets/JefCbueMAo3dpLxOttwcXw1Dnlb.webp)

### 5.2、随时可接管

- 当你回到桌前，不需要在手机上点退出
- 只需敲击电脑键盘的任意键控制权会瞬间从手机跳回电脑终端，手机端自动进入“观察模式”
- 同时，控制权要再次回到手机端，只需要在 Happy App 的对话框输入指令即可，电脑终端再次回到“观察模式”

> 另外，云电脑还有一个好处是，直接可以通过 “无影云电脑 App” 在手机上随时操作（接管）Claude Code

### 5.3、在无影云电脑 App 上操控云电脑

![图片展示了在手机端无影云电脑App上操控云电脑的界面。左侧显示云电脑列表，有“黄金款”等选项，下方有“操作”按钮，箭头指向该按钮。右侧是云电脑运行的界面，显示代码编辑器等信息。该图片与文档中“在无影云电脑App上操控云电脑”内容相关，直观呈现了在手机端通过无影云电脑App进入云电脑的操作步骤，帮助用户了解如何在手机上操控云电脑上的Claude Code进行项目开发。](../../assets/PmDUb1vfgoP8YxxPKnNcBsCSn1c.webp)

## 六、为什么会选择这套 AI 编程的工具链

在 AI 编程时代，传统的“电脑 + 编译器”模式正成为瓶颈。我选择 Happy Coder + Claude Code（Gemini 或 Codex） + Happy App + 无影云电脑，是为了打造一个永不掉线、多脑协同、且绝对安全的超级开发环境。将 这套工具链作为日常项目开发的最佳实践

- 它实际上代表了目前最前沿的 “Agent-First（智能体优先）” 开发范式
- 本质：云端算力中心 + 多模型，全能大脑 + 跨端随身控制

### 1、核心架构

这套体系本质上是把 “重型生产环境” 留在云端，把\*\*“智能决策”交给 AI，把“控制权”\*\*握在手心

- 算力底座（无影云电脑）： 24 小时永不掉线、提供高性能、弹性可扩展的云端 Linux/Windows 环境。确保复杂任务不卡顿（提供最高 12 核 GPU 、46G 内存、11G GPU显存的弹性算力，企业版配置还可更高）实现代码资产“不落地”，从物理层面安全隔离、杜绝数据泄露。
- 执行引擎： 一个全能的 “常驻程序员”，具备多模型调度能力的 CLI 智能代理。Happy Coder 原生支持 Claude Code + Gemini CLI + Codex，可接入国内外常用的所有模型（Claude 、Gemini、GPT、Minimax，Kimi，GML）等
- 协同网关/安全加密： Happy Coder + Happy 手机 APP（实现云端终端 与 移动端的无缝连接与消息推送）采用与 Signal 相同的 E2EE 端到端加密协议。代码在云桌面加密后传出，中转服务器看到的只是乱码，只有我手机上的私钥能解密。

> 解决开发者 “随时随地、高效率、低成本” 的痛点

### 2、它是我的“全能大脑”、更是模型全明星

不再纠结用 Claude 还是 Gemini，国内外所有模型可以随时切换、博采众长的“最强大脑”。它能读懂我几十万行的代码库，也能给出最精准的重构建议。

### 3、它是我的“离身生产力”：AI 在干活，我在喝咖啡

这是最让我兴奋的一点。借助 Happy Coder 与 Happy App 的联动，我实现了异步开发：

- 任务脱机运行： 我可以在无影云电脑下达重构指令，然后合上电脑去健身或通勤。
- 远程实时把关： 当 AI 需要确认文件写入或运行报错时，手机 App 会立刻推送通知。我只需在手机上点一下“允许”，AI 就能在云端继续狂奔。

> 通俗点说： 我雇了一个 24 小时待命的资深程序员，我只需要在手机上做“审批”工作。

### 4、它是我的“数字堡垒”：比本地开发更安全的架构

安全性不是附件，而是这套体系的底座。通过“数据不落地”与“端到端加密”，我解决了 AI 开发最大的隐私隐患：

- 特种级加密传输： Happy Coder 采用与 Signal 相同的 E2EE 端到端加密协议。代码在云桌面加密后传出，中转服务器看到的只是乱码，只有我手机上的私钥能解密。
- 物理级隐私隔离： 所有核心代码、API Keys 和开发环境都锁在无影云电脑中。我的个人设备不留存任何敏感数据，即便手机丢失，代码资产依然稳坐云端保险箱。
- 匿名与最小化权限： 无需注册账号，减少了身份泄露的攻击面；AI 的每一次关键操作都需我远程手动授权，防范了 Agent “跑偏”带来的风险。

### 5、它是我的“移动指挥部”：性能 与 自由的极致平衡

- 算力自由： 借助无影云电脑，我不再受限于本地电脑的配置。编译慢了 ？一键切换到“性能模式”；想省钱了 ？切回“流畅模式”
- 空间自由： 无论是在咖啡馆用平板，还是在高铁上用手机，我连接的都是同一个高性能的 Linux/Windows 环境。环境永远一致，代码永远最新，数据永远安全（代码不落地）
- 省钱专家： 把每一分钱花在刀刃上，无影云电脑按核时计费，不用即停

### 6、总结：这套工具链的核心逻辑

<sheet sheet-id="NgIBQG" token="Lh3RspZd6h80jMtQsbBcLT7jnD4"></sheet>