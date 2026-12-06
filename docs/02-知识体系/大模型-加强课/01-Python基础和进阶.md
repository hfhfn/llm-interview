# 01-Python基础和进阶

### Python 可变对象作为函数默认参数有什么坑？写出正确写法

**核心结论：**Python 的默认参数只在**函数定义时求值一次**，不是每次调用重新创建。如果默认值是 list / dict / set 这类可变对象，多次调用会共享**同一个对象**，产生静默的数据累积 bug，而且很难排查。

- **错误做法：**`def f(item, lst=[])` —— 所有调用共用同一个列表。
- **正确做法：**默认值写 `None`，函数体内 `if lst is None: lst = []` 再初始化。

**面试加分点：**顺带说明「不可变默认值（int/str/tuple/None）是安全的」，并主动提到它在**递归函数、批量处理函数**里最容易翻车。
**面试官可能的追问:**

- 那 def f(a, b=[]) 和 def f(a, b=None) 在性能上有区别吗？

（答：几乎无差别，可忽略）

- 类的属性写成 class A: items = [] 有没有同样的问题？

（答：有，类属性是共享的，实例间会互相污染，应在 **init** 里初始化）

```python

# ❌错误写法，可变默认参数

def bad_append(item, lst=[]):
    lst.append(item)
    return lst
print(bad_append(1))
print(bad_append(2)) # 输出 [1, 2]，发生数据累积
print('❤️'*20)

# ✅正确写法

def good_append(item, lst=None):
    if lst is None:
        lst =
    lst.append(item)
    return lst
print(good_append(1))
print(good_append(2))

```

运行结果:
![](images/OZuSb3vANoNDlTx9sRgcN7YunBb.png)

### 浅拷贝与深拷贝的区别？什么时候分别使用？

\*\*浅拷贝 \*\*`copy.copy()`

- 只复制最外层容器，内部的子对象仍然是**引用**。改嵌套结构，原对象和副本一起变。

\*\*深拷贝 \*\*`copy.deepcopy()`

- 递归复制所有层级，生成完全独立的新对象
- 内部用 `memo` 字典记录已拷贝对象，**解决循环引用导致的无限递归**。

**补充三个等价说法：**

- 切片 `a[:]`、`list(a)`、`a.copy()` 都是浅拷贝；
- `=` 赋值连拷贝都不算，只是加了一个引用。

**使用场景：**

- 只修改顶层数据用浅拷贝；
- 嵌套结构（比如对话 messages 列表、大模型多轮会话历史、复杂数据集）需要完全隔离，使用深拷贝。

---

\*\* 大模型场景提示:\*\

- 处理 LLM 多轮对话`messages`、RAG 文档 Document 对象，做备份、修改测试样本，深拷贝避免修改原始数据。

**面试官可能的追问:**

- 深拷贝一个很大的 list 有什么风险？（答：耗时、内存翻倍，大对象优先考虑只读共享或写时复制）
- 自定义类怎么控制拷贝行为？（答：实现 `__copy__` / `__deepcopy__`）

```python

import copy
original = [1, [2, 3], [4, 5]]
shallow = copy.copy(original)
deep = copy.deepcopy(original)
original[1][0] = 'X'
print("原数据:", original) # [1, ['X', 3], [4, 5]]
print("浅拷贝:", shallow)  # [1, ['X', 3], [4, 5]] 因为内部列表共享
print("深拷贝:", deep)     # [1, [2, 3], [4, 5]]   完全独立

```

