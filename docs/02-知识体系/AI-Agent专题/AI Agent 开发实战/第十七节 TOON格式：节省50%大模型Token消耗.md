# 第十七节 TOON格式：节省50%大模型Token消耗

![图片展示了TOON格式的工作 addCriterion()，即Token-Oriented Object Notation，是一种专为与大语言模型高效通信设计的数据序列化格式。其工作流程为JSON经encode()转换为TOON，再输入LLM。TOON比JSON平均少用30 - 60%的Token，且检索准确率更高。图片还说明TOON适合重复结构、表格、字段变化及深度树等](images/YjDDbGxMIooUQNx2rHXcSgODnfc.webp)

## 一、什么是TOON格式

TOON（Token-Oriented Object Notation，面向Token的对象表示法）是一种专为与大语言模型高效通信而设计的数据序列化格式。
与为JavaScript互操作性设计的JSON不同，TOON优先考虑：
<callout emoji="🤜">

1. **最小Token用量**：每个语法元素都针对分词器效率进行优化
2. **LLM可读性**：结构化设计便于AI模型理解
3. **人类可读性**：类似YAML的简洁缩进语法
4. **类型保留**：保持所有JSON数据类型（字符串、数字、布尔值、null、数组、对象）

</callout>

### 为什么Token优化很重要

<sheet sheet-id="okr7S8" token="KuvYso2a6h1vuytpb9kcfzJknmc"></sheet>
对于每月处理数百万Token的应用，TOON可以节省数千美元的成本。

## 二、TOON与JSON的Token对比

### 示例1：用户数据

**JSON格式（156字符，约39个Token）：**

```JSON

{"users": [{"id": 1, "name": "Alice", "role": "admin", "active": true},{"id": 2, "name": "Bob", "role": "user", "active": true},{"id": 3, "name": "Charlie", "role": "user", "active": false}]}

```

**TOON格式（98字符，约25个Token）：**

```YAML

users[3]{id,name,role,active}:1,Alice,admin,true2,Bob,user,true3,Charlie,user,false

```

### 示例2：API响应

**JSON格式（289字符，约72个Token）：**

```JSON

{"status": "success","data": {"products": [{"sku": "A001", "name": "Widget", "price": 29.99, "stock": 150},{"sku": "A002", "name": "Gadget", "price": 49.99, "stock": 75},{"sku": "A003", "name": "Gizmo", "price": 19.99, "stock": 200}]},"timestamp": "2026-01-10T10:30:00Z"}

```

**TOON格式（168字符，约42个Token）：**

```YAML

status: successdata:products[3]{sku,name,price,stock}:A001,Widget,29.99,150A002,Gadget,49.99,75A003,Gizmo,19.99,200timestamp: 2026-01-10T10:30:00Z

```

## 三、TOON语法详解

### 基本类型

```YAML

# 字符串（简单字符串无需引号）name: Alicemessage: Hello World# 数字age: 25price: 99.99negative: -42# 布尔值active: truedeleted: false# 空值data: null

```

### 对象

```YAML

# 简单对象user:name: Aliceage: 25email: alice@example.com# 嵌套对象config:database:host: localhostport: 5432cache:enabled: truettl: 3600

```

### 数组

```YAML

# 简单数组colors[3]:redgreenblue# 对象数组（紧凑表格格式）users[3]{id,name,role}:1,Alice,admin2,Bob,user3,Charlie,guest# 混合数组items[4]:string value42truenull

```

### 表格格式（核心创新）

TOON最强大的特性是针对具有一致键的对象数组的表格格式：

```YAML

# 语法：arrayName[count]{key1,key2,key3}:products[5]{id,name,price,category,inStock}:1,Laptop,999.99,Electronics,true2,Mouse,29.99,Electronics,true3,Desk,199.99,Furniture,false4,Chair,149.99,Furniture,true5,Monitor,299.99,Electronics,true

```

> 这消除了每个对象重复键名的问题，而这正是JSON数组中Token浪费的主要来源。

## 四、实际应用场景

### ChatGPT函数调用

在使用GPT-4的函数调用时，响应数据可以使用TOON格式：

```JavaScript

const systemPrompt = `
返回结构化数据时，使用TOON格式：

- 对象使用缩进
- 对象数组使用表格格式：name[count]{keys}: values
- 这可以显著减少Token用量

`;
// TOON格式的函数响应示例const toonResponse = `
searchResults[3]{title,url,snippet}:
  最佳实践指南,/docs/best-practices,了解推荐的方法
  API参考,/docs/api,完整的API文档
  教程,/docs/tutorial,分步指南
`;

```

### RAG（检索增强生成）

在向提示词注入上下文时，TOON显著减少Token开销：

```JavaScript

// 使用JSON上下文const jsonContext = JSON.stringify(documents); // 约2000 Token// 使用TOON上下文const toonContext = encode(documents); // 约1200 Token（节省40%）

```

### 结构化输出解析

