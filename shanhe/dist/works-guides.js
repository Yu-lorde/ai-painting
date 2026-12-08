/* Shared curatorial catalog, composition annotations (三远法), and True-3D Volumetric Painting World anchors. */
const WORKS = [
  {
    id: 0,
    file: 'qianli',
    title: '千里江山图',
    author: '王希孟',
    era: '北宋',
    date: '1113 年',
    medium: '绢本设色 · 青绿长卷',
    museum: '故宫博物院',
    focus: 0.42,
    vertical: false,
    dominantSanYuan: '平远与高远交错 · 移步换景',
    compositionNote: '以连绵江水作气脉主轴，四重立体青绿山峰错落耸起，长桥、亭阁、水村院落与行舟串起“可行、可望、可游、可居”的三维游观节律。',
    poem: '沿一脉青绿，越千重山峦。\n在峰回水转之间，缓缓入画。',
    spot: '青绿之间',
    reading: '正面远观一脉相承原作青绿神韵，移步侧观则四重立体峰峦豁然展开，石青石绿与皴笔墨痕历历可辨。',
    source: 'https://commons.wikimedia.org/wiki/File:A_Thousand_Li_of_Rivers_and_Mountains_Section_1.jpg',
    defaultAtmosphere: { mood: 'day', mist: 1.0, weather: 'clear' },
    sanyuan: {
      gaoyuan: {
        name: '高远 · 仰观青峰',
        quote: '自山下而仰山巅，谓之高远。高远之色清明。',
        eye: [12.0, 3.6, -12.0],
        target: [32.0, 12.2, -48.0],
        fov: 0.50
      },
      shenyuan: {
        name: '深远 · 穿峡望阁',
        quote: '自山前而窥山后，谓之深远。深远之色重晦。',
        eye: [-22.0, 9.2, 6.5],
        target: [12.0, 6.2, -32.0],
        fov: 0.54
      },
      pingyuan: {
        name: '平远 · 烟波平眺',
        quote: '自近山而望远山，谓之平远。平远之色有明有晦。',
        eye: [-5.5, 4.4, 8.0],
        target: [-5.2, 3.8, -48.0],
        fov: 0.54
      }
    },
    compositionZones: [
      { kind: 'gaoyuan', label: '高远主峰区', u: 0.78, v: 0.28, rx: 0.16, ry: 0.22 },
      { kind: 'shenyuan', label: '深远叠嶂区', u: 0.20, v: 0.46, rx: 0.17, ry: 0.24 },
      { kind: 'pingyuan', label: '平远江渚留白', u: 0.46, v: 0.52, rx: 0.20, ry: 0.22 }
    ],
    sightline: [[0.09, 0.72], [0.24, 0.58], [0.41, 0.76], [0.50, 0.48], [0.66, 0.63], [0.80, 0.24]]
  },
  {
    id: 1,
    file: 'fuchun',
    title: '富春山居图',
    author: '黄公望',
    era: '元',
    date: '1347–1350 年',
    medium: '纸本水墨 · 平远长卷',
    museum: '台北故宫博物院（无用师卷）',
    focus: 0.43,
    vertical: false,
    dominantSanYuan: '平远为主 · 计白当黑',
    compositionNote: '以大面积江面留白拉开四重水墨丘陵纵深，干笔长披麻皴写就立体山骨，草堂、深谷庄院、枯木古松与渔舟相映成趣。',
    poem: '沙洲低回，远岫渐淡。\n随一线江水，读山居的疏与密。',
    spot: '江岸徐行',
    reading: '正面如展无用师原卷，侧转穿行则四重水墨丘陵层叠递进，干笔披麻皴与焦墨苔点在立体山坡上自然流转。',
    source: 'https://commons.wikimedia.org/wiki/File:Dwelling_in_the_Fuchun_Mountains_(second_half).jpg',
    defaultAtmosphere: { mood: 'day', mist: 1.0, weather: 'clear' },
    sanyuan: {
      gaoyuan: {
        name: '高远 · 坡岸望脊',
        quote: '自山下而仰山巅，谓之高远。坡脚实笔托起披麻山骨。',
        eye: [-11.5, 2.6, 2.0],
        target: [-15.5, 11.0, -21.0],
        fov: 0.50
      },
      shenyuan: {
        name: '深远 · 穿林重岫',
        quote: '自山前而窥山后，谓之深远。疏林草堂外，远山层叠渐淡。',
        eye: [16.0, 5.4, 4.2],
        target: [-5.5, 6.6, -21.5],
        fov: 0.54
      },
      pingyuan: {
        name: '平远 · 一水留白',
        quote: '自近山而望远山，谓之平远。平远之意冲融而缥缥缈缈。',
        eye: [-7.5, 2.8, 9.5],
        target: [3.8, 4.8, -18.0],
        fov: 0.58
      }
    },
    compositionZones: [
      { kind: 'pingyuan', label: '平远留白江面', u: 0.40, v: 0.80, rx: 0.26, ry: 0.16 },
      { kind: 'gaoyuan', label: '披麻丘陵脊脉', u: 0.31, v: 0.36, rx: 0.21, ry: 0.20 },
      { kind: 'shenyuan', label: '深远淡墨重岫', u: 0.84, v: 0.42, rx: 0.15, ry: 0.22 }
    ],
    sightline: [[0.06, 0.74], [0.26, 0.42], [0.39, 0.84], [0.62, 0.74], [0.87, 0.39]]
  },
  {
    id: 2,
    file: 'zaochun',
    title: '早春图',
    author: '郭熙',
    era: '北宋',
    date: '1072 年',
    medium: '绢本设色 · 三远立轴',
    museum: '台北故宫博物院',
    focus: 0.50,
    vertical: true,
    dominantSanYuan: '高远统摄 · 三远兼备',
    compositionNote: '《林泉高致》“三远法”三维空间典范：前景双松巨石、中景卷云层岩与幽谷藏寺、山腰流动云气、高远中轴主峰四重实体错落矗立。',
    poem: '烟岚初动，山骨渐醒。\n自溪岸举目，望向云气中的主峰。',
    spot: '仰观春山',
    reading: '自前景蟹爪古木与溪桥起步，穿行四重卷云皴立体岩嶂与横锁山腰的浮云，步步仰望破雾凌空的主峰。',
    source: 'https://commons.wikimedia.org/wiki/File:Guo_Xi_-_Early_Spring-800x1159.jpg',
    defaultAtmosphere: { mood: 'dawn', mist: 1.05, weather: 'clear' },
    sanyuan: {
      gaoyuan: {
        name: '高远 · 仰望主峰',
        quote: '自山下而仰山巅，谓之高远。高远之势突兀。',
        eye: [-1.0, 8.2, 13.5],
        target: [0.6, 26.0, -31.0],
        fov: 0.52
      },
      shenyuan: {
        name: '深远 · 循涧探瀑',
        quote: '自山前而窥山后，谓之深远。深远之意重叠。',
        eye: [-5.2, 13.0, 3.0],
        target: [6.8, 16.6, -18.2],
        fov: 0.50
      },
      pingyuan: {
        name: '平远 · 云腰远眺',
        quote: '自近山而望远山，谓之平远。从侧崖横望，四重山势尽显。',
        eye: [16.5, 15.0, 10.5],
        target: [-2.0, 15.8, -22.0],
        fov: 0.54
      }
    },
    compositionZones: [
      { kind: 'gaoyuan', label: '高远主峰区', u: 0.54, v: 0.17, rx: 0.22, ry: 0.16 },
      { kind: 'shenyuan', label: '深远云腰溪涧', u: 0.38, v: 0.46, rx: 0.25, ry: 0.18 },
      { kind: 'pingyuan', label: '前景坡岸入口', u: 0.56, v: 0.76, rx: 0.28, ry: 0.16 }
    ],
    sightline: [[0.46, 0.84], [0.44, 0.68], [0.76, 0.72], [0.44, 0.42], [0.26, 0.28], [0.55, 0.12]]
  }
];