```python

import importlib
import types

# 用来标记"正在拷贝中"的不可变容器（tuple/frozenset）

_MARKER = object()

# 这些类型视为原子：不可变或本身无需拷贝，直接返回

_ATOMIC_TYPES = (
    int, float, bool, complex,
    str, bytes, type(None), type(Ellipsis), type(NotImplemented),
    range, slice,
    types.FunctionType, types.BuiltinFunctionType,
    types.MethodType, types.ModuleType, type,
)
def deepcopy(obj, memo=None):
    """对外接口，签名兼容标准库 copy.deepcopy(obj, memo)。"""
    if memo is None:
        memo =
    return _deepcopy(obj, memo)
def _deepcopy(obj, memo):
    oid = id(obj)
    # 1. 循环引用 / 共享引用：命中 memo 直接复用
    if oid in memo:
        y = memo[oid]
        if y is _MARKER:
            raise RecursionError(
                f"无法深拷贝存在循环引用的不可变容器: {type(obj).__name__}"
            )
        return y
    # 2. 原子类型直接返回
    if isinstance(obj, _ATOMIC_TYPES):
        return obj
    cls = type(obj)
    # 3. 用户自定义 __deepcopy__ 协议
    #    约定：__deepcopy__ 内部需自行把结果写入 memo
    copier = getattr(obj, "__deepcopy__", None)
    if copier is not None:
        return copier(obj, memo)
    # 4. 内置容器：用精确类型判断，子类交给通用逻辑以保留类型
    if cls is list:
        y =
        memo[oid] = y
        y.extend(_deepcopy(item, memo) for item in obj)
        return y
    if cls is dict:
        y =
        memo[oid] = y
        for k, v in obj.items():
            y[_deepcopy(k, memo)] = _deepcopy(v, memo)
        return y
    if cls is set:
        y = set()
        memo[oid] = y
        for item in obj:
            y.add(_deepcopy(item, memo))
        return y
    if cls is bytearray:
        y = bytearray(obj)
        memo[oid] = y
        return y
    if cls is tuple:
        return _deepcopy_tuple(obj, memo)
    if cls is frozenset:
        return _deepcopy_frozenset(obj, memo)
    # 5. 其它对象
    return _deepcopy_instance(obj, memo)
def _deepcopy_tuple(obj, memo):
    oid = id(obj)
    # 先占位，防止 tuple 内部通过 list 间接循环引用时爆栈
    memo[oid] = _MARKER
    items =
    reused = True
    for item in obj:
        new_item = _deepcopy(item, memo)
        items.append(new_item)
        if new_item is not item:
            reused = False
    if reused:
        # 所有元素都原样返回，说明整体不可变，复用原对象
        memo[oid] = obj
        return obj
    y = tuple(items)
    memo[oid] = y
    return y
def _deepcopy_frozenset(obj, memo):
    oid = id(obj)
    memo[oid] = _MARKER
    items = [_deepcopy(item, memo) for item in obj]
    if all(a is b for a, b in zip(items, obj)):
        memo[oid] = obj
        return obj
    y = frozenset(items)
    memo[oid] = y
    return y
def _deepcopy_instance(obj, memo):
    """处理自定义类、namedtuple、defaultdict、OrderedDict 等。"""
    oid = id(obj)
    cls = type(obj)
    # 优先走 __reduce_ex__ 协议（能覆盖大部分标准库类型和扩展类型）
    try:
        rv = obj.__reduce_ex__(4)
    except Exception:
        rv = None
    if isinstance(rv, str):
        # 形如 "module.name" 的全局单例
        module_name, _, name = rv.partition(".")
        y = getattr(importlib.import_module(module_name), name)
        memo[oid] = y
        return y
    if isinstance(rv, tuple):
        return _reconstruct(obj, rv, memo)
    # 兜底：__dict__ + __slots__
    try:
        y = cls.__new__(cls)
    except TypeError as exc:
        raise TypeError(f"无法深拷贝类型 {cls!r}") from exc
    memo[oid] = y
    if hasattr(obj, "__dict__"):
        for k, v in obj.__dict__.items():
            y.__dict__[k] = _deepcopy(v, memo)
    for klass in cls.__mro__:
        slots = klass.__dict__.get("__slots__", ())
        if isinstance(slots, str):
            slots = (slots,)
        for slot in slots:
            if slot in ("__dict__", "__weakref__"):
                continue
            if hasattr(obj, slot):
                setattr(y, slot, _deepcopy(getattr(obj, slot), memo))
    return y
def _reconstruct(obj, rv, memo):
    """按 __reduce_ex__ 返回的 (func, args, state, listiter, dictiter) 重建对象。"""
    func = rv[0]
    args = rv[1]
    state = rv[2] if len(rv) > 2 else None
    listiter = rv[3] if len(rv) > 3 else None
    dictiter = rv[4] if len(rv) > 4 else None
    # 深拷贝构造参数（namedtuple 等类型的数据就在 args 里）
    args = tuple(_deepcopy(a, memo) for a in args)
    y = func(*args)
    memo[id(obj)] = y
    if state is not None:
        state = _deepcopy(state, memo)
        if hasattr(y, "__setstate__"):
            y.__setstate__(state)
        elif isinstance(state, dict):
            y.__dict__.update(state)
        elif isinstance(state, tuple) and len(state) == 2:
            dict_state, slots_state = state
            if dict_state:
                y.__dict__.update(dict_state)
            if slots_state:
                for k, v in slots_state.items():
                    setattr(y, k, v)
    if listiter is not None:
        # 注意：listiter 迭代的是原对象，不能对它本身做 deepcopy
        for item in listiter:
            y.append(_deepcopy(item, memo))
    if dictiter is not None:
        for k, v in dictiter:
            y[_deepcopy(k, memo)] = _deepcopy(v, memo)
    return y

```

