<title>01-Python核心与工程实践</title>

# Python 核心与工程实践：GIL、内存、装饰器、生成器、asyncio 与性能陷阱

> 面向 Agent / 大模型应用岗的 Python 深水区：不是语法题，而是"这段代码在生产里为什么会慢、会漏内存、会卡住整个服务"。｜建议 40 分钟／前置：写过 FastAPI 或异步脚本，能看懂 `async`/`await`

## 一、GIL：被误解最多的一个机制

![这张图片是关于Python中GIL机制下并发方案选择的指南，核心内容围绕“任务需要并行时，先区分任务是在等还是在计算，再选择线程还是进程展开”。图中将待并行任务分为四类场景，对应不同的并发方案：若任务是CPU计算类，需选择多进程，4核实测性能达3.2-3.8倍，但存在进程启动与序列化的固定开销；若任务是I/O等待类，可选择多线程或协程，等待时会释放GIL，能将4秒耗时压缩至约1秒；若任务属于C扩展类，可选择多线程即可，因为NumPy、PyTorch内部主动释放了GIL，不受Python字节码的GIL限制；若任务为单任务且耗时低于10毫秒，则不要选择并发，因为进程创建与结果回收的开销会吃掉收益。](images/TFH7bkEC1oW6Ybxk53hcCOqDnxb.webp)
*4 线程跑纯 Python 计算只快 1.0–1.3 倍，换成 4 进程能到 3.2–3.8 倍；而同样是 4 线程，等 I/O 时能把 4s 压到约 1s。判断依据只有一条：这段代码在等还是在算。另外单任务低于 10ms 的活不要并发，进程启动加 pickle 的固定开销就把收益吃光了。
结论先行：**GIL 是 CPython 的实现细节，不是 Python 语言规范。** 它保证同一时刻只有一个线程执行 Python 字节码，但**不保证"Python 不能多线程"**——因为线程在等 I/O、等锁、调 C 扩展时都会释放它。

### 1.1 它为什么存在

CPython 用引用计数做内存管理。`ob_refcnt` 的加减不是原子操作，多线程同时改会直接把对象回收错。GIL 是最简单粗暴的解法：**一把大锁保护解释器内部状态**，顺带让单线程性能更好（不用为每个容器操作加细粒度锁）。
代价是显而易见的：CPU 密集的纯 Python 代码无法利用多核。

### 1.2 影响矩阵：什么能并行，什么不能

| 任务类型 | 多线程有效吗 | 原因 |
|-|-|-|
| 网络 I/O（HTTP、DB、LLM API） | **有效** | `socket` 等待时会释放 GIL |
| 磁盘 I/O | 有效（但受 IOPS 限制） | 同上 |
| `time.sleep` | 有效 | 直接释放 GIL |
| 纯 Python 计算（循环、字符串处理） | **几乎无效** | 全程持锁，切换只是增加开销 |
| NumPy / PyTorch 张量运算 | **有效** | C 扩展内部主动释放 GIL |
| 压缩/加密（zlib、hashlib） | 有效 | C 实现释放 GIL |
| 正则（`re`） | 部分有效 | 底层 C 引擎，长匹配时释放 |

这张表解释了一个常见困惑：**"我用多线程跑 NumPy 为什么变快了？"** 因为瓶颈不在 Python 字节码，而在那个释放了 GIL 的 C 循环。

### 1.3 一个能跑出结论的对比

```Python

import time, threading
from concurrent.futures import ThreadPoolExecutor, ProcessPoolExecutor
def cpu_task(n=3_000_000):
    s = 0
    for i in range(n):
        s += i * i
    return s
def io_task(_=None):
    time.sleep(1)          # 模拟等 API
    return
def bench(fn, args, workers, pool=ThreadPoolExecutor):
    t = time.perf_counter()
    with pool(workers) as ex:
        list(ex.map(fn, args))
    return round(time.perf_counter() - t, 2)
if __name__ == "__main__":
    # CPU 密集：线程几乎不加速，进程接近线性
    print("cpu thread:", bench(cpu_task, [None]*4, 4))
    print("cpu process:", bench(cpu_task, [None]*4, 4, ProcessPoolExecutor))
    # I/O 密集：线程和协程都接近 1s，因为并行等待
    print("io thread:", bench(io_task, [None]*4, 4))

```

经验值（4 核机器）：CPU 任务 4 线程通常只比单线程快 1.0–1.3 倍（甚至更慢），4 进程能到 3.2–3.8 倍；I/O 任务 4 线程从 4s 降到约 1s。**这两个数字是面试里最值得准备的实测结论。**

### 1.4 绕过 GIL 的四条路

| 方式 | 适合 | 代价 |
|-|-|-|
| 多进程（`ProcessPoolExecutor`） | CPU 密集、数据可 pickle | 进程创建贵、通信要序列化、共享状态复杂 |
| C 扩展 / Cython / Rust（PyO3） | 热点函数 | 开发成本，构建链复杂 |
| 向量化（NumPy/Torch） | 数值计算 | 只对可向量化的逻辑有效 |
| 换解释器（free-threaded 构建） | 长驻多线程服务 | 生态与 C 扩展兼容性待验证 |

