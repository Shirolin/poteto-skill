# pt

简体中文 | [English](README.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

**一套给编码 Agent 用的七模式指令集，只能手动触发。** 每个模式都用一条硬规矩换掉 Agent 默认的「好好先生」：先复现再修、先删再抽、先剖析再优化、真跑过再说能用。

## 这是什么

`pt` 就是一个 Agent Skill——一份 `SKILL.md`，没有脚本要跑，没有依赖要装。你打 `/pt <模式> <目标>`，Agent 就停止自由发挥，按那个模式的规矩走到头。

不会自动触发：frontmatter 里写了 `disable-model-invocation: true`，只有你点名才会跑。

为什么用模式而不是写一大段「请严谨一点」：模式给的是**停止条件**。「优化一下」永远做不完，「把实测数字往 100 倍或真实上限压，并给出前后对比」是能做完的。

## 七个模式

| 模式 | 什么时候用 | 硬规矩 | 算做完的标准 |
| --- | --- | --- | --- |
| `bug` | 有东西坏了，你要原因不要补丁 | 先写能稳定复现的失败用例，再回溯到系统第一次做错决定的地方修根因——不许下游兜底、不许静默吞错 | 同一用例由红转绿，并留在回归测试里 |
| `del` | 模块变臃肿了 | 朝「删掉一半代码」发力：死分支、单调用方封装、投机抽象层、临时 workaround 注释 | 行为不变、全部验证通过、列出删了什么 |
| `fast` | 感觉慢 | 先跑基准和剖析，找准真瓶颈，再往快 100 倍（或算法/硬件上限）优化 | 优化前后实测数字 + 现在限制因素的解释 |
| `check` | 刚改完要验收 | 不许说「能用了」——真把应用或脚本跑起来，像用户一样走关键路径 | 真实输出、截图或可复查产物 |
| `inv` | 状态流转、并发、资金、队列 | 列出绝不能被打破的底线规矩，逐条证明成立 | 每条都有证据，或有能复现翻车的反例/压测脚本 |
| `mut` | 怀疑测试很水 | 手埋 5–8 个明显假 Bug，重跑测试，看谁漏过去 | 漏检清单 + 补严的测试 + 临时改动全部还原 |
| `research` | 立项、加功能、技术选型前 | 先读项目自己的原则与约束，再为 2–3 条路径取证 | 实测数据 + 一个明确建议，不靠嘴推演 |

每个模式的完整说明——完成判据、常见失败方式、报告形态——在 [`references/modes.md`](references/modes.md)。

## 安装

把仓库拷到或软链到 agent 的 skills 目录。

```bash
git clone https://github.com/Shirolin/poteto-skill.git ~/skills/pt

ln -s ~/skills/pt ~/.claude/skills/pt          # Claude Code
ln -s ~/skills/pt ~/.config/alma/skills/pt     # Alma
```

Windows（PowerShell）：

```powershell
git clone https://github.com/Shirolin/poteto-skill.git "$HOME\skills\pt"
New-Item -ItemType SymbolicLink -Path "$HOME\.claude\skills\pt" -Target "$HOME\skills\pt"
```

也可以从 magpie Library 装。agent 会自己发现 `SKILL.md` 和 `references/`。

## 用法

```text
/pt bug 复制按钮偶发失败，先复现再修根因
/pt del src/export/
/pt fast 100× 列表首屏渲染
/pt check
/pt inv 订单状态流转
/pt mut tests/tiers/tier1_features.test.ts
/pt research 用 IndexedDB 还是 OPFS 做缓存
```

不带参数时，skill 会列出七个模式各自的适用时机，再问你要跑哪个。

## 仓库结构

```text
pt/
├── SKILL.md                    # skill 本体：frontmatter + 七个模式的规矩
├── references/
│   └── modes.md                # 每个模式的详解：完成判据、失败方式、报告形态
├── evals/
│   └── evals.json              # 触发与任务评测用例
├── scripts/
│   └── validate.mjs            # 仓库自检：frontmatter、模式一致性、链接、换行
├── .github/
│   ├── workflows/validate.yml  # CI：跑 scripts/validate.mjs
│   ├── dependabot.yml          # 每周检查 GitHub Actions 更新
│   └── ISSUE_TEMPLATE/bug_report.yml
├── CHANGELOG.md                # Keep a Changelog
├── CONTRIBUTING.md             # 贡献指南
├── LICENSE                     # MIT
└── .gitattributes / .gitignore
```

## 设计原则

- **写规矩，不写建议。** 每个模式都写成事后能核对的形态：「同一用例转绿」「代码减半」「前后各一个数字」。如果一句话没法从产物上判定真假，它就不该待在模式里。
- **只能手动触发。** 什么时候该重写、该删掉半个模块、该埋假 Bug，判断权在拿着仓库的人手里，不在模型手里。
- **没有代码，没有状态。** skill 就是文字。没有要装的东西，没有要锁的版本，不会因为浏览器或 CLI 升级就坏掉。
- **正文短，细节另放。** `SKILL.md` 要能塞进每次对话；深度内容放 `references/modes.md`。

## 兼容性

任何能读 `SKILL.md` 的 agent（Claude Code、Alma 以及兼容的 CLI）。`disable-model-invocation: true` 需要客户端支持「仅手动调用」；客户端忽略这个字段时模式照旧可用，只是变成可被自动触发。

## 测试

```bash
node scripts/validate.mjs
```

CI 在 Node 24 上跑同一份检查：frontmatter、七个模式在 `SKILL.md` 和两份 README 里是否齐全、相对链接是否可解析、CHANGELOG 是否覆盖当前版本。

## 许可

[MIT](LICENSE)