### 生成器和迭代器的区别是什么？为什么处理大模型海量语料时要使用生成器？

迭代器是实现了 `__iter__` 和 `__next__` 方法的对象。
生成器是一种特殊的迭代器，使用 `yield` 关键字，代码更简洁。
生成器具有惰性求值（Lazy Evaluation）的特性，不会一次性把所有数据加载到内存中，非常适合处理大模型微调数据或大文件。

```python

import tracemalloc

# 开启内存追踪

tracemalloc.start()

# 列表推导式：一次性把 100 万个数字算出来放进内存

list_comp = [i for i in range(1000000)]
current, _ = tracemalloc.get_traced_memory()
print(f"列表推导式占用内存: {current / 10**6:.2f} MB")
del list_comp # 释放内存
tracemalloc.reset_peak()

# 生成器表达式：仅仅创建了一个规则，几乎不占内存

gen_expr = (i for i in range(1000000))
current, _ = tracemalloc.get_traced_memory()
print(f"生成器表达式占用内存: {current / 10**6:.2f} MB")
tracemalloc.stop()

```

![](images/AFC6bTQF1oKuncxGwwUcLDg8nOh.webp)

### 生成器 yield 是什么？在流式输出和大文件处理上有什么优势？

函数体内出现 `yield` 就变成生成器函数。调用它不执行函数体，而是返回生成器对象；每次 `next()` 执行到 `yield` 就**暂停并交出一个值**，下次从暂停处继续，函数局部变量状态被保留。

- **列表：**一次性把所有元素算出来放进内存，数据量大直接 OOM。
- **生成器：**惰性求值，内存占用恒定（对象本身只有几百字节），支持无限序列。

**大模型里的三个硬价值：**

- SSE 流式输出必须靠生成器逐 token 吐字；
- 逐行读几十 G 的 SFT 数据集；
- LangChain 的 Loader / Retriever 返回的都是生成器或迭代器。

**大模型项目场景（面试怎么往项目上引）:**

FastAPI 的 `StreamingResponse`、LangChain 的 `stream()` / `astream()`、逐行读取 `train.jsonl`，底层都是生成器。

**面试官可能的追问:**

- 生成器能不能重复遍历？（答：不能，消费完就空了，需要重新创建）
- 生成器里能不能用 return 带值？（答：能，值放在 `StopIteration.value` 里，但一般不用）
- yield 和 send() 的关系？（答：`send` 可以把值送回生成器内部，协程雏形）

```python

import time
import json
print("--- 场景 1：模拟大模型流式输出 (打字机效果) ---")
def mock_llm_stream(prompt):
    response_text = f"收到指令：{prompt}。我正在逐字生成回答..."
    for char in response_text:
        time.sleep(0.05) # 模拟大模型推理耗时
        yield char       # 生成一个字就交出去，不等待全部生成完

# 后端接收并实时推流

for token in mock_llm_stream("写个笑话"):
    print(token, end="", flush=True)
print("\n")
print("--- 场景 2：大文档按行读取 (防内存溢出) ---")

# 假设 test_data.jsonl 有几个 G 那么大，绝对不能用 f.readlines()

def read_large_jsonl(file_path):
    with open(file_path, 'r', encoding='utf-8') as f:
        for line in f:
            # 每次只在内存保留一行，解析后通过 yield 抛出，随后释放
            yield json.loads(line.strip())

# 模拟生成一个临时文件并读取

with open("temp_docs.jsonl", "w", encoding="utf-8") as f:
    f.write('{"id": 1, "text": "RAG文档1"}\n')
    f.write('{"id": 2, "text": "RAG文档2"}\n')

# 逐行消费数据

for doc in read_large_jsonl("temp_docs.jsonl"):
    print(f"处理文档: {doc['text']}")

```