`multiprocessing` 的两个硬坑：

```Python

# 坑 1：Windows/macOS 默认 spawn，主模块必须保护，否则递归创建进程

if __name__ == "__main__":
    ...

# 坑 2：传给子进程的参数必须可 pickle；CUDA 张量不要跨进程传

# 大数组用 shared_memory 或先落盘传路径

```

### 1.5 3.13+ 的 free-threaded 构建：别急着上

3.13 起提供可选关闭 GIL 的构建，3.14 继续推进。但它不等于"所有项目该立刻关 GIL"：

- **C 扩展生态要重新编译并验证**，很多库还没适配。
- 关掉 GIL 后单线程性能通常有回退（引用计数改成原子操作，代价转移到了每次访问）。
- 真正的收益只在"多线程 CPU 密集"这一种场景。

正确姿态：**知道它存在，知道它解决什么，不要在生产上赌它。** 当前绝大多数 Agent 服务的瓶颈是 I/O 和 GPU，不是 Python 字节码并行。

### 1.6 三个高频误区

1. **"GIL 让 Python 多线程完全没用"** —— 错。I/O 密集场景多线程是标准解法，`requests` + 线程池至今仍是很多服务的默认选择。
2. **"多进程一定比多线程快"** —— 错。进程启动 + pickle + 结果回收的固定开销在小任务上远超收益。判断标准：**单任务耗时是否远大于 10ms 量级**。
3. **"设 `sys.setswitchinterval(0.0001)` 能让线程更公平"** —— 会让切换开销暴增。默认 5ms 是权衡结果，除非你有明确的延迟问题，不要动它。

## 二、内存管理：三层机制与四类泄漏

![这张图清晰呈现了Python内存异常的两类区分及排查方案，左侧对应Python堆涨的情况，标注了“症状为RSS与Python堆同步上涨、对象数量也在涨”，常见来源包括无界缓存、循环持有self、traceback留存栈帧等，根因为引用计数没归零或成环不可解，排查处置涉及gc.get_referrers找持有对象、del断引用；右侧对应“堆正常，RSS或显存存在涨”的情况，标注了症状为Python堆正常而RSS或显存一路上涨，常见来源为CUDA显存、C扩展malloc、原生句柄，根因为GC无法察觉的原生内存，排查处置需对reserved的显存做按库释放。两类情况以“VS”分割，图中还明确了对应结论与排查的核心操作，对应文档中区分内存异常的相关内容。](images/YYp5bhGOhoWzW8x7128chW07nKc.webp)
*先判断症状再动手：Python 堆同步涨是引用计数与循环引用的问题，Python 堆正常而 RSS 或显存一路涨是 GC 完全看不见的区域。后者无论 gc.collect() 调多少次都没用，必须显式释放，且顺序不能反——先断引用，再 gc.collect()，最后 torch.cuda.empty_cache()。
结论先行：**CPython 用引用计数做主回收，用标记-清除处理循环引用，用分代回收降低扫描成本。** 三者是分工，不是替代。

### 2.1 三层机制

| 机制 | 解决什么 | 触发时机 |
|-|-|-|
| 引用计数 | 绝大多数对象的即时回收 | 计数归零立即释放 |
| 标记-清除 | 容器对象之间的循环引用 | 阈值触发，扫描容器 |
| 分代回收 | 全量扫描太贵 | 0/1/2 代，年轻代更频繁 |

```Python

import sys
a = [1, 2,
print(sys.getrefcount(a))   # 4，比预期多 1（getrefcount 的临时引用）+ 1（a 本身）

```

分代的设计假设是"大多数对象朝生夕死"，所以 0 代扫描频率最高，活得久的晋升到 1、2 代，减少重复扫描。

### 2.2 循环引用与 weakref

```Python

import weakref
class Node:
    def __init__(self):
        self.parent = None
        self.children =
parent, child = Node(), Node()
parent.children.append(child)
child.parent = weakref.ref(parent)   # 弱引用不增加计数，环被打断

```

三种常见成环场景：**双向链表/树、回调闭包持有 self、缓存对象图**。凡是"子指向父"的字段，都该考虑 `weakref`。

### 2.3 四类真实泄漏

| 类型 | 症状 | 例子 |
|-|-|-|
| 无界缓存 | 内存随请求数线性上涨 | 模块级 `dict` 当缓存，从不淘汰 |
| 闭包持有 | 函数返回了但对象没释放 | 装饰器里存了 `self`，或 lambda 捕获大对象 |
| 异常栈帧 | traceback 持有整条调用栈的局部变量 | 把 `e` 存进全局列表 |
| 原生内存 | Python 堆正常，RSS 一直涨 | CUDA 显存、C 扩展 malloc 的内存 |

