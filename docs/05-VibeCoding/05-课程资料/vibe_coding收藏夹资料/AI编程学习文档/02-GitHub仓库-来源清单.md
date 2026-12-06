# 公开仓库来源清单

> 原仓库克隆已删除（共约 52MB，可随时从下方地址重新 clone）。
> 保留此清单用于溯源：本 SOP 引用了其中哪些内容。

| 仓库 | 地址 | 本 SOP 引用了什么 |
|---|---|---|
| yibie/ai-native-sdlc-playbook | https://github.com/yibie/ai-native-sdlc-playbook | Anthropic《AI-Native SDLC Playbook》中文版全文。六阶段循环、产物驱动、intent.md、CLAUDE.md、skills、hooks、evals、指标闭环 |
| pzhcyh/AI_Coding_SOP | https://github.com/pzhcyh/AI_Coding_SOP | 14 阶段全生命周期、执行等级裁剪（Light/Standard/Strict/Portfolio）、AI 工作包、上下文包、偏差分级 D1-D4、追踪链 |
| Siborne/vibe-coding-sops | https://github.com/Siborne/vibe-coding-sops | 状态诚实四态（DONE/PENDING VERIFICATION/BLOCKED/PARTIAL）、不确定标记、commit 记录 WHY、CLAUDE.md 结构、分支 PR 工作流 |
| 2025Emma/vibe-coding-cn | https://github.com/2025Emma/vibe-coding-cn | 提示词库、胶水编程方法论、编程之道、开发经验整理 |

## 重新获取

```bash
mkdir -p 02-GitHub仓库 && cd 02-GitHub仓库
git clone --depth 1 https://github.com/yibie/ai-native-sdlc-playbook.git
git clone --depth 1 https://github.com/pzhcyh/AI_Coding_SOP.git
git clone --depth 1 https://github.com/Siborne/vibe-coding-sops.git
git clone --depth 1 https://github.com/2025Emma/vibe-coding-cn.git
```

## 说明

- 以上均为公开仓库，删除本地克隆不影响可获取性。
- `yibie/ai-native-sdlc-playbook` 是 Anthropic 官方课程的中文整理版，版权归 Anthropic 所有，仅供学习。
- 若需要离线查阅，用上面的 `--depth 1` 重新 clone 即可，四个仓库合计约 20MB（浅克隆）。