/* World anchors align 1:1 with the 4-tier Ray-Unprojected 3D Volumetric Mountains + Expanded Textured Models. */
const FIELD_GUIDES = [
  {
    volume: '青绿',
    form: '北宋 · 绢本设色',
    width: 12.0,
    depth: 5.2,
    vertical: 2.55,
    tint: '#265e53',
    sites: [
      {
        name: '江上长桥',
        sanyuan: '平远 · 跨水连岸',
        technique: '十字重檐 · 敞露栈桥',
        u: 0.405, v: 0.81, patch: 0.30,
        xyz: [-5.5, 0, -15.0], relative: 1.35, eye: [2.6, 2.0, 5.8],
        action: '飞临长桥',
        text: '严格复原王希孟原画形制：两侧敞露木构栈桥架柱跨水，中央矗立十字重檐黛瓦桥亭与临波敞廊，垂柳掩映渡口行舟。'
      },
      {
        name: '石青峰顶',
        sanyuan: '高远 · 叠翠拔起',
        technique: '三矾九染 · 斧劈皴岩',
        u: 0.798, v: 0.14, patch: 0.38,
        xyz: [37.5, 0, -51.5], relative: 13.2, eye: [-18.0, 2.6, 22.0],
        action: '绕峰观色',
        text: '浓重石青聚于重峦峰巅，向下过渡至石绿与赭石。侧转绕行可见深谷烟岚隔开前后峰群，斧劈皴岩面历历可辨。'
      },
      {
        name: '烟波卧岛',
        sanyuan: '平远 · 阔水留气',
        technique: '虚实相生 · 孤岛隐村',
        u: 0.436, v: 0.43, patch: 0.34,
        xyz: [-7.52, 0, -46.79], relative: 3.1, eye: [-4.5, 3.6, 13.5],
        action: '泊舟登岛',
        text: '群峰环抱中阔水远去，青绿孤岛四面环水、山坳黛瓦茅屋与苍松隐现其间，岸边小亭俯瞰碧波行舟。'
      },
      {
        name: '山坳庄院',
        sanyuan: '可居 · 人间尺度',
        technique: '重檐黛瓦 · 山谷人家',
        u: 0.654, v: 0.655, patch: 0.30,
        xyz: [10.89, 0, -20.17], relative: 2.8, eye: [-2.4, 4.2, 5.4],
        action: '访山间庄院',
        text: '隐于右岸青峰山坳间的双层重檐黛瓦山庄，配前庭门屋、东厢敞廊与林间小亭，再现宋人“可游可居”的山林雅韵。'
      },
      {
        name: '山脚村落',
        sanyuan: '深远 · 峰回水转',
        technique: '黛瓦茅舍 · 竹篱院落',
        u: 0.292, v: 0.785, patch: 0.40,
        xyz: [-12.60, 0, -14.20], relative: 2.0, eye: [5.4, 2.2, 6.8],
        action: '探左岸江村',
        text: '依左岸山坡错落而建的二层黛瓦民居与茅草农舍，竹篱笆环绕庭院，背后双峰飞瀑与悬崖村落层叠入云。'
      }
    ]
  },
  {
    volume: '水墨',
    form: '元 · 纸本水墨',
    width: 12.7,
    depth: 4.7,
    vertical: 2.35,
    tint: '#71684d',
    sites: [
      {
        name: '坡脚疏林',
        sanyuan: '平远 · 枯笔留白',
        technique: '双勾古松 · 介字墨叶',
        u: 0.067, v: 0.74, patch: 0.57,
        xyz: [-24.0, 0, -12.0], relative: 3.6, eye: [8.8, 2.0, 12.0],
        action: '漫步岸林',
        text: '左岸双勾古松与江畔杂树枝干留白透气，以干笔介字点与横苔点聚散成丛，背后披麻山坡层叠推远。'
      },
      {
        name: '披麻山脊',
        sanyuan: '高远 · 柔韧山骨',
        technique: '干笔长披麻皴 · 深谷庄院',
        u: 0.307, v: 0.33, patch: 0.79,
        xyz: [-12.0, 0, -21.0], relative: 9.8, eye: [7.5, 2.2, 16.5],
        action: '横看山脊',
        text: '顺山势铺排细长松秀的干笔披麻皴与焦墨苔点，山谷坳口深处隐现幽静茅堂庄院。'
      },
      {
        name: '一水留白',
        sanyuan: '平远 · 计白当黑',
        technique: '独钓渔舟 · 宣纸留白',
        u: 0.352, v: 0.86, patch: 0.57,
        xyz: [-9.8, 0, -9.8], relative: 0.65, eye: [2.2, 1.05, 3.6],
        action: '临水观钓',
        text: '两岸浓墨坡脚之间，江面几乎不着一墨。蓑笠渔翁独钓轻舟浮于宣纸清波，撑开烟波浩渺的富春大江气度。'
      },
      {
        name: '洲渚山居',
        sanyuan: '可居 · 渔隐桃源',
        technique: '干笔茅顶 · 竹篱乌篷',
        u: 0.600, v: 0.78, patch: 0.55,
        xyz: [6.6, 0, -12.4], relative: 1.15, eye: [-3.2, 1.4, 5.2],
        action: '访临水草堂',
        text: '沙洲边缘茅屋临水、茶亭木栈伸江、乌篷系岸、古松垂荫。拉近细看，干笔焦墨茅草与宣纸墙面皆如笔墨写就。'
      },
      {
        name: '远岫叠翠',
        sanyuan: '深远 · 淡墨推远',
        technique: '四重水墨 · 坡岸茅亭',
        u: 0.865, v: 0.38, patch: 0.70,
        xyz: [22.0, 0, -21.5], relative: 8.8, eye: [-10.0, 2.2, 17.0],
        action: '回望重山',
        text: '前坡茅亭杂树实笔苍劲，后方重重远岫仅以极淡清墨扫出起伏，拉出长卷末尾绵延不绝的余韵。'
      }
    ]
  },
  {
    volume: '烟岚',
    form: '北宋 · 绢本设色',
    width: 8.3,
    depth: 6.4,
    vertical: 4.15,
    tint: '#6a6655',
    sites: [
      {
        name: '蟹爪古木',
        sanyuan: '前景 · 破题入画',
        technique: '鱼鳞松皮 · 车轮松针',
        u: 0.520, v: 0.700, patch: 0.23,
        xyz: [0.4, 0, -11.6], relative: 6.2, eye: [-3.2, 1.3, 6.2],
        action: '绕树看枝',
        text: '前景巨岩之巅双松盘根，鱼鳞苍皮虬曲如蟹爪鹰攫，层叠墨笔车轮松针与寒林枯木呼应溪桥泊舟。'
      },
      {
        name: '曲涧飞瀑',
        sanyuan: '深远 · 声出幽谷',
        technique: '留白水练 · 幽谷藏寺',
        u: 0.775, v: 0.680, patch: 0.235,
        xyz: [6.8, 0, -17.8], relative: 12.6, eye: [-3.8, 1.4, 8.8],
        action: '临瀑听泉',
        text: '幽暗卷云岩缝间飞出亮白水练，上接悬崖重檐古寺，下连山涧木桥与早春泊舟。'
      },
      {
        name: '云气断山',
        sanyuan: '深远 · 虚实相隔',
        technique: '山腰云带 · 四重岩嶂',
        u: 0.441, v: 0.407, patch: 0.32,
        xyz: [-1.5, 0, -24.0], relative: 21.2, eye: [-11.5, 1.4, 15.5],
        action: '穿过云腰',
        text: '流动烟岚实体穿行于中景层岩与远景主峰之间，将山腰虚实截断，营造“山高万仞、虚灵通透”的北宋空间。'
      },
      {
        name: '卷云层岩',
        sanyuan: '深远 · 幽谷藏寺',
        technique: '悬崖石台 · 重檐宫观',
        u: 0.770, v: 0.535, patch: 0.28,
        xyz: [6.8, 0, -18.2], relative: 17.8, eye: [-1.0, 1.5, 6.6],
        action: '访幽谷古寺',
        text: '卷云皴绝壁半腰隐现北宋重檐歇山古寺与廊亭，石砌高台嵌于幽岩之中，尽显《早春图》“可游可居”之胜境。'
      },
      {
        name: '高远主峰',
        sanyuan: '高远 · 君临群峰',
        technique: '中轴崇高 · 仰视空间',
        u: 0.54, v: 0.14, patch: 0.28,
        xyz: [0.8, 0, -34.0], relative: 31.0, eye: [-4.5, -5.0, 26.0],
        action: '仰望主峰',
        text: '主峰巍然矗立于最远一层立体山体，绕过前景双松、藏寺与云腰烟岚，最终昂首仰望峰巅松林。'
      }
    ]
  }
];

const TOUR_ROUTES = [
  { name: '沿江游线', enter: '入画寻览', stops: ['江口启舟', '长桥卧浪', '山谷人家', '青峰叠翠'] },
  { name: '横览富春', enter: '泛舟富春', stops: ['岸林起渡', '渔翁独钓', '临水草堂', '深谷庄院'] },
  { name: '循涧登高', enter: '循涧登山', stops: ['溪桥双松', '曲涧飞瀑', '幽谷藏寺', '高远主峰'] }
];

const works = WORKS;
const fieldGuides = FIELD_GUIDES;
