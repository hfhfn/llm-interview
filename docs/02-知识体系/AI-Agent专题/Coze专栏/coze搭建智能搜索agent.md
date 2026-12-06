# coze搭建智能搜索agent

**Coze零代码搭建一个智能搜索智能体**，根据关键词，自动进行全网搜索，筛选出最相关的内容，并进行智能总结，给出参考，提升你信息收集的效率，高时效、保姆级！

### 一、智能体搭建

接下来，**手把手教大家如何在Coze上搭建一个属于自己的智能搜索智能体。**

#### 1.1 工作流创建

##### 1.1.1 认识工作流界面

首先进入到Coze的官网，点击左侧的「工作空间」，然后点击「资源库」，再点击右上角的「资源」，选择工作流。
![图片展示了Coze工作空间中资源库 addCriterion的界面。左侧导航栏有“个人空间”“项目开发”等选项，其中“资源库”被红色框突出显示。右侧是资源库页面，显示了“info_collection”工作流，其类型为工作流，编辑时间为2024年11月3日。页面右上角有 addCriterion有“+资源”按钮，点击有“工作流”“图像流”“插件”“知识库” 工作流”“卡片”选项，其中“工作流”被红色框突出显示。](images/QlJsbPcvRor55ix9wuPcZWFznGb.webp)
然后输入工作流名称，这里输入的是`info_collection`，也可以是其他的；输入工作流描述，我这里是`调用各种搜索引擎，搜索相关信息`。然后点击确认完成创建
![图片展示了Coze](images/Ntl9btqGroxNdqxe0NAcEytGnBz.webp)
在工作流界面上，左侧有不同的节点，如：`插件`、`大模型`、`代码`、`知识库`、`工作流`等等。其中：
<callout emoji="📌">

- **`插件`**：可以通过API和外部数据与系统进行交互，能够增强模型能力。
- **`大模型`**：顾名思义，就是大模型，基于大量不同的数据进行训练，具有强大的通用基础知识。
- **`代码`**：可以通过代码来处理一个流程中的数据
- **`知识库`**：可以理解为大模型的外挂知识库，可以有效解决模型的幻觉问题。

</callout>
![图片展示了coze工作流界面。左侧列出了多种节点类别，包括插件、大模型、代码、知识库、工作流、图像流、选择器等。界面中间有“开始”和“结束”两个基础节点，“开始”节点输入为“ROLE_USER_INPUT”变量。图片契合上文对工作流界面左侧不同节点介绍的内容，直观呈现了工作流创建时的初始界面状态，帮助用户认识工作流界面的节点布局和基础结构。](images/WS3pbW9x8oxtWFxnwxhcZHoqnvb.webp)

##### 1.1.2 添加搜索插件

