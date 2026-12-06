<title>从0到1开发一个企业级 Agent（智能体）</title>

### 本文完整展示如何从0到1手搓一个 AI Agent 的搭建过程

<callout emoji="🌐"></callout>

- 在具体动手实操的过程中，重点问大家展示从需求分析到如何搭建
- 需求分析中包含如何识别AI提效场景和梳理提效场景流程
- 如何搭建中包含工作流创建、智能体创建、智能体发布

## 1.1Agent设计

下面以Demo中的几个典型Agent为例，详细介绍设计思路与实现方式，基于Eino框架快速落地多智能体协作系统。
<callout emoji="📌">

**智能体规划 Agent 使用经典的 ReAct 框架实现。**

> 能够检索目的地内容。在此之上，增加节点等待用户下一轮对于行程规划的建议和追问。

</callout>
![这是一张展示企业级智能体（Agent）运行流程的架构示意图，对应深度搜索相关的智能体设计。图中以文字与箭头标注了运行的节点与流向：从“开始”节点出发，先进入Lambda:start节点，接着核心流程为ChatModel:core节点；用户输入会进入Lambda:user_input节点，核心节点可调用ToolNode节点，ToolNode节点支持高德地图、Tavily两种工具；核心节点执行后会进入判断分支，若判定任务完成则指向“结束”节点，若判定需要使用工具则会引导至ToolNode节点，等待用户输入的节点也关联至核心流程。](images/K4hhbic5Bo2mAgxe4szcfIgSn7d.webp)

## 1.2深度搜索

![图片展示了意图识别Agent的执行流程。从“开始”节点出发，经“Lambda:start”后，进入“ChatModel:think”分析问题，判断资料是否足够，若不够则需搜索关键词，经“Lambda:search”获取资料后返回“ChatModel:think”；若资料足够，则直接进入“ChatModel:summary”输出总结报告，最后到达“结束”节点。该图与上下文紧密相关，直观呈现了意图识别Agent的执行步骤，体现了其灵活性和可扩展性。](images/ZBs8bTZNToHpbDxHbFkcw8uZn4e.webp)
<callout emoji="📌">

**深度搜索 Agent 利用大模型对复杂问题进行多角度分析，边推理边搜索。**

> 在执行流程内部，通过`ChatModel:think`进行问题分析，并判断上下文的资料是否足够回答用户问题，

>

> 如果不够那么输出关键词借助搜索工具获取资料补充上下文，

>

> 如果足够，通过`ChatModel:summary`模型，输出分析总结报告。

</callout>

## 1.3意图识别

![这张流程图展示了企业级智能体的意图识别运行流程，从“开始”节点启动后，先经“Lambda:start”环节，再由“ChatModel:intent”处理意图识别。经判断分支后，若无需对接专家Agent则直接回复用户并结束流程；若需要执行任务，则选择行程规划、文章解读、深度搜索或其他专家Agent，通过“A2A：发送任务”的“ToolsNode:send_task”节点传递任务，同时可通过红色箭头获取当前任务执行状态，最终完成任务后跳转至“结束”节点。该图直观呈现了意图识别Agent对接下游专家Agent、实现任务流转的协作过程，与上下文提及的A2A协议可插拔、多智能体协作的内容相呼应。](images/RuLXbcMpzoTVh3xYykgc3EiLnbh.webp)
<callout emoji="📌">

**这种设计让意图识别Agent具备了高度的灵活性和可扩展性。**

> - 一方面，它能够根据用户需求动态选择并**对接不同类型的下游专家Agent**，实现多智能体间的高效协作与任务流转；
> - 另一方面，专家Agent采用标准化A2A协议进行封装，具备天然的可插拔能力，通过AgentCard描述能力让意图识别Agent进行判断当前的任务类型，**支持在系统运行时无缝添加、替换或扩展新的专家Agent。**

</callout>

## 1.4连接生态

**Connector**是A2A多Agent系统实现"能力复用"和"生态扩展"的关键。

> 它的核心目标是将标准化的Agent能力，通过协议适配、接口封装等方式，**快速对接到不同的外部平台和应用场景，**实现"写一次，处处可用"。

<callout emoji="📌">

- **解耦**：

> Agent本身只关注业务逻辑和A2A协议实现，不直接依赖于任何具体平台。Connector负责协议转换、消息编解码、上下游适配，最大程度**降低Agent与外部生态的耦合度。**

- **标准**：