### `*args` 和 `**kwargs` 的作用**

- `*args`：收集多余的**位置参数**，打包成 **tuple**；
- `**kwargs`：收集多余的**关键字参数**，打包成 **dict**；**
- 调用时反向使用即为解包：`f(*lst)`、`f(**dct)`。**

**工程价值：**不同推理后端（vLLM / Ollama / OpenAI 兼容接口）的生成参数并不一致（`temperature / top_p / max_tokens / stop`），用 `**kwargs` 透传，就能写一个统一的模型调用门面，新增参数不用改函数签名。**

```python

def demo_func(*args, **kwargs):
    print(f"位置参数 args: {args}")
    print(f"关键字参数 kwargs: {kwargs}")
demo_func(1, 2, 3, name="Alice", age=25)

# 输出: args: (1, 2, 3), kwargs: {'name': 'Alice', 'age': 25}

# 解包演示

list_data = [1, 2]
dict_data = {"name": "Bob"}
demo_func(*list_data, **dict_data)

```

### `__new__` 和 `__init__` 的区别, 并用代码实现单例模式。

- **职责不同**：

  - `__new__` 负责**创建**实例（在内存中开辟空间，返回一个对象）；`__init__` 负责**初始化**实例（给刚创建出来的对象设置属性）。

- **执行顺序不同**：

  - 实例化一个对象时，Python 会\*\*先调用 **`__new__`**，然后再调用 \*\*`__init__`

- **参数与返回值不同**：

  - `__new__` 是一个静态方法（虽然不需要加装饰器），第一个参数是 `cls`（当前类）。**它必须返回一个实例对象**，如果不返回，`__init__` 就不会被触发
  - `__init__` 是一个实例方法，第一个参数是 `self`（`__new__` 返回的那个实例）。*\*它只能返回 \*\*`None`

```python

"""
它保证了 Singleton 这个类在内存中永远只有一个实例对象
无论创建多少次（s1 = Singleton(10)，s2 = Singleton(20)）
它们指向的都是同一块内存地址（s1 is s2 为 True）
"""
class Singleton:
    _instance = None
    def __new__(cls, *args, **kwargs):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
        return cls._instance
    def __init__(self, value):
        self.value = value
s1 = Singleton(10)
s2 = Singleton(20)
print(s1.value, s2.value)  # 20 20
print(s1 is s2)  # True

```

### 什么是 GIL？CPU 密集和 IO 密集任务分别怎么处理？

**GIL（Global Interpreter Lock）：**CPython 解释器级别的全局互斥锁，保证同一时刻只有一个线程执行 Python 字节码。所以**多线程无法让多核真正并行跑 Python 代码**。
![](images/DsVBbNchZoab43xn8U9cMlhZnJd.webp)
\*\*注意两点：*\*① GIL 在 IO 阻塞时会主动释放，所以多线程做 IO 仍然有效；② 真正吃算力的向量计算交给 NumPy / PyTorch 的 C 扩展，它们在底层释放 GIL。

### 装饰器的原理是什么？手写一个统计大模型调用耗时的装饰器

装饰器是「接收函数、返回新函数」的高阶函数，本质是一个语法糖 `@decorator` 等价于 `f = decorator(f)`。

它的实现依赖闭包：`wrapper` 引用外层变量 `func`，外层返回 `wrapper`。

**大模型项目场景（面试怎么往项目上引）**

- 项目里用它做 LLM 接口耗时埋点、异常捕获与重试、结果缓存、Token 用量统计

**面试官可能的追问**