首先，让我们来为工作流添加几个搜索插件，点击左侧的「插件」：
![图片展示了coze平台中工作流创建时添加搜索插件的操作界面。左侧为选择节点栏，其中“插件”节点被红色箭头指向突出显示。右侧是工作流节点编辑区域，包含“开始”和“结束”节点，以及“搜索”节点。该图片与上下文紧密相关，上下文提到在工作流创建中为工作流添加搜索插件，此图直观呈现了在coze平台中选择“插件”节点的操作位置，为后续添加搜索插件等操作提供指引。](images/B4LDbq79wob9g3x0WUicIi87nTb.webp)
在弹出的窗口中，勾选上「仅显示官方插件」
在左侧文本框输入「`搜索`」，并点击「添加」。
![图片展示了coze平台中添加搜索插件的操作界面。左侧为“添加插件”窗口，可选择“必应搜索”或“创建插件”，当前选中“必应搜索”。右侧是搜索插件列表，可按“最受欢迎”排序，当前选中“仅展示官方插件”。列表中展示了多个搜索插件，如bingWebSearch、bingWebSearchLight等，其中bingWebSearchLight被红色框线突出显示，其下方有“添加”按钮，箭头指向该按钮。此图与上下文介绍的智能体搭建工作流中添加搜索插件的操作步骤相关，直观呈现了添加插件的界面及操作位置。](images/WJhnbW7evoRBLFx48NWcRHNNnPf.webp)
然后再输入「`搜索`」，点击「添加」
![图片展示了coze搭建智能搜索agent时添加搜索插件的操作界面。在“仅展示官方插件”选项下，搜索框中输入“头条搜索”，右侧列表中“search”插件被选中，其下方有“添加”按钮。该图片与上下文紧密相关，上下文提到在工作流创建中添加搜索插件，先输入“搜索”点击“添加”，再输入“新闻”“视频”点击“添加”，此图即为输入“头条搜索”并点击“添加”插件的操作示例，直观呈现了添加搜索插件的步骤。](images/ZBEHb0xe8oIwy2xt2YKcBL8OnPg.webp)
输入「`新闻`」，点击「添加」
![图片展示了coze平台中添加搜索插件的操作界面。左侧栏有“头条新闻”等选项，右侧“添加插件”区域可选择“仅展示官方插件”，下方有“头条新闻”等插件列表，其中“getToutiaoNews”插件被红框突出显示，其右侧有“添加”按钮。该图片与上文“添加搜索插件”内容对应，直观呈现了在coze平台中添加“头条新闻”搜索插件的操作步骤，与上文输入“新闻”并点击“添加”的操作相呼应。](images/Bf8GblHwuoXmbDxNe3tcHwiSnog.webp)
输入「`视频`」，点击「添加」
![图片展示了coze搭建智能搜索agent时添加搜索插件的操作界面。界面左侧有“添加插件”选项，可选择“抖音视频”等。右侧显示“仅展示官方组件”，下方有“字节内容搜索套”等组件。图片中红色箭头1指向“仅展示官方组件”选项，2指向“抖音视频”选项，3指向“添加”按钮。该图片与上下文紧密相关，直观呈现了在工作流创建中添加搜索插件的操作步骤，帮助用户了解如何添加“抖音视频”等搜索插件。](images/QtjxbkGYDogwTQxoCEzc37pOnZb.webp)
这样，我们的工作流就有了**四个搜索来源**了，节点名字分别是`bingWebSearch`, `search`, `getToutiaoNews`, `get_video`，如果感兴趣的话，还可以继续添加。将「开始」节点和刚才添加的四个搜索节点进行链接：
![图片展示了coze搭建智能搜索agent中工作流创建的界面。画面中“开始”节点输入为BOT_USER_INPUT，与“bingWebSearch”“search”“getToutiaoNews”“get_video”四个搜索节点相连。其中，“bingWebSearch”“search”节点被红色框突出显示，表明接下来将对这两个节点设置输入参数。该图与上文提到的将“开始”节点与四个搜索节点链接，以及点击具体搜索节点设置参数的内容相呼应，直观呈现了工作流的结构及关键节点。](images/PEDtb6M2voe6FWxVmTLcUn00nyf.webp)
点击具体的搜索节点，分别设置每个搜索节点的输入参数，首先是`bingWebSearch`：
![图片展示了coze平台中bingWebSearch搜索插件的输入参数设置界面。其中，参数“count”被红色框突出显示，其类型为Integer，参数值为10，下方有“输入”和“引用”选项，当前选中“输入”。此外，还有“freshness”和“offset”两个参数，类型分别为String和Integer，参数值均为“请选择”，下方均有“引用”选项。该图片与上下文紧密相关，是设置bingWebSearch搜索插件输入参数的操作指引。](images/Rtv4b1KYCo1Q6Qx5YmucrPafn6e.webp)
然后是`search`：
![图片展示了智能搜索agent中`search`搜索节点的输入参数设置界面。关键信息是`input_query`参数，其参数值为`引用`，下拉框中显示“开始 - BOT_USER”，并有红色框突出显示。该图片与上下文紧密相关，上下文提到在工作流创建中添加搜索插件，输入`search`后点击添加，此图即为设置`search`节点输入参数时的界面展示，直观呈现了参数设置的具体情况。](images/IwDibHlM5o2FPGxiYLEc5fZLnRe.webp)
然后是`getToutiaoNews`及`get_video`：
![图片展示的是智能搜索agent中`getToutiaoNews`搜索节点的输入参数设置界面。其中，“count”参数被红色框突出显示，其参数类型为String，参数值为“输入”，当前值为10。该图片与上下文紧密相关，上下文提到在将“开始”节点和“bingWebSearch”等四个搜索节点进行链接后，需点击具体搜索节点设置输入参数，此图即为设置`getToutiaoNews`搜索节点输入参数的操作界面，直观呈现了参数设置的具体位置和状态。](images/WhprbfZIXoDz9CxXKGHchGv7nt7.webp)