第四类最容易被误判。Python 的 GC **只管 CPU 侧对象**，GPU 显存、C 扩展里的原生内存必须显式释放：

```Python

import gc, torch
model = None
gc.collect()
torch.cuda.empty_cache()      # 三者顺序不能反：先断引用，再收 Python 对象，再还显存

```

还有一个反直觉的点：**`del` 只减引用，不保证立即释放**。如果还有别的地方持有（比如 traceback、缓存、闭包），对象依然活着。排查时用 `gc.get_referrers(obj)` 找谁在引用它。

### 2.4 三个实用优化

```Python

# 1) __slots__：省掉 __dict__，小对象能省 40%+ 内存（经验值）

class Token:
    __slots__ = ("id", "text", "pos")

# 2) 长驻服务避免频繁全量 GC 扫描

import gc
gc.freeze()          # 把当前对象移到"永久代"，fork 前调用效果最好

# 3) 大对象及时断开，不要指望 GC 帮你算清生命周期

```

## 三、对象模型：七个必考的细节

### 3.1 传参是"对象引用传递"

```Python

def rebind(x):  x = [9, 9]      # 只改本地名字，不影响外部
def mutate(x):  x.append(9)     # 原地改，影响外部
a =
rebind(a); print(a)   #
mutate(a); print(a)   # [1, 9]

```

一句话记法：**改名字不影响外面，改内容影响外面。**

### 3.2 可变默认参数

```Python

def add_item(item, bucket=[]):      # 错：默认值只在定义时求值一次
    bucket.append(item); return bucket
def add_item(item, bucket=None):    # 对
    bucket = [] if bucket is None else bucket
    bucket.append(item); return bucket

```

这是 Python 最经典的面试题，但真正的考点不是"知道这个坑"，而是**知道它为什么**：默认参数在函数对象创建时求值并绑定，所有调用共享同一个对象。

### 3.3 深拷贝与浅拷贝

| 操作 | 结果 | 何时用 |
|-|-|-|
| `b = a` | 同一个对象 | 只想起个别名 |
| `a[:]` / `list(a)` / `dict(d)` / `.copy()` | 浅拷贝，子对象共享 | 只改顶层结构 |
| `copy.deepcopy(a)` | 递归拷贝，完全独立 | 子对象会被原地修改 |

```Python

import copy
history = [{"role": "user", "content": "hi"}]
snap = history.copy()          # append 不影响 snap，但改 history[0]["content"] 会影响
snap2 = copy.deepcopy(history) # 彻底隔离

```

Agent 场景里这条特别重要：**对话快照、配置对象、缓存的历史消息**，只要下游会原地改，就必须 deepcopy。但 deepcopy 大对象很贵，默认先浅拷贝，只在必要时深拷。

### 3.4 `is` 与 `==`

- `is` 比较身份（`id`），`==` 比较值（可重载 `__eq__`）。
- `None`、`True`、`False`、哨兵对象用 `is`；业务值用 `==`。
- 小整数和短字符串有驻留（interning），`is` 可能碰巧为 `True`，**不可依赖**。

### 3.5 闭包的延迟绑定

```Python

funcs = [lambda: i for i in range(3)]
print([f() for f in funcs])       # [2, 2, 2]，不是 [0, 1, 2]
funcs = [lambda i=i: i for i in range(3)]   # 用默认参数绑定当前值
print([f() for f in funcs])       # [0, 1, 2]

```

闭包捕获的是**变量**而不是**值**。这个坑在注册回调、构造工具列表时经常出现——给每个工具绑定了同一个 `name`，结果全指向最后一个。

### 3.6 类变量与实例变量

```Python

class Tool:
    registry = []              # 类变量：所有实例共享
    def __init__(self, name):
        self.name = name       # 实例变量
        self.registry.append(name)   # 危险：改的是类变量

```

判断规则：**不可变默认值放类变量安全，可变对象放类变量必然出事。**`registry = []` 这种写法会让所有实例往同一个列表里加东西——和第 3.2 节的默认参数陷阱是同一个机制（可变对象在定义时创建、被共享）。

### 3.7 `__new__` 与 `__init__`

|  | `__new__` | `__init__` |
|-|-|-|
| 作用 | 创建实例（返回对象） | 初始化已创建的实例 |
| 返回值 | 必须返回实例 | 必须返回 `None` |
| 何时用 | 单例、不可变类型子类化、工厂 | 常规初始化 |

```Python

class Singleton:
    _inst = None
    def __new__(cls, *a, **kw):
        if cls._inst is None:
            cls._inst = super().__new__(cls)
        return cls._inst

```

面试里通常只问"区别"，但真正的考点是"什么时候必须用 `__new__`"——答案是**需要在对象创建阶段控制"是否创建/创建哪个"时**，比如缓存池、单例、`tuple`/`str` 的子类。

## 四、装饰器：从语法糖到工程基础设施

