# 周易六十四卦 · 易理精解

一个**零依赖、纯静态**的《周易》学习应用：输入卦名或卦序，即可细读该卦的**卦辞、彖传、象传、六爻爻辞与小象**，并附白话解读与整体义理启示。

> 支持输入：卦名（如 `泰`、`既济`）、卦序（`1`–`64`）、卦符（`䷀`）、六爻二进制（如 `111111`）。

## 功能

- **64 卦全量数据**：卦辞、彖传、大象、每爻爻辞 + 小象 + 白话解读、整体义理与启示
- **卦象图**：六爻阴阳（阳爻 / 阴爻）直观绘制
- **关联卦**：错卦（旁通）、综卦（覆卦）、互卦（卦中卦），可点击跳转
- **导航**：上一卦 / 下一卦 / 随机起卦 / 六十四卦总览图
- **记忆**：记住你上次查看的卦（localStorage）
- **深色 / 浅色**：自动跟随系统主题
- **零依赖**：纯 HTML + CSS + 原生 JavaScript，无框架、无构建、无 CDN

## 在线体验

部署到 GitHub Pages 后即可在线访问（见下方部署）。

## 本地运行

直接双击 `index.html` 可能因浏览器 `file://` 安全策略无法加载 `data/hexagrams.json`，推荐任选其一：

```bash
# Python
python -m http.server 8080
# 然后访问 http://localhost:8080

# Node
npx serve .
```

也可以使用 VS Code 的 Live Server 插件。

## 项目结构

```
├── index.html            # 页面结构与样式
├── app.js                # 应用逻辑（原生 JS，无依赖）
├── data/
│   └── hexagrams.json    # 64 卦数据（卦辞/彖/象/六爻/解读）
├── .github/workflows/
│   └── deploy-pages.yml  # GitHub Pages 自动部署
├── LICENSE
└── README.md
```

## 部署到 GitHub Pages

1. 把本目录内容推送到 GitHub 仓库（例如 `zhouyi-64`）的 `main` 分支：
   ```bash
   git init
   git add .
   git commit -m "init: 周易六十四卦易理精解"
   git remote add origin https://github.com/<你的用户名>/<仓库名>.git
   git push -u origin main
   ```
2. 仓库 **Settings → Pages**：Source 选择 **GitHub Actions**（本仓库已自带 `deploy-pages.yml`，推送后会自动构建发布）。
3. 首次部署完成后，访问 `https://<你的用户名>.github.io/<仓库名>/` 即可。

> 提示：如果希望部署到 `https://<用户名>.github.io/`（用户主页），请把仓库命名为 `<用户名>.github.io`，并把 `deploy-pages.yml` 中 `path: .` 改为 `path: docs` 且将文件放入 `docs/` 目录（或直接使用 `path: .` 亦可）。

## 数据说明

- 经文据**通行本**（王弼、朱熹注疏系统）录入，含卦辞、彖传、象传、爻辞、小象。
- `note`（爻解读）与 `reading`（整体解读）为白话易理参考，供学习《周易》哲学之用。
- 数据字段说明：

| 字段 | 含义 |
| --- | --- |
| `seq` | 卦序（1–64，乾为 1，未济为 64） |
| `name` / `fullName` | 卦名 / 全名（如 乾 / 乾为天、屯 / 水雷屯） |
| `pinyin` | 卦名拼音 |
| `upper` / `lower` | 上卦 / 下卦八卦名 |
| `binary` | 六爻二进制（自下而上，1=阳、0=阴） |
| `judgment` / `tuan` / `xiang` | 卦辞 / 彖传 / 大象 |
| `judgmentNote` / `tuanNote` / `xiangNote` | 卦辞白话解析 / 彖传白话解析 / 象白话解析（通俗易懂，兼具哲理深度） |
| `summary` | 总结 · 道家视角（每卦末尾，深刻的老庄式洞见） |
| `lines[]` | 六爻：`label` 爻题、`yang` 阴阳、`text` 爻辞、`xiang` 小象、`note` 爻辞白话解读、`xiangNote` 小象白话解析（结合现代社会的洞见） |
| `reading` | 整体义理与启示 |

## 许可

[MIT](LICENSE)