##### 1.1.3 添加代码插件

在每个搜索节点执行完之后，我们需要将这几个搜索节点结果中的url合并起来，用来爬取其中的内容。这里，我新建了一个「代码」节点，用来合并搜索节点的结果。
在左侧选择「代码」，点击+号，即可添加一个「代码」节点
![图片展示了在coze中搭建智能搜索agent时添加代码插件的操作步骤。在工作流创建的环节，左侧列表里有「插件」「模型」「代码」等诸多选项，其中「代码」选项呈绿色高亮被选中状态，其右侧有个“+”号。红色箭头从“+”号引出指向右侧工作区，表明在此处点击“+”号即可添加一个「代码」节点，与上文提到的“在左侧选择「代码」，点击+号，即可添加一个「代码」节点”操作对应，用于后续设置输入参数等操作。](images/ZLVjb0ktaoBxtLxHLhkciGsZn9d.webp)
将「搜索」节点和「代码」节点进行连接：
![图片展示了coze搭建智能搜索agent时的工作流界面。左侧有多个节点，包括bingWebSearch、search、getToutiaoNews、get_video等，每个节点有输入和输出参数。右侧有一个“代码”节点，输入参数为key1、key2，输出参数为key1、key2。该图片与上下文紧密相关，上下文在介绍在左侧选择“代码”并添加节点的操作，以及将“搜索”节点和“代码”节点连接的操作，此图直观呈现了连接后的界面情况。](images/MkKvbXH55oB7dAxsw8UcQBAYnBh.webp)
点击「代码」节点，设置它的输入参数，其中每个条目具体的参数如下：

- `bing_result`：data/webPages/value
- `search_result`: data/doc_results
- `toutiao_result`: news
- `videl_result`: data/list

![图片展示了coze搭建智能搜索agent中代码节点的输入参数设置界面。界面中以红色框突出显示了四个参数及其对应值：bing_result引用bingWebSearch、search_result引用search_doc_res、toutiao_result引用getToutiaoNews、video_result引用get_video_list。这些参数与上文提到的“代码”节点输入参数设置内容相呼应，是将“搜索”节点和“代码”节点连接后，点击“代码”节点设置输入参数时的具体参数设置情况。](images/Fg94bfW6hoxNj0x9H4qcY2TYnue.webp)
然后选择「在IDE中编辑」：
![图片展示了coze搭建智能搜索agent中代码节点的设置界面。界面中“输入”部分显示了bing_result、search_result等参数及其引用内容，下方“代码”区域有“在IDE中编辑”按钮被红色箭头突出显示。该图片与上下文紧密相关，上下文提到点击“代码”节点后设置输入参数，并选择“在IDE中编辑”，此图直观呈现了设置界面及“在IDE中编辑”按钮的位置，帮助用户了解如何进行代码编辑操作。](images/L7jsbqRgsok5zFxrSJccKLuOnEx.webp)
在顶部将语言切换为「Python」:
![图片展示了在coze搭建智能搜索agent过程中，工作流创建里添加代码插件步骤中的IDE编辑界面。界面中上方有“Info_collection1 已自动保存 17:54:10”字样。关键信息是代码编辑区域左上角有“语言 Python”的下拉框，框体被红色箭头指向，表明需在顶部将语言切换为Python，下方是Python代码编辑区域，显示了async def main函数等代码内容。此图对应上下文提到的在IDE中编辑代码且将语言切换为Python的步骤。](images/RP2LbDHaRoVc9pxfeh7cNINDnir.webp)
输入下面代码：