> 所有对接均基于A2A协议的标准输入输出格式，**保证能力的可组合性和可迁移性**。无论是对接IM、Web、App还是第三方API，均通过统一的协议层进行交互。

- **可扩展**：

> Connector采用插件化、模块化设计，支持按需扩展新的平台适配器。只需实现对应的适配接口，即可将Agent能力无缝接入新的生态系统。

</callout>

## 1.6接入Cherry Studio

![这张图片展示的是一个聊天界面，是接入Cherry Studio时的操作场景，当前对话是用户请求生成一个Mermaid甘特图示例，界面中右侧显示了生成的Mermaid甘特图示例，包含Phase 2、Phase 3等项目阶段的时间区间，还附有关于该甘特图的说明信息，如与Phase 1、Phase 3的区别，以及可进行的自定义设置说明等，左侧的侧边栏则列出了多个已有的Agent助手选项。](images/M13DbqeRwolxhPxFbKVcRVD5nsh.webp)
<callout emoji="📌">

**通过实现 OpenAI 兼容的 Connector，将 Agent 能力以标准` chat/completion `协议对外暴露。**

> 可以直接在` Cherry Studio `客户端中便捷地接入和调试 Agent，实时体验其交互效果与能力表现，极大提升了开发和测试的效率与直观性。

</callout>

1. 实现`chat/completion`接口，获取`model`作为`Agent`名字，调用`A2AServer`，将任务执行结果，使用`SSE`协议流式输出到`chat/completion`响应里

```Go

func (s *Server) chatHandler(c *gin.Context)
 var req api.ChatRequest
 if err := c.ShouldBindJSON(&req); errors.Is(err, io.EOF)
  c.AbortWithStatusJSON(http.StatusBadRequest, gin.H{"error": "missing request body"})
  return
 } else if err != nil
  c.AbortWithStatusJSON(http.StatusBadRequest, gin.H{"error": err.Error()})
  return

 var foundAgent bool
 var agentConfig config.AgentConfig
 for _, agent := range config.GetMainConfig().OpenAIConnector.Agents
  if agent.Name == req.Model
   foundAgent = true
   agentConfig = agent
   break

 if !foundAgent
  c.AbortWithStatusJSON(http.StatusBadRequest, gin.H{"error": fmt.Sprintf("agent %s not found", req.Model)})
  return

 ch := make(chan any)
 go func()
  defer close(ch)
  initMessage := protocol.Message{
   Role:  "user",
   Parts: []protocol.Part{protocol.NewTextPart(req.Messages[len(req.Messages)-1].Content)},

  // 客户端
  a2aClient, err := a2aclient.NewA2AClient(agentConfig.ServerURL, a2aclient.WithTimeout(time.Minute*10))
  if err != nil
   ch <- gin.H{"error": err.Error()}
   return

  taskChan, err := a2aClient.StreamTask(c, protocol.SendTaskParams{
   ID:      taskID,
   Message: initMessage,
  })
  if err != nil
   ch <- gin.H{"error": err.Error()}
   return

  for v := range taskChan
   switch event := v.(type)
   case protocol.TaskStatusUpdateEvent:
    handleTaskStatusUpdateEvent(c, req, ch, event)

  res := api.ChatResponse{
   Model:      req.Model,
   CreatedAt:  time.Now().UTC(),
   Message:    api.Message{Role: "assistant", Content: ""},
   Done:       true,
   DoneReason: "stop",

  ch <- res
 }()
  // 流式返回数据
 streamResponse(c, ch)
}

```

配置`Cherry Studio`模型，连接` connector `服务
![图片展示了Cherry Studio的Agent设置界面。左侧为设置菜单，有模型服务、网络搜索等选项，Agent被选中且状态为ON。右侧是Agent相关设置，API地址处有红色框标注，提示填入Connector地址，下方有“+添加”按钮用于添加Agent名。界面底部还有“+添加”按钮，可添加OpenAI兼容的模型提供商。该图片与文档中“配置Cherry Studio模型，连接connector服务”内容相关，直观呈现了Agent设置操作界面。](images/VoqtbIu8roQtl1xqulBc54YUnLb.webp)

## 1.7Agent观测