结论先行：**装饰器是"接收函数、返回新函数"的高阶函数**，`@dec` 等价于 `f = dec(f)`。它的价值不在语法，而在**把横切关注点（日志、重试、鉴权、限流、追踪）从业务代码里剥出来**。

### 4.1 三层结构：带参数的装饰器

```Python

import time, functools
def retry(max_retries=3, base_delay=0.5):
    def decorator(func):
        @functools.wraps(func)                 # 必须：保留 __name__/__doc__/签名
        def wrapper(*args, **kwargs):
            last = None
            for i in range(max_retries):
                try:
                    return func(*args, **kwargs)
                except Exception as e:
                    last = e
                    time.sleep(base_delay * (2 ** i))   # 指数退避
            raise last
        return wrapper
    return decorator
@retry(max_retries=3, base_delay=0.5)
def call_llm(prompt: str): ...

```

三层不是炫技，是必需的：最外层接收参数，中间层接收函数，最内层接收调用参数。

### 4.2 为什么 `functools.wraps` 不能省

不写 `wraps`，被装饰函数的 `__name__` 会变成 `wrapper`、`__doc__` 变空、签名变成 `(*args, **kwargs)`。后果很具体：**

- **FastAPI 的路由和依赖注入会失效**（它按签名解析参数）。
- APM/追踪里的函数名全变成 `wrapper`，链路无法定位。
- IDE 补全和类型检查失效。
- `inspect.signature` 拿不到真实参数，很多框架的参数校验直接跳过。

这一条在面试里几乎是"你到底写没写过生产代码"的分水岭。

### 4.3 四类常见形态

| 形态 | 写法 | 典型用途 |
|-|-|-|
| 函数装饰器 | `def dec(f)` | 日志、计时、重试 |
| 带参装饰器 | `def dec(a)(f)` | 可配置的重试、限流 |
| 类装饰器 | `class C: __call__` | 需要保存状态（调用计数、缓存） |
| 装饰器类 | `class D: __init__(f)` | 同上，更直观 |

```Python

class CountCalls:                     # 有状态：统计调用次数
    def __init__(self, func):
        self.func = func
        self.count = 0
    def __call__(self, *a, **kw):
        self.count +=
        return self.func(*a, **kw)
@CountCalls
def infer(x): return x * 2

```

### 4.4 异步装饰器：最容易写错的一种

```Python

def timed(func):
    @functools.wraps(func)
    async def wrapper(*a, **kw):
        t = time.perf_counter()
        try:
            return await func(*a, **kw)      # 必须 await，否则返回的是协程对象
        finally:
            print(f"{func.__name__} {time.perf_counter()-t:.3f}s")
    return wrapper

```

如果被装饰的是 `async def`，而你写了个同步 `wrapper` 直接 `return func(...)`，调用方拿到的就是一个未 await 的协程——**不会报错，只会静默不执行**。这是异步代码里最难查的 bug 之一。

### 4.5 顺序与坑

```Python

@A
@B
def f(): ...

# 等价于 f = A(B(f))：B 先包，A 后包；调用时 A 的外层先执行

```

三个坑：

1. **异常被吞**：`try/except` 里 `return None` 而不是 `raise`，上游永远看不到失败。
2. **装饰器里做重活**：在 `__init__` 里连数据库、加载模型——模块导入时就执行，测试会莫名变慢。
3. **顺序敏感**：`@cache` 套在 `@retry` 外面，失败结果会被缓存；反过来才是"重试后缓存成功结果"。这个顺序错了很难发现。

## 五、生成器与迭代器：流式的语言级支持

结论先行：**迭代器是协议（`__iter__` + `__next__`），生成器是实现这个协议的最简写法。** 它们的价值是**惰性**：不把全部数据加载进内存。

### 5.1 最小实现

```Python

def read_jsonl(path):
    with open(path, encoding="utf-8") as f:
        for line in f:
            if line.strip():
                yield json.loads(line)      # 内存占用 O(1)
def batch_iter(items, size):
    buf =
    for x in items:
        buf.append(x)
        if len(buf) >= size:
            yield buf; buf =
    if buf: yield buf

```

`yield` 的语义：**执行到此处暂停并返回，下次 `next()` 从断点继续**。调用生成器函数不会执行函数体，只返回一个生成器对象。

### 5.2 三个不常用但有用的方法

| 方法 | 作用 |
|-|-|
| `send(v)` | 把值注入 `yield` 表达式的结果（简易协程的基础） |
| `throw(e)` | 在暂停点抛异常，用于错误注入/清理 |
| `close()` | 触发 `GeneratorExit`，用于释放资源 |

```Python

def acc():
    total = 0
    while True:
        x = yield total       # 收值、回值
        if x is None: break
        total += x
g = acc(); next(g)
print(g.send(10), g.send(5))   # 10 15

```

### 5.3 流式 LLM 的标准写法