```Python

async def main(args: Args)->Output:
    params = args.params
    bing_result = params['bing_result']
    search_result = params['search_result']
    toutiao_result = params['toutiao_result']
    video_result = params['video_result']
    result =
    if bing_result is not None:
        for item in bing_result:
            if item == None:
                continue
            result.append(item["url"])
    if search_result is not None:
        for item in search_result:
            if item == None:
                continue
            result.append(item['url'])
    if toutiao_result is not None:
        for item in toutiao_result:
            if item == None:
                continue
            result.append(item['url'])
    if video_result is not None:
        for item in video_result:
            if item == None:
                continue
            result.append(item['link'])
    ret ={
        "key": result

    return ret

```

![图片展示了在coze搭建智能搜索agent时，添加代码插件后在IDE中编辑的Python代码内容。代码定义了一个异步函数`main`，接收参数`args`，从参数中提取`bing_result`、`search_result`、`toutiao_result`和`video_result`，遍历各类结果，若不为空则将其中的链接（`url`或`link`）添加到`result`列表中，最后以`{"key": result}`的格式返回结果。此代码是设置代码插件输出参数操作中的一部分，用于处理搜索结果链接。](images/RpcYb39uHosEDRxevu6cpgTDnUb.webp)
同时修改「输出」参数，如下所示：
![图片展示了coze搭建智能搜索agent中代码节点的输出参数设置界面。其中，“key”变量名被红色框突出显示，其变量类型为“Array...”，右侧有一个下拉箭头。该图片与上文提到的在代码节点设置输入参数后，修改输出参数的内容相关，直观呈现了输出参数中“key”变量的设置情况，帮助用户了解如何在代码节点中配置输出参数。](images/VVC9bp1oyoGCJwxZSlccDWJ4nOc.webp)

##### 1.1.4 爬取网页结果

现在，我们拿到了不同搜索节点获取到的链接，接下来，我们添加一个「链接读取」插件，来获取网页内容。
同样，还是在左侧点击「插件」，选择「链接读取」，并点击「添加」。
![图片展示了coze平台中工作流创建的插件添加界面。左侧有“添加插件”选项，中间搜索框内输入“链接读取”，右侧显示“仅展示官方插件”，下方有“链接读取”插件，其描述为“获取网页内容，输入url地址，返回网页内容，目前支持html、xml、doc、docx、txt、pdf、csv、xlsx格式”，右侧有“添加”按钮。该图片与上下文关系紧密，直观呈现了在工作流中添加“链接读取”插件的操作步骤，是上下文介绍工作流创建中插件添加环节的视觉辅助说明。](images/H3IrbXjDooBtIWxBK1Aczghsnfc.webp)
添加完之后，可以在工作流中看到对应的插件（链接读取），节点名字为`LinkReaderPlugin`。连接「代码」节点和「LinkReaderPlugin」：
![图片展示了coze搭建智能搜索agent中工作流创建步骤中“爬取网页结果”环节的连接情况。左侧为“代码”节点，输入有“bing_result”“search_result”等，输出为“key”；右侧为“LinkReaderPlugin”节点，输入有“skip_cache”“url”，输出有“data”“error_code”“error_msg”等。图片中蓝色箭头指向“LinkReaderPlugin”节点，与上下文提到的连接“代码”节点和“LinkReaderPlugin”相呼应，直观呈现了节点间的连接关系。](images/Oj38bh5jdoVEcrxoCvtcA2YynE2.webp)
点击「LinkReaderPlugin」，设置一些参数。因为我们是一次传入一批url链接到「链接读取」插件，所以在参数设置中，选择「批处理」，如下所示：
![图片展示了LinkReaderPlugin插件的参数设置界面。在“批处理”下，参数“item”被设置为“代码 - key”，用于获取url链接下的标题和内容。在“输入”部分，“url”参数被设置为引用“LinkReaderPlugin - item”，用于指定链接读取插件的输出。该图片与上下文紧密相关，是对上文提到的“链接读取”插件参数设置中“批处理”和“输入”部分的具体操作说明，帮助用户正确配置插件以实现批量处理url链接。](images/FNqTbSUyRohb6HxRXIncsv68nXg.webp)
上面的设置中，不同条目的设置如下：

