# coze搭建待办事项智能体

## 前期准备

#### 创建数据表

1. 添加一个新的表`todo_list`

设为单用户模式

1. 字段设置

设置三个字段，分别是`do_des`对应事项概括描述，`do_content`对应事项详情，事项信息的原文，`create_at`对应创建时间。
![图片展示的是coze平台中创建数据表时的编辑表格界面。界面中显示数据表名称为“todo_list”，数据表描述为“待办事列表”。Table查询模式为单用户模式，支持在Prompt中调用。字段设置包括“do_des”对应事项概括描述，数据类型为String；“do_content”对应事项详情，数据类型为String；“create_at”对应创建时间，数据类型为Time。该图片与上文创建数据表的步骤说明相呼应，直观呈现了字段设置的具体内容。](images/OvHSbYpDDorTDfxLkB5cJr79nKc.webp)

### 记录待办事项工作流

#### 流程图

![图片是一张流程图，展示了coze搭建待办事项智能体中记录待办事项工作流的详细步骤。从开始节点出发，依次经过查询7天内待办事项、处理数据库查询结果、判断7天内是否存有待办事项等节点，最终生成摘要并保存到数据库。其中，数据库节点用于查询最近7天内的全部记录，代码节点将查询结果转换为字符串，判断节点用于判断7天内是否存在待办事项及是否已存在相同待办事项，大模型节点生成摘要，流程图清晰呈现了各节点间的关系及工作流程。](images/Xl7kbqqz9oaM6fx1D1QcdAwVn1f.webp)

#### 详细步骤

点击添加工作流并点击创建工作流，进入工作流编辑面板。

**part.1 判断内容是否重复**

第一个节点
首先添加一个数据库节点，用来查询最近7天内的全部记录

**查询语句如下：**

SELECT do_des, do_content FROM todo_list WHERE create_at>= DATE_SUB(CURRENT_DATE, INTERVAL 7 DAY)

**提示：**

查询时不支持 select \
![图片展示的是coze搭建待办事项智能体中数据库节点的设置界面。界面中输入部分设置参数名为input，引用为开始 - input。SQL部分显示查询语句，用于查询最近7天内的全部记录，即SELECT do_des,do_content FROM todo_list WHERE create_at>=DATE_SUB(CURRENT_DATE,INTERVAL 7 DAY)。输出部分设置变量名outputList，类型为Array，变量类型为Object，还设置rowNum为Integer。该图片与上文介绍的数据库节点查询最近7天内全部记录的设置内容相呼应。](images/QbOLbinJTowJhhx1HvdcCmDCn0e.webp)
**输出参数：**

outputList，系统默认 rowNum，系统默认
第二个节点
使用代码节点，用来将查询数据库得到的数据转换为一个字符串，以便作为上下文提供给大模型

**输入参数：**

list，引用各个数据库查询的输出`outputList`。

**代码如下：**

```Java

`import dayjs from 'dayjs';   async function main({ params }: Args): Promise<Output> {       let status = 0       let data = ''       let data_arr:string[] = []       const time = dayjs().format('YYYY-MM-DD HH:mm:ss')          const {list} = params          if(list.length > 0) {           status = 1           list.forEach((value, index) => {               data_arr.push(   `   事项 ${index + 1}   ${value['do_content']}        `)           })       }          data = data_arr.join('\n\n')       const ret = {           "status": status,           "data": data,           "time": time,       };          return ret;   }   `

```

**输出参数：**

status，判断查询结果是否为空，如果为空则直接到第三步。data，将数据库查询结果转为字符串的结果。time，当前的时间
第三个节点
使用选择器节点，用来判断数据库查询结果是否为空，如果为空则直接生成摘要以及后续动作，否则需要判断已经保存过类似的事项。
![图片展示的是coze平台中选择器节点的设置界面。界面中“条件分支”部分，引用变量为“代码 - status”，选择条件为“等于”，比较值为“输入”，输入框内显示“0”。该节点用于连接多个下游分支，若设定的条件成立则仅运行对应的分支，若均不成立则只运行“否则”分支。此设置与上文判断数据库查询结果是否为空的逻辑相关，若查询结果为空，将直接生成摘要及后续动作。](images/NnmrbTxkoo1JBbxMuTbcXVGFnRh.webp)

#### 判断事项是否重复

通过大模型来判断事项是否重复
添加一个大模型节点，因为doto_list参数的值可能会比较长，因此我们尽量使用上下文较长的模型。
![图片展示的是添加大模型节点的设置界面。模型选择GLM - 4 128K，输入参数有todo_list和data，分别引用代码节点的输出参数`data`和开始节点的输入参数`input`。提示词部分未展开。输出参数中，变量名result，类型为Boolean，描述为“请描述变量的用途”。该图片与上下文紧密相关，是判断事项是否重复步骤中添加大模型节点设置参数的具体呈现。](images/WAG7b7PpkoymCfxlykgcIN1Dn8g.webp)
**输入参数：**

