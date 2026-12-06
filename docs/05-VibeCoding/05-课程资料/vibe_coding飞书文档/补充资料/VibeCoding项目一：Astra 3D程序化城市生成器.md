# VibeCoding项目一：Astra 3D程序化城市生成器

> OpenAI 官方的开发者展示馆里有一个用 GPT-5.5 做的程序化城市生成器，编辑器风格的界面加上实时 3D 渲染。我想看看 Astra 能不能做到更好的水平。

之所以选重庆当主打风格，是因为层叠立交的复杂地形在国内辨识度极高，最容易看出 AI 到底有没有理解城市特色。此外，参数维度和编辑器布局怎么设计我一个字都没提，让 AI 自己去搜官方那版的产品设计，在此基础上做中国版。

![](assets/JEb1bCkEmo6PKqx58blcikc0nTc.webp)

![](assets/Kh6Cb4gVboMnMXxlkCPc7R9snVg.webp)

<callout emoji="🧠">
AI 拿到任务后，先用 Firecrawl 搜索了官方 Showcase 的产品设计，又查了 Three.js 的文档，然后一口气把整个项目写完了。
</callout>

过了大约 18 分钟，7 项自动化测试全部通过，前端项目构建成功。

网站右侧是完整的城市生成器控制面板，城市风格、城市形态、建筑密度、平均高度、地形与交通、光照氛围全都能调。你随便拖动一个滑块，3D 场景就会实时重新生成。底部是五种城市风格的预览卡片，一目了然。

重庆的 3D 场景确实做出了高差感，建筑群层叠在地形的起伏上，标注了立交层数和轨道交通的位置。

![](assets/QOL8b0kAoodmSNxZ0mycfRgvn5f.webp)

再看看切换其他城市风格的效果。上海版是滨江平地加超高层密集，色调完全变了，标注了东方明珠和上海中心。

![](assets/L0kRbwxGKoHS8kxfIPVcZAW2nzd.webp)

西安版的特色也很鲜明，城墙围合结构、中式屋顶、低矮建筑群，整个色调偏暖土色，标注了大雁塔和钟楼中轴。

![](assets/B5pbbchstoxWmlxd5gFcTLiOnPb.webp)

深圳版切换到了暗色调，超高密度的玻璃幕墙建筑群，标注了深圳湾，赛博感十足。还能看到道路上的小车，很细节。

![](assets/P8tIbFSQYobp4exFFtwczcExnId.webp)

江南版的画风跟前四个完全不同，白墙黛瓦、小桥流水、低层建筑，水系穿城而过。

![](assets/DZHhbqXW8otmzKxTKARcOH4pnXf.webp)

这五种风格切出来视觉差异非常明显，不是简单换个颜色，建筑形态、地形高差、地标标注全都跟着变了。

这个完成度已经超出我的预期了。只用一段提示词，AI 运行 18 分钟就完成了开发和校验。之前用 Claude Fable 5.1 做同等复杂度的项目基本上要半小时起步，Astra 快了不少。