**数据看板：**通过`Dashboard`，可以实时查看LLM应用的质量、成本、延迟等多维度指标，全面监控和分析智能体系统的运行状态。
![这张数据看板是Agent观测模块的可视化展示内容，包含多维度的LLM运行监控指标。上方区域分别统计了追踪数据、模型成本与分数情况：左侧显示总追踪量为327，按不同模型（如deepresearch、aimone等）划分了对应追踪数量；中间区域展示总模型成本为$0.106422，还列出了各模型的调用token量与消耗金额；右侧则标注了已追踪的分数总量。下方区域包含“按时间的追踪”折线图，可查看特定时间段内的追踪数量变化趋势，另有“模型使用”板块显示当前无数据。](images/T6Aib08sqoTFyBxO4Bccoo0qnMh.webp)

# 二、工作流搭建

<callout emoji="📌">

**接下来进入了实操环节，在 Coze 上如何一步步的搭建这个 AI Agent（智能体）。**

> 整个搭建过程分为工作流搭建、智能体搭建。

>

> 先做一个工作流，把我们上一步的流程在工作流中创建。

>

> 然后在创建一个智能体，将工作流嵌入进去。

</callout>

## 2.1创建工作流

**首先，我们开始搭建工作流。**

先点击`“资源库”`，鼠标停在右侧的`“资源”`上，点击`“工作流”`。
![这张图片展示的是工作流创建相关的系统界面，界面左侧的导航栏中，“资源库”选项被红色框标注，右侧的资源库区域显示“未能找到相关结果”，右侧顶部的操作菜单中，“工作流”选项被红色框标注突出显示，该界面对应文档中创建工作流步骤的初始操作界面，是用户进入工作流创建流程前的资源库相关页面，用于引导用户选择进入工作流创建的操作入口。](images/MrTtbzcasoarCRx6HrccnjVFn2f.webp)
在弹出的如下界面中，填写`“工作流名称”`和`“工作流描述”`
![这张图片是创建工作流的界面，标题为“创建工作流”，界面内有两个必填项，分别是“工作流名称”输入框和“工作流描述”输入框。其中工作流名称填写了“summary_artile_to_save_feishu”，输入框右侧显示当前字数29，上限为30；工作流描述的内容为“将文章url的内容、标题、标签、url保存到飞书多维表格中。”，输入框右侧显示当前字数30，上限为600。界面右下角有“取消”和“确认”两个按钮，界面右上角有关闭按钮，界面中间还有一个绿色的组件图标。该界面是从0到1开发企业级智能体工作流搭建流程里，创建工作流步骤的对应界面，需填写相关信息以完成工作流的初始创建。](images/DH7Mb1l0Jo2VF0xpgn1cOdNSnOM.webp)
点击“确认”后，进入一个空白页面，根据我们前面梳理的流程图，开始用 Coze 的组件编辑流程。
<callout emoji="📌">

**编辑好的流程如下：**

> “开始”和“结束”的节点是必须的，创建的时候默认就有，也不能删除，从“开始”到“结束”之间必须要有连线，没有连线，就相当于现实中两个地方之间没有路，没有路就没法走。

</callout>
![图片展示了从0到1开发商用Agent（智能体）中工作流搭建的编辑好的流程。流程从“开始”节点开始，依次经过“抓取内容”“总结文章”“转为JSON”“保存到飞书”等节点，最后到达“结束”节点。每个节点右侧均有圆圈，点击可出现窗口，窗口内有输入和输出内容等信息。该流程与上下文紧密相关，是对上文提到的根据流程图用Coze组件编辑流程的示例呈现，直观展示了工作流的结构和各节点功能。](images/FIH1bfqG7ozAa9xq0GYccQyDnBg.webp)
<callout emoji="📌">

**在一开始的时候，点击每个流程节点的右侧的圆圈，可以出现下图的窗口。**

> 在这个素材采集的流程中，我们会用到大模型、插件（就是前面我们说的工具，用于与其他系统做交互的）、代码（可以在个节点编写代码）。

</callout>
![这张图片展示了企业级Agent工作流搭建的界面，左侧为工作流编辑区，包含一个标有“开始”的节点，该节点标注输入为变量url，是工作启动准备数据的起始节点；左侧“开始”节点右侧有一个带加号的红色标识，是添加下一个流程节点的操作入口。界面右侧为功能组件面板，按分类展示了大模型、工作流、插件等工具，还有业务逻辑类的代码、选择器、循环，以及输入&输出类的组件，用于搭建素材采集的工作流。](images/K67tb9t2AoAeC6xiFn5cVUVknnb.webp)
**接下来，我们看一下每个流程节点是怎么做的。**

### *2.1.1开始

<callout emoji="📌">

**下图中的“开始”节点，在右侧的配置那里是没有输出，它主要是为这个工作启动准备数据。**

