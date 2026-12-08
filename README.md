# 山河游观

**基于中国山水画构图的三维场景重构与多模态游览交互**

在王希孟的长卷里，一座桥可能只占几笔，却把两岸的山脚连在了一起。《山河游观》让观者先在原画里找到这座桥，再走进依画意重构的三维场景，从水面、桥侧、山巅乃至亲身踏上栈桥重新游观它。

项目选取北宋王希孟《千里江山图》、元黄公望《富春山居图·无用师卷》、北宋郭熙《早春图》三幅传世山水画，采用 **100% 离线本地 Three.js + Blender GLB 立体场景管线**，实现「正面远观贴近原作神韵、侧移穿行立体展开四重山峦与 360° 环山世界、近观笔墨皴法不糊、可步行跳跃身临其境」的交互式数字展厅。

## 本地运行

下载或克隆仓库后，所有网页、Three.js 引擎、三维模型（`.glb`）与高清画卷贴图均已包含在仓库中，**完全离线零外部 API 依赖**，任选以下一种方式启动：

- **方式一（Windows 一键启动，推荐）**：直接双击仓库根目录的 `启动展厅.bat`（自动起服并打开浏览器 `http://127.0.0.1:8188/`）。
- **方式二（命令行启动）**：

```bash
python serve.py
# 或使用 Python 标准静态服务：
python -m http.server 8173 --bind 127.0.0.1 --directory shanhe/dist
```