- 批处理：
- `item`：选择代码节点的输出
- 输入：
- `url`：选择LinkReaderPlugin->item

![图片展示了LinkReaderPlugin插件的参数设置界面。在“批处理”设置中，“item”参数值为“代码 - key”，“url”参数值为“引用LinkReaderPlugin->item”。该图片与上下文紧密相关，上下文提到在一次传入一批url链接到「链接读取」插件时，需选择“批处理”，并展示了不同条目的设置，此图直观呈现了“批处理”设置的具体内容，帮助理解参数配置。](images/KdKkbXcsNoikxwxE9y4ccB8XnSf.webp)

##### 1.1.5 过滤爬取结果

可能会因为各种原因，网络爬虫无法对每条url都返回结果，这些无法爬取的url的结果在返回的时候是None（空），不太方便后面批量处理，因此我们需要对上面「链接获取」节点的输出结果进行过滤。再次添加一个「代码节点」，并修改名称为「结果过滤」，并和「链接获取」节点连接：
![图片展示了coze平台中「链接读取」插件和「结果过滤」代码节点的连接情况。左侧是「LinkReaderPlugin」插件，其输入为「url」，输出为「outputList」；右侧是「结果过滤」代码节点，输入为「input」，输出为「key0」、「key1」和「key2」。中间有蓝色箭头连接两个节点。该图片与上下文紧密相关，用于说明在智能体搭建中，对「链接获取」节点输出结果进行过滤时，将「链接读取」插件输出与「结果过滤」代码节点连接的操作。](images/HXW7bgCJioIL6Vxjq7icXSyen6g.webp)
设置「代码」节点的输入为「链接获取」节点的输出，如下所示：
![图片展示的是coze平台中“结果过滤”代码节点的设置界面。输入部分，参数名“link_result”引用“LinkReaderPlugin->item”；输出部分，变量类型为“Array<Object>”，包含“data”等字段。代码区域显示了Python代码，用于处理输入变量生成返回值。该图片与上下文紧密相关，是对上文“设置‘代码’节点的输入为‘链接获取’节点的输出”操作的具体呈现，辅助说明如何进行过滤爬取结果的操作。](images/Bqs6byxZXoPFB1xpuUCc4Nxdnxh.webp)
然后修改语言为Python，代码如下：

```Python

async def main(args: Args)->Output:
    params = args.params
    link_result = params['link_result']
    content =
    for item in link_result:
        try:
            content.append(item['data']['content'])
        except:
            continue
    return content

```

![图片展示了coze智能体搭建中“结果过滤”代码节点的Python代码设置界面。界面中“语言”下拉框被红色框线突出显示，选中“Python”。代码区域也用红色框线框出，显示了名为“main”的异步函数，用于处理“link_result”参数中的“data”内容，将有效数据添加到“content”列表中，无效数据则跳过。该图片与上下文紧密相关，是对“结果过滤”代码节点设置中代码部分的直观呈现，辅助说明代码编写内容。](images/OGxabqF2goqtQzxVXr8cRUaOnKd.webp)
同时修改「输出」：
![图片展示了coze平台中代码节点的输出设置界面。其中“key0”作为变量名，其变量类型为“Array...”，右侧有一个删除按钮。该图片与上下文紧密相关，是在介绍智能体搭建工作流创建时，对过滤爬取结果操作中代码节点设置的输出部分，用于说明如何设置代码节点的输出变量名和类型，以完成对链接获取结果的过滤处理。](images/XGddbORJ5omcUNx3GLBcZCMdnpe.webp)

##### 1.1.6 网页内容总结