> 这个例子我们设定了一个变量名 url，智能体在调用这个工作流的时候，会自动从聊天内容中获取到 url ，传给它。

</callout>
![这张图展示了企业级智能体工作流搭建中的“开始”节点配置界面。左侧可见“开始”和“工具：转为JSON”两个节点，“开始”节点配置为输入变量url，变量类型为字符串，描述信息为“需要提取文章内容的url”，该节点无输出，作用是为工作启动准备数据，对应文中所述“开始”节点的功能设定。](images/M6yUby607o8XYhxI1jUc97oXnGd.webp)

### *2.1.2工具：抓取内容

**红框 1：是插件，“工具：抓取内容”是在这个节点我自己定义的名称。**

> 它的作用是给它一个 url ，它会把这个 url 页面的内容帮你抓取出来。

**红框 2：点击“插件详情”，可以查看这个插件的详细介绍，以及输入和输出的介绍。**

> 除了开始结束，每个节点都有输入和输出，输入和输出的参数都不一样。

**红框 3：是插件的输入，“\*”是必须要填写的。**

> url 就是我们需要“开始”节点中定义的 url。

**红框 4：是插件的输出，每一项都是一个数据变量。**

> 在后面的节点中会引用，具体每个变量什么意思，一个是看插件中的说明，此外可以从英文也可以看出大体意思。这个例子可以看到 title 就是 url 中文章中的标题，content 就是 url 中的文章内容。

![该图片展示了企业级智能体工作流搭建中「创建工作流」环节里“工具：抓取内容”的相关配置区域，用红框标识了核心内容。红框1标注该工具为“抓取内容”；红框2是工具条目右侧的操作按钮，可进行重命名、创建副本、删除等操作，也能查看插件详情；红框3为插件输入项，带“*”的是必填项，其中url对应开始节点定义的url，其余输入项如prompt等可选择输入或引用参数；红框4为插件输出项，包含title、content等数据变量，后续节点可引用这些变量，对应url网页的标题和内容。](images/OFrGbvBkAo011Axt3dtcTsk6nch.webp)

### *2.1.3大模型：总结文章

**这个节点就是大模型的配置，在这里需要大模型帮我总结文章内容，提炼文章关键词。**
**红框 1：此处可以选择不同的模型来处理。**

> 不同的提示词在不同的模型下表现有时候是不一致的，所以这里需要注意的是在当前这个场景下根据大模型的特点，选定模型后，再去写系统提示词和用户提示词。

**红框 2：输入，可以将上个节点输出的参数标题和内容传到这里。**
**红框 4：输出，是大模型的返回输出，大模型返回的都是字符串。**

> 在这里，输出可以定义格式，这里我选择的是 JSON，因为方便后面来引用，但是输出如果是 JSON，需要我们在红框 3 的提示词中定义输出结构。

![图片展示了“大模型：总结文章”工作流的配置界面。红框1突出显示了模型选择为“DeepSeek - V3”；红框2标注了输入部分，内容和标题变量值分别为“content”和“title”；红框3为系统提示词区域；红框4是输出部分，变量名有“summary”和“tags”，类型均为String。该图片与上下文紧密相关，直观呈现了大模型工作流中模型选择、输入、系统提示词及输出的配置情况，帮助理解大模型在总结文章工作流中的应用。](images/Rj3QbJCfpo8Qu3xxAiYcLCgKnzi.webp)
**系统提示词：**

<callout emoji="📌">

**主要描述的是如果你把大模型看成一个你目前需要它帮助的人。**

> 它是什么角色，应该具备什么技能，你需要它按照什么格式回复给你。

>

> 所以看到在提示词中的技能 2，约定了大模型输出格式是 JSON，并给出了示例，

>

> 并且 JSON 中的定义的 summary 和 tags 与上面输出格式中定义的名称一样。

</callout>
<callout emoji="📌">
**用户提示词：**就是你需要大模型回答的具体问题了。

> 因为这里我在系统提示词中已经定义了需要大模型帮我们干什么，所以这里我就只把标题和内容放在这里。

>

> {{}}中的放的是上面输入中定义的参数。

</callout>
![图片展示了大模型总结文章的工作流中系统提示词和用户提示词的设置界面。系统提示词部分详细说明了角色为专业中文文章总结助手，技能包括获取文章内容、全面总结及提炼标签，还对输出格式、限制等有具体要求。用户提示词部分仅包含文章标题和内容的占位符，用于大模型根据系统提示词完成任务。该图片与上下文紧密相关，直观呈现了大模型工作流中系统和用户提示词的设置情况。](images/R3Gyb2AT2o3WWGxjab3cIChPnQh.webp)