```Python

def stream_chat(client, prompt):
    stream = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[{"role": "user", "content": prompt}],
        stream=True,
    )
    for chunk in stream:
        delta = chunk.choices[0].delta.content
        if delta:
            yield delta            # 边收边用，不等全部生成完

```

这是"生成器在 AI 工程里最真实的用途"——它不是语法练习，是 SDK 的默认返回形态。

### 5.4 四个坑

1. **只能消费一次**。生成器遍历完就空了，需要多次访问就 `list()` 落地（但要考虑内存）。
2. **`len()` 不可用**。要长度就得先物化，或者改用 `Sequence`。
3. **异常不会自动传播给调用方之外的人**。生成器内部抛错会在 `next()` 处抛出，如果消费方包了 `try/except` 却没 `raise`，错误就消失了。
4. **生成器里持有大对象**。一个 `yield` 挂起的生成器会保留它的整个栈帧，包括局部变量。长驻的生成器（比如一个永不结束的流）如果捕获了大 buffer，内存就一直不释放。

### 5.5 itertools：不用自己写的四种流

| 工具 | 用途 | 例子 |
|-|-|-|
| `islice` | 截断无限迭代器 | `list(islice(count(100), 5))` |
| `chain` | 多数据源拼成一个流 | `chain(train_files, val_files)` |
| `groupby` | 连续分组（注意要先排序） | 按用户聚合日志 |
| `tee` | 一个流分两路 | 同时做统计和写入 |

`groupby` 的坑值得单独说：它只合并**相邻**的相同 key，不排序就会得到多个同名分组。这和 SQL 的 `GROUP BY` 语义不同，误用会导致统计结果偏小。

## 六、asyncio：Agent 服务的默认骨架

结论先行：**协程解决的是"高并发等待"，不是"并行计算"。** 单线程事件循环 + 非阻塞 I/O，能在几 MB 内存里挂起上万个等待中的请求。

### 6.1 三种并发模型的定位

|  | 线程 | 进程 | 协程 |
|-|-|-|-|
| 调度 | OS 抢占式 | OS | 用户态协作式 |
| 切换成本 | 微秒级 | 毫秒级 | 纳秒级（经验值量级） |
| 内存/单元 | \~8MB 栈（默认虚拟） | 独立地址空间 | KB 级 |
| 适合 | 阻塞 I/O、老库 | CPU 密集 | 高并发网络 I/O |
| 风险 | 竞态、死锁 | 通信成本 | 一个阻塞调用卡住全部 |

顺序要记清：**协程 < 线程 < 进程**（切换成本与隔离强度都递增）。

### 6.2 四个必需原语

```Python

import asyncio
async def one(client, prompt):
    r = await client.chat.completions.create(
        model="gpt-4o-mini", messages=[{"role":"user","content":prompt}])
    return r.choices[0].message.content
async def batch(prompts, concurrency=8, timeout=30):
    sem = asyncio.Semaphore(concurrency)          # 限流，防止打爆 API 配额
    async def guarded(p):
        async with sem:
            return await asyncio.wait_for(one(client, p), timeout)  # 超时
    return await asyncio.gather(*(guarded(p) for p in prompts),
                                return_exceptions=True)             # 不因单个失败全崩

```

`return_exceptions=True` 是关键细节：默认行为是**一个任务抛错，gather 立即抛错**，其他任务的结果全丢。批量调 LLM 时几乎总是要设成 True，然后逐个检查返回值是结果还是异常。

### 6.3 与同步库混用

```Python

result = await asyncio.to_thread(sync_client.chat, messages)   # 3.9+
loop.run_in_executor(pool, cpu_heavy, data)                    # 丢进程池做 CPU 任务

```

判断标准：**第三方库只有同步接口 → `to_thread`；CPU 密集 → `run_in_executor` + 进程池。** 绝不能在协程里直接调用阻塞函数。

### 6.4 一个 Agent 循环骨架

```Python

async def agent_loop(user_input, max_steps=8):
    messages = [{"role": "user", "content": user_input}]
    for step in range(max_steps):
        action = await call_llm(messages)
        if action["type"] == "final":
            return action["content"]
        tasks = [asyncio.wait_for(run_tool(t["name"], t["args"]), timeout=30)
                 for t in action.get("tools", [])]        # 工具并行 fan-out
        results = await asyncio.gather(*tasks, return_exceptions=True)
        messages.append({"role": "tool", "content": serialize(results)})
    return {"error": "max_steps_exceeded"}

```

三个设计点：**最大步数**（经验值 8–15 步，超过 15 步成功率骤降）、**单工具超时**、**失败也进上下文**（让模型看到失败原因，而不是静默重试）。

### 6.5 六个高频坑