todo_list，引用代码节点的输出参数`data`。data，引用开始节点的输入参数`input`。

**提示词：**

```Python

角色
作为一个事项管理的专业人士，帮我总结事项，和判断事项是否有重复。
上下文
当前已经存在的事项如下：{{todo_list}}
行动
判断新的事项是否已经存在于已经存在的事项列表中，如果存在就返回true，否则就返回false
结果示例
true
新的事项
{{data}}

```

**输出参数：**

result，类型选择布尔类型
随后再添加一个判断节点
![这张图片展示的是coze平台中待办事项智能体工作流里的“判断是否已经有相似事项”的条件判断节点配置界面。该节点用于判断是否存在重复的待办事项，界面设有“条件分支”区域，“如果”分支下已配置为“判断是否有类似的事项”且条件设定为“为false”，仅当设定的条件成立时，会运行对应的下游分支，若所有条件均不成立，则运行“否则”分支，界面还支持新增条件分支，该节点的作用是依据大模型输出的布尔型结果，判断待办事项是否重复，以此作为后续生成摘要、保存数据或返回已存在结果的前置判断步骤。](images/PInKbOmSUoOt7OxzFPLcnINtnpc.webp)
判断大模型节点的输出是否为false，如果不存在重复项则直接生成摘要并保存到数据库，否则直接返回已存在

#### 生成摘要并保存到数据库

添加一个大模型用来生成摘要。
![图片展示的是生成摘要节点的设置界面。模型选择为通义千问Max 8K，输入引用开始节点的输入input，提示词为“角色作为一个任务管理的专业人士，帮我总结事项，上下文事项的详细内容如下：[input\]，行动总结事项内容”，输出格式为JSON，输出变量为output，类型为String。该图片与上文“添加一个大模型用来生成摘要”的内容对应，是生成摘要节点的具体配置展示。](images/V5sLbB1xao5pLmx3p3dcV4EpnNd.png)
**输入参数：**

input，引用开始节点的输入input。

**提示词：**

```Python

角色
作为一个事项管理的专业人士，帮我总结事项。
上下文
事项的详细内容如下：{{input}}
行动
总结事项内容

```

**输出参数：**

output，为生成的摘要结果。
添加一个数据库节点，用来执行保存信息。
![图片展示的是coze搭建待办事项智能体中“判断事项是否重复”环节的数据库1配置界面。界面中“输入”部分有do_des、do_content、time三个参数，均设置为引用，分别对应do_des、do_content、time输入。SQL语句为INSERT INTO todo_list (do_des,do_content,create_at) VALUES ({{do_des}},{{do_content}},{{time}}) 。输出部分有outputList、rowNum两个参数，outputList为Array - Object类型，rowNum为Integer类型。该图片与上下文介绍的输入参数、SQL语句及输出内容相呼应，是该环节数据库配置的具体呈现。](images/TtuObZSjsoqnsJxi4xNc3SEpntg.webp)
**输入参数：**

do_des，引用大模型生成摘要 do_content，引用开始节点的input time，引用当前时间

**SQL语句：**

INSERT INTO todo_list (do_des, do_content,create_at) VALUES (‘{{do_des}}’, ‘{{do_content}}’, ‘{{time}}’)

**输出：**

outputList，系统默认 rowNum，系统默认

#### 统一输出内容

将不同的情况返回的结果进行统一处理，最后返回给结束节点。
添加一个代码节点，这个节点处理也比较简单，就是判断一下是否重复。
![这是coze搭建待办事项智能体时，用于判断待办事项是否重复的代码节点配置界面截图。输入参数为status，是引用判断重复的大模型的输出结果，用于判断是否重复。代码节点内的代码以分支判断逻辑处理status参数，当status为true时，输出“该事项已经被放过”；当status为其他值时，输出“事项保存成功”，最终将处理后得到的output作为输出参数，传给结束节点，该代码节点的设置与上文提到的判断待办事项是否重复的节点功能要求完全匹配。](images/KQIVbNdl3o20jHxIqSGcwLAyneq.webp)
**输入参数：**

status，引用判断重复的大模型的输出结果

```JavaScript

async function main({ params }: Args): Promise<Output> {       const { status } = params          let output = ''       if (status === true) {           output = '该事项已经保存过'       }else{           output = '事项保存成功'       }       const ret = {           "output": output,       };          return ret;

```

**输出参数：**

output，传给结束节点的内容。结束节点选择，使用设定内容直接回答即可
![图片展示了coze搭建待办事项智能体工作流中“结束”节点的设置界面。该节点是工作流的最终节点，用于返回工作流运行后的结果信息。其选择回答模式为“使用设定的内容直接回答”，并有输出变量设置，参数名是“output”，参数值为“引用”，代码为“代码_1 - outpi”。该图片与上下文紧密相关，上下文提到在判断事项是否重复后，将不同情况的结果统一处理，最后返回给结束节点，此图直观呈现了结束节点的设置情况。](images/K61UbUZlmohW5wxjxr3cEmccnGo.webp)

#### 详细步骤