- 带参数的装饰器怎么写？（答：三层嵌套 `def deco(n): def wrap(f): def inner(...)`）
- 多个装饰器的执行顺序？（答：靠近函数的先装饰、后执行，像洋葱）

```python

"""
用 *args, **kwargs 保证被装饰函数的任意签名都能透传；
用 functools.wraps 保留原函数名与 docstring（生产必备，否则日志里函数名全变成 wrapper）；
耗时统计用 time.perf_counter()，比 time.time() 精度高。
"""
import time
def timer(func):
    def wrapper(*args, **kwargs):
        start = time.perf_counter()
        res = func(*args, **kwargs)
        cost = time.perf_counter() - start
        print(f"【调用 {func.__name__}】耗时 {cost:.3f}s")
        return res
    return wrapper
@timer
def call_llm_api(prompt):
    time.sleep(0.2)          # 模拟一次大模型调用
    return "模型返回结果"
print(call_llm_api("帮我写一段 RAG 介绍"))

```

### try-except-else-finally 的执行顺序？调用大模型接口怎么用？

1. 先执行 `try` 块；
2. 抛出异常 → 进入匹配的 `except`；**没有异常** → 跳过 except，执行 `else`；
3. `finally`**无论如何都执行**（即使 try 里 return 或抛异常），用来释放连接、关闭文件；
4. 顺序：try → except / else → finally。

**最佳实践：**只捕获**具体异常**（`Timeout`、`ConnectionError`、`RateLimitError`），不要裸 `except:`；异常要能区分「可重试」和「不可重试」，配合指数退避重试。
**大模型项目场景（面试怎么往项目上引）**

RAG / Agent 链路里 LLM 调用是最脆弱的一环：超时要降级到备用模型，限流要退避重试，连接错误要熔断。面试问「线上模型服务挂了怎么办」，就从这里开始讲。

**面试官可能的追问**

- else 存在的意义？（答：把「只有成功才执行」的逻辑和可能抛异常的代码分开，避免异常被自己 catch 住）
- finally 里有 return 会怎样？（答：会覆盖 try 里的 return，是常见坑）

```python

import requests
def safe_llm_call():
    try:
        resp = requests.get("http://127.0.0.1:8000/health", timeout=2)
    except requests.exceptions.RequestException as e:
        print(f"接口异常：{type(e).__name__}")
    else:
        print("接口正常，状态码：", resp.status_code)
    finally:
        print("finally 一定执行：关闭会话 / 释放连接")
safe_llm_call()

```

### Python 的内存回收机制？什么情况会内存泄漏？

**三层机制：**

1. **引用计数（主）**：每个对象有 `ob_refcnt`，引用归零立即释放，实时性好；
2. **标记-清除**：专治**循环引用**——互相引用的对象计数永远不为 0，靠可达性分析回收；
3. **分代回收**：按存活时间分 0/1/2 三代，新对象放第 0 代，活得越久越少扫描（大部分对象朝生夕死），提升效率。

**补充：**小对象（≤512B）走 **pymalloc 内存池**，释放后内存不一定还给 OS，表现为「RSS 不下降」——这不算泄漏，是内存复用。
**真实泄漏来源：**全局 dict / list 无上限追加、闭包或全局变量长期持有大对象、`lru_cache` 无上限、循环引用里的对象带 `__del__`、C 扩展没释放。
**大模型项目场景（面试怎么往项目上引）**

RAG 服务跑几天内存持续上涨，99% 是全局缓存了所有 query 或 Document。排查手段：`tracemalloc` 快照对比、`gc.get_objects()` 统计类型数量、`objgraph` 看引用链。

**面试官可能的追问**

- 为什么循环引用光靠引用计数回收不了？（答：彼此持有，计数都不为 0）
- `gc.collect()` 什么时候手动调？（答：大批量对象释放后、内存敏感任务节点处，不要滥用）

```python

import gc
import sys
class Node:
    def __init__(self, name):
        self.name = name
        self.peer = None

# 构造循环引用：a.peer = b, b.peer = a

a = Node("a")
b = Node("b")
a.peer = b
b.peer = a
print("删除前 a 引用计数:", sys.getrefcount(a))
del a, b
print("已删除，循环引用交给「标记清除」处理，回收对象数:", gc.collect())

```