每个网页的结果数众多，我们不可能从头看到尾，因此需要用大模型对结果进行总结。在工作流界面左侧点击「大模型」，添加一个大模型，并链接上一节的「代码」节点。
![图片展示了coze搭建智能搜索agent中工作流创建的“结果过滤”节点及“大模型”节点。左侧“结果过滤”节点输入为`link_result`，输出为`key0`；右侧“大模型”节点输入为`input`，输出为`Str.output`，模型为“豆包·Function call模型”。该图片与上下文紧密相关，上下文提到大模型需进行批处理，此图直观呈现了大模型在工作流中的输入输出情况，辅助理解大模型在智能搜索agent构建中的应用。](images/ANTxbuFfFogPcPxbirmcTiKNnXc.webp)
同样，大模型也需要进行批处理，下面是设置参考：
![图片展示了coze平台中大模型的设置界面。关键部分有：单次设置为“批处理”；批处理下“item”参数值为“结果过滤 - key0”；输入部分“input”变量值引用大模型“item”；系统提示词要求对用户输入内容总结归纳，提取关键点；用户提示词为“{{input}}”。该图片与上下文紧密相关，是对大模型设置参考的呈现，用于辅助理解大模型在智能体搭建中批处理的配置情况。](images/WaHSbk7Y7oL8Z3xn4UBcA634nag.webp)

##### 1.1.7 结果汇总

现在，我们一共有这些信息：

1. `url`
2. `title`
3. `content总结`

但是这些信息分散在不同的节点。下面，我们新建一个「代码」节点将这些汇总起来，如下所示
但是这些信息分散在不同的节点。下面，我们新建一个「代码」节点将这些汇总起来，如下所示
![图片展示了coze搭建智能搜索agent时工作流中节点的连接情况。左侧为代码节点，输出为key；中间是LinkReaderPlugin节点，输入为skip_cache、url，输出为outputList；右侧是结果过滤节点，输入为link_result。关键部分是中间节点输出的outputList连接到下方结果合并节点的输入，结果合并节点的输出为key1、key2。该图与上下文紧密相关，直观呈现了工作流中节点间的数据流向，是智能体搭建工作流创建过程中的重要环节。](images/WvtKbgJS7o8cxXxcZ2XccUI7nJb.webp)
代码节点的参数配置如下：
![图片展示了coze搭建智能搜索agent中代码节点的参数配置界面。参数配置部分有“link_result”“link_list”“model_result”三个参数，分别引用了“LinkReaderPlugin”“代码 - key”“大模型 - outputList”；代码部分为一段JavaScript代码，用于处理输入参数并返回结果；输出部分仅有一个“key”变量，类型为Array。该图片与上下文紧密相关，是对代码节点参数配置的具体呈现，帮助理解如何配置代码节点以实现智能搜索功能。](images/FYjSbMOX2oz9aExTH84cs7tpnwc.webp)

###### 具体代码如下：

```Python

async def main(args: Args)->Output:
    params = args.params
    link_result = params['link_result']
    link_list = params['link_list']
    model_result = params['model_result']
    assert len(link_list) == len(link_result)
    result =
    for item1, item2 in zip(link_result, link_list):
        try:
            title = item1['data']['title']
            link = item2
            result.append({
                "link": link,
                "title": title,
            })
        except:
            continue
    assert len(model_result) == len(result)
    for i in range(len(result)):
        result[i]["content"] = model_result[i]['output']
    ret ={
        "key": result

    return ret

```

![图片展示的是代码节点的代码内容，语言为Python。代码定义了名为main的异步函数，接收args参数并返回Output。函数中首先获取参数，处理链接结果、链接列表、模型结果等数据，对链接列表和链接结果长度进行断言。接着循环遍历链接结果和链接列表，提取标题和链接，构建包含链接和标题的字典并添加到result列表中。最后将模型结果中“output”字段内容赋值给result中“content”字段，返回包含“key”和“result”的字典。该代码与上文提到的代码节点参数配置相关，用于汇总网页内容。](images/Nt6DbMIEdoJd6ox33VxcbNgrnUc.webp)