### *2.1.4工具：转为 JSON

在这里的工具用的是代码，因为需要将前面的标题、内容、标签等转换成一个 JSON 格式，所以只能用代码进行转换。

**那么这个 JSON 格式具体内容取决于下一个节点“工具：保存到飞书”用到的插件中的说明。**

<callout emoji="📌">
可以看一下这个插件详细说明中的参数` records `类型是一个数组，数组中的 fields 对应的就是飞书表格中每一列的列名。
</callout>

**下图为` add_records `介绍：**

![图片展示了飞书多维表格的插件工具配置界面，其中“add_records”被红色框突出显示。下方参数说明中，“records”参数类型为Array，示例JSON内容为包含“字段”“表”“日”等字段的数组。该图片与上下文紧密相关，上下文提到“工具：转为JSON”的配置是一个“代码”节点，其JSON格式具体内容取决于下一个节点“工具：保存到飞书”用到的插件中的说明，此图直观呈现了“add_records”插件工具中“records”参数的示例内容。](images/C10QbcbxaoFcGpx1FgDcOzjVnrg.webp)
**飞书多维表格：**

![图片展示的是飞书多维表格界面。上方有“表格”“新建视图”等操作选项，下方表格中有“添加记录”“字段配置”“视图配置”等按钮。表格列名分别为“title”“summary”“tags”“content”，其中“title”列有勾选框，“summary”“tags”“content”列有“A”标识。该图片与上文提到的“工具：转为JSON”配置相关，用于说明此配置是一个“代码”节点，其具体内容取决于下一个节点“工具：保存到飞书”用到的插件中的说明，而该插件参数`records`类型为数组，数组中的fields对应飞书表格列名。](images/QFHYbJKq1ohmL4xDchCcjTOfn5c.webp)
**继续看看“工具：转为 JSON”的配置，这是一个“代码”节点。**
**红框 2：输入区域，可以增加多个参数。**

> 每个参数都可以调用前面节点的参数，它也是红框 4 中代码中传入的参数。

**红框 3：输出区域。**

> 参数设定需要和红框 4 代码中返回的参数保持一致。

![图片展示了工作流搭建中“转为JSON”工具的使用示例。左侧工作流从“开始”节点输入url，经“转为JSON”工具处理后，输出“record_info”等数据。右侧详细说明了该工具的参数设定，包括title、summary、tags、content等输入参数，以及record_info等输出参数。还展示了Python代码片段，用于数据转换，代码中红框4部分与红框1、3中参数对应。此图与上下文紧密相关，直观呈现了参数设定及代码应用。](images/ITx1bc98YoXYo1xAogpck7ron8c.webp)
**上图红框 4 中的代码。**

> 可以看到具体的传入参数和输出参数在代码中的体现。

![图片展示了“转为JSON”工具的代码及输入输出界面。左侧代码中，红色框1处的代码用于将参数转换为JSON格式，如将“title”参数转换为“title”字段。右侧输入界面中，红色框2处显示了输入的参数，包括title、summary、tags、content等。下方输出界面中，红色框3处展示了输出的record_info，包含status、title、summary、tags、content等字段。该图片与上下文介绍的“转为JSON”工具功能相契合，直观呈现了工具的代码实现及输入输出情况。](images/D3zrbIBgpoZ2ybxqqFBcJnXUnQg.webp)
Python 代码片段，类似的需要做数据转换的，都可以采用这个代码片段，只需要替换传入的参数和输出的参数就可以。

```Plain Text

# 在这里，您可以通过 ‘args’  获取节点中的输入变量，并通过 'ret' 输出结果

# 'args' 和 'ret' 已经被正确地注入到环境中

# 下面是一个示例，首先获取节点的全部输入参数params，其次获取其中参数名为‘input’的值：

# params = args.params;

# input = params.input;

# 下面是一个示例，输出一个包含多种数据类型的 'ret' 对象：

# ret: Output =  { "name": ‘小明’, "hobbies": [“看书”, “旅游”] };

import json
asyncdef main(args: Args) -> Output:
    params = args.params
    # 构建输出对象
    ret =
        "record_info":
            "fields":
                "title": params['title'],
                "summary": params['summary'],
                "tags": params['tags'],
                "content": params['content'],

return ret

```

### *2.1.5工具：保存到飞书

**这个节点就是前面已经提到的“飞书多维表格”的保存数据的插件。**
**红框 2：参数名中` app_token`**