| 坑 | 症状 | 修法 |
|-|-|-|
| 在协程里调阻塞函数 | 整个服务卡住，QPS 归零 | `to_thread` / 换异步客户端 |
| 忘记 `await` | 协程对象被创建但从不执行，无报错 | 开 `-W error::RuntimeWarning`，或用类型检查 |
| 在已有事件循环里 `asyncio.run` | `RuntimeError: This event loop is already running` | Jupyter 用 `await main()`；服务里用 `asyncio.create_task` |
| 取消不传播 | 用户断开后任务还在跑 | `except asyncio.CancelledError` 里清理后 `raise` |
| 无界并发 | 一次发 500 个请求被限流 | `Semaphore` + 队列 |
| 共享可变状态 | 并发下数据错乱 | 尽量无共享；必须共享时用 `asyncio.Lock` |

### 6.6 asyncio 什么时候不如线程池

- **依赖的库全是同步的**（老版本 SDK、`requests`、`pymysql`）：异步化的收益被 `to_thread` 抵消，不如直接用线程池。
- **单次请求 CPU 占比高**：事件循环被计算占满，并发退化成串行。此时该上进程池或 GPU。
- **需要真正的并行计算**：协程永远做不到，它只是并发。

### 6.7 超时 + 重试 + 限流的最小封装

真实服务里这三件事总是一起出现，建议封装成一个函数，而不是散落在每个调用点：

```Python

import asyncio, random
async def call_with_policy(fn, *a, timeout=30, retries=2, sem=None, **kw):
    async def once():
        async with (sem or asyncio.Semaphore(10**9)):
            return await asyncio.wait_for(fn(*a, **kw), timeout)
    last = None
    for i in range(retries + 1):
        try:
            return await once()
        except (asyncio.TimeoutError, ConnectionError) as e:
            last = e
            if i == retries:
                break
            await asyncio.sleep((2 ** i) * 0.3 + random.random() * 0.1)  # 退避 + 抖动
        except asyncio.CancelledError:
            raise                        # 取消必须原样抛出，不能被吞
    raise last

```

两个细节：**退避要加抖动**（否则重试风暴会在同一毫秒打满上游）；**`CancelledError` 必须重新抛出**——它继承自 `BaseException`，被 `except Exception` 漏掉是对的，但如果你写了 `except BaseException` 又没 raise，取消就失效了。

## 七、性能陷阱：八个最常见的"慢"

按"改起来最省事 → 收益最大"排序：

| 陷阱 | 为什么慢 | 修法 |
|-|-|-|
| Python 循环做数值计算 | 每个元素都有解释器开销 | NumPy/Torch 向量化，通常快 10–100 倍 |
| `list` 做成员判断 | O(n) | 换 `set`/`dict`，O(1) |
| 字符串 `+=` 拼接 | 每次创建新对象 | `"".join(parts)` |
| `pandas.iterrows()` | 逐行构造 Series | 向量化 / `itertuples` |
| 频繁 JSON 序列化大对象 | CPU + 内存双杀 | 只序列化必要字段；用 `orjson` |
| 日志里 f-string 拼大对象 | 不打印也要付出格式化成本 | 用 `logging` 的惰性 `%s` 参数 |
| 正则回溯爆炸 | 嵌套量词导致指数级尝试 | 避免 `(a+)+`；加 `re.fullmatch` 约束 |
| 循环里 import / 建连接 | 每次都要查模块表 / 握手 | 提到模块级；用连接池 |

### 7.1 先 profiling，再优化

```Bash

python -m cProfile -s cumtime app.py | head -30     # 函数级
pip install py-spy && py-spy top --pid 12345        # 线上不侵入采样
pip install scalene && scalene app.py                # 行级 CPU + 内存

```

三条经验：

1. **先测再改**。直觉认为的热点，八成不是真热点。
2. **优化顺序：算法 → 数据结构 → 向量化 → 并行 → 编译器**。反过来做是浪费。
3. **可读性优先于微优化**。把 `for` 换成列表推导省 20%，但把 O(n²) 换成 O(n) 能省 99%。

### 7.2 一个真实的数量级对比

```Python

import numpy as np, time
n = 2_000_000
xs = list(range(n))
arr = np.arange(n, dtype=np.float64)
t = time.perf_counter();  s1 = sum(x * x for x in xs);          print("python", round(time.perf_counter()-t, 3))
t = time.perf_counter();  s2 = float((arr * arr).sum());        print("numpy ", round(time.perf_counter()-t, 3))

```

经验值：这个量级下 Python 循环 0.15–0.3s，NumPy 0.003–0.01s，差 20–50 倍。**注意 NumPy 的优势来自连续内存 + SIMD，不是"用了 C"** ——这也是为什么"同样是 O(n)，Tensor 比 list 快得多"。

### 7.3 内存与延迟的权衡：三个常见误判