打开 [本地展厅](http://127.0.0.1:8188/)（或 `8173`）。部署到静态托管服务时，直接将 `shanhe/dist/` 设为站点根目录即可。

## 《千里江山图》三维重构实览（第一幅已完成精修）

![《千里江山图》原画与三维引擎正面 1:1 叠图对比](docs/qianli_orig_vs_3d.jpg)

| 沉浸步行踏桥视角 | 360° 环山与丹顶仙鹤深远全景 |
| --- | --- |
| ![第一人称步行踏上十字重檐木栈桥](docs/qianli_bridge_walk.jpg) | ![深远斜视 360° 环山全景](docs/qianli_360_overview.jpg) |

### 本次升级亮点

1. **高清原画贴图与近景皴法着色**：升级至故宫原生 5.6K 裁切主图（`5600×1430`）+ 2K 浮雕法线 + 原生青绿岩面皴法贴图（`rock_cunfa.webp`）与 16× 各向异性过滤，近距离紧贴山岩仍保持清晰墨痕与笔触质感。
2. **真 3D 多重立体峰峦与 360° 环山世界**：通过 Viterbi 轮廓贴合天际线（消除天空贴片墙）重构四重纵深峰峦，并新增 4.7 万面 360° 远山环带（`terrain_qianli_surround.glb`），任意方向转头漫游均无空白海面断层。
3. **王希孟原画 1:1 建筑形制与精准落位**：
   - 对照原画 8 处高清建筑局部重新雕刻北宋黛瓦（深灰筒瓦）、茅草、古杉木、绢赭格扇与竹篱笆材质的精细模型（`hero_qianli.glb` + `arch_qianli.glb`）；
   - 精准复原**两侧敞露木构栈桥 + 中央十字重檐黛瓦桥亭**主桥、左下角临水干栏水榭、左岸两层村落、右岸双层重檐山庄、远右山坳围院及 4 处江村/4 处林泉敞亭（共 13 处原画真实建筑），并剔除原画不存在的假建筑。
4. **精细骨骼/关节展翅仙鹤群**：雕刻 5,300 面分体展翅北宋丹顶仙鹤模型（`crane_song.glb`），14 只仙鹤按扇翅/滑翔节律盘旋峰巅与江湾。
5. **第一人称「步行漫游」与跳跃/二段轻功**：支持 `V` 键或点击「步行漫游」直接落脚长桥木板，可沿栈桥踏入桥亭、攀爬山坡，按 `Space` 跳跃或二段轻功跃上屋檐与岩脊，配全离线 WebAudio 脚步/跃落声景与诗词/语音交互。

## 三幅画，三种游法

| 作品 | 构图如何变成游线 | 值得停留的地方 |
| --- | --- | --- |
| 王希孟《千里江山图》 | 沿江行舟或步行过桥，借十字重檐长桥与 13 处黛瓦村落辨认两岸青峰尺度 | 踏桥廊行穿过中央重檐桥亭、登「山脚村落」「山坳庄院」、仰观「石青峰顶」与飞鹤 |
| 黄公望《富春山居图·无用师卷》 | 沿低平江岸横向游览，让疏林、沙洲与水面留白依次展开 | 在木埠旁看篷船与草堂，再对照原画中几笔勾出的岸线（后续将按千里标准二期精修） |
| 郭熙《早春图》 | 从近处盘根古木出发，循溪瀑抬升视点，越过云腰仰望主峰 | 绕树观察蟹爪枝杈转折，再到瀑前看两侧岩壁与幽谷藏寺（后续将按千里标准二期精修） |

## 交互操作指南

| 操作 | 自由飞游模式 | 步行漫游模式（按 `V` 切换） |
| --- | --- | --- |
| 视角转动 | 鼠标左键拖动 | 拖动画面，或按 `F` 锁定鼠标第一人称环顾 |
| 水平移动 | `W / A / S / D` 或方向键 | `W / A / S / D` 行走，`Shift` 疾行 |
| 垂直升降 / 跳跃 | `E / Space` 上升，`Q / Shift` 下降 | `Space` 跳跃 / 空中再按 `Space` 二段轻功跃峰 |
| 三远视角与气象 | 一键切换高远/深远/平远、四时（晨/昼/暮/夜）与雨雪飞花 | 随时点击「白描解构」「展阅原画」「题诗留影」 |
| 前往指定位置 | 双击场景地面或点击景签/游览图 | 双击地面/桥面直接瞬移落脚 |

## 核心文件结构

| 模块 | 对应文件 |
| --- | --- |
| 离线本地服务与一键启动 | [serve.py](serve.py) · [启动展厅.bat](启动展厅.bat) |
| Three.js 真三维引擎、皴法着色器与步行物理 | [three-landscape-engine.js](shanhe/dist/three-landscape-engine.js) |
| 展厅交互逻辑、多模态诗词匹配与景签联动 | [app.js](shanhe/dist/app.js) · [works-guides.js](shanhe/dist/works-guides.js) |
| 离线 WebAudio 古琴/风瀑/步履声景与语音 | [multimodal-audio.js](shanhe/dist/multimodal-audio.js) |
| 立体舆图与界画样式 | [relief-atlas.js](shanhe/dist/relief-atlas.js) · [index.html](shanhe/dist/index.html) · [styles.css](shanhe/dist/styles.css) |
| Blender 雕刻三维地形、建筑、林木与仙鹤模型 | [shanhe/dist/models/](shanhe/dist/models/) |
| 高清画卷贴图、法线贴图与地形元数据 | [shanhe/dist/hybrid/](shanhe/dist/hybrid/) · [shanhe/dist/art/](shanhe/dist/art/) |

## 原画图像来源

项目使用的图像素材保存在 [shanhe/dist/art/](shanhe/dist/art/) 与 [shanhe/dist/hybrid/](shanhe/dist/hybrid/) 目录，来源均为公开馆藏高清档案：

- 北宋 · 王希孟《千里江山图》，故宫博物院藏。[Wikimedia Commons](https://commons.wikimedia.org/wiki/File:A_Thousand_Li_of_Rivers_and_Mountains_Section_1.jpg)
- 元 · 黄公望《富春山居图·无用师卷》，台北故宫博物院藏。[Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Dwelling_in_the_Fuchun_Mountains_%28second_half%29.jpg)
- 北宋 · 郭熙《早春图》，台北故宫博物院藏。[Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Guo_Xi_-_Early_Spring-800x1159.jpg)