> （打开创建好的飞书多维表格，复制 url 到此处）和 records（选择前面转为 JSON 节点输出的 record_info）是必须要填写的。

![这张图展示了工作流搭建中的“保存到飞书”节点配置界面，共有两处被红框标注的核心内容：标注为“1”的红框，明确了该工具的输入参数，包含app_token、records、log_id、msg等字段。标注为“2”的红框，是该工具的必填参数配置项，其中app_token为必填参数，需通过打开已创建的飞书多维表格，复制对应url获取填入；records为必填参数，需选择前面“转为JSON”节点输出的record_info。界面还呈现了该工具用于向飞书多维表格中新增多条记录的说明，同时标注了其余可配置的选填参数，如table_name、user_id_type等。](images/Eijbbt7I9oWh50xk5ZpcY1nxnfb.webp)

### *2.1.6结束

最后一个节点，主要是返回内容，它分两种方式，一种方式为返回变量，另外一种方式为返回文本。

**返回变量模式下，**

> 工作流运行结束后会以 JSON 格式输出所有返回参数，适用于工作流绑定卡片或作为子工作流的场景。

**返回文本模式下，**

> 工作流运行结束后，智能体中的模型将直接使用指定的内容回复对话。

![这张图展示了企业级智能体工作流搭建中的“结束”节点配置界面，该节点作为工作流的最终节点，可选择返回变量或返回文本模式。界面中，“返回变量”模式下列出了4组参数名与对应参数值的关联配置，result、title、summary、tags分别对应“工具：保存到飞书”“工具：抓取内容”“大模型：总结文章”的对应内容。而“返回文本”模式下，指定了回复内容为“已经保存到飞书多维表格！”，并支持流式输出，与上下文中对结束节点的两种返回方式的说明完全对应。](images/RWCQbnUaHo521AxaVqUcmpzpnzc.webp)

## 2.2创建智能体

**下一步来创建智能体，将工作流引入到智能体中。**

> 什么是 AI 智能体，就是给智能体一个目标，它自己会根据当前的认知能力，自主规划，自主调用工具，最终达到目标。

<callout emoji="📌">

**用“素材收集”的智能体例子来说**

> 假如还引入了短视频平台的视频收集工作流，那么这个智能体会根据我们发送的内容，自动识别，是调用文章收集的工作流，还是视频收集的工作流。

</callout>
回到这个智能体的创建上来，根据下图提示，创建智能体。
![这是用于创建智能体的操作界面，左侧导航栏的“项目开发”处于选中状态，界面右上角标有数字2的“+ 创建”按钮可触发创建操作，点击后弹出的创建窗口中，标有数字3的“创建智能体”选项被重点标注，该选项说明适用于快速搭建对话式智能体，是本次创建智能体对应的操作入口。](images/XN5mbebP6ohD7FxSPEYctUBGntb.webp)
创建后会进到如下页面。

**红框 1：和标题写的一样，人设和回复逻辑。**

> 就是定义这个智能体的角色、技能、如何回复等信息，来指导大模型可以干哪些事情，怎么干，不能干哪些等。

**红框 2：我们只介绍一下这个智能体用到的。**

> 就是工作流，我们可以将上面我们创建的工作增加上去，这样我们和智能体聊天的时候，发给它一个链接，他会调用我们上面做的工作流，将内容进行总结，保存到飞书中。

**红框 3：可以直接与我们做的智能体进行聊天测试了。**

> 到这里，智能体工作流已做好，测试没有问题后，可以点击发布了。

>

> 发布的时候，AI 会帮我们自动填写这些信息，我们可以根据实际情况进行修改，点击确定，可以选择发布到的平台。

![这张图是企业级智能体开发过程中创建智能体的相关设置界面，分为三个区域。左侧标有红框1，为智能体的人设与回复逻辑配置区域，可设置角色、技能及输入限制等内容。中间标有红框2，是工作流相关的参数配置区域，可设置工作流名称、触发器、文本、图片等输入类型，还有文件盒子、存储、对外接口等功能的开关选项。右侧标有红框3，为预览与调试的聊天测试区域，显示了智能体已保存到飞书多表的回复内容，底部还有测试用的聊天输入框，可直接与创建好的智能体进行聊天交互。该界面对应文档中创建智能体并进行聊天测试的相关内容，是智能体开发流程里的配置与测试环节。](images/Ns83bGaLZoNobVxZezBcMbI0n7d.webp)