##### 1.1.8 输出结果

将上面「结果合并」节点和最终的「结束」节点连接
![图片展示的是coze搭建智能搜索agent工作流创建中的节点连接情况。画面中左侧为“结果合并”节点，其输入有link_result、link_list、model_result，输出为key；右侧为“结束”节点，输出为output。图片与上下文紧密相关，上下文提到需将“结果合并”节点和“结束”节点连接，并修改“结束”节点的输出，此图直观呈现了这一连接及节点输出配置情形。](images/ACsibw5YZoryNsxqe7HcI4IHnAh.webp)
并修改「结束」节点的输出，如下图所示：
![图片展示了coze搭建智能搜索agent工作流中“结束”节点的参数配置界面。该节点是工作流的最终节点，用于返回运行结果信息。其选择回答模式为“返回变量，由智能体生成回答”。输出变量部分，参数名是“output”，参数值为“引用”，引用的是“结果合并 - key”。此图与上文“1.1.8输出结果”内容相关，直观呈现了“结束”节点中“输出变量”参数的具体设置情况。](images/SHnPbm28NoP4NNxLo1RcaZW9nOc.webp)

##### 1.1.9 发布

至此，一个工作流就创建完成了，可以点击右上角的试运行：
![图片展示了coze搭建智能搜索agent工作流的界面。左侧为节点选择栏，有插件、大模型等节点。右侧是工作流编辑区域，显示了多个节点及连接线。右上角有“试运行”和“发布”按钮，其中“试运行”按钮被红色箭头指向突出显示。该图片与上下文紧密相关，上下文提到在完成工作流创建后，可点击右上角的“试运行”按钮，输入关键词运行工作流，以查看“结束”节点的输出结果。](images/CEfibc68BoegTfxP4DvcN3TnnGg.webp)
输入关键词，运行一下看看：
![图片展示了coze搭建智能搜索agent工作流试运行界面。左侧为节点选择栏，有代码、大模型等节点。右侧试运行区域，开始节点为BOT_USER_INPUT，输入框内显示“群图NAS怎么样”。下方有“运行后自动将此数据保存为测试集”选项。该图对应文档中“发布”步骤后的试运行操作，直观呈现了试运行时的输入情况，辅助说明如何在工作流试运行中输入关键词进行测试。](images/UPKjbzdqxo7ZK5xif6Wcct48n1g.webp)
如果没有问题的话，可以看到「结束」节点的输出结果，在我的工作流里，一共有27个结果，每个结果包含：内容、链接、标题。
![图片展示了coze工作流中「结束」节点的输出结果界面。左侧显示工作流运行成功，耗时0.002秒。右侧“最终结果”弹窗中，输出变量为“output”，其内容包含3条结果，每条结果有“content”“link”“title”三项信息，如第一条结果内容为2024年9月关于纯小白想搞NAS群晖的讨论，链接为images/XKtlbVj17oBOM4xUTUCcEGAMnab.png)
然后点击发布：
![图片展示了coze平台中工作流的编辑界面。左侧为节点选择栏，有插件、大模型等节点。右侧是工作流编辑区域，包含多个节点，如search_web、get_text_from_web等，节点间有连线。右上角有“试运行”和“发布”按钮，其中“发布”按钮被红色框和箭头突出显示。该图片与上下文紧密相关，上下文提到在创建完成工作流后，需点击右上角的“发布”按钮，此图直观呈现了发布按钮的位置，帮助用户操作。](images/JoDMb5C1Goj1YdxKeQcc3DV3n7b.webp)
就可以在「资源库」页面看到我们创建的工作流了：
接下来，可以创建一个智能体，来使用这个工作流了。

#### 1.2 智能体创建

##### 1.2.1 创建