**① 用缓存换延迟，但缓存本身成了瓶颈。**`@lru_cache` 不加 `maxsize` 等于无界缓存，长驻服务里会慢慢吃光内存。默认应该显式写 `maxsize`，并对 key 做归一化（否则同一语义不同参数会重复缓存）。
**② 用批量换吞吐，但单请求延迟变差。** 动态 batch 能显著提升 GPU 利用率，代价是每个请求都要等一个 batch 窗口（经验值 10–50ms）。在线对话场景要设上限，不能为了吞吐无限等。
**③ 用异步换并发，但 CPU 成了新瓶颈。** 把 100 个请求变成并发之后，如果每个请求有 20ms 的 Python 计算，事件循环会被 2s 的计算串起来——并发度上去了，延迟反而更差。这类要下沉到向量化或进程池。
一句话总结：**优化永远是"换掉了哪个瓶颈"，而不是"加了某个技术"。** 说不清换掉了什么，就说明你还没定位到瓶颈。

## 八、服务化：把 Python 写成可靠服务

Agent 岗的 Python 面试，最后往往会落到"你这个服务怎么上线的"。四点最容易漏。

### 8.1 并发模型：worker 数与协程不要打架

```Bash

uvicorn app:app --workers 4 --host 0.0.0.0 --port 8000

```

`--workers 4` 是 4 个进程，每个进程内一个事件循环。选多少的判断：**模型/DAL 连接池大小 × worker 数 ≤ 数据库允许的连接数**。这是最常见的线上事故来源之一——worker 开到 8，每个池开 20，数据库直接拒绝连接。

### 8.2 异常要变成结构化响应，不要 500

```Python

from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
app = FastAPI()
@app.exception_handler(TimeoutError)
async def on_timeout(req: Request, exc: TimeoutError):
    return JSONResponse(status_code=504,
                        content={"code": "upstream_timeout", "retryable": True})
@app.exception_handler(Exception)
async def on_any(req: Request, exc: Exception):
    # 记 request_id + traceback，对外只给稳定错误码
    return JSONResponse(status_code=500,
                        content={"code": "internal_error", "retryable": False})

```

两个原则：**对外只暴露稳定错误码**（不要把 traceback 或上游原始错误抛给用户，这也是信息泄露面）；**区分可重试与不可重试**，下游/前端才能正确决策。

### 8.3 可观测：request_id + token 用量 + 延迟

```Python

import uuid, logging, time
from contextvars import ContextVar
rid: ContextVar[str] = ContextVar("rid")
@app.middleware("http")
async def trace(req: Request, call_next):
    rid.set(req.headers.get("x-request-id") or uuid.uuid4().hex[:12])
    t = time.perf_counter()
    resp = await call_next(req)
    resp.headers["x-request-id"] = rid.get()
    logging.info("done", extra={"rid": rid.get(), "ms": (time.perf_counter()-t)*1000})
    return resp

```

`ContextVar` 而不是全局变量——异步并发下全局变量会被其他请求覆盖。要记录的四个字段：`request_id`、输入/输出 token、模型名、端到端耗时。缺了任何一个，线上排查都会变成猜。

### 8.4 别在请求里做重活

三个典型：**模型在请求里加载**（应该启动时加载，或用 lazy singleton）、**大文件在请求里读进内存**（应该流式或落对象存储）、**同步 SDK 直接在协程里调**（应该 `to_thread` 或换异步客户端）。

判断标准很简单：**这段代码的耗时是否和请求数成正比且无法并行？** 是的话就移到启动阶段或后台任务。

## 九、面试怎么答

**Q1：Python 的多线程有用吗？GIL 到底限制了什么？**

30 秒答法：有用，但分场景。GIL 保证同一时刻只有一个线程执行 Python 字节码，所以纯 Python 的 CPU 密集多线程无法利用多核；但 I/O 等待、`sleep`、C 扩展（NumPy、压缩、加密）内部都会释放 GIL，所以 I/O 密集场景多线程是标准解法。

追问：那 CPU 密集怎么办？→ 多进程、C 扩展/向量化、或换 free-threaded 构建。多进程的代价是创建开销 + pickle 通信。

加分点：给实测数字（4 线程 CPU 任务加速比 1.0–1.3，4 进程 3.2–3.8），并说明"GIL 是 CPython 实现细节，不是语言规范"。

**Q2：Python 的内存管理机制？循环引用怎么处理？**

30 秒答法：引用计数为主（归零即释放），标记-清除处理容器间的循环引用，分代回收降低扫描成本（对象分 0/1/2 代，年轻代更频繁）。

追问：循环引用怎么避免？→ 子指向父用 `weakref`，或显式 `del` + 打破环。回调闭包和双向链表是最常见的成环场景。

加分点：提"GC 只管 CPU 对象，GPU 显存和 C 扩展内存要显式释放"，顺序是先断引用、再 `gc.collect()`、再 `torch.cuda.empty_cache()`。

**Q3：装饰器的原理？为什么要用 functools.wraps？**

30 秒答法：装饰器是接收函数返回新函数的高阶函数，`@dec` 等价于 `f = dec(f)`。`wraps` 用来保留原函数的 `__name__`/`__doc__`/签名。

