# 周易六十四卦 · 易理精解

一个**零依赖、纯静态**的《周易》学习应用：输入卦名、拼音或卦序，即可细读该卦的**卦辞、彖传、象传、六爻爻辞与小象**，并附白话解读与整体义理启示。

**在线访问**：<https://perfect6566.github.io/zhouyi-64/>

> 支持输入：卦名（如 `泰`、`既济`）、拼音（如 `tai`、`ji ji`、`lv`）、卦序（`1`–`64`）、卦符（`䷀`）、六爻二进制（如 `111111`）。多个候选时会列出选择；也可直接用 `#12` 这样的链接定位到某一卦。

## 功能

- **64 卦全量数据**：卦辞、彖传、大象、每爻爻辞 + 小象 + 白话解读、整体义理与启示
- **卦象图**：六爻阴阳（阳爻 / 阴爻）直观绘制
- **关联卦**：错卦（旁通）、综卦（覆卦）、互卦（卦中卦），可点击跳转
- **导航**：上一卦 / 下一卦 / 随机翻一卦 / 六十四卦总览图
- **可分享的深链**：每一卦都有独立锚点（如 `/#12`），浏览器前进后退与刷新均可定位
- **记忆**：记住你上次查看的卦（localStorage）
- **深色 / 浅色**：自动跟随系统主题
- **键盘可用**：宫格为原生按钮，关联卦为真实链接，焦点有可见描边
- **零依赖**：纯 HTML + CSS + 原生 JavaScript，无框架、无构建、无 CDN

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

校验数据（纯标准库，无需安装依赖）：

```bash
python scripts/validate.py
```

## 项目结构

```
├── index.html            # 页面结构与样式
├── app.js                # 应用逻辑（原生 JS，无依赖）
├── data/
│   └── hexagrams.json    # 64 卦数据（一卦一行，便于审阅 diff）
├── scripts/
│   └── validate.py       # 数据校验脚本（结构 / 卦序 / 卦象自洽性）
├── .github/workflows/
│   ├── ci.yml            # 数据与 JS 语法校验
│   └── deploy-pages.yml  # 校验后发布站点文件到 GitHub Pages
├── LICENSE
└── README.md
```

## 部署到 GitHub Pages

1. 把本项目推送到 GitHub 仓库（例如 `zhouyi-64`）的 `main` 分支：

   ```bash
   git init
   git add .
   git commit -m "init: 周易六十四卦易理精解"
   git remote add origin https://github.com/<你的用户名>/<仓库名>.git
   git push -u origin main
   ```

2. 仓库 **Settings → Pages**：Source 选择 **GitHub Actions**（本仓库已自带 `deploy-pages.yml`，推送后会自动校验并发布）。

3. 部署完成后，访问 `https://<你的用户名>.github.io/<仓库名>/` 即可。工作流只发布 `index.html`、`app.js` 与 `data/` 到 `_site/`，不会把 README、LICENSE、工作流文件带到站点上。

> 提示：如果希望部署到 `https://<用户名>.github.io/`（用户主页），请把仓库命名为 `<用户名>.github.io`；`deploy-pages.yml` 无需修改，仍会只发布上述站点文件。

## 数据说明

- 经文以**通行本**（王弼、朱熹注疏系统）为底本录入，含卦辞、彖传、象传、爻辞、小象；已做初步校对（例：乾卦九四小象作「或跃在渊」），但尚未逐字对勘多种版本，如发现异文欢迎指正。
- `note`（爻解读）、`reading`（整体解读）及各白话解析为学习参考性质的易理阐发，并非古籍原文。
- 数据按「一卦一行」保存，修改某一卦时 git diff 只会显示该卦所在行，便于审阅与回溯。
- 数据结构由 `scripts/validate.py` 与 CI 自动校验，涵盖卦序、卦名、上下卦与二进制对应、六爻阴阳、字段完整性与重复项。
- 数据字段说明：

| 字段 | 含义 |
| --- | --- |
| `seq` | 卦序（1–64，乾为 1，未济为 64） |
| `name` / `fullName` | 卦名 / 全名（如 乾 / 乾为天、屯 / 水雷屯） |
| `pinyin` | 卦名拼音（检索时会去声调，并对 `lǚ` 额外支持 `lu` / `lv` 写法） |
| `upper` / `lower` | 上卦 / 下卦八卦名 |
| `binary` | 六爻二进制（自下而上，1=阳、0=阴） |
| `judgment` / `tuan` / `xiang` | 卦辞 / 彖传 / 大象 |
| `judgmentNote` / `tuanNote` / `xiangNote` | 卦辞白话解析 / 彖传白话解析 / 象白话解析 |
| `summary` | 总结 · 道家视角 |
| `lines[]` | 六爻（乾、坤含用九／用六）：`label` 爻题、`yang` 阴阳、`text` 爻辞、`xiang` 小象、`note` 爻辞白话解读、`xiangNote` 小象白话解析 |
| `reading` | 整体义理与启示 |

## 许可

- 网站代码（`index.html`、`app.js`、`scripts/` 等）与白话解读内容以 [MIT](LICENSE) 许可发布。
- 经文（卦辞、彖传、象传、爻辞、小象）为中国古代典籍，属公有领域。