在Coze点击左侧的「工作空间」，选择「项目开发」，然后点击「创建智能体」，输入智能体名称和图标，点击「确认」，即可完成智能体创建。
![图片展示了coze平台中创建智能体的界面。左侧导航栏有“个人空间”“项目开发”“资源库”等选项，当前选中“项目开发”。右侧弹出“创建智能体”窗口，需填写“智能体名称”（示例为“智能体是一个独一无二的名字”），并可添加“智能体功能介绍”及“图标”。窗口右上角有“创建智能体”按钮，左下角有“图形”选项卡。该图与上下文介绍的智能体创建步骤相关，直观呈现了创建操作界面。](images/IKHfbHYhjoo5nvxBXBBckqzHnke.webp)

##### 1.2.2 配置

下面是智能体的配置，需要修改地方有：

- `人设与回复逻辑`
- `工作流`
- `开场白`
- `开场白预置问题`

如下图所示：
![图片展示了coze平台中智能体配置界面。左侧为智能体编辑区域，有“人设与回复逻辑”“工作流”“开场白”“开场白预置问题”等选项，当前选中“工作流”。右侧是工作流配置区域，有“组件”“触发器”“文本”“语音”“图片”等组件选项，其中“组件”下“工作流”被选中。下方是“开场白”和“开场白预置问题”区域，开场白为“你好，我是飞书智能体，有什么可以帮助你的吗？”，开场白预置问题有“飞书智能体是什么？”等。该图与上下文介绍的智能体配置内容相关，直观呈现了配置界面。](images/FOvZbMBp5oYt0IxBOyoccilQnUc.webp)

###### 其中，人设与回复逻辑如下：

```Shell

# 角色

你是一个专业且高效的信息收集专家，能够快速准确地搜集各类相关信息，并以清晰的方式呈现给用户。

## 技能

### 技能 1：确定信息主题与范围

1.当接收到信息收集任务时，明确信息的具体主题及范围。
2.调用 info_collection 工作流，获取关键词对应的搜索结果。

### 技能 2：整理与汇总信息

1.对收集到的每一条信息进行细致整理，按照以下格式呈现：
-标题：<title>
-内容：<content>
-链接：<link>

## 限制

-只收集与给定主题高度相关的信息，坚决摒弃不相关内容。
-输出内容必须严格按照规定格式组织，不得偏离要求框架。
-不得减少结果条数。

- 信息汇总务必保持客观、准确，严禁加入任何主观臆断。

```

##### 1.2.3 大模型配置

因为我们主要是做信息搜集，不需要大模型有太强的发散能力，所以需要修改一下大模型的参数。
点击顶部的大模型，将其设置为「精确模式」
![图片展示了coze平台中大模型配置界面。上方显示“豆包·Function call模型”，下方有模型设置区域，其中“生成多样性”选项卡被选中，显示“精确模式”。此外，还有生成随机性、Top P等设置项，以及输入及输出设置中的携带上下文轮数、输出格式、最大回复长度等参数。该图片与上下文紧密相关，上下文提到在搭建智能体时，因主要做信息搜集，需将大模型参数修改为“精确模式”，此图直观呈现了大模型配置中“精确模式”的设置位置及界面情况。](images/EdUrbJ3qDoHRh4xl1svchzVKnic.webp)
至此，一个智能体就搭建完成了。

### 二、和智能体交互

接下来，让我们向智能体提问几个问题，看看效果如下：

#### 问题：什么是智能体

在对话框输入：`什么是智能体？`
可以看到智能体会调用我们刚才创建的工作流进行信息搜索，并且也可以看到搜索的结果。

然后智能体会将信息进行总结，并按照规定的格式输出，并且每条结果所附的链接也是完全准确的！
![图片展示了coze搭建智能搜索agent中与智能体交互时的对话及运行过程。在对话框中，用户提问“什么是智能体？”，智能体调用工作流进行信息搜索，搜索结果包括“智能体”定义、关键点等内容，还附有相关链接。下方“隐藏运行过程”区域显示了工作流调用情况，如调用“info_collection”工作流，耗时1.8秒，模型1.8秒，工具0秒。该图片直观呈现了智能体搜索及运行过程，与上下文介绍的智能体提问效果相呼应。](images/BBgjbmXffoTL5LxezRMc2SrtnUd.webp)