追问：不写会怎样？→ 函数名全变 `wrapper`，APM 链路无法定位；FastAPI 按签名做参数解析会直接失效；`inspect.signature` 拿不到真实参数。

加分点：提"异步装饰器必须 `await`，否则返回未 await 的协程，静默不执行"，以及装饰器顺序会影响语义（`@cache` 和 `@retry` 的顺序）。

**Q4：生成器解决了什么问题？有什么限制？**

30 秒答法：惰性求值，内存 O(1)。最适合流式读取（日志、jsonl）、批量拼装（DataLoader）、以及 LLM 的 `stream=True` 返回。

追问：限制呢？→ 只能消费一次、没有 `len()`、异常在 `next()` 处抛、挂起的生成器会保留整个栈帧（长驻生成器捕获大对象会漏内存）。

加分点：提 `send`/`throw`/`close` 三个方法，以及"`send` 是简易协程的基础"。

**Q5：asyncio 和线程池怎么选？**

30 秒答法：高并发网络 I/O 用 asyncio（几百路 LLM API，单线程事件循环比几百个线程省内存、更易控超时和取消）；依赖的库只有同步接口、或 CPU 占比高，用线程池/进程池。

追问：协程里调了阻塞函数会怎样？→ 整个事件循环卡住，所有并发任务一起停。修法是 `to_thread` 或换异步客户端。

加分点：提 `gather(return_exceptions=True)` 的必要性——默认一个失败全崩，批量调 LLM 时必须开。

**Q6：这段代码慢，你怎么排查？**

30 秒答法：先 profiling 再改。`cProfile` 看函数级累计耗时，`py-spy` 线上采样不侵入，`scalene` 看行级 CPU+内存。优化顺序是算法 → 数据结构 → 向量化 → 并行 → 编译器。

追问：常见的热点有哪些？→ Python 循环做数值计算（换 NumPy，快 20–50 倍）、`list` 成员判断（换 set）、字符串 `+=`（换 join）、`iterrows`（换向量化）。

加分点：说"可读性优先于微优化，O(n²)→O(n) 比 for→推导式重要得多"。

**Q7：Agent 服务的并发模型怎么设计？**

30 秒答法：分层。Web 层用协程承接大量连接；调度层用线程安全队列合并请求（动态 batch）；推理层用 GPU worker 执行 prefill/decode；运维层用独立进程做隔离。进程解决隔离、线程解决并行、协程解决高并发等待。

追问：为什么不能全用协程？→ 协程不能并行计算，也不能隔离故障；一个 GPU OOM 会带走整个进程。

加分点：提"取消要真正停止 decode 并释放 KV Cache"，这是流式场景最容易漏的成本。

**Q8：模型用完显存不释放，怎么排查？**

30 秒答法：先分清"引用还在"和"缓存没还"。检查是否还有变量/traceback/闭包持有模型；然后按 `del model` → `gc.collect()` → `torch.cuda.empty_cache()` 的顺序释放。`empty_cache` 只是把未使用的缓存还给驱动，不会释放仍在引用的显存。

追问：为什么 `del` 之后显存还在？→ 因为 `del` 只减引用。PyTorch 的 CUDA 缓存分配器会保留已分配块复用；也可能有别的引用（如 `model.cuda()` 的中间变量、优化器状态）。用 `torch.cuda.memory_allocated()` 与 `memory_reserved()` 对比，前者是真实占用、后者含缓存。

加分点：提"另一条路是把模型迁到 CPU 缓存起来，下次直接 `.cuda()` 搬回"，适合需要频繁切换模型的场景。

---

## 延伸阅读

> 这一篇是**深度讲解**。想按知识点逐个翻阅，看本主题的 379 篇知识点文件；想查具体问法与现成答案，看 题库。

**本主题知识点（部分）**

- **`@app.route('/predict', methods=['POST'])`** 的作用
- 使用 OpenCV 读取带透明通道的图像
- 使用 Pillow 读取带透明通道的图像
- 1. 从 `Pillow` 转换为 `OpenCV`
- 2. 从 `OpenCV` 转换为 `Pillow`
- 将字典保存为 JSON 文件：
- 从 JSON 文件读取为字典：
- 例如，处理 `datetime`：
- 方法 1：使用 Pillow 库
- 方法 2：使用 NumPy 手动转换
- 方法 3：使用 OpenCV
- 方法 1：使用 Pillow 将灰度图转换为 RGBA
- 方法 2：使用 NumPy 将灰度图转换为 RGBA
- 方法 3：使用 OpenCV 将灰度图转换为 RGBA
- **(1) 使用项目根目录作为 Base Path**
- **(2) 使用当前工作目录作为 Base Path**
- **(3) 使用环境变量设置 Base Path**
- **(4) 使用配置文件指定 Base Path**
- 本主题题库：30-统一题库
- 本主题导读：00-导读

> 本主题共 **379** 篇知识点（上表列出 18 篇有独立标题的），完整清单见 `_索引.csv`。