数据库查询节点
查询7天内添加的待办事项
![图片展示的是coze搭建待办事项智能体中数据库查询节点的设置界面。界面中输入部分有“新增”按钮，SQL部分显示查询7天内添加的待办事项的SQL语句，输出部分设置“outputList”为Array类型，“rowNum”为Integer类型。该图片与上下文紧密相关，是查询7天内添加的待办事项步骤中数据库查询节点的具体设置展示，直观呈现了节点的输入、SQL查询语句及输出参数配置情况。](images/N3vub0KkcouaB6xis4NcO6DZnNg.webp)
代码节点，处理数据库查询结果，将其转为字符串
![图片展示的是coze搭建待办事项智能体中代码节点的设置界面。输入部分显示参数名“outputList”，参数值为“引用”，引用自“数据库 - outp”。代码部分为一段JavaScript代码，定义了main函数，用于处理输入变量生成返回值，包括初始化变量、处理输出列表等逻辑。输出部分有“status”和“list”两个变量，类型分别为Integer和String。该图片与上下文紧密相关，是代码节点处理数据库查询结果并转为字符串的代码展示。](images/HeTpbWPZ3ouBqaxG3Htcl4KVnLd.webp)
代码：

```Bash

`async function main({ params }: Args): Promise<Output> {       let list = ''       let status = 0          const { outputList } = params          const list_arr:string[] = []          if(outputList.length > 0) {           status = 1           outputList.forEach((v, i) => {               list_arr.push(   `   事项 ${i+1}   ${v['do_content']}   `               )           })       }          list = list_arr.join('\n\n')          const ret = {           "status": status,           "list": list,       };          return ret;   }   `

```

选择器节点
判断7天内是否有待办事项
![这是coze搭建待办事项智能体流程中的选择器节点配置界面，该节点用于判断7天内是否有待办事项。界面显示选择器的条件分支设置：引用变量为代码返回的status值，选择条件为等于，比较值设为0，同时界面还标注了选择器的功能，即连接多个下游分支，满足设定条件则运行对应分支，均不满足则运行“否则”分支，还设有新增分支的操作选项，对应流程中判断7天内是否存在待办事项的步骤。](images/SA1ibPqnNopi5BxijF9cQVghnZf.webp)
大模型节点
处理用户的请求
![图片展示的是“大模型”节点设置界面。界面中“输入”部分，参数“list”引用代码节点处理的数据库查询结果，“input”引用开始节点的输入参数；“提示词”部分，角色为“作为一项事项管理专家来帮助我判断，是否存在与当前事项相关的事项，如果有就返回该事项的详情”，上下文为“待办事项列表如下：[list\]”，输出为“String”。该图片与文档中大模型节点处理用户请求的步骤相关，是大模型节点设置的具体呈现。](images/GkBdbhc6boOLtpxxzXhclGGZn6e.png)
输入参数：
list，引用代码节点处理的数据库查询结果
input，引用开始节点的输入参数

**输出参数：**

output，大模型的处理结果。
代码节点
将不同分支的结果统一处理为返回内容
![图片展示的是coze搭建待办事项智能体流程中代码节点的代码编写界面。代码为一个async函数，判断status是否为0，若为0则输出“无可查询的事项”，否则输出result。该图片与上下文紧密相关，上下文提到代码节点处理数据库查询结果并转为字符串，此图呈现了代码节点中代码的具体编写情况，是代码节点功能实现的代码示例。](images/FQ5jbL845oNliAx8tPncEOS3nqe.webp)
**输入参数：**

result，引用大模型的处理结果 status，引用代码节点的判断7天内是否存在待办事项的结果。

**代码：**

```JavaScript

async function main({ params }: Args): Promise<Output> {       const {result, status} = params          let output = ''          if(status === 0) {           output = '无可查询的事项'       }else{           output = result       }       const ret = {           "output": output,       };          return ret;

```

**输出参数：**

output，输出处理结果

### Agent的Prompt

![这张图片对应文档中Agent的Prompt相关内容，画面呈现的是某Agent搭建界面的局部，画面中有“编排”“单Agent（LLM模式）”等选项，还有红色箭头指向“人设与回复逻辑”这一核心内容，该内容为Agent设置过程中的关键环节，与文档里关于搭建待办事项智能体时的Agent Prompt配置要求直接相关，用于指导明确Agent的基础设定逻辑。](images/MYPpbIiGooECIgxoRqIcWV59nje.webp)

## 测试

### 测试保存待办事项

#### 尝试输入一个事项

![图片展示的是coze搭建的待办事项智能体测试结果。画面中显示“记录一个待办事项，明天晚上9点，去国图拜访领导，联系电话是123456789”，下方有“个人智能助理”标识及“运行完毕”字样，还配有绿色对勾图标。该图片与上下文紧密相关，是对上文尝试输入待办事项指令后的智能体响应结果展示，直观呈现了智能体对指令的处理情况。](images/UwOQbXxmaoPcnaxmwhccyiHSn6e.webp)