请求LLM以TOON格式输出以便高效解析：

```JavaScript

const prompt = `
分析以下文本并以TOON格式返回结果：
文本："${userInput}"
返回格式：
sentiment: positive/negative/neutral
confidence: 0-1
keywords[n]:
  keyword1
  keyword2
entities[n]{type,value,confidence}:
  type1,value1,conf1
`;

```

### 批量处理

对于批量API调用，TOON大幅降低成本：

```JavaScript

// 处理1000条记录// JSON：约50,000 Token// TOON：约30,000 Token// 按GPT-4费率计算，每批次节省：$0.20

```

## 五、实现指南

### 安装

```Bash

npm install @toon-format/toon

```

### 基本用法

```JavaScript

import { encode, decode } from '@toon-format/toon';
// 将JSON转换为TOONconst jsonData =
  users:
    { id: 1, name: 'Alice', role: 'admin'
    { id: 2, name: 'Bob', role: 'user'

};
const toonString = encode(jsonData);
console.log(toonString);
// 输出：// users[2]{id,name,role}://   1,Alice,admin//   2,Bob,user// 将TOON转换回JSONconst parsedData = decode(toonString);
console.log(JSON.stringify(parsedData, null, 2));

```

### 与OpenAI集成

```JavaScript

import OpenAI from 'openai';
import { encode, decode } from '@toon-format/toon';
const openai = new OpenAI();
async function queryWithToon(data)
  const toonData = encode(data);
  const response = await openai.chat.completions.create({
    model: 'gpt-4-turbo',
    messages:

        role: 'system',
        content: '处理以下TOON格式的数据，并以TOON格式响应。'

        role: 'user',
        content: toonData

  });
  return decode(response.choices[0].message.content);
}

```

### Token估算

```JavaScript

function estimateTokens(text)
  // 粗略估算：约4个字符对应1个Tokenreturn Math.ceil(text.length / 4);
}
function calculateSavings(jsonData)
  const jsonString = JSON.stringify(jsonData);
  const toonString = encode(jsonData);
  const jsonTokens = estimateTokens(jsonString);
  const toonTokens = estimateTokens(toonString);
  const savings = Math.round((1 - toonTokens / jsonTokens) * 100);
  return
    jsonTokens,
    toonTokens,
    savings: `${savings}%`
  };
}

```

## 六、最佳实践

### 对同构数组使用表格格式

```YAML

# 推荐：对一致的对象使用表格格式orders[100]{id,customer,total,status}:1,Alice,99.99,shipped2,Bob,149.99,pending...# 避免：当键一致时使用单独的对象orders:- id: 1customer: Alicetotal: 99.99status: shipped

```

### 保持键名简短但有意义

```YAML

# 推荐：简洁的键名users[3]{id,nm,rl,act}:1,Alice,admin,true# 避免：冗长的键名users[3]{userId,userName,userRole,isActive}:1,Alice,admin,true

```

### 批量处理相似操作

```YAML

# 推荐：批量处理多个项目updates[5]{id,field,value}:1,status,active2,status,inactive3,name,NewName4,email,new@email.com5,role,admin

```

### 发送前验证

```JavaScript

import { encode, decode } from '@toon-format/toon';
function validateToon(toonString)
  try
    const parsed = decode(toonString);
    const reencoded = encode(parsed);
    return true;
  } catch (e)
    console.error('无效的TOON:', e.message);
    return false;

}

```

## 七、常见问题

### TOON与所有LLM兼容吗？

是的，TOON设计为可被任何能理解结构化文本的LLM解析。它与GPT-4、Claude、Gemini和其他主流模型配合良好。由于格式易于人类阅读，LLM无需特殊训练即可解释。

### TOON能处理复杂的嵌套结构吗？

完全可以。TOON支持对象和数组的任意嵌套。但是，对于具有一致键的对象数组，Token节省最为显著。

### JSON转换为TOON会丢失数据吗？

不会，TOON是无损格式。所有JSON数据类型（字符串、数字、布尔值、null、数组、对象）在转换过程中都会保留。

### 如何处理TOON中的特殊字符？

包含逗号、冒号或换行符的字符串应使用引号。编码器会自动处理：

```YAML

message: "Hello, World!"path: "C:\\Users\\name"

```

### 编码/解码的性能开销是多少？

编码/解码非常快（典型负载为微秒级）。由于减少API延迟而节省的时间通常远超编码开销。

## 八、总结

TOON格式代表了与LLM高效数据通信的重大进步。通过减少30-50%的Token用量，它提供：
<callout emoji="🤜">

- **成本节省**：直接降低API成本
- **更快响应**：更少的Token意味着更低的延迟
- **更高吞吐量**：在速率限制内处理更多数据
- **更清晰的提示词**：更易读的结构化数据

</callout>
随着LLM使用量持续增长，优化Token效率变得越来越重要。TOON提供了一个实用的、生产就绪的解决方案，可以以最小的努力集成到现有工作流程中。