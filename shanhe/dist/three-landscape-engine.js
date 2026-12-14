/* 山河游观 · Offline Three.js True-3D Multi-Tier Volumetric Painting World Engine
 * Architecture:
 *   1. Ray-Unprojected 4-Tier Watertight Solid 3D Volumetric Mountains (terrain_*.glb, 94k-110k tris each):
 *      - Front view matches authentic ultra-HD museum scan silhouettes & brushwork (墨痕/皴法) sub-pixel-exact!
 *      - Oblique/orbital views open into 35+ units of genuine 3D valleys, straits & separated peaks with
 *        triplanar traditional Cunfa (斧劈皴/披麻皴/卷云皴) rock brushwork + normal-mapped rock chisel relief!
 *   2. Rich Expanded UV + Normal-Mapped Selective 3D Landmarks (hero_*.glb + props_*.glb):
 *      - 16-22 finely crafted Song/Yuan bridges, pavilions, hillside courtyards, valley manors, cliff temples,
 *        boats, weeping willows, dry-brush ink pines & crab-claw winter trees with alpha-cutout ink brushwork!
 */
import * as THREE from './vendor/three.module.min.js';
import { GLTFLoader } from './vendor/GLTFLoader.js';
import { rebuildBank, ridgeHeight } from './near15.js';
import {
  makeCunTexture13,
  SCROLL_BACKGROUND_13,
  VOL_MOUNTAIN_FRAG_13,
  installShore13
} from './art13.js';

const THEME_CONFIGS = [
  {
    id: 0,
    name: '千里江山图',
    hybridDir: 'hybrid/qianli',
    terrainModel: 'models/ridge21_qianli.glb',
    heroModels: [
      'models/hero_qianli.glb',
      'models/arch_qianli.glb',
      'models/props_qianli.glb',
      'models/shore_props_qianli.glb',
      'models/liuting.glb'
    ],
    walkSpawn: { pos: [-9.25, 0.42, -15.00], yaw: 1.54, pitch: -0.02 },
    waterFlow: { dir: [0.88, 0.47], speed: 1.0 },
    riverZone: { minX: -32, maxX: 24, minZ: -44, maxZ: 6 },
    tourBoat: {
      name: '青绿观览画舫',
      dockName: '桥北柳汀',
      nearbyLabel: '柳汀泊舟',
      disembarkLabel: '归泊柳汀 · 登岸漫步',
      modelUrl: 'models/tour_barge_qianli.glb',
      scale: 0.48,
      baseSpeed: 0.0095,
      startT: 0.0,
      dockAtStart: true,
      dockPos: [-10.20, -0.02, -18.55],
      dockHeading: 1.08,
      disembarkPos: [-11.35, 0.30, -17.15],
      disembarkYaw: 1.85,
      points: [
        [-10.20, -18.55], [-6.40, -19.10], [-2.90, -21.80], [-2.60, -27.80],
        [-4.20, -34.20], [-8.80, -39.20], [-16.50, -40.50], [-22.50, -37.20],
        [-23.00, -30.80], [-17.80, -26.20], [-12.00, -22.40]
      ],
      stops: [
        { t: 0.00, name: '桥北柳汀', slow: 0.72, poem: '解缆桥北岸\n垂柳拂清波', note: '画舫自长桥内侧柳汀缓缓启航，垂柳掩映渡口，眼前展开烟波浩渺的内江画境。' },
        { t: 0.14, name: '回望长桥', slow: 0.70, poem: '回首长桥卧\n飞檐映碧澜', note: '沿桥内侧碧湾东行，回望十字重檐长桥亭与桥上高士，与水中青绿倒影相映成画。' },
        { t: 0.30, name: '翠谷望庄', slow: 0.82, poem: '青峰藏院落\n石绿染烟霞', note: '驶入东岸青峰脚下，远眺山坳黛瓦庄院与最高石青主峰，尽显“深远”层叠之势。' },
        { t: 0.48, name: '烟波卧岛', slow: 0.72, poem: '孤岛浮青黛\n苍松带晓烟', note: '轻舟掠过烟波卧岛南汀，近观孤岛茅舍、古松亭台与群峰环抱的阔水平远气度。' },
        { t: 0.72, name: '西峡听瀑', slow: 0.76, poem: '悬崖垂白练\n幽谷起松风', note: '绕行西侧深潭峡湾，遥闻双峰飞瀑与林间松涛，山光水色随舟缓移。' },
        { t: 0.90, name: '归棹柳岸', slow: 0.74, poem: '一棹归柳岸\n余韵满江山', note: '画舫顺清波缓归桥北柳汀，可随时泊舟听水，或按 E 踏上柳岸登桥续游。' }
      ]
    },
    /* Exact Northern Song 三远法 perspective matching Wang Ximeng's high-horizon bird's-eye scroll! */
    proj: { eRef: [0.0, 10.6, 20.0], zRef: -10.0, wRef: 52.8, hRef: 13.5, yBase: -0.35 },
    /* Open 360° antique-silk 3D sky dome — ZERO rectangular sky-wall poster! */
    skyVeil: null,
    heroPlacements: [
      /* 1. Authentic Wang Ximeng Open-Arm Trestle Bridge + Central Cruciform Double-Eave Daiwa Pavilion (u=0.335..0.495) */
      { match: /SongBridge/i, pos: [-5.50, -0.12, -15.0], scale: 0.45, rotY: 0.03, kind: 'arch', ground: 'water' },
      /* 2. Authentic Bottom-Left Riverside Stilt Pavilion standing cleanly over shallow water (zero bank clip!) */
      { match: /WaterPavilion/i, pos: [-26.25, -0.04, -9.85], scale: 0.33, rotY: 0.08, kind: 'arch', ground: 'water' },
      /* 3. Authentic Moored & Gliding Northern Song River Cargo & Arched-Canopy Boats (buoyant waterline y=+0.052/+0.048, zero sinking!) */
      { match: /Boat_Lugsail/i, pos: [-5.20, 0.050, -7.20], scale: 0.28, rotY: 0.18, kind: 'boat', ground: 'water',
        cruise: { cx: -5.2, cz: -7.2, rx: 5.0, rz: 1.0, speed: 0.11, phase: 1.2, slotIdx: 0 },
        clones: [
          { pos: [-9.6, 0.054, -27.6], scale: 0.30, rotY: 0.14,
            cruise: { cx: -9.6, cz: -27.6, rx: 2.8, rz: 2.2, speed: 0.13, phase: 0.4, slotIdx: 1 } },
          { pos: [-11.5, 0.058, -31.5], scale: 0.32, rotY: -0.20 },
          { pos: [-3.5, 0.056, -39.5], scale: 0.31, rotY: 0.22 }
        ] },
      { match: /Boat_Canopy/i, pos: [-1.40, 0.048, -9.60], scale: 0.26, rotY: -0.22, kind: 'boat', ground: 'water',
        clones: [
          { pos: [-12.8, 0.050, -9.2], scale: 0.27, rotY: 0.30 },
          { pos: [4.2, 0.048, -8.8], scale: 0.26, rotY: -0.42 },
          { pos: [-16.2, 0.052, -33.2], scale: 0.28, rotY: 0.18,
            cruise: { cx: -16.2, cz: -33.2, rx: 2.8, rz: 2.2, speed: -0.12, phase: 2.1, slotIdx: 2 } }
        ] },
      /* 4. Authentic 2-Tier Left Foot Village with Bamboo Fences (1:1 painted pos + smooth terrain terrace grading!) */
      { match: /Arch_LeftVillage/i, pos: [-13.15, 0.0, -13.95], scale: 0.21, rotY: 0.12, kind: 'arch', ground: 'terrain', sink: 0.04, terracePad: 1.30 },
      /* 5. Authentic Iconic 2-Story Double-Eave Right Valley Manor (1:1 painted pos + smooth terrain terrace grading!) */
      { match: /Arch_ValleyManor/i, pos: [10.65, 0.0, -20.00], scale: 0.27, rotY: -0.14, kind: 'arch', ground: 'terrain', sink: 0.04 },
      /* 6. Authentic Grand Far-Right Mountain-Valley Enclosed Compound (1:1 painted pos + smooth terrain terrace!) */
      { match: /Arch_MountainCompound/i, pos: [37.944, 0.0, -29.401], scale: 0.25, rotY: -0.18, kind: 'arch', ground: 'terrain', sink: 0.04 },
      /* 7. Authentic Low-Slung Dark-Slate & Thatch Riverside/Cliff Hamlets (1:1 painted pos + smooth terrain terraces!) */
      { match: /Arch_MeadowHamlet/i, pos: [0.819, 0.0, -33.969], scale: 0.27, rotY: -0.16, kind: 'arch', ground: 'terrain', sink: 0.04,
        clones: [
          { pos: [-29.78, 0.0, -23.16], scale: 0.24, rotY: 0.22 },
          { pos: [-33.04, 0.0, -21.90], scale: 0.22, rotY: 0.14 }
        ] },
      /* 8. Authentic Delicate Open Timber/Daiwa Resting Pavilions & Shore Huts (1:1 painted pos + flat ridge21 terraces!) */
      { match: /Arch_WatersideKiosk/i, pos: [5.64, 0.0, -14.85], scale: 0.23, rotY: -0.25, kind: 'arch', ground: 'terrain', sink: 0.12,
        clones: [
          { pos: [28.70, 0.0, -14.99], scale: 0.22, rotY: -0.32, sink: 0.12 }
        ] },
      /* 9. Airy Gongbi Weeping Willows framing BOTH bridgeheads & willow shore (zero bridge/village/water overlap!) */
      { match: /^Liuting_SongWillow$/i, pos: [-12.15, 0.0, -16.65], scale: 0.32, rotY: -0.9, kind: 'tree', ground: 'terrain', sink: 0.22 },
      { match: /^Prop_SongWillow$/i, pos: [-11.35, 0.0, -13.10], scale: 0.32, rotY: 0.12, kind: 'tree', ground: 'terrain', sink: 0.22,
        clones: [
          { pos: [-12.60, 0.0, -12.25], scale: 0.30, rotY: 1.4 },
          { pos: [0.35, 0.0, -14.6], scale: 0.33, rotY: -0.6 },
          { pos: [1.65, 0.0, -14.2], scale: 0.31, rotY: 2.1 },
          { pos: [2.85, 0.0, -14.8], scale: 0.32, rotY: 0.8 },
          { pos: [4.25, 0.0, -15.4], scale: 0.30, rotY: -1.2 },
          { pos: [0.95, 0.0, -16.0], scale: 0.28, rotY: 2.7 }
        ] },
      /* 10. Gnarled Calligraphic Song Mountain Pines (车轮松针) perched on crags, ridges & central island */
      { match: /SongPine/i, pos: [-14.8, 0.0, -15.6], scale: 0.35, rotY: 0.3, kind: 'tree', ground: 'terrain', sink: 0.42,
        clones: [
          { pos: [-14.9, 0.0, -14.6], scale: 0.31, rotY: 1.8 },
          { pos: [-21.5, 0.0, -18.5], scale: 0.38, rotY: -0.4 },
          { pos: [6.9, 0.0, -17.2], scale: 0.35, rotY: -0.7 },
          { pos: [9.2, 0.0, -19.8], scale: 0.36, rotY: 0.9 },
          { pos: [14.8, 0.0, -21.8], scale: 0.40, rotY: -1.5 },
          { pos: [18.5, 0.0, -18.5], scale: 0.36, rotY: 2.4 },
          { pos: [23.8, 0.0, -18.8], scale: 0.38, rotY: 0.6 },
          { pos: [-9.2, 0.0, -45.8], scale: 0.38, rotY: 1.2 },
          { pos: [-4.6, 0.0, -46.5], scale: 0.38, rotY: -1.1 }
        ] },
      /* 11. Lush Wang Ximeng Riverside Brushwork Groves (江村杂树丛) */
      { match: /SongGrove/i, pos: [-14.40, 0.0, -15.65], scale: 0.34, rotY: 0.4, kind: 'tree', ground: 'terrain', sink: 0.18,
        clones: [
          { pos: [-15.4, 0.0, -13.2], scale: 0.32, rotY: 1.9 },
          { pos: [2.2, 0.0, -15.8], scale: 0.34, rotY: -0.8 },
          { pos: [5.0, 0.0, -16.8], scale: 0.34, rotY: 0.7 },
          { pos: [8.4, 0.0, -17.8], scale: 0.34, rotY: 2.3 },
          { pos: [12.4, 0.0, -19.2], scale: 0.36, rotY: -1.4 },
          { pos: [14.5, 0.0, -21.2], scale: 0.38, rotY: 1.1 },
          { pos: [20.6, 0.0, -17.6], scale: 0.36, rotY: -0.3 }
        ] },
      /* 11b. Coastal Stone Path (bridge west -> willow cove), Mooring Bollard, Reeds, Lotus & Mossy Cobbles */
      { match: /Shore_StoneStep/i, pos: [-10.65, 0.0, -15.35], scale: 0.36, rotY: 0.35, kind: 'arch', ground: 'terrain', sink: 0.03, noTerrace: true, label: '柳岸青石步阶',
        clones: [
          { pos: [-10.82, 0.0, -15.72], scale: 0.38, rotY: 0.42 },
          { pos: [-10.98, 0.0, -16.10], scale: 0.38, rotY: 0.30 },
          { pos: [-11.12, 0.0, -16.48], scale: 0.38, rotY: 0.38 },
          { pos: [-11.24, 0.0, -16.84], scale: 0.40, rotY: 0.22 },
          { pos: [-11.32, 0.0, -17.15], scale: 0.44, rotY: 0.15 }
        ] },
      { match: /Shore_MooringPost/i, pos: [-11.40, 0.0, -17.20], scale: 0.48, rotY: 0.65, kind: 'pier', ground: 'terrain', sink: 0.05, noTerrace: true, label: '系舟旧木桩' },
      { match: /Prop_ReedClump/i, pos: [-10.65, -0.02, -16.80], scale: 0.33, rotY: 0.4, kind: 'tree', ground: 'water', label: '浅滩芦苇',
        clones: [
          { pos: [-11.42, -0.02, -17.68], scale: 0.24, rotY: 1.5 },
          { pos: [-9.55, -0.02, -13.70], scale: 0.48, rotY: 2.3 },
          { pos: [-0.80, -0.02, -16.45], scale: 0.50, rotY: 0.9 },
          { pos: [-1.95, -0.02, -13.90], scale: 0.46, rotY: -1.1 },
          { pos: [-25.50, -0.02, -10.45], scale: 0.45, rotY: 1.8 }
        ] },
      { match: /Prop_LotusCluster/i, pos: [-10.20, 0.008, -17.25], scale: 0.62, rotY: 0.3, kind: 'tree', ground: 'water', label: '碧波浮荷',
        clones: [
          { pos: [-11.65, 0.008, -18.85], scale: 0.60, rotY: 1.9 },
          { pos: [-1.05, 0.008, -16.85], scale: 0.64, rotY: 2.6 },
          { pos: [-25.95, 0.008, -9.85], scale: 0.58, rotY: -0.7 },
          { pos: [-28.35, 0.008, -11.15], scale: 0.62, rotY: 1.1 }
        ] },
      { match: /^Liuting_MossyRock$/i, pos: [-13.38, 0.0, -18.31], scale: 0.61, rotY: 0.8, kind: 'arch', ground: 'terrain', sink: 0.22, noTerrace: true, label: '柳汀叠石',
        clones: [
          { pos: [-13.36, 0.0, -18.72], scale: 0.34, rotY: -0.4, sink: 0.16 },
          { pos: [-14.47, 0.0, -17.44], scale: 0.82, rotY: -1.1, sink: 0.29 }
        ] },
      { match: /Prop_MossyRock/i, pos: [-10.72, 0.0, -16.55], scale: 0.34, rotY: 0.5, kind: 'arch', ground: 'terrain', sink: 0.08, noTerrace: true, label: '岸边苔石',
        clones: [
          { pos: [-11.90, 0.0, -17.65], scale: 0.36, rotY: 1.8 },
          { pos: [-10.55, 0.0, -13.95], scale: 0.38, rotY: 2.4 },
          { pos: [0.22, 0.0, -15.58], scale: 0.36, rotY: -0.8 },
          { pos: [-25.55, 0.0, -11.05], scale: 0.34, rotY: 1.2 }
        ] }
    ],
    /* 12. 6 COMPLETELY UNIQUE 2.5D Northern Song Gongbi Literati Figures (eye-level human proportion, zero floating!) */
    gongbiFigures: [
      { pos: [-7.60, 0.695, -14.94], scale: 0.60, ground: 'arch', rayStartY: 1.25, label: '桥上携杖高士', spriteKey: 'scholar_staff' },
      { pos: [-11.85, 0.0, -12.45], scale: 0.60, ground: 'terrain', sink: 0.018, terraceRad: 0.72, label: '桥头临风高士', spriteKey: 'scholar_elder' },
      { pos: [-5.50, 0.722, -15.62], scale: 0.60, ground: 'arch', rayStartY: 1.25, label: '桥亭执扇雅士', spriteKey: 'scholar_fan' },
      { pos: [-3.55, 0.710, -15.10], scale: 0.60, ground: 'arch', rayStartY: 1.25, label: '桥东展卷雅士', spriteKey: 'scholar_scroll' },
      { pos: [-13.45, 0.0, -14.85], scale: 0.56, ground: 'terrain', sink: 0.025, terraceRad: 0.85, label: '柳汀候舟雅士', spriteKey: 'scholar_willow' },
      { pos: [-26.02, 0.270, -9.88], scale: 0.48, ground: 'arch', rayStartY: 0.68, label: '水榭凭栏雅士', spriteKey: 'scholar_tea' }
    ],
    defaultEye: [0.0, 10.6, 20.0],
    defaultTarget: [0.0, 6.4, -10.0],
    defaultFov: 34,
    overviewEye: [-24.0, 17.5, 22.0],
    overviewTarget: [4.0, 6.2, -30.0],
    inkColor: new THREE.Color(0x162225),
    paperGain: 0.16,
    inkOutline: 0.22,
    fogDensity: 0.0040,
    waterTint: {
      dawn: [0x4c685a, 0x8e9a6c],
      day: [0x3b5b52, 0x768b66],
      dusk: [0x394847, 0x9c7b59],
      night: [0x101d29, 0x253d4e]
    },
    moods: {
      dawn: {
        skyTop: 0x776e4c, skyMid: 0xa48f5c, skyBot: 0xc8b17b,
        fog: 0xaa9666, sunCol: 0xffe8be, ambCol: 0xbab08c,
        paintGrade: [1.04, 1.01, 0.94],
        sunDir: [0.58, 0.44, 0.68], sunDisc: 0xfff0c8, exposure: 1.03, lantern: 0.45
      },
      day: {
        /* Refined Palace Museum aged silk palette — luminous, airy horizon with authentic antique-silk warmth */
        skyTop: 0x6b623f, skyMid: 0x8a7a4a, skyBot: 0xa5935f,
        fog: 0x928252, sunCol: 0xfff6e0, ambCol: 0xc2bfa4,
        paintGrade: [1.0, 1.0, 1.0],
        sunDir: [0.46, 0.62, 0.64], sunDisc: 0xfff5d8, exposure: 1.04, lantern: 0.12
      },
      dusk: {
        skyTop: 0x3b3d4a, skyMid: 0x8f5e44, skyBot: 0xce8754,
        fog: 0x956a4f, sunCol: 0xffa865, ambCol: 0x846e64,
        paintGrade: [1.08, 0.82, 0.66],
        sunDir: [-0.62, 0.28, 0.72], sunDisc: 0xffb36c, exposure: 0.97, lantern: 1.55
      },
      night: {
        skyTop: 0x0d1622, skyMid: 0x1a2c3d, skyBot: 0x2d4355,
        fog: 0x1d2f3f, sunCol: 0x98bedd, ambCol: 0x435b70,
        paintGrade: [0.42, 0.56, 0.76],
        sunDir: [-0.32, 0.58, 0.74], sunDisc: 0xe9f3fa, exposure: 0.96, lantern: 2.7
      }
    },
    /* Layered volumetric silk-mist bands weaving physically through the canyons, peaks & distant horizon! */
    cloudBands: [
      { pos: [-24, 4.4, -21.5], scale: [22, 3.2, 1], op: 0.07, speed: 0.18 },
      { pos: [-12, 3.3, -29.0], scale: [24, 2.8, 1], op: 0.06, speed: 0.14 },
      { pos: [17, 5.0, -22.5], scale: [24, 3.4, 1], op: 0.07, speed: -0.15 },
      { pos: [28, 4.2, -31.0], scale: [26, 3.2, 1], op: 0.08, speed: 0.11 },
      { pos: [26, 7.6, -42.5], scale: [36, 4.8, 1], op: 0.11, speed: 0.12 },
      { pos: [44, 8.8, -43.5], scale: [32, 4.5, 1], op: 0.23, speed: -0.14 },
      { pos: [-34, 6.4, -38.0], scale: [32, 4.2, 1], op: 0.22, speed: 0.13 },
      { pos: [-8, 5.4, -56.0], scale: [44, 4.4, 1], op: 0.22, speed: 0.10 },
      { pos: [18, 6.8, -64.0], scale: [48, 5.2, 1], op: 0.24, speed: -0.09 },
      { pos: [-18, 6.2, -78.0], scale: [50, 5.4, 1], op: 0.27, speed: 0.08 },
      { pos: [38, 10.6, -74.0], scale: [52, 5.8, 1], op: 0.25, speed: 0.07 },
      { pos: [-46, 8.2, -68.0], scale: [46, 5.0, 1], op: 0.24, speed: -0.08 }
    ],
    route: [
      { eye: [-18.0, 6.5, 8.0], target: [-14.0, 4.5, -14.5] },
      { eye: [-9.2, 3.2, -3.5], target: [-5.5, 1.4, -15.0] },
      { eye: [6.5, 4.2, -9.0], target: [10.89, 2.8, -20.17] },
      { eye: [14.0, 7.8, 0.0], target: [34.0, 10.5, -48.0] },
      { eye: [0.0, 10.6, 20.0], target: [0.0, 6.0, -10.0] }
    ],
    uvBounds: { minX: -52.0, maxX: 52.0, minZ: -96.0, maxZ: 20.0 },
    waterfallPos: [-28.8, 3.6, -23.2],
    peakPos: [37.5, 13.2, -51.5]
  },
  {
    id: 1,
    name: '富春山居图',
    hybridDir: 'hybrid/fuchun',
    terrainModel: 'models/ridge22_fuchun.glb',
    heroModels: ['models/hero_fuchun.glb', 'models/props_fuchun.glb', 'models/shore_props_fuchun.glb', 'models/shore_props_qianli.glb', 'models/liuting.glb', 'models/props_qianli.glb'],
    walkSpawn: { pos: [5.4, 0.36, -11.0], yaw: -0.68, pitch: 0.02 },
    waterFlow: { dir: [0.94, 0.34], speed: 0.85 },
    riverZone: { minX: -30, maxX: 26, minZ: -24, maxZ: 6 },
    tourBoat: {
      name: '富春水墨乌篷',
      dockName: '草堂沙洲',
      nearbyLabel: '沙洲泊舟',
      disembarkLabel: '归泊沙洲 · 登岸漫步',
      scale: 0.60,
      baseSpeed: 0.0085,
      startT: 0.0,
      points: [
        [3.2, -9.2], [-3.5, -12.6], [-7.2, -16.8], [-12.0, -16.4],
        [-12.5, -11.8], [-17.5, -8.8], [-20.0, -5.2], [-7.0, -4.4],
        [8.0, -5.0], [17.5, -7.6], [11.0, -9.2]
      ],
      stops: [
        { t: 0.00, name: '草堂启舟', slow: 0.8, poem: '沙洲辞草堂\n一水涵天光', note: '乌篷游船自临水草堂沙洲启行，驶向开阔留白江面。' },
        { t: 0.24, name: '一水留白', slow: 0.72, poem: '江流天地外\n山色有无中', note: '穿行两岸坡脚之间的阔水留白，回望披麻山脊与独钓渔舟。' },
        { t: 0.42, name: '疏林回望', slow: 0.72, poem: '疏林横远岸\n一棹入秋声', note: '回身看岸上松林，树干之间透出的浅色正是山脚小径。' },
        { t: 0.56, name: '沙嘴听潮', slow: 0.76, poem: '沙明波影细\n舟过水痕轻', note: '把视线放低，找出浅滩伸向江心的几处转折。' },
        { t: 0.68, name: '平远归汀', slow: 0.82, poem: '淡墨推远岫\n清波送归舟', note: '沿平远江面东行，尽览无用师卷疏密相生的水墨气度。' }
      ]
    },
    proj: { eRef: [0.0, 7.2, 24.0], zRef: -24.0, wRef: 86.0, hRef: 18.0, yBase: -0.30 },
    heroPlacements: [
      /* Waterside Thatched Scholar's Retreat + Solitary Fisherman & Wupeng Boats */
      { match: /^Shore_MooringPost$/, pos: [4.37, 0, -12.07], scale: 0.52, rotY: 0.45, kind: 'pier', ground: 'terrain', sink: 0.04, label: '沙洲系舟桩' },
      { match: /^Prop_ReedClump$/, pos: [3.49, -0.03, -12.07], scale: 0.39, rotY: 0.4, kind: 'tree', ground: 'water', label: '江渚芦花', clones: [
        { pos: [3.06, -0.03, -12.32], scale: 0.29, rotY: -1.2 },
        { pos: [8.95, -0.03, -13.55], scale: 0.34, rotY: 1.6 }
      ] },
      { match: /^Prop_MossyRock$/, pos: [4.15, 0, -12.07], scale: 0.29, rotY: -0.6, kind: 'decor', ground: 'terrain', sink: 0.07, label: '沙洲苔石' },
      { match: /FuchunCottage/i, pos: [-34.52, 0.0, -18.63], scale: 0.46, rotY: 0.18, kind: 'arch', ground: 'terrain', sink: 0.10 },
      { match: /Boat_Fisherman/i, pos: [-15.2, -0.04, -10.2], scale: 0.46, rotY: 0.24, kind: 'boat', ground: 'water' },
      { match: /Boat_Wupeng/i, pos: [1.2, -0.05, -9.2], scale: 0.45, rotY: -0.36, kind: 'boat', ground: 'water' },
      /* Expanded Deep-Valley Scholar Manor, Hillside Pavilions & Dry-Brush Yuan Pines/Trees (flat ridge22 terraces!) */
      { match: /ValleyManor/i, pos: [-5.14, 0.0, -25.49], scale: 0.46, rotY: 0.10, kind: 'arch', ground: 'terrain', sink: 0.10 },
      { match: /HillPavilion/i, source: 'models/props_fuchun.glb', pos: [3.922, 0.0, -18.891], scale: 0.32, rotY: -0.18, kind: 'arch', ground: 'terrain', sink: 0.10 },
      { match: /^Liuting_SongWillow$/, pos: [4.68, 0, -12.45], scale: 0.44, rotY: -0.55, kind: 'tree', ground: 'terrain', sink: 0.24 },
      { match: /^Prop_SongGrove$/, pos: [8.54, 0, -13.93], scale: 0.52, rotY: 0.68, kind: 'tree', ground: 'terrain', sink: 0.12,
        clones: [{ pos: [16.88, 0, -13.8], scale: 0.51, rotY: -0.48 }, { pos: [20.4, 0, -14.2], scale: 0.37, rotY: 1.2 }] },
      { match: /^Liuting_MossyRock$/, pos: [4.67, -0.13, -11.78], scale: 0.68, rotY: 0.4, kind: 'decor', ground: 'water', label: '江岸卧石', clones: [
        { pos: [5.21, -0.12, -11.64], scale: 0.4, rotY: 2.2 }, { pos: [7.83, -0.18, -11.36], scale: 0.76, rotY: -0.3 },
        { pos: [8.43, -0.1, -11.46], scale: 0.44, rotY: 1.1 }
      ] },
      /* v15 Museum-Grade Fuchun Close-Up Props (137 instances: terraces, wooden piers, steps, bamboo fences, pines, ink groves, bamboo, reeds, boulders, lanterns) */
      { match: /^Fuchun_StoneTerrace$/i, pos: [-5.14, 0.000, -25.49], scale: 0.72, rotY: -0.060, kind: 'arch', ground: 'terrain', sink: 0.48, noTerrace: true, label: '临山石台',
        clones: [
          { pos: [3.922, 0.000, -18.891], scale: 0.46, rotY: -0.18, sink: 0.44 }
        ] },
      { match: /^Fuchun_WoodenPier$/i, pos: [8.15, -0.020, -11.15], scale: 0.76, rotY: 0.140, kind: 'pier', ground: 'water', sink: 0.00, noTerrace: true, label: '富春渔渡' },
      { match: /^Fuchun_BambooFence$/i, pos: [-7.05, 0.000, -25.60], scale: 0.72, rotY: 1.300, kind: 'decor', ground: 'terrain', sink: 0.16, noTerrace: true, label: '元代竹篱',
        clones: [
          { pos: [-3.15, 0.000, -25.55], scale: 0.70, rotY: -1.300 },
          { pos: [-5.10, 0.000, -26.85], scale: 0.80, rotY: -0.100 },
          { pos: [1.85, 0.000, -19.60], scale: 0.54, rotY: 1.150 },
          { pos: [4.55, 0.000, -19.65], scale: 0.54, rotY: -1.120 },
          { pos: [-36.10, 0.000, -19.20], scale: 0.62, rotY: 1.250 },
          { pos: [-32.95, 0.000, -19.15], scale: 0.60, rotY: -1.200 }
        ] },
      { match: /^Fuchun_YuanPine$/i, pos: [4.84, 0.000, -13.85], scale: 0.57, rotY: 0.559, kind: 'pine', ground: 'terrain', sink: 0.34, noTerrace: true, label: '富春古松',
        clones: [
          { pos: [8.88, 0.000, -14.42], scale: 0.62, rotY: 2.496 },
          { pos: [-36.60, 0.000, -19.40], scale: 0.66, rotY: 0.850 },
          { pos: [-32.45, 0.000, -19.20], scale: 0.62, rotY: 2.350 },
          { pos: [-35.20, 0.000, -20.50], scale: 0.70, rotY: 4.100 },
          { pos: [4.85, 0.000, -20.15], scale: 0.64, rotY: 1.420 },
          { pos: [-6.80, 0.000, -26.20], scale: 0.74, rotY: 0.450 },
          { pos: [-3.35, 0.000, -26.15], scale: 0.70, rotY: 2.150 },
          { pos: [12.12, 0.000, -15.49], scale: 0.67, rotY: 1.344 },
          { pos: [16.83, 0.000, -15.21], scale: 0.72, rotY: 3.630 },
          { pos: [18.22, 0.000, -15.58], scale: 0.55, rotY: 5.603 },
          { pos: [21.20, 0.000, -14.42], scale: 0.54, rotY: 1.955 },
          { pos: [23.57, 0.000, -14.56], scale: 0.60, rotY: 4.294 },
          { pos: [-8.22, 0.000, -21.34], scale: 0.81, rotY: 0.314 },
          { pos: [-7.48, 0.000, -22.79], scale: 0.72, rotY: 3.089 },
          { pos: [-6.19, 0.000, -23.85], scale: 0.68, rotY: 5.131 },
          { pos: [-2.01, 0.000, -22.81], scale: 0.75, rotY: 1.588 },
          { pos: [-1.41, 0.000, -21.10], scale: 0.60, rotY: 3.683 },
          { pos: [-25.52, 0.000, -15.35], scale: 0.70, rotY: 1.902 },
          { pos: [-24.25, 0.000, -16.08], scale: 0.64, rotY: 0.489 }
        ] },
      { match: /^Fuchun_InkGrove$/i, pos: [3.94, 0.000, -14.63], scale: 0.51, rotY: 0.262, kind: 'tree', ground: 'terrain', sink: 0.34, noTerrace: true, label: '横点疏林',
        clones: [
          { pos: [5.55, 0.000, -14.66], scale: 0.54, rotY: 1.902 },
          { pos: [8.29, 0.000, -14.92], scale: 0.57, rotY: 4.328 },
          { pos: [9.61, 0.000, -13.88], scale: 0.48, rotY: 5.550 },
          { pos: [11.56, 0.000, -14.75], scale: 0.58, rotY: 2.601 },
          { pos: [13.48, 0.000, -15.95], scale: 0.54, rotY: 1.065 },
          { pos: [15.84, 0.000, -15.85], scale: 0.59, rotY: 4.939 },
          { pos: [17.58, 0.000, -14.32], scale: 0.47, rotY: 3.368 },
          { pos: [20.34, 0.000, -15.02], scale: 0.51, rotY: 0.681 },
          { pos: [22.57, 0.000, -14.20], scale: 0.54, rotY: 2.182 },
          { pos: [-8.76, 0.000, -20.32], scale: 0.60, rotY: 1.292 },
          { pos: [-7.91, 0.000, -22.15], scale: 0.58, rotY: 3.299 },
          { pos: [-6.79, 0.000, -23.49], scale: 0.63, rotY: 5.323 },
          { pos: [-2.86, 0.000, -23.55], scale: 0.56, rotY: 1.798 },
          { pos: [-0.93, 0.000, -22.19], scale: 0.60, rotY: 4.485 },
          { pos: [-25.96, 0.000, -14.07], scale: 0.57, rotY: 0.733 },
          { pos: [-23.45, 0.000, -16.24], scale: 0.56, rotY: 2.635 }
        ] },
      { match: /^Fuchun_BambooCluster$/i, pos: [5.23, 0.000, -13.91], scale: 0.54, rotY: 0.436, kind: 'tree', ground: 'terrain', sink: 0.26, noTerrace: true, label: '水墨翠竹',
        clones: [
          { pos: [5.08, 0.000, -13.44], scale: 0.62, rotY: 2.304 },
          { pos: [-36.15, 0.000, -18.25], scale: 0.54, rotY: 1.200 },
          { pos: [-32.85, 0.000, -18.40], scale: 0.52, rotY: 3.100 },
          { pos: [1.95, 0.000, -19.20], scale: 0.50, rotY: 0.750 },
          { pos: [4.55, 0.000, -19.35], scale: 0.50, rotY: 2.400 },
          { pos: [-6.45, 0.000, -25.15], scale: 0.56, rotY: 1.100 },
          { pos: [-3.75, 0.000, -25.25], scale: 0.54, rotY: 3.600 },
          { pos: [7.99, 0.000, -14.85], scale: 0.52, rotY: 4.765 },
          { pos: [7.56, 0.000, -14.46], scale: 0.65, rotY: 6.074 },
          { pos: [9.28, 0.000, -13.87], scale: 0.43, rotY: 3.683 },
          { pos: [12.73, 0.000, -14.32], scale: 0.46, rotY: 1.344 },
          { pos: [13.36, 0.000, -15.32], scale: 0.49, rotY: 2.810 },
          { pos: [16.04, 0.000, -14.49], scale: 0.48, rotY: 4.573 },
          { pos: [18.97, 0.000, -14.18], scale: 0.44, rotY: 0.611 },
          { pos: [-7.07, 0.000, -21.22], scale: 0.65, rotY: 1.990 },
          { pos: [-6.52, 0.000, -22.85], scale: 0.71, rotY: 4.189 },
          { pos: [-3.28, 0.000, -22.93], scale: 0.65, rotY: 5.690 },
          { pos: [-2.57, 0.000, -21.41], scale: 0.56, rotY: 0.908 },
          { pos: [-7.48, 0.000, -20.57], scale: 0.51, rotY: 3.124 },
          { pos: [-6.05, 0.000, -20.65], scale: 0.46, rotY: 1.050 },
          { pos: [-3.55, 0.000, -20.65], scale: 0.46, rotY: -1.150 },
          { pos: [-24.12, 0.000, -14.52], scale: 0.50, rotY: 1.518 },
          { pos: [0.49, 0.000, -14.54], scale: 0.42, rotY: 5.096 }
        ] },
      { match: /^Fuchun_ReedClump$/i, pos: [4.83, -0.040, -11.57], scale: 0.73, rotY: 0.332, kind: 'decor', ground: 'water', sink: 0.00, noTerrace: true, label: '江汀芦苇',
        clones: [
          { pos: [5.43, -0.040, -11.29], scale: 0.62, rotY: 2.478 },
          { pos: [6.10, -0.040, -11.15], scale: 0.54, rotY: 4.590 },
          { pos: [6.92, -0.040, -11.43], scale: 0.64, rotY: 5.777 },
          { pos: [8.49, -0.040, -11.25], scale: 0.74, rotY: 1.257 },
          { pos: [9.28, -0.040, -11.60], scale: 0.58, rotY: 3.456 },
          { pos: [10.09, -0.040, -11.74], scale: 0.68, rotY: 5.358 },
          { pos: [11.70, 0.080, -11.93], scale: 0.59, rotY: 0.698 },
          { pos: [13.12, -0.040, -11.00], scale: 0.57, rotY: 2.670 },
          { pos: [16.68, 0.080, -12.01], scale: 0.66, rotY: 4.869 },
          { pos: [18.05, -0.040, -11.83], scale: 0.62, rotY: 1.658 },
          { pos: [19.54, -0.040, -10.85], scale: 0.69, rotY: 3.735 },
          { pos: [21.51, -0.040, -10.95], scale: 0.72, rotY: 5.969 },
          { pos: [23.75, 0.052, -11.84], scale: 0.64, rotY: 2.234 },
          { pos: [-25.83, 0.080, -12.26], scale: 0.76, rotY: 0.471 },
          { pos: [-24.08, -0.040, -10.84], scale: 0.69, rotY: 2.374 },
          { pos: [-23.12, 0.080, -12.19], scale: 0.57, rotY: 4.259 },
          { pos: [-21.67, 0.033, -12.54], scale: 0.70, rotY: 5.498 },
          { pos: [0.34, -0.040, -12.45], scale: 0.53, rotY: 1.117 },
          { pos: [1.39, 0.016, -12.31], scale: 0.68, rotY: 3.072 },
          { pos: [2.58, -0.040, -12.34], scale: 0.59, rotY: 4.922 },
          { pos: [4.20, 0.040, -12.13], scale: 0.65, rotY: 6.266 }
        ] },
      { match: /^Fuchun_HempBoulder$/i, pos: [4.75, 0.000, -12.84], scale: 0.49, rotY: 0.646, kind: 'decor', ground: 'terrain', sink: 0.40, noTerrace: true, label: '披麻苔石',
        clones: [
          { pos: [5.62, 0.000, -14.05], scale: 0.35, rotY: 2.286 },
          { pos: [7.05, 0.000, -14.68], scale: 0.40, rotY: 3.944 },
          { pos: [8.73, 0.000, -14.72], scale: 0.43, rotY: 5.603 },
          { pos: [10.93, 0.000, -12.28], scale: 0.48, rotY: 1.134 },
          { pos: [17.51, 0.000, -13.74], scale: 0.60, rotY: 2.094 },
          { pos: [20.85, 0.000, -12.94], scale: 0.51, rotY: 3.822 },
          { pos: [23.51, 0.000, -13.44], scale: 0.54, rotY: 5.445 },
          { pos: [-25.34, 0.000, -13.09], scale: 0.54, rotY: 0.942 },
          { pos: [-23.68, 0.000, -13.83], scale: 0.48, rotY: 2.845 },
          { pos: [-21.51, 0.000, -13.61], scale: 0.53, rotY: 4.695 },
          { pos: [0.88, 0.000, -13.80], scale: 0.38, rotY: 1.763 },
          { pos: [3.44, 0.000, -12.69], scale: 0.43, rotY: 5.323 }
        ] },
      { match: /^Fuchun_StoneLantern$/i, pos: [-6.10, 0.000, -24.65], scale: 0.64, rotY: 0.140, kind: 'decor', ground: 'terrain', sink: 0.16, noTerrace: true, label: '古石庭灯',
        clones: [
          { pos: [-4.10, 0.000, -24.65], scale: 0.62, rotY: -0.240 },
          { pos: [2.40, 0.000, -18.55], scale: 0.58, rotY: 0.200 },
          { pos: [4.15, 0.000, -18.60], scale: 0.56, rotY: -0.180 },
          { pos: [-33.60, 0.000, -17.85], scale: 0.60, rotY: -0.220 },
          { pos: [7.45, 0.000, -12.15], scale: 0.56, rotY: -0.290 }
        ] }
    ],
    defaultEye: [0.0, 7.2, 24.0],
    defaultTarget: [0.0, 8.7, -24.0],
    defaultFov: 26,
    overviewEye: [-16.0, 14.0, 26.0],
    overviewTarget: [0.0, 7.2, -22.0],
    inkColor: new THREE.Color(0x181714),
    paperGain: 0.20,
    inkOutline: 0.36,
    fogDensity: 0.0064,
    waterTint: {
      dawn: [0xd2c4a6, 0xe4d7bc],
      day: [0xcbbca0, 0xddd0b5],
      dusk: [0xa68d74, 0xcfad8d],
      night: [0x222b34, 0x3b4855]
    },
    moods: {
      dawn: {
        skyTop: 0xd9ccb0, skyMid: 0xe6dac0, skyBot: 0xeee4cc,
        fog: 0xe4d7bc, sunCol: 0xfff3dc, ambCol: 0xd4cbb6,
        paintGrade: [1.03, 1.01, 0.96],
        sunDir: [0.55, 0.45, 0.70], sunDisc: 0xfff5dc, exposure: 1.00, lantern: 0.45
      },
      day: {
        skyTop: 0xd7cab0, skyMid: 0xdfd2b7, skyBot: 0xe5d9c0,
        fog: 0xdfd2b7, sunCol: 0xfffaf0, ambCol: 0xd8d0bc,
        paintGrade: [1.0, 1.0, 1.0],
        sunDir: [0.42, 0.65, 0.63], sunDisc: 0xf7f2e3, exposure: 1.00, lantern: 0.10
      },
      dusk: {
        skyTop: 0x67625c, skyMid: 0xb19378, skyBot: 0xd5b392,
        fog: 0xb79b82, sunCol: 0xffba82, ambCol: 0x908479,
        paintGrade: [1.05, 0.85, 0.72],
        sunDir: [-0.64, 0.28, 0.71], sunDisc: 0xffc48e, exposure: 0.96, lantern: 1.55
      },
      night: {
        skyTop: 0x151c24, skyMid: 0x25303c, skyBot: 0x394754,
        fog: 0x273340, sunCol: 0xaac4db, ambCol: 0x4c5c6c,
        paintGrade: [0.44, 0.56, 0.72],
        sunDir: [-0.30, 0.62, 0.72], sunDisc: 0xf0f4f8, exposure: 0.92, lantern: 2.7
      }
    },
    cloudBands: [
      { pos: [-20, 5.4, -17.0], scale: [20, 3.2, 1], op: 0.08, speed: 0.14 },
      { pos: [6, 8.2, -26.5], scale: [26, 3.8, 1], op: 0.09, speed: -0.11 },
      { pos: [22, 6.6, -26.8], scale: [22, 3.6, 1], op: 0.08, speed: 0.13 },
      { pos: [-4, 10.6, -37.0], scale: [30, 4.4, 1], op: 0.11, speed: 0.10 }
    ],
    route: [
      { eye: [-20.0, 4.8, 10.0], target: [-22.0, 5.4, -16.0] },
      { eye: [-8.0, 2.4, -2.0], target: [-9.8, 0.9, -9.8] },
      { eye: [2.2, 2.8, -3.5], target: [6.6, 1.6, -12.4] },
      { eye: [14.0, 5.8, 6.0], target: [20.0, 8.4, -21.0] },
      { eye: [0.0, 7.2, 24.0], target: [0.0, 7.2, -24.0] }
    ],
    uvBounds: { minX: -43.0, maxX: 43.0, minZ: -44.0, maxZ: 24.0 },
    waterfallPos: null,
    peakPos: [-12.0, 9.8, -21.0]
  },
  {
    id: 2,
    name: '早春图',
    hybridDir: 'hybrid/zaochun',
    terrainModel: 'models/ridge22_zaochun.glb',
    heroModels: ['models/hero_zaochun.glb', 'models/props_zaochun.glb', 'models/shore_props_zaochun.glb', 'models/shore_props_qianli.glb', 'models/liuting.glb'],
    walkSpawn: { pos: [-1.4, 0.52, -8.8], yaw: 0.14, pitch: 0.24 },
    waterFlow: { dir: [-0.28, 0.96], speed: 1.25 },
    riverZone: { minX: -11, maxX: 11, minZ: -22, maxZ: 6 },
    tourBoat: {
      name: '早春溪涧游舟',
      dockName: '早春溪桥',
      nearbyLabel: '溪岸泊舟',
      disembarkLabel: '归泊溪桥 · 登岸漫步',
      scale: 0.56,
      baseSpeed: 0.010,
      startT: 0.0,
      points: [
        [-1.8, -6.0], [4.6, -6.5], [8.6, -4.0], [5.2, 0.2],
        [-1.6, 1.6], [-8.2, -0.8], [-8.6, -5.4], [-5.2, -6.8]
      ],
      stops: [
        { t: 0.00, name: '溪桥泊岸', slow: 0.8, poem: '烟岚初动处\n扁舟泊早春', note: '自早春溪桥泊岸启航，仰观蟹爪古松与卷云岩嶂。' },
        { t: 0.18, name: '东壁听泉', slow: 0.74, poem: '石隙一线白\n松外数声泉', note: '抬头沿岩壁找瀑布的折点，水声从上游传来。' },
        { t: 0.35, name: '仰望主峰', slow: 0.72, poem: '危峰破春雾\n飞瀑落幽潭', note: '行至溪潭南岸开阔处，仰览高远主峰与曲涧飞瀑。' },
        { t: 0.63, name: '西谷寻亭', slow: 0.75, poem: '山腰云忽散\n林下见檐牙', note: '向左侧山腰望去，辨认藏在树枝与岩台之间的亭檐。' },
        { t: 0.86, name: '松影归桥', slow: 0.70, poem: '一溪收树影\n舟近小桥横', note: '从西边绕回桥下，在古松的空隙间再看一次主峰。' }
      ]
    },
    proj: { eRef: [0.0, 16.5, 28.0], zRef: -24.0, wRef: 26.8, hRef: 39.0, yBase: -0.25 },
    /* Distant antique-silk scroll veil preserving Qianlong top-right calligraphy & imperial seals! */
    heroPlacements: [
      { match: /^Prop_MossyRock$/, pos: [-3.10, 0, -10.45], scale: 0.58, rotY: 0.75, kind: 'decor', ground: 'terrain', sink: 0.14, label: '溪岸叠石', clones: [
        { pos: [-2.45, 0, -10.56], scale: 0.31, rotY: -0.8, sink: 0.07 },
        { pos: [1.68, -0.075, -9.13], scale: 0.47, rotY: 2.2, ground: 'water' },
        { pos: [1.99, -0.04, -9.07], scale: 0.26, rotY: 0.2, ground: 'water' }
      ] },
      { match: /^Liuting_MossyRock$/, pos: [-3.48, -0.29, -9.3], scale: 1.21, rotY: 0.4, kind: 'decor', ground: 'water', label: '桥畔溪石', clones: [
        { pos: [-3.85, -0.26, -8.6], scale: 0.74, rotY: 2.5 }, { pos: [-3.08, -0.21, -8.63], scale: 0.44, rotY: 1.2 },
        { pos: [-3.7, -0.18, -10.02], scale: 1.14, rotY: -0.5 }, { pos: [0.91, -0.32, -9.2], scale: 0.88, rotY: 1.6 },
        { pos: [1.39, -0.26, -9.76], scale: 1.25, rotY: 2.7 }, { pos: [0.66, -0.18, -8.48], scale: 0.48, rotY: 0.4 }
      ] },
      { match: /CliffTemple/i, pos: [8.48, 0.0, -29.85], scale: 0.46, rotY: -0.16, kind: 'arch', ground: 'terrain', sink: 0.95 },
      { match: /CrabClawPines/i, pos: [0.83, 0.0, -17.98], scale: 0.48, rotY: -0.16, kind: 'pine', ground: 'terrain', sink: 0.38 },
      { match: /CreekBridgeBoat/i, pos: [-1.4, -0.02, -8.8], scale: 0.54, rotY: 0.05, kind: 'arch', ground: 'water' },
      { match: /ValleyPavilion/i, pos: [13.80, 0.0, -34.50], scale: 0.26, rotY: -0.24, kind: 'arch', ground: 'terrain', sink: 0.12 },
      { match: /CrabClawBareTree/i, pos: [-6.6, 0.0, -13.6], scale: 0.48, rotY: 0.4, kind: 'pine', ground: 'terrain', sink: 0.68,
        clones: [
          { pos: [6.0, 0.0, -13.4], scale: 0.44, rotY: -0.5 },
          { pos: [-0.68, 0, -13.35], scale: 0.38, rotY: -0.72, sink: 0.16 },
          { pos: [1.21, 0, -13.48], scale: 0.27, rotY: 1.38, sink: 0.12 },
          { pos: [0.6, 0.0, -20.5], scale: 0.46, rotY: -0.2 },
          { pos: [-7.0, 0.0, -26.5], scale: 0.44, rotY: 0.35 },
          { pos: [9.4, 0.0, -21.0], scale: 0.42, rotY: -0.6 }
        ] },
      { match: /CliffPine/i, pos: [-5.0, 0.0, -19.5], scale: 0.46, rotY: 0.55, kind: 'pine', ground: 'terrain', sink: 0.68,
        clones: [
          { pos: [8.2, 0.0, -19.2], scale: 0.42, rotY: -0.8 },
          { pos: [3.2, 0.0, -33.5], scale: 0.44, rotY: -0.3 },
          { pos: [-4.2, 0.0, -28.0], scale: 0.42, rotY: 0.7 },
          { pos: [-11.2, 0, -24.6], scale: .41, rotY: 1.4 },
          { pos: [-10.3, 0, -24], scale: .31, rotY: -.2 },
          { pos: [-2, 0, -26], scale: .36, rotY: -.9 },
          { pos: [11.1, 0, -22], scale: .43, rotY: 1.3 },
          { pos: [12.2, 0, -22.7], scale: .32, rotY: -.5 },
          { pos: [-2.80, 0, -40.35], scale: .24, rotY: -1.24, sink: .14, noTerrace: true },
          { pos: [-0.10, 0, -41.45], scale: .28, rotY: -.72, sink: .14, noTerrace: true },
          { pos: [ 1.30, 0, -40.90], scale: .31, rotY: 1.16, sink: .14, noTerrace: true },
          { pos: [ 2.70, 0, -42.15], scale: .23, rotY: -2.18, sink: .14, noTerrace: true },
          // Companion crest on the separate left secondary peak.
          { pos: [-9.38, 0, -32.48], scale: .69, rotY:  -.64, sink: .39, noTerrace: true },
          { pos: [-8.43, 0, -33.17], scale: .62, rotY:  1.38, sink: .35, noTerrace: true }
        ] },
      /* v24 Grounded Zaochun Deep-Rooted Pines, Crab-Claw Trees, Reeds & Shrubs (removed boxy concrete TempleTerrace + cliffside lantern) */
      { match: /^Zaochun_GnarledPine$/i, pos: [-4.91, 0.000, -11.79], scale: 0.57, rotY: 0.981, kind: 'pine', ground: 'terrain', sink: 0.36, noTerrace: true, label: '苍崖虬松',
        clones: [
          { pos: [-2.86, 0.000, -13.22], scale: 0.48, rotY: -1.175 },
          { pos: [0.82, 0.000, -13.81], scale: 0.54, rotY: -0.174 },
          { pos: [2.95, 0.000, -11.64], scale: 0.49, rotY: -1.233 },
          { pos: [3.41, 0.000, -13.47], scale: 0.57, rotY: 2.521 },
          { pos: [6.85, 0.000, -30.40], scale: 0.52, rotY: 0.350 },
          { pos: [9.95, 0.000, -30.65], scale: 0.48, rotY: -0.420 },
          { pos: [12.45, 0.000, -30.45], scale: 0.46, rotY: -0.680 },
          { pos: [10.87, 0.000, -13.76], scale: 0.53, rotY: 1.496 },
          { pos: [4.52, 0.000, -22.02], scale: 0.45, rotY: 1.038 },
          { pos: [5.18, 0.000, -22.85], scale: 0.45, rotY: 0.560 },
          { pos: [8.45, 0.000, -22.10], scale: 0.64, rotY: -1.274 },
          { pos: [9.44, 0.000, -21.78], scale: 0.53, rotY: 2.114 },
          { pos: [3.13, 0.000, -19.67], scale: 0.58, rotY: -0.530 },
          { pos: [10.87, 0.000, -18.02], scale: 0.60, rotY: -0.124 },
          { pos: [-8.79, 0.000, -20.27], scale: 0.66, rotY: -1.500 },
          { pos: [-7.72, 0.000, -21.12], scale: 0.53, rotY: 1.149 },
          { pos: [-5.43, 0.000, -21.35], scale: 0.55, rotY: -0.810 },
          { pos: [-4.22, 0.000, -19.78], scale: 0.56, rotY: -1.278 },
          { pos: [-8.37, 0.000, -17.82], scale: 0.58, rotY: 0.132 },
          { pos: [-6.78, 0.000, -17.48], scale: 0.49, rotY: -0.301 },
          { pos: [-4.94, 0.000, -16.92], scale: 0.54, rotY: 0.185 },
          { pos: [-7.70, 0.000, -15.38], scale: 0.62, rotY: -0.842 },
          { pos: [-6.29, 0.000, -13.66], scale: 0.51, rotY: -2.153 }
        ] },
      { match: /^Zaochun_CrabClawTree$/i, pos: [-3.87, 0.000, -11.61], scale: 0.53, rotY: -0.735, kind: 'pine', ground: 'terrain', sink: 0.36, noTerrace: true, label: '郭熙蟹爪木',
        clones: [
          { pos: [-1.95, 0.000, -12.51], scale: 0.46, rotY: 3.302 },
          { pos: [0.17, 0.000, -13.23], scale: 0.61, rotY: 0.592 },
          { pos: [1.82, 0.000, -12.89], scale: 0.44, rotY: -0.026 },
          { pos: [3.68, 0.000, -10.94], scale: 0.38, rotY: 0.116 },
          { pos: [3.80, 0.000, -12.96], scale: 0.39, rotY: 0.731 },
          { pos: [3.58, 0.000, -14.66], scale: 0.46, rotY: -2.502 },
          { pos: [8.05, 0.000, -22.71], scale: 0.43, rotY: -0.394 },
          { pos: [-8.00, 0.000, -18.72], scale: 0.48, rotY: -0.757 },
          { pos: [-5.63, 0.000, -18.15], scale: 0.44, rotY: 0.384 },
          { pos: [-3.71, 0.000, -17.42], scale: 0.48, rotY: -0.565 },
          { pos: [-7.32, 0.000, -16.14], scale: 0.47, rotY: -0.076 },
          { pos: [-5.68, 0.000, -15.58], scale: 0.41, rotY: -1.585 },
          { pos: [-4.46, 0.000, -13.83], scale: 0.45, rotY: -1.958 }
        ] },
      { match: /^Zaochun_CloudBoulder$/i, pos: [9.88, 0.000, -10.89], scale: 0.46, rotY: -0.367, kind: 'decor', ground: 'terrain', sink: 0.36, noTerrace: true, label: '卷云叠岩' },
      { match: /^Zaochun_CreekReeds$/i, pos: [-4.12, -0.040, -9.25], scale: 0.66, rotY: 0.262, kind: 'decor', ground: 'water', sink: 0.00, noTerrace: true, label: '早春溪芦',
        clones: [
          { pos: [-3.13, -0.040, -9.62], scale: 0.48, rotY: 0.140 },
          { pos: [-2.02, -0.040, -9.97], scale: 0.43, rotY: -0.244 },
          { pos: [-0.91, -0.040, -9.93], scale: 0.54, rotY: -0.384 },
          { pos: [0.24, -0.040, -9.58], scale: 0.51, rotY: -0.279 },
          { pos: [1.31, -0.040, -9.57], scale: 0.64, rotY: -0.454 },
          { pos: [2.39, 0.180, -9.85], scale: 0.47, rotY: 0.297 },
          { pos: [3.23, -0.040, -9.38], scale: 0.53, rotY: -0.332 },
          { pos: [4.48, -0.040, -9.15], scale: 0.50, rotY: -0.297 },
          { pos: [5.42, -0.040, -8.98], scale: 0.38, rotY: -0.227 },
          { pos: [9.49, -0.040, -9.61], scale: 0.44, rotY: 0.349 }
        ] },
      { match: /^Zaochun_CliffShrub$/i, pos: [-3.70, 0.000, -10.66], scale: 0.74, rotY: -0.234, kind: 'tree', ground: 'terrain', sink: 0.36, noTerrace: true, label: '崖隙墨灌',
        clones: [
          { pos: [-2.29, 0.000, -11.39], scale: 0.65, rotY: -0.307 },
          { pos: [0.84, 0.000, -10.76], scale: 0.52, rotY: -0.699 },
          { pos: [2.12, 0.000, -11.49], scale: 0.66, rotY: -0.379 },
          { pos: [2.83, 0.000, -10.19], scale: 0.58, rotY: 0.534 },
          { pos: [4.24, 0.000, -10.27], scale: 0.52, rotY: 0.934 },
          { pos: [3.89, 0.000, -12.18], scale: 0.62, rotY: 1.836 },
          { pos: [4.31, 0.000, -13.49], scale: 0.51, rotY: -1.186 },
          { pos: [9.69, 0.000, -11.65], scale: 0.44, rotY: 2.053 },
          { pos: [10.12, 0.000, -14.15], scale: 0.57, rotY: 0.868 },
          { pos: [4.85, 0.000, -20.39], scale: 0.58, rotY: -0.159 },
          { pos: [5.99, 0.000, -22.49], scale: 0.49, rotY: 0.785 },
          { pos: [7.63, 0.000, -22.54], scale: 0.51, rotY: -0.656 },
          { pos: [8.91, 0.000, -20.94], scale: 0.50, rotY: -0.773 },
          { pos: [4.23, 0.000, -18.76], scale: 0.60, rotY: 0.884 },
          { pos: [-8.61, 0.000, -19.11], scale: 0.60, rotY: -0.826 },
          { pos: [-6.92, 0.000, -18.17], scale: 0.51, rotY: 0.282 },
          { pos: [-5.11, 0.000, -18.06], scale: 0.55, rotY: 0.657 },
          { pos: [-8.03, 0.000, -17.34], scale: 0.62, rotY: 0.166 },
          { pos: [-6.29, 0.000, -16.76], scale: 0.64, rotY: 0.375 },
          { pos: [-4.67, 0.000, -16.36], scale: 0.59, rotY: 0.754 }
        ] },
      { match: /^Zaochun_MountainGate$/i, pos: [7.55, 0.000, -29.25], scale: 0.44, rotY: -0.140, kind: 'arch', ground: 'terrain', sink: 0.28, noTerrace: true, label: '山道石木山门' },
      { match: /^Zaochun_StoneLantern$/i, pos: [-2.85, -0.020, -9.35], scale: 0.46, rotY: 0.180, kind: 'decor', ground: 'water', sink: 0.00, noTerrace: true, label: '山道古石灯',
        clones: [
          { pos: [0.95, -0.020, -9.25], scale: 0.46, rotY: -0.220, ground: 'water' }
        ] }
    ],
    defaultEye: [0.0, 16.5, 28.0],
    defaultTarget: [0.0, 19.0, -24.0],
    defaultFov: 42.5,
    overviewEye: [-18.5, 19.5, 24.0],
    overviewTarget: [0.5, 17.5, -22.0],
    inkColor: new THREE.Color(0x1b1812),
    paperGain: 0.18,
    inkOutline: 0.32,
    fogDensity: 0.0054,
    waterTint: {
      dawn: [0x9b8659, 0xa28d60],
      day: [0x958155, 0x9c885c],
      dusk: [0x886a50, 0x9b795c],
      night: [0x202a36, 0x2a3644]
    },
    moods: {
      dawn: {
        skyTop: 0x8d794f, skyMid: 0x988357, skyBot: 0x9e895c,
        fog: 0x9e895c, sunCol: 0xffebc6, ambCol: 0xb7a680,
        paintGrade: [1.02, 1.00, 0.96],
        sunDir: [0.48, 0.48, 0.73], sunDisc: 0xfff2d2, exposure: 1.02, lantern: 0.50
      },
      day: {
        skyTop: 0x8a774e, skyMid: 0x958155, skyBot: 0x998457,
        fog: 0x998457, sunCol: 0xfff5dc, ambCol: 0xb8a986,
        paintGrade: [1.0, 1.0, 1.0],
        sunDir: [0.42, 0.66, 0.62], sunDisc: 0xfff6dc, exposure: 1.01, lantern: 0.15
      },
      dusk: {
        skyTop: 0x4b443e, skyMid: 0x8e6b4f, skyBot: 0xc08d62,
        fog: 0x94755a, sunCol: 0xffaa6c, ambCol: 0x7c6f63,
        paintGrade: [1.06, 0.84, 0.68],
        sunDir: [-0.58, 0.34, 0.74], sunDisc: 0xffba78, exposure: 0.96, lantern: 1.60
      },
      night: {
        skyTop: 0x121821, skyMid: 0x202a36, skyBot: 0x33404e,
        fog: 0x222c38, sunCol: 0xa4bfd8, ambCol: 0x425160,
        paintGrade: [0.44, 0.56, 0.74],
        sunDir: [-0.30, 0.64, 0.70], sunDisc: 0xedf4fa, exposure: 0.94, lantern: 2.7
      }
    },
    /* Volumetric clouds physically slicing BETWEEN Tier 0 (-13), Tier 1 (-20), Tier 2 (-28.5) and Tier 3 Sovereign Peak (-36)! */
    cloudBands: [
      { pos: [-4.5, 22.0, -24.5], scale: [18, 3.8, 1], op: 0.12, speed: 0.18 },
      { pos: [5.5, 20.4, -24.8], scale: [16, 3.4, 1], op: 0.11, speed: -0.14 },
      { pos: [-7.5, 11.8, -15.5], scale: [14, 3.0, 1], op: 0.09, speed: 0.16 },
      { pos: [7.0, 9.2, -15.8], scale: [9.0, 2.4, 1], op: 0.10, speed: 0.10 },
      { pos: [0.0, 25.0, -32.2], scale: [22, 4.2, 1], op: 0.12, speed: 0.12 }
    ],
    route: [
      { eye: [-2.6, 4.4, 4.5], target: [-1.4, 1.8, -9.8] },
      { eye: [-4.0, 8.6, -2.0], target: [0.4, 7.6, -11.6] },
      { eye: [1.5, 16.0, -4.0], target: [6.8, 17.4, -18.2] },
      { eye: [-8.5, 21.5, 8.0], target: [0.8, 30.5, -34.0] },
      { eye: [0.0, 16.5, 28.0], target: [0.0, 16.5, -24.0] }
    ],
    uvBounds: { minX: -18.0, maxX: 18.0, minZ: -38.0, maxZ: 28.0 },
    waterfallPos: [7.68, 11.2, -16.9],
    peakPos: [0.8, 31.0, -34.0]
  }
];

function lerp(a, b, t) { return a + (b - a) * t; }
function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
function smoothstep(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }

function createCloudTexture() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 256;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 512, 256);
  /* Layered Song silk-mist puffs: soft warm upper wisps + translucent lower trailing veil */
  const puffs = [
    [92, 138, 86, 0.44, 0.22], [148, 118, 108, 0.48, 0.32], [218, 106, 126, 0.46, 0.38],
    [292, 112, 122, 0.44, 0.36], [362, 124, 104, 0.46, 0.28], [418, 140, 82, 0.42, 0.20],
    [130, 146, 92, 0.36, 0.26], [200, 142, 110, 0.34, 0.30], [274, 144, 114, 0.34, 0.30],
    [344, 148, 96, 0.36, 0.24], [176, 128, 76, 0.40, 0.22], [254, 122, 88, 0.40, 0.26],
    [326, 130, 80, 0.38, 0.22], [246, 158, 168, 0.22, 0.18], [260, 134, 190, 0.24, 0.16]
  ];
  for (const [x, y, r, ryRatio, a] of puffs) {
    const g = ctx.createRadialGradient(x, y - r * 0.06, r * 0.06, x, y, r);
    g.addColorStop(0, `rgba(255,252,244,${a})`);
    g.addColorStop(0.45, `rgba(248,243,230,${a * 0.52})`);
    g.addColorStop(0.80, `rgba(240,234,218,${a * 0.14})`);
    g.addColorStop(1, 'rgba(236,230,214,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * ryRatio, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createGlowTexture() {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
  g.addColorStop(0, 'rgba(255,232,165,1.0)');
  g.addColorStop(0.3, 'rgba(255,176,78,0.58)');
  g.addColorStop(0.7, 'rgba(225,118,38,0.16)');
  g.addColorStop(1, 'rgba(200,90,20,0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSoftParticleTexture() {
  const c = document.createElement('canvas');
  c.width = 64; c.height = 64;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 3, 32, 32, 30);
  g.addColorStop(0, 'rgba(255,255,255,0.96)');
  g.addColorStop(0.48, 'rgba(255,255,255,0.62)');
  g.addColorStop(0.82, 'rgba(255,255,255,0.16)');
  g.addColorStop(1, 'rgba(255,255,255,0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBrushTexture() {
  const loader = new THREE.TextureLoader();
  let tex;
  if (typeof brushTexture === 'string' && brushTexture.startsWith('data:')) {
    tex = loader.load(brushTexture);
  } else {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, 128, 128);
    tex = new THREE.CanvasTexture(c);
  }
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

/* ================= 1. RAY-UNPROJECTED 4-TIER VOLUMETRIC 3D MOUNTAIN SHADER ================= */
/* Front faces: 100% authentic museum painting brushwork (墨痕/皴法/矿色) + micro-brushwork normal relief!
 * Side & Back slopes: Seamless triplanar traditional Cunfa (斧劈皴/披麻皴/卷云皴) rock brushwork + rock normals
 * tinted to the mountain's exact local painting pigment color (ZERO stretched texture smear at 360 deg!). */
const VOL_MOUNTAIN_VERT = /* glsl */`
  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;
  varying float vFrontVis;
  varying float vElevNorm;
  varying float vDepthNorm;
  varying float vCavityAO;
  varying float vViewDist;

  uniform float uBlueprint;

  void main() {
    #if defined(USE_COLOR_ALPHA)
      vFrontVis = color.r;
      vElevNorm = color.g;
      vDepthNorm = color.b;
      vCavityAO = color.a;
    #elif defined(USE_COLOR)
      vFrontVis = color.r;
      vElevNorm = color.g;
      vDepthNorm = color.b;
      vCavityAO = 0.92;
    #else
      vFrontVis = 1.0;
      vElevNorm = 0.5;
      vDepthNorm = 0.3;
      vCavityAO = 0.92;
    #endif

    vec3 pos = position;
    /* In Baimiao Deconstruction mode, slightly accentuate peak vertical elevation! */
    pos.y *= (1.0 + uBlueprint * 0.14);

    vec4 wp = modelMatrix * vec4(pos, 1.0);
    vWorldPos = wp.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    vec4 mvPos = viewMatrix * wp;
    vViewDist = -mvPos.z;
    gl_Position = projectionMatrix * mvPos;
  }
`;

const VOL_MOUNTAIN_FRAG = /* glsl */`
  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;
  varying float vFrontVis;
  varying float vElevNorm;
  varying float vDepthNorm;
  varying float vCavityAO;
  varying float vViewDist;

  uniform sampler2D uCanvasMap;
  uniform sampler2D uInkTrace;
  uniform bool uCompare;
  uniform sampler2D uReliefNormalMap;
  uniform sampler2D uRockCunfaMap;
  uniform sampler2D uRockCunfaNormal;
  uniform sampler2D uBrushTex;

  uniform vec3 uProjEye;
  uniform float uProjZRef;
  uniform vec2 uProjWH;
  uniform float uProjYBase;

  uniform vec3 uSunDir;
  uniform vec3 uSunColor;
  uniform vec3 uAmbientColor;
  uniform vec3 uFogColor;
  uniform vec3 uInkColor;
  uniform vec3 uPaintGrade;
  uniform float uFogDensity;
  uniform float uMistStrength;
  uniform float uInkOutline;
  uniform float uSnow;
  uniform float uWet;
  uniform float uSeasonAutumn;
  uniform float uBlueprint;
  uniform float uThemeId;
  uniform float uClipBelowWater;
  uniform sampler2D uSunShadowMap;
  uniform mat4 uSunShadowMatrix;
  uniform float uHasSunShadow;

  float luma(vec3 c) { return dot(c, vec3(0.299, 0.587, 0.114)); }
  float decodeSunDepthM(vec4 c) { return dot(c, vec4(1.0, 1.0/255.0, 1.0/65025.0, 1.0/16581375.0)); }
  float sampleSunShadowM(vec3 wp, vec3 n, vec3 l) {
    if (uHasSunShadow < 0.5) return 0.0;
    vec4 sp = uSunShadowMatrix * vec4(wp, 1.0);
    vec3 sc = sp.xyz / max(sp.w, 0.0001) * 0.5 + 0.5;
    if (sc.x <= 0.01 || sc.x >= 0.99 || sc.y <= 0.01 || sc.y >= 0.99 || sc.z >= 0.995) return 0.0;
    float edge = smoothstep(0.01, 0.09, sc.x) * smoothstep(0.99, 0.91, sc.x)
               * smoothstep(0.01, 0.09, sc.y) * smoothstep(0.99, 0.91, sc.y);
    float bias = 0.0028 + 0.0032 * (1.0 - max(dot(n, l), 0.0));
    float d = sc.z - bias;
    float tx = 1.0 / 1024.0 * 1.45;
    float s = 0.0;
    s += step(decodeSunDepthM(texture2D(uSunShadowMap, sc.xy + vec2(-tx, -tx))), d);
    s += step(decodeSunDepthM(texture2D(uSunShadowMap, sc.xy + vec2( tx, -tx))), d);
    s += step(decodeSunDepthM(texture2D(uSunShadowMap, sc.xy + vec2(-tx,  tx))), d);
    s += step(decodeSunDepthM(texture2D(uSunShadowMap, sc.xy + vec2( tx,  tx))), d);
    return (s * 0.25) * edge;
  }

  vec3 rockNormal(vec3 p, vec3 w) {
    vec3 x = texture2D(uRockCunfaNormal, p.zy).rgb * 2.0 - 1.0;
    vec3 y = texture2D(uRockCunfaNormal, p.xz).rgb * 2.0 - 1.0;
    vec3 z = texture2D(uRockCunfaNormal, p.xy).rgb * 2.0 - 1.0;
    if (uThemeId >= 0.5) return x*w.x + y*w.y + z*w.z;
    // Perturb in each projection's tangent plane, not along a fixed world Z axis.
    return vec3(0.0,x.y,x.x)*w.x + vec3(y.x,0.0,y.y)*w.y + vec3(z.xy,0.0)*w.z;
  }

  void main() {
    if (uClipBelowWater > 0.5 && vWorldPos.y < -0.03) discard;
    vec3 geoN = normalize(vWorldNormal) * (gl_FrontFacing ? 1.0 : -1.0);
    vec3 V = normalize(cameraPosition - vWorldPos);
    vec3 L = normalize(uSunDir);

    // A grazing projection collapses the scroll onto a line. Use rock grain there instead.
    vec3 refDir = normalize(uProjEye - vWorldPos);
    float scrollFit = 1.0;
    if (uThemeId < 0.5) {
      float incidence = dot(geoN, refDir);
      float offAxis = 1.0 - smoothstep(0.68, 0.995, dot(V, refDir));
      scrollFit = smoothstep(0.06, 0.52, incidence) * (1.0 - 0.92 * offAxis);
    }
    float sRef = (uProjEye.z - uProjZRef) / max(1.5, uProjEye.z - vWorldPos.z);
    vec2 pRef = uProjEye.xy + (vWorldPos.xy - uProjEye.xy) * sRef;
    vec2 projUv = vec2(pRef.x / uProjWH.x + 0.5, (pRef.y - uProjYBase) / uProjWH.y);
    /* Clamp away from bottom dark museum frame border on qianli (v >= 0.058)! */
    float vBotClamp = uThemeId < 0.5 ? mix(0.004, 0.058, smoothstep(0.0, 8.0, distance(cameraPosition, uProjEye))) : 0.004;
    vec2 paintUv = clamp(projUv, vec2(0.003, vBotClamp), vec2(0.997, 0.996));

    if (uThemeId < 0.5) {
      scrollFit *= smoothstep(vBotClamp, vBotClamp + 0.035, projUv.y);
    }
    vec3 scrollPigment = texture2D(uCanvasMap, paintUv).rgb;
    vec3 paintRgb = scrollPigment;
    vec3 paintNrm = texture2D(uReliefNormalMap, paintUv).rgb * 2.0 - 1.0;

    /* Extract refined ink brushwork contours (墨痕提神) while keeping mineral pigment gradients luminous & clean */
    float nearAmt = smoothstep(26.0, 2.0, vViewDist);
    vec2 dPx = vec2(0.00052, 0.0017);
    float c0 = luma(paintRgb);
    float cBlur = 0.25 * (
      luma(texture2D(uCanvasMap, paintUv + vec2(dPx.x, 0.0)).rgb) +
      luma(texture2D(uCanvasMap, paintUv - vec2(dPx.x, 0.0)).rgb) +
      luma(texture2D(uCanvasMap, paintUv + vec2(0.0, dPx.y)).rgb) +
      luma(texture2D(uCanvasMap, paintUv - vec2(0.0, dPx.y)).rgb)
    );
    float inkCrease = clamp((cBlur - c0) * (5.8 + 2.4 * nearAmt), 0.0, 0.42);
    paintRgb *= mix(0.90, 1.06, smoothstep(0.10, 0.86, c0));
    paintRgb = mix(paintRgb, uInkColor * 0.94, inkCrease * (0.54 + 0.14 * nearAmt));

    /* 2. Seamless Triplanar Stratified Song Mineral Rock (斧劈皴岩理 + 石青石绿矿彩层叠) */
    vec3 bw = abs(geoN);
    bw = pow(bw, vec3(2.8));
    bw /= max(bw.x + bw.y + bw.z, 0.001);
    float slopeSteep = smoothstep(0.72, 0.34, geoN.y);
    float sFreq = abs(uThemeId - 2.0) < 0.2 ? 0.11 : 0.088;
    vec3 cunfaCol = texture2D(uRockCunfaMap, vWorldPos.zy * sFreq).rgb * bw.x
                  + texture2D(uRockCunfaMap, vWorldPos.xz * sFreq).rgb * bw.y
                  + texture2D(uRockCunfaMap, vWorldPos.xy * sFreq).rgb * bw.z;
    vec3 cunfaNrm = rockNormal(vWorldPos * sFreq, bw);

    /* Fine silk-paper weave + subtle mineral crystal sparkle grain */
    float microGran = texture2D(uBrushTex, vWorldPos.xy * 0.42 + vWorldPos.zy * 0.38).r;
    float fineMineral = texture2D(uBrushTex, vWorldPos.xy * 1.65 - vWorldPos.zy * 1.48).r;
    float cLuma = max(0.18, luma(cunfaCol));
    if (uThemeId < 0.5) cLuma = 0.24 + (cLuma - 0.24) * 0.58;

    /* For hidden gorge walls & back slopes (vFrontVis -> 0), synthesize luminous Northern Song 三矾九染 mineral strata */
    vec3 sideCol;
    if (abs(uThemeId - 0.0) < 0.2) {
      vec3 ochreBase = vec3(0.40, 0.34, 0.20);
      vec3 malachite = vec3(0.28, 0.51, 0.36);
      vec3 azurite   = vec3(0.19, 0.39, 0.57);
      vec3 strat = mix(ochreBase, malachite, smoothstep(0.06, 0.44, vElevNorm));
      strat = mix(strat, azurite, smoothstep(0.40, 0.86, vElevNorm));
      float seam = smoothstep(0.42, 0.90, vCavityAO);
      strat = mix(vec3(0.14, 0.31, 0.32), strat, 0.56 + 0.44 * seam);
      vec3 pureCunfa = strat * (0.52 + 0.80 * cLuma);
      float dryInk = 1.0 - smoothstep(0.10, 0.44, cLuma);
      pureCunfa = mix(pureCunfa, uInkColor * 1.05, dryInk * (0.22 + 0.14 * slopeSteep));
      float pLuma = max(0.18, c0);
      vec3 harmSide = mix(pureCunfa, cunfaCol * (paintRgb / pLuma) * 0.78, 0.48 * vFrontVis * scrollFit);
      sideCol = mix(harmSide, malachite * (0.5 + cLuma), 0.24 * nearAmt * slopeSteep);
    } else {
      vec3 wash = uThemeId < 1.5 ? vec3(.36,.32,.24) : vec3(.23,.18,.095);
      float relief = .24 + .67*vCavityAO + .16*vElevNorm - .25*slopeSteep;
      float ink = smoothstep(.08,.42,1.0-vCavityAO) * (.42+.58*microGran);
      sideCol = mix(mix(wash, cunfaCol, .53)*relief, uInkColor, ink*.58);
      scrollFit = 0.0;
    }

    /* Smooth front-painting vs oblique/occluded-Cunfa transition (authentic brushwork, zero zebra banding!) */
    float inBounds = smoothstep(0.0, 0.025, projUv.x) * smoothstep(1.0, 0.975, projUv.x)
                   * smoothstep(0.0, 0.03, projUv.y) * smoothstep(1.0, 0.97, projUv.y);
    float frontW = smoothstep(0.08, 0.44, geoN.z) * inBounds * smoothstep(0.16, 0.82, vFrontVis);
    frontW *= scrollFit;
    vec3 albedo = mix(sideCol, paintRgb, frontW);

    /* Dual-scale authentic Song 斧劈皴 rock brushwork micro-relief up close (crisp & organic, zero synthetic stripes) */
    vec3 cMed = texture2D(uRockCunfaMap, vWorldPos.zy * 0.24).rgb * bw.x
              + texture2D(uRockCunfaMap, vWorldPos.xz * 0.24).rgb * bw.y
              + texture2D(uRockCunfaMap, vWorldPos.xy * 0.24).rgb * bw.z;
    vec3 fineP = vWorldPos * 0.72;
    if (uThemeId < 0.5) fineP = vWorldPos * 0.537 + 0.115 * sin(vWorldPos.yzx * 0.94);
    vec3 cFine = texture2D(uRockCunfaMap, fineP.zy).rgb * bw.x
               + texture2D(uRockCunfaMap, fineP.xz).rgb * bw.y
               + texture2D(uRockCunfaMap, fineP.xy).rgb * bw.z;
    vec3 cMedNrm = rockNormal(vWorldPos * 0.24, bw);
    vec3 cFineNrm = rockNormal(uThemeId < 0.5 ? fineP : vWorldPos * 0.52, bw);

    float strataMod = (luma(cMed) - 0.50) * 0.58 + (luma(cFine) - 0.50) * 0.42;
    if (uThemeId < 0.5) {
      strataMod = (strataMod + 0.245) * 0.78;
      // Vary the wash along rock bedding, retaining fine dry-brush marks in the cuts.
      float grain = luma(cFine) - 0.245;
      float fold = dot(vWorldPos, vec3(0.84, 2.9, -0.56)) + 1.8 * luma(cMed) + sin(vWorldPos.z + 0.6 * vWorldPos.x);
      float seam = (1.0 - smoothstep(0.0, 0.44, abs(sin(fold)))) * smoothstep(0.08, 0.42, luma(cMed));
      float relief = nearAmt * (1.0 - frontW) * (0.35 + 0.65 * slopeSteep);
      albedo *= 1.0 + relief * (0.52 * grain - 0.19 * seam);
    }
    float detailGain = mix(0.28, 0.52, slopeSteep) * nearAmt;
    albedo *= mix(1.0, 0.86 + 0.28 * cLuma, (1.0 - frontW) * 0.44 + 0.16);
    albedo *= (1.0 + strataMod * detailGain);
    float cliffCrevice = smoothstep(-0.07, -0.25, strataMod) * nearAmt;
    albedo = mix(albedo, uInkColor * 0.94, cliffCrevice * (0.28 + 0.16 * slopeSteep));
    if (abs(uThemeId - 0.0) < 0.2) {
      float meadowSoft = (1.0 - slopeSteep) * smoothstep(0.15, 2.8, vWorldPos.y) * nearAmt;
      float mossDapple = smoothstep(0.36, 0.78, microGran * 0.65 + fineMineral * 0.35);
      albedo = mix(albedo, albedo * vec3(0.92, 1.05, 0.93), meadowSoft * mossDapple * 0.16);
    }
    albedo *= mix(0.95, 1.05, microGran * 0.55 + fineMineral * 0.45);

    /* Crisp chiseled normal blending: Palace Museum relief normal + authentic 斧劈皴 rock chisel normals */
    float paintNrmW = mix(0.34, 0.74, smoothstep(2.0, 18.0, vViewDist));
    float rockNrmScale = mix(0.42, 0.74, slopeSteep);
    vec3 closeRockN = cMedNrm * 0.48 + cFineNrm * 0.52;
    vec3 detailN = mix(cunfaNrm * 0.92, paintNrm * paintNrmW + cunfaNrm * 0.35, frontW) + closeRockN * (rockNrmScale * nearAmt);
    if (uThemeId < 0.5) {
      // Keep the silk relief on the distant scroll, not on walk-up cliffs.
      float cliff = slopeSteep * (1.0 - smoothstep(4.0, 14.0, vViewDist));
      detailN = (detailN - geoN * dot(detailN, geoN)) * (0.38 + 0.18 * cliff);
      vec3 glaze = mix(vec3(0.54, 0.84, 0.88), vec3(0.81, 1.06, 0.89), smoothstep(0.30, 0.65, luma(cMed)));
      albedo = mix(albedo, albedo * glaze, cliff * 0.86);
    }
    if (uThemeId > 1.5) {
      detailN = .22 * paintNrm * paintNrmW;
      albedo *= .76 + 1.34 * luma(cMed);
    }
    vec3 N = normalize(geoN + vec3(detailN.x, detailN.y * 0.56, detailN.z * 0.48));

    /* Sculptural museum-grade warm sunlit key + cool luminous azurite sky shadow + rich cavity AO */
    float ndotl = dot(N, L);
    float halfNdotL = clamp(ndotl * 0.5 + 0.5, 0.0, 1.0);
    float wrapLight = smoothstep(0.06, 0.94, halfNdotL);
    float lightFront = mix(0.76, 1.17, wrapLight);
    float lightSide = mix(0.54, 1.18, wrapLight);
    float microAO = mix(0.86, 1.06, clamp(0.5 + strataMod * 1.4, 0.0, 1.0));
    float shade = mix(lightSide, lightFront, frontW) * mix(0.72, 1.06, vCavityAO) * mix(1.0, microAO, nearAmt * 0.75);
    /* Luminous warm sunlight on sculpted rock ridges vs cool translucent azurite-celadon ambient fill in valleys */
    vec3 warmCoolTint = mix(vec3(0.87, 0.96, 1.06), vec3(1.06, 1.01, 0.93), smoothstep(0.22, 0.80, halfNdotL));
    if (abs(uThemeId - 0.0) > 0.2) warmCoolTint = mix(vec3(1.0), warmCoolTint, 0.35);
    /* 2A: Real-time near-shore directional sunlight shadow map (4-tap PCF, moves with 12-shichen sun!) */
    float sunSh = sampleSunShadowM(vWorldPos, geoN, L) * smoothstep(0.14, 0.38, L.y);
    vec3 lit = albedo * uPaintGrade * shade * warmCoolTint * mix(1.0, 0.74, sunSh);

    /* Refined azurite/malachite ground-mineral crystal micro-sheen + atmospheric warm ridge rim glow */
    float dayLum = clamp(dot(uPaintGrade, vec3(0.33)), 0.2, 1.0);
    if (abs(uThemeId - 0.0) < 0.2) {
      float mineralMask = smoothstep(0.005, 0.14, max(albedo.g, albedo.b) - albedo.r) * smoothstep(0.05, 0.55, vElevNorm);
      vec3 H = normalize(L + V);
      float sheenBroad = pow(max(dot(N, H), 0.0), 14.0) * 0.09 * (0.4 + 0.6 * slopeSteep);
      float crystalGlint = pow(max(dot(N, H), 0.0), 38.0) * (0.35 + 1.15 * fineMineral) * (0.65 + 0.55 * nearAmt) * 0.18;
      lit += uSunColor * (sheenBroad + crystalGlint) * (0.35 + 0.65 * mineralMask) * dayLum;
      float sunRim = pow(1.0 - clamp(abs(dot(N, V)), 0.0, 1.0), 2.8) * smoothstep(-0.15, 0.75, dot(N, L) + 0.35);
      lit += mix(uSunColor, vec3(0.95, 0.90, 0.72), 0.4) * sunRim * 0.11 * dayLum * smoothstep(0.15, 0.75, vElevNorm);
    }

    /* Natural shoreline capillary moisture & subtle riverside moss transition where slopes enter water */
    float shoreWet = smoothstep(0.68, -0.06, vWorldPos.y);
    lit *= mix(1.0, 0.76, shoreWet * 0.64);
    if (abs(uThemeId - 0.0) < 0.2) {
      float mossBand = smoothstep(0.02, 0.34, vWorldPos.y) * smoothstep(0.95, 0.28, vWorldPos.y) * smoothstep(0.32, 0.78, microGran);
      lit = mix(lit, lit * vec3(0.86, 1.04, 0.88), mossBand * 0.22);
    }

    /* E4: Subtle Northern Song Autumn-Maple (秋山染丹) ochre-cinnabar foliage shift on upper slopes */
    if (uSeasonAutumn > 0.01 && abs(uThemeId - 0.0) < 0.2) {
      float greenMask = smoothstep(0.01, 0.14, albedo.g - albedo.r * 0.85) * smoothstep(0.08, 0.72, vElevNorm);
      float leafPatch = smoothstep(0.32, 0.78, microGran * 0.6 + fineMineral * 0.4);
      vec3 autCol = mix(vec3(0.66, 0.44, 0.18), vec3(0.72, 0.26, 0.15), leafPatch) * (0.65 + 0.55 * cLuma);
      lit = mix(lit, autCol * uPaintGrade * shade, greenMask * uSeasonAutumn * 0.52);
    }

    if (uThemeId > .5) {
      float vertical = smoothstep(.52,.95,slopeSteep);
      float ink = mix(vFrontVis,.29,vertical*.64+.20*nearAmt);
      vec3 paper = uThemeId < 1.5 ? vec3(.68,.56,.40) : vec3(.29,.20,.09);
      vec3 wash = mix(paper,uInkColor, .68*ink+.26*(1.-vCavityAO));
      float dry = smoothstep(.56,.88,ink) * slopeSteep;
      lit = mix(wash*uPaintGrade*(.16+.78*shade)*(.86+.27*microGran),lit,.42*dry);
    }
    /* Wet-ink deepening during rain */
    lit = mix(lit, lit * (0.76 + 0.36 * lit), uWet * 0.42);

    /* Calligraphic ink contour (墨痕勾勒) along sculpted 3D mountain ridges & silhouettes */
    float ndotv = clamp(abs(dot(geoN, V)), 0.0, 1.0);
    float rim = pow(1.0 - ndotv, 2.9);
    float inkEdge = smoothstep(0.44, 0.94, rim) * uInkOutline * mix(1.05, 0.36, frontW);
    lit = mix(lit, uInkColor, clamp(inkEdge, 0.0, 0.44));

    /* Winter snow mantle accumulating naturally on upward-facing 3D mountain ridges */
    if (uSnow > 0.01) {
      float snowMask = smoothstep(0.46 - uSnow * 0.24, 0.86, N.y + cLuma * 0.26 * uSnow) * smoothstep(0.2, 1.6, vWorldPos.y);
      vec3 snowCol = mix(vec3(0.88, 0.89, 0.91), uSunColor * 0.95, 0.25);
      lit = mix(lit, snowCol, snowMask * uSnow * 0.84);
    }

    /* 2B: SanYuan Aerial Perspective (近浓 -> 中润 -> 远青淡) separating foreground, mid & distant peaks */
    float depthMist = pow(vDepthNorm, 1.55) * 0.38 * clamp(uMistStrength, 0.4, 2.2);
    float distFog = clamp(1.0 - exp(-max(vViewDist - 20.0, 0.0) * uFogDensity * (0.68 + 0.65 * uMistStrength)), 0.0, 0.74);
    float valleyWave = 0.78 + 0.22 * sin(vWorldPos.x * 0.09 + vWorldPos.z * 0.06);
    float valleyMist = exp(-max(vWorldPos.y, 0.0) * 0.30) * 0.22 * valleyWave * clamp(uMistStrength - 0.3, 0.0, 1.6) * smoothstep(0.10, 0.62, vDepthNorm);
    float edgeFade = uThemeId < 0.5 ? (1.0 - inBounds) * 0.38 : 0.0;
    float sunGlowHaze = pow(max(dot(-V, L), 0.0), 4.0) * 0.16;
    float dayVisA = clamp(dot(uPaintGrade, vec3(0.33)), 0.25, 1.0);
    vec3 jadeAerial = abs(uThemeId - 0.0) < 0.2
      ? mix(uFogColor, vec3(0.45, 0.61, 0.60) * uPaintGrade, smoothstep(0.26, 0.92, vDepthNorm) * 0.30 * dayVisA)
      : uFogColor;
    vec3 mistTint = mix(jadeAerial, uSunColor * 0.92, sunGlowHaze * dayVisA);
    vec3 col = mix(lit, mistTint, clamp(depthMist + distFog * 0.50 + valleyMist + edgeFade, 0.0, 0.80));

    if (uThemeId > .5) {
      bool fu = uThemeId < 1.5;
      vec3 eye = fu ? vec3(0.,6.4,24.) : vec3(0.,16.5,28.);
      vec2 uv = (vWorldPos.xy-eye.xy)*(fu ? 500. : 816.) / max(1.,eye.z-vWorldPos.z);
      uv = fu ? (uv+vec2(460.,120.))/vec2(1100.,240.) : uv/vec2(420.,612.)+.5;
      float lines = texture2D(uInkTrace,clamp(uv,0.,1.)).r;
      float border = smoothstep(0.,.045,min(min(uv.x,uv.y),min(1.-uv.x,1.-uv.y)));
      float facing = smoothstep(.15,.65,dot(geoN,normalize(eye-vWorldPos)));
      float align = smoothstep(.72,.99,dot(V,normalize(eye-vWorldPos)));
      col *= 1.-.94*lines*border*mix(.45,1.,facing)*align*(1.-nearAmt);
    }
    if (uThemeId < 0.5 || uCompare) {
      float alignment = 1.0 - smoothstep(0.0, 8.0, distance(cameraPosition, uProjEye));
      float daylight = 1.0 - smoothstep(0.015, 0.12, length(uPaintGrade - vec3(1.0)));
      float clearDay = daylight * (1.0 - max(max(uSnow, uWet), uSeasonAutumn));
      float coverage = smoothstep(0.0, 0.015, min(min(projUv.x, 1.0-projUv.x), min(projUv.y, 1.0-projUv.y)));
      col = mix(col, scrollPigment, 0.87 * alignment * clearDay * coverage);
    }

    /* Interactive Song-Dynasty Baimiao Line-Art & Topographic Elevation Contour Deconstruction */
    if (uBlueprint > 0.01) {
      vec2 d = vec2(0.0012, 0.0022);
      float cL = luma(texture2D(uCanvasMap, paintUv - vec2(d.x, 0.0)).rgb);
      float cR = luma(texture2D(uCanvasMap, paintUv + vec2(d.x, 0.0)).rgb);
      float cD = luma(texture2D(uCanvasMap, paintUv - vec2(0.0, d.y)).rgb);
      float cU = luma(texture2D(uCanvasMap, paintUv + vec2(0.0, d.y)).rgb);
      float edge = clamp(length(vec2(cR - cL, cU - cD)) * 7.2, 0.0, 1.0);
      float contour = 1.0 - smoothstep(0.0, 0.06, abs(fract(vWorldPos.y * 0.85) - 0.5));
      vec3 paper = vec3(0.92, 0.88, 0.80);
      vec3 tierCol = mix(vec3(0.72, 0.30, 0.20), vec3(0.22, 0.46, 0.45), vDepthNorm);
      vec3 bp = mix(paper, tierCol, 0.16 + contour * 0.50);
      bp = mix(bp, vec3(0.13, 0.16, 0.15), clamp(edge * 0.82 + smoothstep(0.32, 0.82, rim) * 0.78, 0.0, 0.90));
      col = mix(col, bp, uBlueprint * 0.90);
    }

    gl_FragColor = vec4(col, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

/* 360-Degree Encircling Distant Northern Song Mountain World Shader (canvas_surround + Wang Ximeng Cunfa!) */
const SURROUND_MOUNTAIN_VERT = /* glsl */`
  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;
  varying vec2 vUv;
  varying float vElevNorm;
  varying float vDepthNorm;
  varying float vCavityAO;
  varying float vViewDist;
  void main() {
    vUv = uv;
    #if defined(USE_COLOR_ALPHA)
      vElevNorm = color.g; vDepthNorm = color.b; vCavityAO = color.a;
    #elif defined(USE_COLOR)
      vElevNorm = color.g; vDepthNorm = color.b; vCavityAO = 0.90;
    #else
      vElevNorm = 0.5; vDepthNorm = 0.7; vCavityAO = 0.90;
    #endif
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    vec4 mvPos = viewMatrix * wp;
    vViewDist = -mvPos.z;
    gl_Position = projectionMatrix * mvPos;
  }
`;

const SURROUND_MOUNTAIN_FRAG = /* glsl */`
  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;
  varying vec2 vUv;
  varying float vElevNorm;
  varying float vDepthNorm;
  varying float vCavityAO;
  varying float vViewDist;

  uniform sampler2D uSurroundMap;
  uniform sampler2D uRockCunfaMap;
  uniform sampler2D uRockCunfaNormal;
  uniform sampler2D uBrushTex;
  uniform float uTime;
  uniform vec3 uSunDir;
  uniform vec3 uSunColor;
  uniform vec3 uFogColor;
  uniform vec3 uInkColor;
  uniform vec3 uPaintGrade;
  uniform float uFogDensity;
  uniform float uMistStrength;
  uniform float uSnow;
  uniform float uSeasonAutumn;
  uniform float uBlueprint;
  uniform float uClipBelowWater;

  float luma(vec3 c) { return dot(c, vec3(0.299, 0.587, 0.114)); }

  void main() {
    if (uClipBelowWater > 0.5 && vWorldPos.y < -0.03) discard;
    vec3 geoN = normalize(vWorldNormal) * (gl_FrontFacing ? 1.0 : -1.0);
    vec3 L = normalize(uSunDir);
    vec3 V = normalize(cameraPosition - vWorldPos);

    vec3 bw = pow(abs(geoN), vec3(2.2));
    bw /= max(bw.x + bw.y + bw.z, 0.001);
    /* Dual-scale Cunfa brushwork (broad rock structure + finer mineral chisel grain) */
    vec3 cunfa = texture2D(uRockCunfaMap, vWorldPos.zy * 0.068).rgb * bw.x
               + texture2D(uRockCunfaMap, vWorldPos.xz * 0.068).rgb * bw.y
               + texture2D(uRockCunfaMap, vWorldPos.xy * 0.068).rgb * bw.z;
    vec3 cunfaFine = texture2D(uRockCunfaMap, vWorldPos.zy * 0.21).rgb * bw.x
                   + texture2D(uRockCunfaMap, vWorldPos.xz * 0.21).rgb * bw.y
                   + texture2D(uRockCunfaMap, vWorldPos.xy * 0.21).rgb * bw.z;
    vec3 cNrm = (texture2D(uRockCunfaNormal, vWorldPos.zy * 0.072).rgb * 2.0 - 1.0) * bw.x
              + (texture2D(uRockCunfaNormal, vWorldPos.xz * 0.072).rgb * 2.0 - 1.0) * bw.y
              + (texture2D(uRockCunfaNormal, vWorldPos.xy * 0.072).rgb * 2.0 - 1.0) * bw.z;
    vec3 pano = texture2D(uSurroundMap, vUv).rgb;

    /* Authentic Northern Song 三矾九染 mineral layering harmonized with real flanking scroll brushwork */
    vec3 ochre = vec3(0.58, 0.46, 0.25);
    vec3 malachite = vec3(0.24, 0.49, 0.36);
    vec3 azurite = vec3(0.18, 0.38, 0.58);
    vec3 strat = mix(ochre, malachite, smoothstep(0.06, 0.44, vElevNorm));
    strat = mix(strat, azurite, smoothstep(0.36, 0.84, vElevNorm));
    float cL = luma(cunfa) * 0.72 + luma(cunfaFine) * 0.28;
    vec3 albedo = mix(strat * (0.54 + 0.84 * cL), pano * (0.62 + 0.60 * cL), 0.44);
    albedo = mix(albedo, uInkColor, smoothstep(0.36, 0.14, cL) * 0.24);

    vec3 N = normalize(geoN + vec3(cNrm.x * 0.82, cNrm.y * 0.42, cNrm.z * 0.36));
    float halfL = clamp(dot(N, L) * 0.5 + 0.5, 0.0, 1.0);
    float shade = mix(0.62, 1.16, halfL) * mix(0.76, 1.05, vCavityAO);
    vec3 warmCool = mix(vec3(0.86, 0.96, 1.08), vec3(1.06, 1.00, 0.90), smoothstep(0.25, 0.80, halfL));
    vec3 lit = albedo * uPaintGrade * shade * warmCool;
    if (uSeasonAutumn > 0.01) {
      float gM = smoothstep(0.02, 0.14, albedo.g - albedo.r * 0.85);
      lit = mix(lit, vec3(0.64, 0.36, 0.17) * uPaintGrade * shade, gM * uSeasonAutumn * 0.45);
    }

    /* Subtle distant ridge ink outline (远山淡墨勾勒) */
    float ndotv = clamp(abs(dot(geoN, V)), 0.0, 1.0);
    float ridgeInk = smoothstep(0.52, 0.92, pow(1.0 - ndotv, 2.6)) * 0.22;
    lit = mix(lit, uInkColor, ridgeInk);

    if (uSnow > 0.01) {
      float sM = smoothstep(0.46 - uSnow * 0.22, 0.85, N.y) * smoothstep(0.3, 2.0, vWorldPos.y);
      lit = mix(lit, vec3(0.90, 0.91, 0.92), sM * uSnow * 0.78);
    }

    /* Flowing mid-slope silk-cloud band ("云气断山") + poetic Pingyuan atmospheric mist */
    float beltNoise = texture2D(uBrushTex, vec2(vWorldPos.x * 0.011 + uTime * 0.004, vWorldPos.z * 0.011 - uTime * 0.003)).r;
    float beltY = 3.2 + sin(vWorldPos.x * 0.045 + vWorldPos.z * 0.032) * 1.6 + (beltNoise - 0.5) * 2.2;
    float cloudBelt = exp(-pow((vWorldPos.y - beltY) / 2.2, 2.0)) * smoothstep(0.28, 0.76, beltNoise) * 0.38 * clamp(uMistStrength, 0.4, 2.0);
    float distFog = clamp(1.0 - exp(-max(vViewDist - 40.0, 0.0) * uFogDensity * (0.70 + 0.48 * uMistStrength)), 0.0, 0.76);
    float baseMist = exp(-max(vWorldPos.y, 0.0) * 0.24) * 0.28;
    vec3 farJade = mix(uFogColor, vec3(0.42, 0.58, 0.60) * uPaintGrade, 0.24 * clamp(dot(uPaintGrade, vec3(0.33)), 0.25, 1.0));
    vec3 mistCol = mix(farJade, mix(uFogColor, uSunColor * 0.94, 0.22), cloudBelt);
    vec3 col = mix(lit, mistCol, clamp(vDepthNorm * 0.32 + distFog * 0.48 + baseMist + cloudBelt, 0.14, 0.84));

    if (uBlueprint > 0.01) {
      float rim = pow(1.0 - ndotv, 2.4);
      vec3 bp = mix(vec3(0.92, 0.88, 0.80), vec3(0.24, 0.44, 0.44), 0.18 + smoothstep(0.35, 0.82, rim) * 0.55);
      col = mix(col, bp, uBlueprint * 0.88);
    }

    gl_FragColor = vec4(col, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

/* Distant Ethereal Sky-Scroll Veil (preserves top silk calligraphy, imperial seals & far mist horizon) */
const VEIL_FRAG = /* glsl */`
  varying vec2 vUv;
  uniform sampler2D uCanvasMap;
  uniform vec3 uPaintGrade;
  uniform vec3 uFogColor;
  uniform float uVeilOpacity;
  uniform float uBlueprint;

  void main() {
    vec4 tex = texture2D(uCanvasMap, vUv);
    float edgeX = smoothstep(0.0, 0.045, vUv.x) * smoothstep(1.0, 0.955, vUv.x);
    float edgeTop = smoothstep(1.0, 0.95, vUv.y);
    float edgeBot = smoothstep(0.0, 0.10, vUv.y);
    float a = tex.a * edgeX * edgeTop * edgeBot * uVeilOpacity * (1.0 - uBlueprint * 0.75);
    if (a < 0.01) discard;
    vec3 col = mix(tex.rgb * uPaintGrade, uFogColor, 0.14);
    gl_FragColor = vec4(col, a);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

/* ================= 2. ULTRA-TEXTURED SELECTIVE HERO & PROP 3D PAINTING SHADER ================= */
const HERO_VERT = /* glsl */`
  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;
  varying vec2 vUv;
  varying vec3 vVColor;
  varying float vViewDist;

  uniform float uTime;
  uniform float uWind;
  uniform float uIsFoliage;
  uniform vec3 uGustPos;
  uniform float uGustAmt;
  uniform vec4 uFigureAnim;

  void main() {
    vUv = uv;
    #if defined(USE_COLOR_ALPHA)
      vVColor = color.rgb;
    #elif defined(USE_COLOR)
      vVColor = color.rgb;
    #else
      vVColor = vec3(1.0);
    #endif

    vec3 localP = position;
    if (uIsFoliage > 2.5) {
      /* Grounded 2.5D Song Gongbi figure: feet & lower hem (uv.y <= 0.12) stay 100% nailed to ground;
         only upper torso/shoulders above waist (uv.y > 0.34) bow forward, sway gently & breathe! */
      float footPin = smoothstep(0.12, 0.38, uv.y);
      float waistBend = pow(smoothstep(0.34, 0.96, uv.y), 1.35);
      localP.z += uFigureAnim.x * waistBend * 0.125;
      localP.y -= abs(uFigureAnim.x) * waistBend * 0.030;
      localP.x += uFigureAnim.y * waistBend * 0.014;
      localP.y += (uFigureAnim.z + uFigureAnim.w) * footPin * 0.012;
    }
    vec4 wp = modelMatrix * vec4(localP, 1.0);
    if (uIsFoliage > 2.5) {
      /* Upper-body deformation already applied cleanly in local space above */
    } else if (uIsFoliage > 1.5) {
      /* Weeping willow fronds: top branch attachment (uv.y=0) strictly pinned, hanging tips (uv.y=1) drift downwind */
      float hang = pow(clamp(uv.y, 0.0, 1.0), 1.65);
      vec2 wDir = vec2(0.86, 0.51);
      vec2 wPerp = vec2(-0.51, 0.86);
      float gustDist = length(wp.xz - uGustPos.xz);
      float gustBoost = 1.0 + exp(-gustDist * 0.22) * uGustAmt * 2.5;
      float ph = uTime * 1.05 - dot(wp.xz, wDir) * 0.45 - uv.y * 1.35;
      float wave = 0.32 + 0.68 * sin(ph) + 0.16 * sin(uTime * 2.05 + wp.x * 1.9 + wp.z * 1.5 - uv.y * 2.1);
      float crossWave = sin(uTime * 0.78 + wp.z * 0.9 - uv.y * 1.1) * 0.20;
      float amp = 0.040 * clamp(uWind, 0.25, 2.2) * gustBoost * hang;
      wp.xz += wDir * (wave * amp) + wPerp * (crossWave * amp);
      wp.y += max(0.0, wave) * amp * 0.22;
    } else if (uIsFoliage > 0.5) {
      /* Song mountain pines & riverside groves: subtle directional breeze tremble (no circular wobble or phase jump) */
      float gustDist = length(wp.xz - uGustPos.xz);
      float gustBoost = 1.0 + exp(-gustDist * 0.22) * uGustAmt * 2.2;
      float tipW = clamp(smoothstep(0.15, 0.95, 1.0 - uv.y) * 0.65 + 0.35, 0.25, 1.0);
      vec2 wDir = vec2(0.86, 0.51);
      float sway = sin(uTime * 1.12 - dot(wp.xz, wDir) * 0.52 + wp.y * 0.32) * 0.015 * clamp(uWind, 0.25, 2.2) * gustBoost * tipW;
      wp.xz += wDir * sway;
    }

    vWorldPos = wp.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    vec4 mvPos = viewMatrix * wp;
    vViewDist = -mvPos.z;
    gl_Position = projectionMatrix * mvPos;
  }
`;

const HERO_FRAG = /* glsl */`
  uniform sampler2D uBankInk;
  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;
  varying vec2 vUv;
  varying vec3 vVColor;
  varying float vViewDist;

  uniform vec3 uBaseColor;
  uniform vec3 uEmissive;
  uniform float uHasMap;
  uniform sampler2D uMap;
  uniform float uHasNormalMap;
  uniform sampler2D uNormalMap;
  uniform float uAlphaCutout;
  uniform sampler2D uBrushTex;

  uniform float uTime;
  uniform vec3 uSunDir;
  uniform vec3 uSunColor;
  uniform vec3 uAmbientColor;
  uniform vec3 uFogColor;
  uniform vec3 uInkColor;
  uniform vec3 uPaintGrade;
  uniform float uFogDensity;
  uniform float uMistStrength;
  uniform float uPaperGain;
  uniform float uInkOutline;
  uniform float uSnow;
  uniform float uWet;
  uniform float uSeasonAutumn;
  uniform float uLanternBoost;
  uniform float uBlueprint;
  uniform float uThemeId;
  uniform float uIsLantern;
  uniform float uIsWindow;
  uniform float uRoughness;
  uniform float uIsFigure;
  uniform float uClipBelowWater;
  uniform sampler2D uSunShadowMap;
  uniform mat4 uSunShadowMatrix;
  uniform float uHasSunShadow;

  float decodeSunDepthH(vec4 c) {
    return dot(c, vec4(1.0, 1.0/255.0, 1.0/65025.0, 1.0/16581375.0));
  }

  float sampleSunShadowH(vec3 wp, vec3 n, vec3 l) {
    if (uHasSunShadow < 0.5) return 0.0;
    vec4 sp = uSunShadowMatrix * vec4(wp, 1.0);
    vec3 sc = sp.xyz / max(sp.w, 0.0001) * 0.5 + 0.5;
    if (sc.x <= 0.01 || sc.x >= 0.99 ||
        sc.y <= 0.01 || sc.y >= 0.99 ||
        sc.z >= 0.995 || sc.z <= 0.0) return 0.0;

    float edge = smoothstep(0.01, 0.09, sc.x) * (1.0 - smoothstep(0.91, 0.99, sc.x))
               * smoothstep(0.01, 0.09, sc.y) * (1.0 - smoothstep(0.91, 0.99, sc.y));
    float bias = 0.0026 + 0.0030 * (1.0 - max(dot(n, l), 0.0));
    float d = sc.z - bias;
    float tx = 1.0 / 1024.0 * 1.45;
    float s = 0.0;
    s += step(decodeSunDepthH(texture2D(uSunShadowMap, sc.xy + vec2(-tx, -tx))), d);
    s += step(decodeSunDepthH(texture2D(uSunShadowMap, sc.xy + vec2( tx, -tx))), d);
    s += step(decodeSunDepthH(texture2D(uSunShadowMap, sc.xy + vec2(-tx,  tx))), d);
    s += step(decodeSunDepthH(texture2D(uSunShadowMap, sc.xy + vec2( tx,  tx))), d);
    return s * 0.25 * edge;
  }

  vec3 perturbNormal(vec3 eyePos, vec3 surfNorm, vec2 uv, vec3 mapN, float scale) {
    vec3 q0 = dFdx(eyePos);
    vec3 q1 = dFdy(eyePos);
    vec2 st0 = dFdx(uv);
    vec2 st1 = dFdy(uv);
    float det = st0.x * st1.y - st1.x * st0.y;
    if (abs(det) < 1e-6) return surfNorm;
    vec3 S = normalize((q0 * st1.y - q1 * st0.y) * sign(det));
    vec3 T = normalize((-q0 * st1.x + q1 * st0.x) * sign(det));
    vec3 N = normalize(surfNorm);
    vec3 n = normalize(vec3(mapN.xy * scale, max(0.05, mapN.z)));
    return normalize(S * n.x + T * n.y + N * n.z);
  }

  /* v17 R1B: stable world-space canopy mass noise, independent of camera motion */
  float heroHashH(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  float heroNoiseH(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = heroHashH(i);
    float b = heroHashH(i + vec2(1.0, 0.0));
    float c = heroHashH(i + vec2(0.0, 1.0));
    float d = heroHashH(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  void main() {
    if (uClipBelowWater > 0.5 && vWorldPos.y < -0.03) discard;

    vec3 geoN = normalize(vWorldNormal) * (gl_FrontFacing ? 1.0 : -1.0);
    vec3 V = normalize(cameraPosition - vWorldPos);
    vec3 L = normalize(uSunDir);
    float nearHero = 1.0 - smoothstep(4.0, 22.0, vViewDist);

    /* v17 R1B-1: five-tap distance-adaptive RGB unsharp mask.
       Alpha-weighted neighbours suppress transparent-border colour halos. */
    vec3 albedo = uBaseColor;
    float alpha = 1.0;
    if (uHasMap > 0.5) {
      vec4 tex = texture2D(uMap, vUv);
      alpha = tex.a;

      if (uIsFigure < 0.5 && vViewDist < 22.0) {
        const float sharpStep = 0.0018;
        vec2 dx = vec2(sharpStep, 0.0);
        vec2 dy = vec2(0.0, sharpStep);
        vec4 tL = texture2D(uMap, vUv - dx);
        vec4 tR = texture2D(uMap, vUv + dx);
        vec4 tD = texture2D(uMap, vUv - dy);
        vec4 tU = texture2D(uMap, vUv + dy);

        vec3 blurRGB;
        if (uAlphaCutout > 0.5) {
          vec4 weights = smoothstep(vec4(0.12), vec4(0.58),
                                    vec4(tL.a, tR.a, tD.a, tU.a));
          float weightSum = dot(weights, vec4(1.0));
          blurRGB = (tL.rgb * weights.x + tR.rgb * weights.y
                   + tD.rgb * weights.z + tU.rgb * weights.w
                   + tex.rgb * (4.0 - weightSum)) * 0.25;
        } else {
          blurRGB = (tL.rgb + tR.rgb + tD.rgb + tU.rgb) * 0.25;
        }

        float gain = mix(0.45, 0.0, smoothstep(4.0, 22.0, vViewDist));
        vec3 detailRGB = clamp(tex.rgb - blurRGB, vec3(-0.24), vec3(0.24));
        tex.rgb = clamp(tex.rgb + detailRGB * gain, 0.0, 1.0);
      }

      albedo *= tex.rgb;
      float cut = uIsFigure > 0.5 ? 0.10 : 0.24;
      if (uAlphaCutout > 0.5 && alpha < cut) discard;
    }

    albedo *= mix(vec3(1.0), clamp(vVColor, 0.35, 1.0), 0.72);

    #ifdef BANK_ROCK
      vec2 bankUV = vec2(vWorldPos.x + 0.64 * vWorldPos.z,
                         vWorldPos.y - 0.38 * vWorldPos.z);
      vec3 pigment = texture2D(uBankInk, bankUV * 0.34).rgb;
      albedo = mix(albedo, pigment, 0.82) * (0.42 + 0.55 * max(geoN.y, 0.0));
    #endif

    #ifdef XUAN_TIMBER
      vec2 woodUV = vec2(vWorldPos.x + vWorldPos.z, vWorldPos.y);
      float fiber = texture2D(uBrushTex, woodUV * vec2(3.5, 0.42)).r;
      float tone = dot(albedo, vec3(0.3, 0.6, 0.1));
      vec3 timber = vec3(0.135, 0.105, 0.073) * (0.62 + fiber);
      albedo = mix(timber, albedo, 0.12 + 0.82 * smoothstep(0.42, 0.64, tone));
    #endif

    /* Painting substrate colour-temperature unification (strict Yuan monochrome for Fuchun & warm Song silk-ink for Zaochun!) */
    if (abs(uThemeId - 2.0) < 0.2 && uIsLantern < 0.5) {
      float l = max(dot(albedo, vec3(0.34, 0.46, 0.20)), uAlphaCutout > 0.5 ? 0.12 : 0.05);
      // Break up smooth pine canopy discs into Song ink needle-dapple brushwork (kills flat blue-gray paper discs!)
      float isCoolFoliage = smoothstep(0.015, 0.085, albedo.b - albedo.r * 0.85) + smoothstep(0.015, 0.085, albedo.g - albedo.r * 0.92);
      float stipple1 = heroNoiseH(vWorldPos.xz * 7.8 + vWorldPos.y * 5.2);
      float stipple2 = heroNoiseH(vWorldPos.xy * 18.5 - vWorldPos.z * 11.3);
      float needleDapple = mix(1.0, 0.56 + 0.62 * (stipple1 * 0.60 + stipple2 * 0.40), clamp(isCoolFoliage, 0.0, 1.0));
      float lAdj = l * mix(1.0, 0.72 * needleDapple, clamp(isCoolFoliage, 0.0, 1.0));
      vec3 sepiaInk = vec3(lAdj * 1.06, lAdj * 0.93, lAdj * 0.68);
      albedo = mix(albedo, sepiaInk, 0.97);
    } else if (abs(uThemeId - 0.0) < 0.2 && uIsLantern < 0.5) {
      albedo = mix(albedo, albedo * vec3(0.88, 0.94, 0.84)
                         + vec3(0.032, 0.030, 0.015), 0.24);
    } else if (abs(uThemeId - 1.0) < 0.2 && uIsLantern < 0.5) {
      float l = dot(albedo, vec3(0.32, 0.52, 0.16));
      vec3 xuanInk = vec3(l * 1.05, l * 0.99, l * 0.86);
      albedo = mix(albedo, xuanInk, 0.96);
    }

    /* Waterline pigment absorption on bridge piers, hulls and stone banks */
    if (uIsLantern < 0.5 && uIsFigure < 0.5 &&
        vWorldPos.y < 0.16 && vWorldPos.y > -0.6) {
      float wetBase = 1.0 - smoothstep(-0.05, 0.16, vWorldPos.y);
      albedo *= mix(1.0, 0.74, wetBase * 0.65);
    }

    /* v17 R1B-2: stronger near-field relief for tiles, cedar, stone and boats */
    vec3 N = geoN;
    if (uHasNormalMap > 0.5 && uAlphaCutout < 0.5) {
      vec3 mapN = texture2D(uNormalMap, vUv).xyz * 2.0 - 1.0;
      if (uIsFigure > 0.5) {
        N = perturbNormal(vWorldPos, geoN, vUv, mapN, 0.95);
      } else {
        N = perturbNormal(vWorldPos, geoN, vUv, mapN, mix(1.05, 1.38, nearHero));
      }
    }

    /* Dual-scale world-anchored silk weave and fine Xuan-paper fibres */
    vec2 weaveUV = vWorldPos.xy * 0.45 + vWorldPos.zy * 0.35;
    float weave = texture2D(uBrushTex, weaveUV).r;
    float grainMod = mix(1.0 - uPaperGain * 0.52,
                         1.0 + uPaperGain * 0.32, weave);
    float silkFine = 0.5;
    float paperDetail = 0.0;

    if (uIsFigure < 0.5 && uIsLantern < 0.5) {
      vec2 silkUV = vec2(
        vWorldPos.x * 3.72 - vWorldPos.z * 2.18 + vWorldPos.y * 0.83,
        vWorldPos.y * 5.26 + vWorldPos.z * 1.61 + vWorldPos.x * 0.67
      );
      silkFine = texture2D(uBrushTex, silkUV + vec2(0.173, 0.619)).r;
      float coarseFiber = (weave - 0.5) * 0.84;
      float fineFiber = (silkFine - 0.5) * mix(0.10, 0.54, nearHero);
      paperDetail = coarseFiber + fineFiber;
      grainMod = clamp(1.0 + uPaperGain * (paperDetail - 0.055), 0.72, 1.22);
    }

    /* Directional volume lighting: deep eaves, sheltered undersides,
       restrained sky fill and preserved warm reflected river light. */
    float ndotl = dot(N, L);
    float halfLam = clamp(ndotl * 0.45 + 0.62, 0.0, 1.0);
    float skyFill = clamp(N.y * 0.28 + 0.76, 0.45, 1.0);

    float hShadow = (uIsLantern < 0.5 && (uIsFigure < 0.5 || uThemeId < 0.5))
      ? sampleSunShadowH(vWorldPos, geoN, L)
        * smoothstep(0.14, 0.38, L.y)
        * (1.0 - smoothstep(1.2, 2.2, uLanternBoost))
      : 0.0;

    float underShade = 0.0;
    float shadeWeight = 0.0;
    float dayVis = clamp(dot(uPaintGrade, vec3(0.33)), 0.25, 1.0);
    vec3 lit;

    if (uIsFigure > 0.5 || uIsLantern > 0.5) {
      /* Preserve original figure and lantern lighting response */
      lit = albedo * (uAmbientColor * skyFill * 0.54
                    + uSunColor * halfLam * 0.68 * mix(1.0, 0.52, hShadow))
                    * uPaintGrade;
      lit *= grainMod;
    } else {
      float downFacing = smoothstep(0.0, 0.88, max(-N.y, 0.0));
      float geoUnder = smoothstep(0.0, 0.92, max(-geoN.y, 0.0));
      underShade = mix(downFacing, geoUnder, 0.58);

      float upFacing = smoothstep(-0.18, 0.92, N.y);
      float backFacing = 1.0 - smoothstep(-0.62, 0.32, ndotl);
      float sunFacing = max(ndotl, 0.0);

      skyFill = clamp(0.57 + N.y * 0.40, 0.19, 0.98);
      skyFill *= 1.0 - 0.32 * underShade;
      skyFill *= 1.0 - 0.12 * backFacing;

      float wrapLight = smoothstep(-0.46, 0.84, ndotl);
      halfLam = clamp(0.095 + 0.38 * wrapLight + 0.525 * sunFacing, 0.0, 1.0);
      halfLam *= 1.0 - 0.48 * underShade;

      float directVis = mix(1.0, 0.23, hShadow);
      float ambientVis = 1.0 - 0.19 * hShadow;
      float cavity = clamp(0.52 * underShade + 0.23 * backFacing
                         + 0.25 * hShadow, 0.0, 1.0);
      shadeWeight = cavity;

      vec3 skyLight = uAmbientColor * skyFill * 0.60 * ambientVis;
      vec3 sunLight = uSunColor * halfLam * 0.79 * directVis;
      vec3 softSky = uAmbientColor * (0.055 + 0.045 * upFacing)
                   * (1.0 - 0.52 * underShade);

      lit = albedo * (skyLight + sunLight + softSky) * uPaintGrade;

      /* Layered ink pooling beneath roofs and between structural beams (warm sepia for Fuchun/Zaochun) */
      vec3 shadowTint = (uThemeId > 0.5) ? vec3(0.84, 0.79, 0.69) : vec3(0.78, 0.83, 0.87);
      vec3 shadowInk = mix(vec3(1.0), shadowTint, cavity * 0.78);
      lit *= shadowInk;
      lit *= 1.0 - 0.16 * underShade;
      lit *= grainMod;

      float pigmentPool = max(-paperDetail, 0.0) * uPaperGain;
      lit *= 1.0 - clamp(pigmentPool * (0.13 + 0.24 * cavity), 0.0, 0.14);

      /* Preserve delicate chromatic separation in the deepest ink */
      vec3 deepInk = uInkColor * uPaintGrade * (0.32 + 0.18 * dayVis);
      lit = mix(lit, min(lit, deepInk), cavity * 0.12);
    }

    /* Roughness-driven sheen: glazed roof tile, wet stone, brass and timber */
    if (uAlphaCutout < 0.5 && uIsLantern < 0.5) {
      vec3 H = normalize(L + V);
      float rClamped = clamp(uRoughness, 0.18, 1.0);
      float shininess = mix(64.0, 14.0, rClamped);
      float specAmt = mix(0.36, 0.05, rClamped) + 0.16 * uWet;
      float specTile = pow(max(dot(N, H), 0.0), shininess)
                     * smoothstep(-0.05, 0.65, ndotl);
      float rimLight = pow(1.0 - clamp(abs(dot(N, V)), 0.0, 1.0), 3.0)
                     * max(N.y * 0.6 + 0.4, 0.0);
      float riverBounce = clamp(-N.y, 0.0, 1.0)
                        * exp(-max(vWorldPos.y, 0.0) * 0.35);

      if (uIsFigure > 0.5) {
        lit += uSunColor * specTile * specAmt * dayVis;
        lit += uAmbientColor * rimLight * 0.14 * dayVis;
        if (abs(uThemeId - 0.0) < 0.2) {
          lit += albedo * vec3(0.24, 0.44, 0.36) * riverBounce * 0.22 * dayVis;
        }
      } else {
        float specVis = (1.0 - 0.88 * hShadow) * (1.0 - 0.82 * underShade);
        float silkSheen = 1.0 + (silkFine - 0.5) * 0.12 * nearHero;
        lit += uSunColor * specTile * specAmt * specVis * silkSheen * dayVis;
        lit += uAmbientColor * rimLight * 0.085 * dayVis
             * (1.0 - 0.64 * shadeWeight);

        /* Warm secondary bounce near water, fading rapidly under high eaves */
        float lowWall = (1.0 - smoothstep(0.0, 2.8, max(vWorldPos.y, 0.0)))
                      * (1.0 - abs(geoN.y));
        vec3 bounceTint = vec3(0.48, 0.39, 0.26);
        if (abs(uThemeId - 0.0) < 0.2) {
          bounceTint = mix(bounceTint, vec3(0.32, 0.43, 0.34), 0.34);
        }
        lit += albedo * bounceTint * (riverBounce * 0.24 + lowWall * 0.065)
             * dayVis * (1.0 - 0.24 * hShadow);
      }
    }

    if (uAlphaCutout > 0.5) {
      if (uIsFigure > 0.5) {
        /* Authentic 2.5D Northern Song Gongbi figure:
           gentle cylindrical volume shading and warm silk response */
        float cylShd = mix(0.84, 1.08, clamp(halfLam, 0.0, 1.0));
        float volCurve = mix(0.90, 1.04, clamp(abs(dot(geoN, V)), 0.0, 1.0));
        vec3 silk = albedo * uPaintGrade * cylShd * volCurve;
        if (uThemeId < 0.5) {
          silk = mix(silk, lit, 0.36) * (1.0 - 0.18 * hShadow);
          silk *= mix(0.74, 1.0, smoothstep(0.0, 0.22, vUv.y));
          silk = mix(uInkColor, silk, smoothstep(0.10, 0.62, alpha));
        }
        lit = silk;
        float nightLan = smoothstep(0.45, 2.2, uLanternBoost);
        lit += albedo * vec3(1.0, 0.74, 0.38) * nightLan * 0.24;
      } else {
        /* v17 R1B-3: layered canopy mass, needle clusters, bamboo,
           willow leaves and translucent reed plumes */
        vec2 crownUV = vec2(
          vWorldPos.x + 0.43 * vWorldPos.z + 0.21 * vWorldPos.y,
          vWorldPos.z - 0.36 * vWorldPos.x + 0.72 * vWorldPos.y
        );
        float crownMass = heroNoiseH(crownUV * 0.86 + vec2(3.17, 8.43));
        float leafCluster = heroNoiseH(crownUV * 3.75 + vec2(7.21, 1.83));
        float leafNoise = mix(crownMass, leafCluster, 0.34);
        leafNoise += (silkFine - 0.5) * 0.12 * nearHero;
        leafNoise = clamp(leafNoise, 0.0, 1.0);

        float leafUp = smoothstep(-0.42, 0.88, geoN.y);
        float leafDown = smoothstep(0.0, 0.86, -geoN.y);
        float leafSun = smoothstep(-0.36, 0.91, ndotl);
        float leafBack = 1.0 - smoothstep(-0.78, 0.23, ndotl);
        float leafCore = smoothstep(0.42, 0.96, alpha);

        /* Correlated world-space tonal masses avoid uniformly lit cards */
        float crownExposure = 0.34 * leafUp + 0.37 * leafSun
                            + 0.29 * leafNoise;
        crownExposure += (crownMass - 0.5) * 0.18;
        crownExposure = smoothstep(0.09, 0.94, crownExposure);

        float crownCavity = 0.30 * leafDown + 0.24 * leafBack
                          + 0.25 * (1.0 - crownMass)
                          + 0.12 * (1.0 - leafCluster)
                          + 0.09 * leafCore;
        crownCavity = clamp(crownCavity + 0.34 * hShadow, 0.0, 1.0);

        vec3 leafAlb = albedo;

        /* Autumn maple pigments follow coherent branches rather than UV seams */
        if (uSeasonAutumn > 0.01 && abs(uThemeId - 0.0) < 0.2) {
          float autMix = smoothstep(0.01, 0.12, leafAlb.g - leafAlb.r * 0.78)
                       * uSeasonAutumn;
          float mapleVar = clamp(crownMass * 0.68 + leafCluster * 0.32, 0.0, 1.0);
          vec3 maple = mix(vec3(0.76, 0.46, 0.18),
                           vec3(0.74, 0.24, 0.14), mapleVar);
          leafAlb = mix(leafAlb, maple, autMix * 0.68);
        }

        float crownLight = mix(0.57, 1.13, crownExposure);
        crownLight *= 1.0 - 0.30 * crownCavity;
        crownLight *= 1.0 - 0.30 * hShadow;

        vec3 leafShadeTint = mix(vec3(1.0), vec3(0.72, 0.82, 0.79),
                                 crownCavity * 0.72);
        vec3 leafLightTint = mix(vec3(1.0), vec3(1.075, 1.045, 0.94),
                                 leafSun * leafUp * 0.72);
        vec3 leafBase = leafAlb * uPaintGrade * crownLight
                      * leafShadeTint * leafLightTint;
        vec3 leafSky = leafAlb * uAmbientColor
                     * (0.055 + 0.085 * leafUp)
                     * (1.0 - 0.55 * crownCavity);
        lit = leafBase + leafSky * uPaintGrade;

        /* Sunlit tips and clustered needle highlights */
        float tipLight = leafSun * leafUp * (1.0 - hShadow)
                       * smoothstep(0.38, 0.91, leafNoise);
        lit += leafAlb * uSunColor * vec3(1.0, 0.96, 0.80)
             * tipLight * 0.16 * dayVis;

        /* Soft transmitted light through thin leaves, never white specular */
        float sunBehind = pow(clamp(dot(-V, L), 0.0, 1.0), 3.0);
        float thinLeaf = 1.0 - smoothstep(0.40, 0.96, alpha);
        float transmission = sunBehind * (0.18 + 0.12 * thinLeaf)
                           * (0.58 + 0.42 * leafBack)
                           * (1.0 - 0.74 * hShadow)
                           * (1.0 - 0.35 * crownCavity);
        vec3 transmitted = leafAlb * vec3(1.12, 1.04, 0.76);
        lit += transmitted * uSunColor * transmission * dayVis;

        /* Fine ink broken by silk fibres, with restrained distance response */
        float leafGrain = 1.0 + uPaperGain * (
          (weave - 0.5) * 0.42
          + (silkFine - 0.5) * 0.29 * nearHero
        );
        lit *= clamp(leafGrain, 0.85, 1.14);

        /* Soft pigment edge over the original 0.24..0.52 alpha transition.
           Keep coverage opaque for Canvas2D postcard compositing. */
        float leafEdge = 1.0 - smoothstep(0.24, 0.52, alpha);
        float edgeStrength = leafEdge * mix(0.20, 0.34, nearHero)
                           * (0.88 + 0.12 * leafCluster)
                           * (0.82 + 0.18 * clamp(uInkOutline, 0.0, 1.0));
        vec3 edgeInk = mix(lit * vec3(0.63, 0.70, 0.67),
                           uInkColor * uPaintGrade, 0.32);
        lit = mix(lit, edgeInk, edgeStrength);
      }
    }

    /* G3: warm multi-point local lantern illumination onto Song bridge,
       pavilion timber, foliage and nearby scholars at dusk/night */
    if (uIsLantern < 0.5 && uLanternBoost > 0.40 && abs(uThemeId - 0.0) < 0.2) {
      float nW = smoothstep(0.40, 2.20, uLanternBoost);
      float dC = length(vWorldPos - vec3(-5.50, 1.45, -15.00));
      float dW = length(vWorldPos - vec3(-8.35, 1.25, -14.92));
      float dE = length(vWorldPos - vec3(-2.65, 1.25, -15.08));
      float dP = length(vWorldPos - vec3(-27.15, 0.95, -10.65));
      float localLan =
        exp(-dC * dC * 0.14) * 0.42 +
        exp(-dW * dW * 0.18) * 0.30 +
        exp(-dE * dE * 0.18) * 0.30 +
        exp(-dP * dP * 0.16) * 0.32;
      lit += albedo * vec3(1.0, 0.68, 0.28) * localLan * nW;
    }

    /* Rain-darkened pigment and wet-surface contrast */
    lit = mix(lit, lit * (0.76 + 0.36 * lit), uWet * 0.42);

    if (uAlphaCutout < 0.5 && uIsLantern < 0.5) {
      float ndotv = clamp(abs(dot(geoN, V)), 0.0, 1.0);
      float rim = pow(1.0 - ndotv, 2.8);
      /* Distance-adaptive calligraphic ink rim: Tie-Xian-Miao */
      float closeSoft = uIsFigure > 0.5 ? 0.72
                      : mix(0.56, 1.0, smoothstep(1.5, 6.5, vViewDist));
      float inkEdge = smoothstep(0.42, 0.90, rim) * uInkOutline * closeSoft;
      lit = mix(lit, uInkColor, clamp(inkEdge, 0.0, 0.48));
    }

    /* Snow accumulation preserves upward surfaces and fine foliage masks */
    if (uSnow > 0.01 && uIsLantern < 0.5) {
      float sMask = smoothstep(0.54 - uSnow * 0.24, 0.86,
                               N.y + weave * 0.24 * uSnow);
      if (uAlphaCutout > 0.5) sMask *= 0.48;
      vec3 snowCol = mix(vec3(0.88, 0.89, 0.91), uSunColor * 0.95, 0.25);
      lit = mix(lit, snowCol, sMask * uSnow * 0.86);
    }

    /* Lantern silk, bamboo ribs and nocturnal emission */
    if (uIsLantern > 0.5) {
      float flicker = 0.92 + 0.08 * sin(uTime * 3.1 + vWorldPos.x * 2.0 + vWorldPos.z);
      float nightW = smoothstep(0.22, 1.15, uLanternBoost);
      vec3 daySilk = vec3(0.22, 0.14, 0.07) * uPaintGrade;
      vec3 nightGlow = max(uEmissive, vec3(1.0, 0.68, 0.24))
                     * (0.95 + uLanternBoost * 1.05) * flicker;
      lit = mix(daySilk, nightGlow, nightW);

      if (uThemeId < 0.5) {
        float facing = abs(dot(geoN, V));
        float ribs = 0.5 + 0.5 * cos(vWorldPos.y * 190.0);
        float close = 1.0 - smoothstep(1.6, 4.0, vViewDist);
        vec3 paper = mix(vec3(0.54, 0.17, 0.055) * uPaintGrade,
                         vec3(1.15, 0.56, 0.14) * flicker, nightW);
        lit = mix(lit, paper * (0.62 + 0.38 * facing)
                     * (1.0 - 0.22 * ribs), close);
      }
    } else if (uIsWindow > 0.5 && uLanternBoost > 0.45 && abs(N.y) < 0.45) {
      /* Q3: warm glowing Song timber-lattice cottage and manor windows */
      float nWinW = smoothstep(0.45, 2.0, uLanternBoost);
      vec2 wCell = fract(vec2((vWorldPos.x + vWorldPos.z) * 1.45,
                              vWorldPos.y * 2.15));
      float pane = smoothstep(0.18, 0.28, wCell.x)
                 * (1.0 - smoothstep(0.72, 0.82, wCell.x))
                 * smoothstep(0.22, 0.34, wCell.y)
                 * (1.0 - smoothstep(0.64, 0.76, wCell.y));
      float hBand = smoothstep(0.35, 0.75, vWorldPos.y)
                  * (1.0 - smoothstep(3.8, 5.8, vWorldPos.y));
      float rndOn = step(0.42, fract(sin(
        floor((vWorldPos.x + vWorldPos.z) * 1.45) * 37.2
        + floor(vWorldPos.y * 2.15) * 17.9
      ) * 43758.5));
      float warmWin = pane * hBand * rndOn * nWinW
                    * (0.88 + 0.12 * sin(uTime * 2.3 + vWorldPos.x));
      lit += vec3(1.15, 0.72, 0.28) * warmWin * 0.95;
    }

    /* v17 R1B-4: retain dense architectural and foliage pigments to 26 m.
       Apply distant ink grading before atmospheric scattering. */
    float distFog = 1.0 - exp(-max(vViewDist - 26.0, 0.0)
                              * uFogDensity * (0.58 + 0.55 * uMistStrength));
    float totalFog = clamp(distFog, 0.0, 0.75);
    if (uIsLantern > 0.5) totalFog *= 0.28;

    vec3 col = lit;
    if (uThemeId < 0.5 && uIsLantern < 0.5) {
      float ink = smoothstep(26.0, 46.0, vViewDist)
                * (1.0 - smoothstep(0.2, 0.9, uLanternBoost));
      col = mix(col, lit * vec3(0.62, 0.64, 0.67), ink * 0.82);
    }
    col = mix(col, uFogColor, totalFog);

    /* Blueprint mode */
    if (uBlueprint > 0.01 && (uAlphaCutout < 0.5 || uIsFigure > 0.5)) {
      float ndotv = clamp(abs(dot(geoN, V)), 0.0, 1.0);
      float rim = pow(1.0 - ndotv, 2.2);
      vec3 bp = mix(vec3(0.93, 0.89, 0.82), vec3(0.70, 0.30, 0.20), 0.24);
      bp = mix(bp, vec3(0.13, 0.16, 0.15), smoothstep(0.28, 0.76, rim) * 0.88);
      col = mix(col, bp, uBlueprint * 0.88);
    }

    /* Opaque / alpha-cutout foliage retains alpha=1.0 to prevent cream-paper
       bleed during Canvas2D postcard capture. Gongbi figure alpha is original. */
    gl_FragColor = vec4(col, uIsFigure > 0.5 ? alpha : 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

/* ================= 3. SKY DOME, REFLECTIVE WATER, WATERFALL & PARTICLES ================= */
const SKY_VERT = /* glsl */`
  varying vec3 vDir;
  void main() { vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;

const SCROLL_BACKGROUND = SCROLL_BACKGROUND_13;
const SKY_FRAG = /* glsl */`
  varying vec3 vDir;
  uniform vec3 uSkyTop; uniform vec3 uSkyMid; uniform vec3 uSkyBot;
  uniform vec3 uFogColor; uniform vec3 uSunDir; uniform vec3 uSunDisc;
  uniform vec3 uPaintGrade; uniform float uTime; uniform float uThemeId;
  uniform float uMistStrength; uniform float uLanternBoost; uniform float uLightning;
  uniform sampler2D uBrushTex;
  ${SCROLL_BACKGROUND}

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float skyNoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x),
      mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0)), f.x),
      f.y
    );
  }

  /* Circular direction-domain sampling keeps all mountain layers continuous at 360 degrees. */
  float ridgeFBM(vec2 p) {
    mat2 rot = mat2(0.798636, 0.601815, -0.601815, 0.798636);
    float sum = 0.0;
    float amp = 0.535;
    for (int i = 0; i < 5; i++) {
      float brush = texture2D(uBrushTex, p * 0.137 + vec2(0.173, 0.419)).r;
      float n = mix(skyNoise(p), brush, 0.32);
      sum += n * amp;
      p = rot * p * 2.073 + vec2(3.713, 5.197);
      amp *= 0.485;
    }
    return clamp((sum - 0.493) * 1.72 + 0.50, 0.0, 1.0);
  }

  float skyRidge(vec2 circle, float layer, float theme) {
    vec2 seed = vec2(7.31 + layer * 13.17, 4.83 + layer * 8.49);
    float breadth = 2.36 + layer * 0.88;
    if (theme > 0.5 && theme < 1.5) breadth *= 0.76;
    if (theme >= 1.5) breadth *= 1.23;

    vec2 q = circle * breadth + seed;
    float broad = skyNoise(q * 0.69 + vec2(1.83, 3.71));
    float twist = texture2D(uBrushTex, q * 0.093 + vec2(0.17, 0.63)).r;
    q += vec2(broad - 0.5, twist - 0.5) * 0.74;
    float n = ridgeFBM(q);
    float profile = clamp(n * 0.81 + broad * 0.19, 0.0, 1.0);

    if (theme < 0.5) {
      float high = 0.146 - layer * 0.037;
      float low = 0.043 - layer * 0.014;
      return mix(low, high, pow(profile, 1.16));
    }
    if (theme < 1.5) {
      float high = 0.135 - layer * 0.036;
      float low = 0.038 - layer * 0.013;
      float brow = smoothstep(0.04, 0.97, profile);
      return mix(low, high, mix(profile, brow, 0.44));
    }

    float high = 0.288 - layer * 0.055;
    float low = 0.101 - layer * 0.035;
    float crest = 1.0 - abs(2.0 * n - 1.0);
    float massif = clamp(profile * 1.13 + crest * 0.12 - 0.075, 0.0, 1.0);
    return mix(low, high, pow(massif, 1.18));
  }

  /* Wash, broken ink edges, atmospheric separation and dry-brush mountain folds. */
  vec3 paintSkyRange(
    vec3 under, vec2 circle, float h, float ridge, float layer,
    float dayVis, float nightW, float mist, float sunSide
  ) {
    float t = layer * 0.5;
    float rel = clamp(h / max(ridge, 0.006), 0.0, 1.0);
    vec2 seed = vec2(0.273, 0.671) + layer * vec2(0.317, 0.193);
    vec2 field = circle * (1.08 + layer * 0.43) + seed;
    float wash = texture2D(uBrushTex, field + vec2(h * 0.67, h * 2.81)).r;
    float broken = texture2D(uBrushTex, field * 3.81 + vec2(h * 2.4, h * 10.2)).r;
    float folds = texture2D(uBrushTex, field * 1.93 + vec2(h * 0.48, h * 5.62)).r;

    float softness = mix(0.0082, 0.0032, t);
    if (uThemeId >= 1.5) softness *= 1.28;
    if (uThemeId >= 0.5 && uThemeId < 1.5) softness *= 0.82;
    softness *= 0.82 + 0.42 * mist;

    float edge = ridge + (broken - 0.5) * softness * 0.72;
    float silhouette = 1.0 - smoothstep(edge - softness, edge + softness, h);
    float foot = smoothstep(-0.012, ridge * 0.47 + 0.008, h);
    float waist = 1.0 - smoothstep(0.08, 0.29, abs(rel - 0.38 - (wash - 0.5) * 0.24));
    float rim = 1.0 - smoothstep(softness * 0.18, softness * 1.85, abs(h - edge));
    float pigment = clamp(0.52 + (wash - 0.5) * 0.69 + (folds - 0.5) * 0.38, 0.0, 1.0);

    vec3 ink;
    float opacity;
    float dry = smoothstep(0.49, 0.79, broken * 0.63 + folds * 0.37);

    if (uThemeId < 0.5) {
      vec3 farInk = mix(vec3(0.285, 0.432, 0.512), vec3(0.355, 0.510, 0.544), pigment);
      vec3 midInk = mix(vec3(0.245, 0.412, 0.405), vec3(0.405, 0.532, 0.437), pigment);
      vec3 nearInk = mix(vec3(0.218, 0.365, 0.354), vec3(0.425, 0.451, 0.321), pigment);
      ink = mix(farInk, midInk, min(layer, 1.0));
      ink = mix(ink, nearInk, max(layer - 1.0, 0.0));
      ink *= 0.94 + 0.09 * rel + 0.045 * sunSide;
      ink *= 1.0 - dry * t * 0.058;
      opacity = mix(0.46, 0.68, t);
    } else if (uThemeId < 1.5) {
      vec3 paperInk = mix(vec3(0.510, 0.485, 0.412), vec3(0.285, 0.302, 0.268), t);
      ink = mix(paperInk, vec3(0.585, 0.557, 0.478), pigment * 0.31);
      ink *= 1.0 - dry * (0.025 + 0.105 * t) * smoothstep(0.12, 0.78, rel);
      ink *= 0.975 + 0.048 * sunSide;
      opacity = mix(0.32, 0.57, t);
      opacity *= 0.90 + 0.15 * wash;
    } else {
      vec3 farInk = vec3(0.475, 0.453, 0.366);
      vec3 nearInk = vec3(0.249, 0.284, 0.240);
      ink = mix(farInk, nearInk, t);
      ink = mix(ink, vec3(0.532, 0.493, 0.371), pigment * 0.33);
      float verticalFold = smoothstep(0.36, 0.77, folds * 0.72 + broken * 0.28);
      ink *= 0.94 + verticalFold * 0.105 - dry * 0.082 * t;
      ink *= 0.95 + 0.065 * sunSide + 0.035 * rel;
      opacity = mix(0.43, 0.72, t);
    }

    // Keep distant washes below the silk's luminance in linear colour space.
    if (uThemeId < 0.5) ink *= vec3(0.72, 0.49, 0.32);
    if (uThemeId >= 1.5) ink *= vec3(0.60, 0.47, 0.27);
    ink *= uPaintGrade;
    ink = mix(ink, uFogColor * vec3(0.79, 0.87, 0.95), nightW * 0.23);
    float air = clamp(0.17 + (1.0 - foot) * 0.51 + waist * (0.13 + 0.15 * mist), 0.0, 0.89);
    air *= 1.0 - 0.19 * t;
    vec3 mountain = mix(ink, uFogColor, air);
    mountain *= 1.0 - rim * (0.025 + 0.034 * t) * (0.42 + 0.58 * broken);

    float mask = silhouette * smoothstep(-0.023, 0.008, h);
    mask *= opacity * mix(0.73, 1.0, dayVis);
    mask *= (0.51 + 0.49 * foot) * (1.0 - waist * 0.13 * mist);
    return mix(under, mountain, clamp(mask, 0.0, 0.84));
  }

  /* Antique double-layer silk weave or handmade Xuan paper laid lines and fibres. */
  vec3 skySubstrate(vec3 col, vec3 d, float h, float az, float nightW) {
    float a = az * 0.15915494309 + 0.5;
    float latitude = asin(clamp(d.y, -1.0, 1.0)) * 0.31830988618;
    vec2 sheet = vec2(a, latitude);
    float poleFade = 1.0 - smoothstep(0.76, 0.98, abs(d.y));

    float patina = texture2D(uBrushTex, sheet * vec2(3.0, 1.83) + vec2(0.37, 0.14)).r;
    float mottling = texture2D(uBrushTex, sheet * vec2(7.0, 4.37) + vec2(0.64, 0.28)).r;
    float grain = texture2D(uBrushTex, sheet * vec2(23.0, 13.7) + vec2(0.23, 0.41)).r;
    float material = 0.0;

    if (uThemeId >= 0.5 && uThemeId < 1.5) {
      float laid = texture2D(uBrushTex, sheet * vec2(2.0, 24.0) + vec2(0.51, 0.17)).r;
      float bamboo = texture2D(uBrushTex, sheet * vec2(31.0, 2.5) + vec2(0.19, 0.73)).r;
      float hemp = texture2D(uBrushTex, sheet * vec2(8.0, 20.0) + vec2(0.35, 0.41)).r;
      float fibreA = smoothstep(0.57, 0.78, bamboo * 0.74 + grain * 0.26);
      float fibreB = smoothstep(0.59, 0.80, hemp * 0.72 + mottling * 0.28);
      float laidPhase = latitude * 390.0 + (patina - 0.5) * 0.64;
      float laidLine = 1.0 - smoothstep(0.035, 0.17, abs(fract(laidPhase) - 0.5));
      material = (laid - 0.5) * 0.033 + (grain - 0.5) * 0.022;
      material += (bamboo - 0.5) * 0.016 + (hemp - 0.5) * 0.012;
      material += fibreA * 0.010 - fibreB * 0.011 - laidLine * 0.006;
      col *= vec3(1.0 + material, 1.0 + material * 0.96, 1.0 + material * 0.87);
      col *= 1.0 + (patina - 0.5) * 0.025;
    } else {
      float warpA = texture2D(uBrushTex, sheet * vec2(24.0, 1.70) + vec2(0.14, 0.37)).r;
      float weftA = texture2D(uBrushTex, sheet * vec2(2.0, 19.0) + vec2(0.31, 0.59)).r;
      float warpB = texture2D(uBrushTex, sheet * vec2(43.0, 3.12) + vec2(0.63, 0.17)).r;
      float weftB = texture2D(uBrushTex, sheet * vec2(4.0, 33.0) + vec2(0.73, 0.23)).r;
      float threadX = 1.0 - smoothstep(0.10, 0.44, abs(fract(a * 960.0 + (warpA - 0.5) * 0.24) - 0.5));
      float threadY = 1.0 - smoothstep(0.10, 0.44, abs(fract(latitude * 580.0 + (weftA - 0.5) * 0.23) - 0.5));
      float crossWeave = (threadX - 0.5) * (threadY - 0.5);
      material = (warpA - 0.5) * 0.029 + (weftA - 0.5) * 0.025;
      material += (warpB - 0.5) * 0.015 + (weftB - 0.5) * 0.014;
      material += (threadX + threadY - 1.0) * 0.006 + crossWeave * 0.010;
      material += (grain - 0.5) * 0.014;
      material *= poleFade * (1.0 - nightW * 0.24);
      col *= 1.0 + material;

      float age = clamp((0.57 - patina) * 0.65 + (0.52 - mottling) * 0.35, -0.35, 0.45);
      float edgeAge = smoothstep(0.26, 0.94, abs(d.x)) * 0.48 + smoothstep(0.40, 0.98, abs(h)) * 0.52;
      float warmth = (0.016 + 0.020 * edgeAge) * (1.0 - nightW * 0.62);
      col *= vec3(1.0 + age * 0.018, 1.0 - age * 0.011, 1.0 - age * 0.041);
      col *= 1.0 - edgeAge * 0.032;
      col = mix(col, col * vec3(1.045, 1.003, 0.917), warmth * (1.0 + age));
    }
    return col;
  }

  void main() {
    vec3 d = normalize(vDir);
    vec3 L = normalize(uSunDir);
    float h = clamp(d.y, -0.18, 1.0);
    vec2 circle = d.xz / max(length(d.xz), 0.0001);
    float az = atan(d.z, d.x + 0.000001);
    float dayVis = clamp(dot(uPaintGrade, vec3(0.333333)), 0.30, 1.0);
    float nightW = smoothstep(1.35, 2.35, uLanternBoost);
    float mist = clamp(uMistStrength, 0.0, 1.65);
    float sDot = clamp(dot(d, L), 0.0, 1.0);
    float sunSide = clamp(dot(circle, L.xz) * 0.5 + 0.5, 0.0, 1.0);

    /* Seasonal sky colours are supplied by the existing engine palette. */
    vec3 col = mix(uSkyBot, uSkyMid, smoothstep(-0.045, 0.235, h));
    col = mix(col, uSkyTop, smoothstep(0.18, 0.80, h));

    float horizonBand = exp(-abs(max(h, 0.0)) * 7.35);
    float glow = pow(sDot, 5.0) * (0.20 + 0.22 * horizonBand);
    vec3 horizonLight = mix(uFogColor, uSunDisc, 0.29 + 0.065 * sunSide);
    col = mix(col, horizonLight, horizonBand * (0.30 + 0.09 * mist));
    col += uSunDisc * (glow * 0.31 + pow(sDot, 22.0) * 0.125);
    col += uSunDisc * smoothstep(0.9962, 0.9990, sDot) * 0.49 * (1.0 - 0.65 * nightW);

    /* Three independently advected atmospheric washes and long horizontal cloud ribbons. */
    float cloudCover = 0.0;
    if (h > -0.005) {
      vec2 skyPlane = d.xz / (max(h, 0.0) + 0.235);
      float drift = uTime * 0.0065;
      mat2 cloudRot = mat2(0.857167, 0.515038, -0.515038, 0.857167);

      float c1 = texture2D(uBrushTex, skyPlane * 0.125 + vec2(drift, drift * 0.32)).r;
      float c2 = texture2D(uBrushTex, cloudRot * skyPlane * 0.273 + vec2(0.37 - drift * 1.27, 0.19 + drift * 0.47)).r;
      vec2 ribbonUv = circle * 0.73 + vec2(h * 0.57, h * 3.85);
      float c3 = texture2D(uBrushTex, ribbonUv + vec2(drift * 0.54, -drift * 0.13)).r;
      float c4 = texture2D(uBrushTex, cloudRot * ribbonUv * 2.13 + vec2(0.52 - drift * 0.41, 0.34)).r;

      float field = c1 * 0.46 + c2 * 0.29 + c3 * 0.17 + c4 * 0.08;
      float highCloud = smoothstep(0.455, 0.757, field);
      highCloud *= smoothstep(0.012, 0.18, h) * (1.0 - smoothstep(0.38, 0.95, h));

      float ribbon = smoothstep(0.51, 0.79, c3 * 0.61 + c1 * 0.25 + c4 * 0.14);
      ribbon *= smoothstep(0.012, 0.105, h) * (1.0 - smoothstep(0.18, 0.56, h));

      float lowCloud = smoothstep(0.44, 0.73, c1 * 0.32 + c3 * 0.48 + c4 * 0.20);
      lowCloud *= smoothstep(0.003, 0.055, h) * (1.0 - smoothstep(0.09, 0.29, h));

      vec3 cloudLit = mix(mix(uSkyBot, uSunDisc, 0.40), uSunDisc * 1.02, pow(sDot, 3.0) * 0.61);
      vec3 cloudShade = mix(uSkyMid, uFogColor, 0.54);
      vec3 cloudCol = mix(cloudShade, cloudLit, smoothstep(0.42, 0.76, c1 * 0.64 + c2 * 0.36));
      float silverEdge = smoothstep(0.49, 0.66, field) * (1.0 - smoothstep(0.66, 0.78, field));
      cloudCol += uSunDisc * silverEdge * pow(sDot, 4.0) * 0.047;

      cloudCover = clamp((highCloud * 0.43 + ribbon * 0.23) * (0.66 + 0.32 * mist), 0.0, 0.64);
      col = mix(col, cloudCol, cloudCover);
      col = mix(col, mix(uFogColor, cloudLit, 0.22), lowCloud * (0.08 + 0.105 * mist));
    }

    /* Moon, silk halo and sparse twinkling stars behind the atmospheric veils. */
    if (nightW > 0.02 && h > 0.04) {
      float moonDisc = smoothstep(0.9974, 0.9988, sDot);
      float moonHalo = pow(sDot, 42.0) * 0.45 + pow(sDot, 10.0) * 0.13;
      col += vec3(0.94, 0.97, 1.0) * (moonDisc * 0.93 + moonHalo) * nightW * (1.0 - cloudCover * 0.58);
    }
    if (nightW > 0.02 && h > 0.08) {
      vec2 starUv = vec2((az * 0.15915494309 + 0.5) * 151.0, h * 42.0);
      vec2 cell = floor(starUv);
      vec2 f = fract(starUv) - 0.5;
      float rnd = hash21(cell);
      if (rnd > 0.968) {
        vec2 jitter = vec2(hash21(cell + 13.1), hash21(cell + 29.7)) - 0.5;
        float dist = length(f - jitter * 0.55);
        float twinkle = 0.68 + 0.32 * sin(uTime * (1.8 + rnd * 3.0) + rnd * 40.0);
        float star = (1.0 - smoothstep(0.015, 0.11, dist)) * twinkle * smoothstep(0.08, 0.34, h);
        col += vec3(0.88, 0.94, 1.0) * star * nightW * 0.65 * (1.0 - cloudCover * 0.83);
      }
    }

    /* Three non-sinusoidal, independently seeded ranges for all three paintings. */
    float ridgeLimit = 0.165;
    if (uThemeId >= 0.5 && uThemeId < 1.5) ridgeLimit = 0.150;
    if (uThemeId >= 1.5) ridgeLimit = 0.315;

    if (h < ridgeLimit && h > -0.035) {
      float farRidge = skyRidge(circle, 0.0, uThemeId);
      float midRidge = skyRidge(circle, 1.0, uThemeId);
      float nearRidge = skyRidge(circle, 2.0, uThemeId);

      col = paintSkyRange(col, circle, h, farRidge, 0.0, dayVis, nightW, mist, sunSide);
      col = paintSkyRange(col, circle, h, midRidge, 1.0, dayVis, nightW, mist, sunSide);
      col = paintSkyRange(col, circle, h, nearRidge, 2.0, dayVis, nightW, mist, sunSide);

      /* Broken horizontal mist floats between the feet rather than erasing entire mountain silhouettes. */
      float drift = uTime * 0.0018;
      float fogA = texture2D(uBrushTex, circle * 0.86 + vec2(drift, h * 7.4)).r;
      float fogB = texture2D(uBrushTex, circle * 1.73 + vec2(h * 1.8, h * 13.5 - drift * 0.38)).r;
      float mistHeight = 0.012 + (fogA - 0.5) * 0.017;
      float mistWidth = 0.027;
      if (uThemeId >= 1.5) {
        mistHeight = 0.029 + (fogA - 0.5) * 0.037;
        mistWidth = 0.051;
      }
      float floatingMist = 1.0 - smoothstep(0.0, mistWidth, abs(h - mistHeight));
      floatingMist *= smoothstep(0.26, 0.75, fogA * 0.67 + fogB * 0.33);
      vec3 mistTint = mix(uFogColor, uSkyBot, 0.19);
      col = mix(col, mistTint, floatingMist * clamp(0.125 + 0.16 * mist, 0.0, 0.40));
    }

    float footBlend = 1.0 - smoothstep(-0.034, 0.006, h);
    col = mix(col, uFogColor, footBlend * 0.92);

    /* Distant lightning remains behind the original scroll projection. */
    if (uLightning > 0.01 && h > 0.04) {
      float flash = uLightning * smoothstep(0.04, 0.45, h);
      col += vec3(0.55, 0.62, 0.72) * flash * (0.36 + 0.12 * cloudCover);
    }

    col = skySubstrate(col, d, h, az, nightW);
    col = scrollBackground(col, d, 0.82);

    gl_FragColor = vec4(col, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

const WATER_VERT = /* glsl */`
  varying vec3 vWorldPos; varying float vViewDist; varying vec4 vClipPos;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    vec4 mvPos = viewMatrix * wp;
    vViewDist = -mvPos.z;
    vClipPos = projectionMatrix * mvPos;
    gl_Position = vClipPos;
  }
`;

const WATER_FRAG = /* glsl */`
  varying vec3 vWorldPos; varying float vViewDist; varying vec4 vClipPos;
  uniform float uTime; uniform float uFlowPhase; uniform vec2 uFlowDir; uniform float uFlowSpeed;
  uniform vec4 uRipples[12]; uniform vec4 uBoatWake; uniform vec4 uBgBoatPos[3]; uniform vec4 uRiverLanterns[8];
  uniform vec3 uWaterDeep; uniform vec3 uWaterShallow;
  uniform vec3 uSkyTop; uniform vec3 uSkyMid; uniform vec3 uSkyBot;
  uniform vec3 uFogColor; uniform vec3 uSunDir; uniform vec3 uSunDisc;
  uniform vec3 uPaintGrade;
  uniform float uFogDensity; uniform float uMistStrength; uniform float uThemeId;
  uniform float uLanternBoost; uniform float uBlueprint;
  uniform sampler2D uBrushTex;
  ${SCROLL_BACKGROUND}
  uniform sampler2D uHeightMap;
  uniform vec4 uHeightBounds;
  uniform float uHasHeightMap;
  uniform sampler2D uPlanarRefl;
  uniform float uHasPlanarRefl;
  uniform sampler2D uSunShadowMap;
  uniform mat4 uSunShadowMatrix;
  uniform float uHasSunShadow;

  float decodeSunDepthW(vec4 c) {
    return dot(c, vec4(1.0, 1.0 / 255.0, 1.0 / 65025.0, 1.0 / 16581375.0));
  }

  float sampleSunShadowW(vec3 wp) {
    if (uHasSunShadow < 0.5) return 0.0;
    vec4 sp = uSunShadowMatrix * vec4(wp, 1.0);
    vec3 sc = sp.xyz / max(sp.w, 0.0001) * 0.5 + 0.5;
    if (sc.x <= 0.01 || sc.x >= 0.99 || sc.y <= 0.01 || sc.y >= 0.99 || sc.z >= 0.995) return 0.0;
    float edge = smoothstep(0.01, 0.09, sc.x) * (1.0 - smoothstep(0.91, 0.99, sc.x))
               * smoothstep(0.01, 0.09, sc.y) * (1.0 - smoothstep(0.91, 0.99, sc.y));
    float d = sc.z - 0.0022;
    float tx = 1.5 / 1024.0;
    float s = 0.0;
    s += step(decodeSunDepthW(texture2D(uSunShadowMap, sc.xy + vec2(-tx, -tx))), d);
    s += step(decodeSunDepthW(texture2D(uSunShadowMap, sc.xy + vec2( tx, -tx))), d);
    s += step(decodeSunDepthW(texture2D(uSunShadowMap, sc.xy + vec2(-tx,  tx))), d);
    s += step(decodeSunDepthW(texture2D(uSunShadowMap, sc.xy + vec2( tx,  tx))), d);
    return s * 0.25 * edge;
  }

  float waterHash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float waterLuma(vec3 c) {
    return dot(c, vec3(0.2126, 0.7152, 0.0722));
  }

  float waterShadow(vec2 p, vec2 center, vec2 radius, float density) {
    vec2 q = (p - center) / radius;
    return exp(-dot(q, q) * density);
  }

  /* Hue-preserving soft shoulder for concentrated glints before LinearToneMapping. */
  vec3 waterShoulder(vec3 c, float threshold, float range) {
    c = max(c, vec3(0.0));
    float peak = max(c.r, max(c.g, c.b));
    float excess = max(peak - threshold, 0.0);
    float compressed = min(peak, threshold) + excess / (1.0 + excess / range);
    return c * (compressed / max(peak, 0.00001));
  }

  /* Cross-propagating capillary waves with analytical world-space gradients. */
  vec3 evalWave(vec2 p, vec2 fDir, vec2 fPerp, float phase) {
    float along = dot(p, fDir);
    float across = dot(p, fPerp);

    float a1 = along * 1.45 + across * 0.42 - phase * 1.35;
    float a2 = along * 2.65 - across * 1.15 - phase * 1.85;
    float a3 = along * 4.80 + across * 2.40 - phase * 2.45;
    float a4 = across * 3.50 - along * 1.10 + phase * 0.95;

    float h = sin(a1) * 0.34 + sin(a2) * 0.24 + sin(a3) * 0.14 + sin(a4) * 0.18;
    float dAlong = cos(a1) * 1.45 * 0.34 + cos(a2) * 2.65 * 0.24
                 + cos(a3) * 4.80 * 0.14 - cos(a4) * 1.10 * 0.18;
    float dAcross = cos(a1) * 0.42 * 0.34 - cos(a2) * 1.15 * 0.24
                  + cos(a3) * 2.40 * 0.14 + cos(a4) * 3.50 * 0.18;
    return vec3(fDir * dAlong + fPerp * dAcross, h);
  }

  vec3 sampleSkyEnv(vec3 dir, vec3 sunDir) {
    float h = clamp(dir.y, 0.0, 1.0);
    vec3 sky = mix(uSkyBot, uSkyMid, smoothstep(0.0, 0.24, h));
    sky = mix(sky, uSkyTop, smoothstep(0.20, 0.78, h));
    float sDot = clamp(dot(dir, sunDir), 0.0, 1.0);
    sky += uSunDisc * pow(sDot, 10.0) * 0.23;
    return sky;
  }

  /* Fuchun: broken horizontal ink strokes, irregular spacing and differentiated wet edges. */
  vec3 fuchunStrokes(vec2 p, float phase, float nearDetail, float microDetail, float brush) {
    vec2 q = p;
    q.y += (texture2D(uBrushTex, p * vec2(0.028, 0.074)).r - 0.5) * 0.56;
    q.y += (texture2D(uBrushTex, p * vec2(0.092, 0.155) + vec2(0.27, 0.43)).r - 0.5) * 0.17;
    q.y -= phase * 0.052;

    float wet = 0.0;
    float dry = 0.0;
    float light = 0.0;

    for (int i = 0; i < 2; i++) {
      float k = float(i);
      float spacing = 2.04 + k * 1.53;
      float y = q.y * spacing + k * 7.31;
      float row = floor(y);
      float rowSeed = waterHash(vec2(row, 17.13 + k * 9.57));
      float x = q.x * (0.255 + k * 0.185) + rowSeed * 4.73 - phase * (0.017 + k * 0.009);
      float cell = floor(x);
      vec2 id = vec2(cell + k * 13.0, row);
      float seed = waterHash(id + 3.47);
      float lengthSeed = waterHash(id + 19.73);

      float centerY = 0.36 + 0.28 * waterHash(id + 8.31);
      float bend = (brush - 0.5) * 0.09 + (fract(x) - 0.5) * (seed - 0.5) * 0.15;
      float dy = abs(fract(y) - centerY - bend);
      float dx = abs(fract(x) - 0.5);
      float halfLen = 0.19 + 0.275 * lengthSeed;
      float ends = 1.0 - smoothstep(halfLen * 0.54, halfLen, dx);
      float thickness = (0.025 + 0.026 * rowSeed) * (0.55 + 0.45 * ends);
      float line = 1.0 - smoothstep(thickness * 0.37, thickness + 0.026, dy);
      float shoulder = 1.0 - smoothstep(thickness * 0.9, thickness * 3.3 + 0.026, dy);
      float breakup = texture2D(uBrushTex, vec2(q.x * 0.27, row * 0.137 + k * 0.41)).r;
      float brushGate = smoothstep(0.24, 0.72, breakup * 0.68 + seed * 0.32);
      float visibility = mix(nearDetail, microDetail, k) * (1.0 - 0.29 * k);
      float mark = ends * brushGate * visibility;

      wet += shoulder * mark * (0.28 + 0.27 * seed);
      dry += line * mark * (0.46 + 0.54 * breakup);
      float lip = 1.0 - smoothstep(0.018, 0.064, abs(fract(y) - centerY - bend - 0.083));
      light += lip * mark * (0.25 + 0.48 * lengthSeed);
    }

    return clamp(vec3(wet, dry, light), 0.0, 1.0);
  }

  /* Fixed riverbed: irregular submerged stones, mineral rims and dark moss. */
  vec3 creekBed(vec2 p, vec2 refraction, float nearDetail, float grain) {
    vec2 q = (p + refraction) * vec2(1.83, 2.24);
    q += (texture2D(uBrushTex, p * 0.19 + vec2(0.47, 0.23)).rg - 0.5) * 0.31;

    vec2 cell = floor(q);
    vec2 f = fract(q);
    float nearest = 8.0;
    float second = 8.0;
    float stoneId = 0.0;
    vec2 stoneDelta = vec2(0.0);

    for (int j = -1; j <= 1; j++) {
      for (int i = -1; i <= 1; i++) {
        vec2 g = vec2(float(i), float(j));
        vec2 id = cell + g;
        vec2 randomPoint = vec2(waterHash(id + 1.73), waterHash(id + 7.91));
        vec2 delta = g + 0.17 + randomPoint * 0.66 - f;
        float dist = dot(delta, delta);
        if (dist < nearest) {
          second = nearest;
          nearest = dist;
          stoneId = waterHash(id + 12.37);
          stoneDelta = delta;
        } else {
          second = min(second, dist);
        }
      }
    }

    float gap = sqrt(max(second, 0.0)) - sqrt(max(nearest, 0.0));
    float pebble = smoothstep(0.022, 0.155, gap);
    float rim = smoothstep(0.026, 0.13, gap) * (1.0 - smoothstep(0.13, 0.29, gap));
    float slope = clamp(0.5 + dot(stoneDelta, vec2(-0.68, 0.81)), 0.0, 1.0);
    float mossNoise = texture2D(uBrushTex, p * 0.49 + vec2(0.71, 0.23)).r;
    float moss = smoothstep(0.45, 0.78, mossNoise * 0.61 + stoneId * 0.39);

    vec3 sediment = vec3(0.155, 0.162, 0.125);
    vec3 stone = mix(vec3(0.205, 0.223, 0.190), vec3(0.393, 0.354, 0.262), stoneId);
    stone = mix(stone, vec3(0.126, 0.193, 0.133), moss * 0.69);
    stone *= 0.80 + slope * 0.31 + (grain - 0.5) * 0.12;
    stone += vec3(0.045, 0.043, 0.031) * rim * slope;
    vec3 bed = mix(sediment, stone, pebble);
    return mix(vec3(0.238, 0.254, 0.204), bed, 0.36 + nearDetail * 0.64);
  }

  /* Elongated silk-white rapids advect along the engine's actual flow direction. */
  vec3 creekThreads(
    float along, float across, float phase, float shallowW,
    float shoreProx, float nearDetail, float microDetail, float speed
  ) {
    float travel = along - phase * 0.72;
    float bendA = texture2D(uBrushTex, vec2(along * 0.074, across * 0.122) + vec2(0.37, 0.51)).r;
    float bendB = texture2D(uBrushTex, vec2(travel * 0.156, across * 0.284) + vec2(0.17, 0.73)).r;
    float lane = across + (bendA - 0.5) * 0.69 + (bendB - 0.5) * 0.16;
    float current = texture2D(uBrushTex, vec2(travel * 0.105, lane * 0.82)).r;
    float fine = texture2D(uBrushTex, vec2(travel * 0.213, lane * 1.67) + vec2(0.41, 0.19)).r;
    float split = texture2D(uBrushTex, vec2(travel * 0.31, lane * 0.59) + vec2(0.67, 0.31)).r;

    float laneA = lane * 4.35 + (fine - 0.5) * 0.39;
    float laneB = lane * 7.23 + (current - 0.5) * 0.53 + 0.31;
    float lineA = 1.0 - smoothstep(0.014, 0.093, abs(fract(laneA) - 0.5));
    float lineB = 1.0 - smoothstep(0.012, 0.073, abs(fract(laneB) - 0.5));

    float breakA = smoothstep(0.40, 0.72, current * 0.67 + split * 0.33);
    float breakB = smoothstep(0.45, 0.76, fine * 0.73 + bendB * 0.27);
    float fast = clamp(0.47 + speed * 0.22 + shallowW * 0.31, 0.0, 1.0);
    float rapids = (lineA * breakA * 0.82 + lineB * breakB * 0.57) * fast;
    rapids *= (0.23 + 0.77 * microDetail) * (1.0 - 0.29 * shoreProx);

    float bubbles = smoothstep(0.62, 0.83, fine * 0.57 + split * 0.43);
    bubbles *= smoothstep(0.20, 0.82, shallowW) * nearDetail * fast;
    float wakeWash = smoothstep(0.45, 0.78, current * 0.59 + bendA * 0.41);
    wakeWash *= (0.35 + 0.65 * shallowW) * nearDetail;

    return clamp(vec3(rapids, bubbles, wakeWash), 0.0, 1.0);
  }

  void main() {
    vec2 p = vWorldPos.xz;
    vec3 V = normalize(cameraPosition - vWorldPos);
    vec3 L = normalize(uSunDir);
    vec2 fDir = vec2(1.0, 0.0);
    if (dot(uFlowDir, uFlowDir) > 0.000001) fDir = normalize(uFlowDir);
    vec2 fPerp = vec2(-fDir.y, fDir.x);
    float along = dot(p, fDir);
    float across = dot(p, fPerp);

    bool qianli = uThemeId < 0.5;
    bool fuchun = uThemeId >= 0.5 && uThemeId < 1.5;
    bool earlySpring = uThemeId >= 1.5;

    float nearDetail = exp(-vViewDist * 0.020);
    float microDetail = exp(-vViewDist * 0.045);
    float fineFade = 1.0 - smoothstep(19.0, 52.0, vViewDist);
    float dayVis = clamp(dot(uPaintGrade, vec3(0.333333)), 0.30, 1.0);
    float nightMoonW = smoothstep(1.35, 2.35, uLanternBoost);
    float speed = clamp(uFlowSpeed, 0.0, 2.2);

    /* Phase-integrated advection retains continuity when flow speed changes. */
    vec2 uv1 = p * 0.062 - fDir * (uFlowPhase * 0.044)
             + fPerp * sin(uTime * 0.22 + along * 0.10) * 0.016;
    vec2 uv2 = p * 0.145 - fDir * (uFlowPhase * 0.078) - fPerp * (uFlowPhase * 0.015);
    vec2 uv3 = p * 0.290 - fDir * (uFlowPhase * 0.110) + fPerp * (uFlowPhase * 0.022);
    float r1 = texture2D(uBrushTex, uv1).r;
    float r2 = texture2D(uBrushTex, uv2).r;
    float r3 = texture2D(uBrushTex, uv3).r;
    float eps = 0.014;
    float r1x = texture2D(uBrushTex, uv1 + vec2(eps, 0.0)).r - r1;
    float r1z = texture2D(uBrushTex, uv1 + vec2(0.0, eps)).r - r1;
    float r2x = texture2D(uBrushTex, uv2 + vec2(eps, 0.0)).r - r2;
    float r2z = texture2D(uBrushTex, uv2 + vec2(0.0, eps)).r - r2;
    float ripple = r1 * 0.52 + r2 * 0.34 + r3 * 0.14;
    float silkGrain = texture2D(uBrushTex, p * 0.36).r;

    vec3 wv = evalWave(p, fDir, fPerp, uFlowPhase);
    vec2 waveGrad = wv.xy * (0.048 * nearDetail + 0.014)
                  + vec2(r1x + r2x * 0.7, r1z + r2z * 0.7) * (1.85 * nearDetail + 0.45);
    if (fuchun) waveGrad *= 0.53;
    if (earlySpring) waveGrad *= 0.79;

    /* Song net-pattern crests and subtle advected current washes. */
    float flowWave = sin(across * 2.8 + sin(along * 0.38 - uFlowPhase * 1.40) * 1.6 + r1 * 3.4) * 0.5 + 0.5;
    float flowTex = texture2D(uBrushTex, vec2(along * 0.068 - uFlowPhase * 0.095, across * 0.20)).r;
    float flowStreak = smoothstep(0.74, 0.96, flowWave) * smoothstep(0.36, 0.78, flowTex) * (0.10 + 0.10 * speed);
    float songNet1 = sin(across * 4.4 + sin(along * 1.15 - uFlowPhase * 1.15) * 1.85 + r2 * 2.6) * 0.5 + 0.5;
    float songNet2 = sin(across * 4.4 - sin(along * 1.15 - uFlowPhase * 0.95) * 1.65 + r1 * 2.4 + 1.57) * 0.5 + 0.5;
    float songScalePattern = smoothstep(0.82, 0.97, max(songNet1, songNet2)) * microDetail;
    float wave1 = sin(p.y * 2.5 + p.x * 0.18 + ripple * 4.2 - uFlowPhase * 0.95) * 0.5 + 0.5;
    float wave2 = sin(p.y * 5.0 - p.x * 0.31 + r2 * 3.0 - uFlowPhase * 0.72) * 0.5 + 0.5;
    float strokeThin = smoothstep(0.78, 0.96, wave1) * 0.10
                     + smoothstep(0.85, 0.98, wave2) * 0.06 + flowStreak + songScalePattern * 0.08;
    float inkWave = smoothstep(0.86, 0.98, 1.0 - wave1) * 0.08 * nearDetail;

    /* Terrain-derived depth, shoreline absorption, ambient occlusion and breathing foam. */
    float shoreProx = 0.0;
    float shallowW = 0.0;
    float hillAO = 0.0;
    float shoreFoam = 0.0;
    float terrainValid = 0.0;

    if (uHasHeightMap > 0.5) {
      vec2 hUv = vec2(
        (p.x - uHeightBounds.x) / max(0.01, uHeightBounds.y - uHeightBounds.x),
        (p.y - uHeightBounds.z) / max(0.01, uHeightBounds.w - uHeightBounds.z)
      );
      float inH = smoothstep(0.0, 0.03, hUv.x) * (1.0 - smoothstep(0.97, 1.0, hUv.x))
                * smoothstep(0.0, 0.03, hUv.y) * (1.0 - smoothstep(0.97, 1.0, hUv.y));
      if (inH > 0.001) {
        vec4 hs = texture2D(uHeightMap, clamp(hUv, vec2(0.002), vec2(0.998)));
        float terrH = hs.r * 5.0 - 1.0;
        terrainValid = inH;
        shallowW = smoothstep(-0.92, 0.04, terrH) * inH;
        shoreProx = smoothstep(-0.46, 0.04, terrH) * inH;
        hillAO = clamp(hs.g * inH, 0.0, 1.0);

        float tideSurge = sin(uTime * 1.45 + p.x * 0.42 + p.y * 0.36) * 0.09;
        float spMod = clamp(shoreProx + tideSurge * shoreProx, 0.0, 1.0);
        float lapPhase = spMod * 16.0 - uTime * 2.35 + r1 * 4.8;
        float lapLine = smoothstep(0.56, 0.95, sin(lapPhase) * 0.5 + 0.5);
        lapLine *= spMod * (1.0 - smoothstep(0.90, 1.0, spMod));
        float edgeKiss = smoothstep(0.58, 0.96, spMod) * (0.58 + 0.42 * r2);
        float fineLace = smoothstep(0.68, 0.95, r2 * 0.65 + r3 * 0.55) * smoothstep(0.35, 0.88, spMod);
        shoreFoam = clamp((lapLine * 0.55 + edgeKiss * 0.52 + fineLace * 0.38)
                        * (0.48 + 0.52 * nearDetail), 0.0, 0.92);

        if (qianli) shoreFoam *= 0.18 + 0.42 * smoothstep(0.32, 0.76, r2);
        if (fuchun) shoreFoam *= 0.09 + 0.19 * smoothstep(0.38, 0.77, r2);
        if (earlySpring) shoreFoam *= 0.20 + 0.39 * smoothstep(0.40, 0.78, r2);

        float bankRoughness = 1.6;
        if (fuchun) bankRoughness = 0.65;
        if (earlySpring) bankRoughness = 1.22;
        waveGrad += vec2(r1x, r1z) * shoreProx * bankRoughness;
      }
    }

    /* All twelve interactive ripples: rain, oars, clicks, wading and waterfall impacts. */
    float intRipple = 0.0;
    vec2 intGrad = vec2(0.0);
    for (int i = 0; i < 12; i++) {
      vec4 rp = uRipples[i];
      if (rp.w > 0.005) {
        float age = uTime - rp.z;
        if (age > 0.0 && age < 4.5) {
          vec2 diff = p - rp.xy;
          float dist = length(diff);
          float rad = age * (1.75 + 0.28 * uFlowSpeed);
          float env = exp(-abs(dist - rad) * 1.55) * exp(-age * 0.80) * rp.w;
          float ringPhase = (dist - rad) * 8.6;
          intRipple += sin(ringPhase) * env;
          vec2 dir = diff / max(dist, 0.001);
          intGrad += dir * cos(ringPhase) * env * 0.42;
        }
      }
    }

    /* Main boat Kelvin wake with speed-dependent foam and normal perturbation. */
    float wakeFoam = 0.0;
    if (uBoatWake.w > 0.12) {
      vec2 bFwd = vec2(sin(uBoatWake.z), cos(uBoatWake.z));
      vec2 bRight = vec2(-bFwd.y, bFwd.x);
      vec2 rel = p - uBoatWake.xy;
      float back = -dot(rel, bFwd);
      float side = abs(dot(rel, bRight));
      if (back > 0.15 && back < 12.5) {
        float arm = 0.26 + back * 0.32;
        float armDist = abs(side - arm);
        float wakeEnv = exp(-armDist * 3.4) * exp(-back * 0.22) * smoothstep(0.15, 0.9, back);
        float wakeOsc = 0.58 + 0.42 * sin(back * 5.2 - uTime * 5.4 + r1 * 2.5);
        float wakeSpd = clamp(uBoatWake.w * 0.44, 0.0, 1.0);
        wakeFoam = wakeEnv * wakeOsc * wakeSpd;
        float sideSign = 1.0;
        if (dot(rel, bRight) < 0.0) sideSign = -1.0;
        intGrad += bRight * sideSign * wakeFoam * 0.48;
      }
    }

    /* Three independently moving background Song vessels. */
    if (qianli) {
      for (int i = 0; i < 3; i++) {
        vec4 bgb = uBgBoatPos[i];
        if (bgb.w > 0.1) {
          vec2 bf = vec2(sin(bgb.z), cos(bgb.z));
          vec2 br = vec2(-bf.y, bf.x);
          vec2 rel = p - bgb.xy;
          float bk = -dot(rel, bf);
          float sd = abs(dot(rel, br));
          if (bk > 0.15 && bk < 5.5) {
            float arm = 0.18 + bk * 0.28;
            float wEnv = exp(-abs(sd - arm) * 4.2) * exp(-bk * 0.45) * smoothstep(0.15, 0.75, bk);
            wakeFoam = max(wakeFoam, wEnv * 0.34);
          }
        }
      }
    }

    vec3 N = normalize(vec3(waveGrad.x + intGrad.x * 0.72, 1.0, waveGrad.y + intGrad.y * 0.72));
    float ndotv = clamp(dot(N, V), 0.02, 1.0);
    float fresnel = 0.05 + 0.95 * pow(1.0 - ndotv, 3.6);

    vec3 R_env = reflect(-V, N);
    vec3 skyRefl = sampleSkyEnv(normalize(vec3(R_env.x, max(0.01, R_env.y), R_env.z)), L);
    float skyCloud = texture2D(uBrushTex, p * 0.016 + R_env.xz * 0.42 + vec2(uTime * 0.005, 0.0)).r;
    skyRefl = mix(skyRefl, mix(skyRefl, uSunDisc, 0.28), smoothstep(0.50, 0.80, skyCloud) * 0.29 * dayVis);

    vec3 baseCol = vec3(0.0);
    vec3 paperMarks = vec3(0.0);
    vec3 creekMarks = vec3(0.0);
    float blueprintStroke = strokeThin;
    float sandWeight = 0.0;
    float creekDepth = 0.0;

    /* Qianli: clear azurite-celadon water with restrained mineral transmission. */
    if (qianli) {
      vec3 shallowTint = mix(uWaterShallow, vec3(0.625, 0.627, 0.419) * uPaintGrade, 0.29 * shoreProx);
      float depthMix = clamp(shallowW * 0.71 + ripple * 0.16, 0.0, 1.0);
      vec3 waterBody = mix(uWaterDeep, shallowTint, depthMix);
      waterBody *= vec3(0.963, 0.995, 0.988);

      float sss = pow(clamp(dot(V, -L + N * 0.45), 0.0, 1.0), 3.0);
      sss *= (0.35 + 0.65 * max(0.0, wv.z)) * dayVis;
      waterBody += vec3(0.032, 0.084, 0.064) * sss;

      float skyAmt = clamp(fresnel * 0.59, 0.065, 0.61);
      baseCol = mix(waterBody, skyRefl * vec3(0.91, 0.964, 0.976), skyAmt);
      baseCol *= 1.0 + (silkGrain - 0.5) * 0.068;
    }

    /* Fuchun: warm unpainted paper water, deep ink washes and terrain-driven ochre shoals. */
    if (fuchun) {
      paperMarks = fuchunStrokes(p, uFlowPhase, nearDetail, microDetail, r2);

      float laid = texture2D(uBrushTex, p * vec2(0.074, 0.69) + vec2(0.17, 0.43)).r;
      float fibres = texture2D(uBrushTex, p * vec2(0.57, 0.081) + vec2(0.53, 0.11)).r;
      float paperGrain = (silkGrain - 0.5) * 0.032 + (laid - 0.5) * 0.022 + (fibres - 0.5) * 0.014;

      vec3 paper = vec3(0.758, 0.696, 0.563) * uPaintGrade;
      vec3 whiteWater = mix(uWaterShallow, paper, 0.40);
      whiteWater = mix(whiteWater, uSkyBot, 0.105);
      vec3 deepWash = mix(uWaterDeep, vec3(0.322, 0.359, 0.313) * uPaintGrade, 0.27);

      float pooling = texture2D(uBrushTex, p * vec2(0.039, 0.074) + vec2(0.36, 0.71)).r;
      float deepW = clamp(0.20 + hillAO * 0.16 + (pooling - 0.5) * 0.15 - shallowW * 0.095, 0.08, 0.46);
      baseCol = mix(whiteWater, deepWash, deepW);

      float sandNoise = texture2D(uBrushTex, p * 0.172 + vec2(0.43, 0.27)).r;
      float silt = texture2D(uBrushTex, p * vec2(0.083, 0.31) + vec2(0.17, 0.61)).r;
      float shoal = smoothstep(0.18, 0.94, shallowW);
      sandWeight = clamp(shoal * (0.43 + 0.22 * sandNoise) + shoreProx * 0.085, 0.0, 0.73);
      sandWeight *= terrainValid;

      vec3 ochre = mix(vec3(0.461, 0.392, 0.267), vec3(0.715, 0.603, 0.427), sandNoise);
      ochre *= uPaintGrade * (0.945 + 0.11 * silt);
      vec3 wetSand = mix(ochre, whiteWater, 0.32 + 0.14 * (1.0 - shoreProx));
      baseCol = mix(baseCol, wetSand, sandWeight);

      float waterline = smoothstep(0.64, 0.88, shallowW) * (1.0 - smoothstep(0.88, 1.0, shallowW));
      baseCol *= 1.0 - waterline * (0.025 + 0.025 * silt) * nearDetail;
      baseCol *= 1.0 + paperGrain * (0.38 + 0.62 * nearDetail);
      baseCol = mix(baseCol, skyRefl, clamp(0.045 + fresnel * 0.20, 0.045, 0.245));
      blueprintStroke = clamp(paperMarks.y * 0.26 + paperMarks.x * 0.16 + strokeThin * 0.18, 0.0, 0.40);
    }

    /* Early Spring: cool clear creek, deep ink pools and refracted moss-stone shallows. */
    if (earlySpring) {
      float valleyWash = texture2D(uBrushTex, p * vec2(0.082, 0.053) + vec2(0.37, 0.19)).r;
      float basin = texture2D(uBrushTex, p * 0.137 + vec2(0.73, 0.23)).r;
      float depth = clamp(0.69 + hillAO * 0.19 + (valleyWash - 0.5) * 0.21
                        - shallowW * 0.74 + (basin - 0.5) * 0.085, 0.04, 1.0);
      creekDepth = depth;

      vec3 poolInk = mix(uWaterDeep, vec3(0.087, 0.154, 0.151) * uPaintGrade, 0.61);
      vec3 creekJade = mix(uWaterShallow, vec3(0.291, 0.382, 0.327) * uPaintGrade, 0.54);
      vec3 clearWater = mix(creekJade, poolInk, depth);
      clearWater *= 0.958 + 0.067 * ripple;

      float bottomW = smoothstep(0.16, 0.89, shallowW) * terrainValid;
      bottomW *= (0.67 + 0.33 * ndotv) * (0.43 + 0.57 * nearDetail);
      if (bottomW > 0.005 && vViewDist < 55.0) {
        vec2 refraction = N.xz * (0.13 + 0.15 * (1.0 - shallowW)) + intGrad * 0.047;
        vec3 stones = creekBed(p, refraction, nearDetail, silkGrain) * uPaintGrade;
        vec3 transmitted = mix(stones, creekJade, 0.26 + 0.21 * depth);
        clearWater = mix(clearWater, transmitted, bottomW * 0.74);
      }

      creekMarks = creekThreads(along, across, uFlowPhase, shallowW, shoreProx, nearDetail, microDetail, speed);
      float coolLight = smoothstep(0.45, 0.82, r1 * 0.57 + r2 * 0.43);
      clearWater += vec3(0.010, 0.025, 0.026) * coolLight * (0.30 + 0.70 * shallowW) * dayVis;
      clearWater *= 1.0 + (silkGrain - 0.5) * 0.043;

      vec3 coolSky = mix(skyRefl, skyRefl * vec3(0.84, 0.955, 1.035), 0.62);
      baseCol = mix(clearWater, coolSky, clamp(0.065 + fresnel * 0.35, 0.065, 0.415));
      blueprintStroke = clamp(creekMarks.x * 0.28 + creekMarks.y * 0.13 + strokeThin * 0.20, 0.0, 0.42);
    }

    /* Shared planar reflection projection with theme-specific optical distortion and ink absorption. */
    if (uHasPlanarRefl > 0.5) {
      vec2 ndc = vClipPos.xy / max(0.001, vClipPos.w);
      vec2 pUv = ndc * vec2(0.5, -0.5) + vec2(0.5);
      float edgeFade = smoothstep(0.0, 0.035, pUv.x) * (1.0 - smoothstep(0.965, 1.0, pUv.x))
                     * smoothstep(0.0, 0.035, pUv.y) * (1.0 - smoothstep(0.965, 1.0, pUv.y));

      vec2 distort = N.xz * vec2(0.033, 0.055) * (0.45 + 0.55 * nearDetail) + intGrad * 0.015;
      if (fuchun) {
        distort = N.xz * vec2(0.015, 0.031) * (0.59 + 0.41 * nearDetail);
        distort += vec2((r2 - 0.5) * 0.0019, (r1 - 0.5) * 0.0031) * nearDetail;
        distort += intGrad * vec2(0.009, 0.014);
      }
      if (earlySpring) {
        distort = N.xz * vec2(0.018, 0.034) * (0.55 + 0.45 * nearDetail);
        distort += vec2((flowTex - 0.5) * 0.003, (r2 - 0.5) * 0.004) * nearDetail;
        distort += intGrad * vec2(0.012, 0.017);
      }

      vec2 rUv = clamp(pUv + distort, vec2(0.004), vec2(0.996));
      vec3 mirror = texture2D(uPlanarRefl, rUv).rgb;
      float nightF = smoothstep(1.1, 2.4, uLanternBoost);

      if (qianli) {
        mirror *= mix(vec3(0.755, 0.836, 0.817), vec3(0.38, 0.46, 0.58), nightF);
        float reflection = clamp(0.155 + fresnel * mix(0.51, 0.26, nightF) + hillAO * 0.10,
                                 0.12, mix(0.625, 0.34, nightF));
        baseCol = mix(baseCol, mirror, reflection * edgeFade);
      } else {
        vec2 softOffset = vec2(0.0008, 0.0016) * (0.56 + 0.44 * nearDetail);
        if (earlySpring) softOffset *= 0.76;
        vec3 mirrorA = texture2D(uPlanarRefl, clamp(rUv + softOffset, vec2(0.004), vec2(0.996))).rgb;
        vec3 mirrorB = texture2D(uPlanarRefl, clamp(rUv - softOffset, vec2(0.004), vec2(0.996))).rgb;
        mirror = mirror * 0.66 + (mirrorA + mirrorB) * 0.17;

        float sceneLum = waterLuma(mirror);
        float skyLum = max(waterLuma(skyRefl), 0.065);
        float relativeInk = 1.0 - smoothstep(0.39, 0.92, sceneLum / skyLum);

        if (fuchun) {
          vec3 muted = mix(mirror, vec3(sceneLum) * vec3(1.035, 1.004, 0.918), 0.24);
          muted *= mix(vec3(0.924, 0.935, 0.912), vec3(0.67, 0.73, 0.79), nightF);
          muted = mix(muted, baseCol, 0.10 + 0.06 * paperMarks.x);

          float reflection = 0.235 + fresnel * 0.28 + relativeInk * 0.17 + hillAO * 0.055;
          reflection *= 1.0 - sandWeight * 0.34;
          reflection *= 0.94 + 0.06 * ripple;
          reflection = clamp(reflection, 0.16, 0.64);
          baseCol = mix(baseCol, muted, reflection * edgeFade);
        } else {
          vec3 cliffMirror = mirror * mix(vec3(0.834, 0.918, 0.925), vec3(0.56, 0.66, 0.75), nightF);
          float bridgeInk = relativeInk * (1.0 - smoothstep(6.0, 19.0, vViewDist));
          float reflection = 0.245 + fresnel * 0.28 + relativeInk * 0.16 + bridgeInk * 0.115;
          reflection += hillAO * 0.055;
          reflection *= 1.0 - shallowW * 0.20;
          reflection *= 1.0 - creekMarks.x * 0.12;
          baseCol = mix(baseCol, cliffMirror, clamp(reflection, 0.18, 0.73) * edgeFade);
        }
      }
    } else if (qianli) {
      /* Original painting reflection fallback when the realtime mirror is unavailable. */
      float zShift = max(8.0, -p.y + 8.0);
      float rawU = p.x / (52.8 * (20.0 + zShift) / 30.0) + 0.5;
      float uEdgeFade = smoothstep(0.01, 0.10, rawU) * (1.0 - smoothstep(0.90, 0.99, rawU));
      vec2 reflWarp = N.xz * vec2(0.095, 0.19) + intGrad * 0.018;
      float uRefl = clamp(rawU + reflWarp.x, 0.03, 0.97);
      float vRefl = clamp(0.45 + p.y * 0.0085 + reflWarp.y + (r2 - 0.5) * 0.024, 0.14, 0.74);
      vec3 reflCol = texture2D(uQianliMap, vec2(uRefl, vRefl)).rgb * uPaintGrade * mix(0.56, 1.02, dayVis);
      reflCol *= vec3(0.84, 0.92, 0.90);
      float hillReflBoost = 0.20 + hillAO * 0.24 + fresnel * 0.28;
      float reflAmt = clamp(hillReflBoost, 0.14, 0.54) * (1.0 - smoothstep(-14.0, 16.0, p.y)) * uEdgeFade * dayVis;
      baseCol = mix(baseCol, reflCol, reflAmt);
    } else {
      /* Terrain-derived wash fallback: no fabricated geometry when planar reflection is disabled. */
      float reflectedBank = smoothstep(0.08, 0.78, hillAO) * (0.71 + 0.29 * ripple);
      vec3 bankInk = mix(uWaterDeep, uFogColor * vec3(0.51, 0.55, 0.49), 0.28);
      float bankStrength = 0.18;
      if (earlySpring) bankStrength = 0.28;
      baseCol = mix(baseCol, bankInk, reflectedBank * bankStrength);
    }

    /* Painting-specific surface strokes remain above their reflected subjects. */
    if (qianli) {
      float caustic = smoothstep(0.56, 0.90, r1 * r2 * 2.15) * shoreProx * nearDetail * dayVis;
      baseCol += vec3(0.080, 0.109, 0.071) * caustic * 0.51;
      baseCol += vec3(0.044, 0.054, 0.039) * strokeThin * dayVis;
      baseCol += vec3(0.049, 0.061, 0.049) * songScalePattern * (0.35 + 0.65 * fresnel) * dayVis;
      baseCol *= 1.0 - inkWave * 0.67;
    } else if (fuchun) {
      vec3 wetInk = mix(baseCol, vec3(0.245, 0.251, 0.217) * uPaintGrade, 0.49);
      vec3 dryInk = mix(baseCol, vec3(0.184, 0.203, 0.176) * uPaintGrade, 0.58);
      float washStrength = 0.155 * paperMarks.x * (0.66 + 0.34 * fineFade);
      float lineStrength = 0.245 * paperMarks.y * (0.50 + 0.50 * fineFade);
      baseCol = mix(baseCol, wetInk, washStrength);
      baseCol = mix(baseCol, dryInk, lineStrength);
      vec3 paperLip = mix(uWaterShallow, vec3(0.835, 0.773, 0.646) * uPaintGrade, 0.46);
      baseCol = mix(baseCol, paperLip, paperMarks.z * 0.105);
      baseCol *= 1.0 - inkWave * 0.13;
    } else {
      vec3 whiteSilk = mix(vec3(0.762, 0.797, 0.723) * uPaintGrade, uSkyBot, 0.22);
      vec3 foamSilk = mix(whiteSilk, vec3(0.859, 0.833, 0.715) * uPaintGrade, 0.28);
      float threadW = creekMarks.x * (0.24 + 0.13 * dayVis) * (0.62 + 0.38 * fineFade);
      float bubbleW = creekMarks.y * (0.12 + 0.12 * dayVis);
      baseCol = mix(baseCol, whiteSilk, threadW);
      baseCol = mix(baseCol, foamSilk, bubbleW);
      baseCol += vec3(0.012, 0.021, 0.018) * creekMarks.z * dayVis;
      baseCol *= 1.0 - 0.034 * creekDepth * (1.0 - r2);
    }

    /* Bank shadowing remains depth-sensitive, preserving translucent shallows. */
    float ambientDark = hillAO * 0.24 + shoreProx * 0.14;
    if (fuchun) ambientDark = hillAO * 0.145 + shoreProx * 0.063;
    if (earlySpring) ambientDark = hillAO * 0.205 + shoreProx * 0.095;
    baseCol *= 1.0 - clamp(ambientDark, 0.0, 0.34);

    /* Interactive ring crests, troughs, active wakes and shoreline lace. */
    float rippleVis = clamp(dot(uPaintGrade, vec3(0.333333)), 0.45, 1.0);
    vec3 ringLight = vec3(0.16, 0.15, 0.11);
    vec3 ringDark = vec3(0.06, 0.06, 0.05);
    if (fuchun) {
      ringLight = vec3(0.102, 0.096, 0.077);
      ringDark = vec3(0.072, 0.070, 0.061);
    }
    if (earlySpring) {
      ringLight = vec3(0.117, 0.143, 0.128);
      ringDark = vec3(0.043, 0.059, 0.054);
    }
    baseCol += (ringLight * max(0.0, intRipple) - ringDark * max(0.0, -intRipple)) * rippleVis;

    vec3 foamCol = mix(uWaterShallow, vec3(0.95, 0.92, 0.84), 0.65) * uPaintGrade;
    float flowFoam = flowStreak * 0.34;
    if (fuchun) {
      foamCol = mix(uWaterShallow, vec3(0.835, 0.777, 0.659) * uPaintGrade, 0.52);
      flowFoam = flowStreak * 0.075;
    }
    if (earlySpring) {
      foamCol = mix(uWaterShallow, vec3(0.792, 0.816, 0.728) * uPaintGrade, 0.69);
      flowFoam = flowStreak * 0.15;
    }
    baseCol = mix(baseCol, foamCol, clamp(wakeFoam * 0.68 + flowFoam + shoreFoam * 0.42, 0.0, 0.72));

    /* Architecture, bridge, moored craft and moving vessel contact shadows. */
    float contactDark = 0.0;

    if (qianli) {
      float cd = waterShadow(p, vec2(-5.50, -15.00), vec2(5.10, 1.25), 1.45);
      cd = max(cd, waterShadow(p, vec2(-27.15, -10.65), vec2(1.65, 1.20), 1.60));
      cd = max(cd, waterShadow(p, vec2(-1.40, -9.60), vec2(1.00, 0.44), 1.80));
      cd = max(cd, waterShadow(p, vec2(-12.80, -9.20), vec2(1.05, 0.45), 1.80));
      cd = max(cd, waterShadow(p, vec2(4.20, -8.80), vec2(1.00, 0.44), 1.80));
      cd = max(cd, waterShadow(p, vec2(-11.50, -31.50), vec2(1.18, 0.50), 1.70));
      cd = max(cd, waterShadow(p, vec2(-3.50, -39.50), vec2(1.15, 0.48), 1.70));
      cd = max(cd, waterShadow(p, vec2(5.64, -14.85), vec2(0.85, 0.72), 1.60) * 0.70);
      cd = max(cd, waterShadow(p, vec2(-8.75, -43.85), vec2(0.92, 0.78), 1.60) * 0.70);

      for (int i = 0; i < 3; i++) {
        vec4 bgb = uBgBoatPos[i];
        if (bgb.w > 0.1) {
          vec2 bf = vec2(sin(bgb.z), cos(bgb.z));
          vec2 br = vec2(-bf.y, bf.x);
          vec2 rel = p - bgb.xy;
          vec2 dBg = vec2(dot(rel, br) / 0.45, dot(rel, bf) / 1.05);
          cd = max(cd, exp(-dot(dBg, dBg) * 1.75));
        }
      }
      contactDark = cd * 0.34;
    } else if (fuchun) {
      float ferry = waterShadow(p, vec2(8.15, -11.15), vec2(2.40, 1.30), 1.60);
      float ferryCore = waterShadow(p, vec2(8.15, -11.15), vec2(1.48, 0.63), 1.85);
      float fishing = waterShadow(p, vec2(-9.80, -9.80), vec2(1.00, 0.40), 2.00);
      float awning = waterShadow(p, vec2(1.20, -9.20), vec2(1.20, 0.46), 1.80);
      contactDark = max(ferry * 0.12 + ferryCore * 0.095, max(fishing * 0.205, awning * 0.225));
      contactDark *= 0.94 + 0.06 * r2;
    } else {
      vec2 local = mat2(0.99875, 0.04998, -0.04998, 0.99875) * (p - vec2(-1.4, -8.8)) / 0.54;
      vec2 span = vec2(abs(local.x + 1.6), local.y);
      float deck = (1.0 - smoothstep(1.9, 2.65, span.x)) * exp(-span.y * span.y * 1.65);
      vec2 foot = (span - vec2(2.2, 0.0)) / vec2(0.52, 0.94);
      vec2 hull = (local - vec2(2.6, -0.45)) / vec2(1.35, 0.51);
      float pierShadow = exp(-dot(foot, foot));
      float skiffShadow = exp(-dot(hull, hull));
      float bridgeCore = 0.28 * deck + 0.26 * pierShadow;
      contactDark = max(bridgeCore, 0.38 * skiffShadow);
    }

    if (length(uBoatWake.xy) > 0.1) {
      vec2 bFwd = vec2(sin(uBoatWake.z), cos(uBoatWake.z));
      vec2 bRight = vec2(-bFwd.y, bFwd.x);
      vec2 relB = p - uBoatWake.xy;
      vec2 dBarge = vec2(dot(relB, bRight) / 0.42, dot(relB, bFwd) / 1.05);
      contactDark = max(contactDark, exp(-dot(dBarge, dBarge) * 1.75) * 0.34);
    }

    /* Four-tap sun-shadow projection onto water. */
    float watSunSh = sampleSunShadowW(vWorldPos) * smoothstep(0.14, 0.38, L.y)
                   * (1.0 - smoothstep(1.1, 2.2, uLanternBoost));
    float shadowScale = 0.22;
    if (fuchun) shadowScale = 0.163;
    if (earlySpring) shadowScale = 0.235;
    baseCol *= 1.0 - clamp(contactDark + watSunSh * shadowScale, 0.0, 0.48);

    /* Restrained broad solar wash, capillary glints and moonlit silver path. */
    vec3 halfVec = L + V;
    vec3 H = halfVec / max(length(halfVec), 0.0001);
    float nDotH = clamp(dot(N, H), 0.0, 1.0);
    float specBroad = pow(nDotH, 30.0) * mix(0.19, 0.055, nightMoonW);
    float specGlint = pow(nDotH, 170.0) * (0.68 + 0.48 * wave1 + abs(intRipple) * 0.78);
    specGlint *= 0.35 + 0.65 * nearDetail;
    float specScale = 0.485;
    if (fuchun) {
      specScale = 0.205;
      specGlint *= 0.57;
    }
    if (earlySpring) {
      specScale = 0.215;
      specGlint *= 0.25;
    }

    float moonPath = pow(nDotH, 82.0) * (0.55 + 0.45 * sin(p.y * 4.5 + uFlowPhase * 2.2 + r1 * 5.0));
    moonPath *= nightMoonW * 0.215;
    float specVisibility = (1.0 - watSunSh * 0.67) * (1.0 - clamp(contactDark * 0.88, 0.0, 0.68));
    vec3 specular = uSunDisc * ((specBroad + specGlint) * specScale + moonPath) * specVisibility;
    baseCol += specular;

    /* Focused warm lantern columns at dusk and at night. */
    if (uLanternBoost > 0.38) {
      float waveShimmer = 0.45 + 0.55 * pow(clamp(0.5 + N.z * 3.8 + N.x * 2.2, 0.0, 1.0), 1.6);
      float boost = clamp(uLanternBoost, 0.0, 2.5);
      float lanGlow = 0.0;

      if (qianli) {
        float bridgeCenter = waterShadow(p, vec2(-5.50, -15.00), vec2(1.15, 2.55), 1.15);
        float bridgeWest = waterShadow(p, vec2(-8.35, -14.92), vec2(0.88, 2.10), 1.25);
        float bridgeEast = waterShadow(p, vec2(-2.65, -15.08), vec2(0.88, 2.10), 1.25);
        float pavilion = waterShadow(p, vec2(-27.15, -10.65), vec2(1.35, 1.95), 1.15);
        float village = waterShadow(p, vec2(-13.15, -13.95), vec2(1.65, 1.75), 1.25);
        lanGlow = (bridgeCenter * 0.14 + bridgeWest * 0.09 + bridgeEast * 0.09
                 + pavilion * 0.10 + village * 0.07) * waveShimmer * boost;
      } else if (fuchun) {
        float ferryLight = waterShadow(p, vec2(8.15, -11.15), vec2(1.73, 2.60), 1.02);
        float ferryHalo = waterShadow(p, vec2(8.15, -11.15), vec2(3.20, 2.60), 0.90);
        lanGlow = (ferryLight * 0.102 + ferryHalo * 0.040) * waveShimmer * boost;
      } else {
        float bridgeLight = waterShadow(p, vec2(-1.40, -9.80), vec2(2.05, 2.60), 0.95);
        float bridgeHalo = waterShadow(p, vec2(-1.40, -9.80), vec2(3.20, 2.60), 0.90);
        lanGlow = (bridgeLight * 0.108 + bridgeHalo * 0.032) * waveShimmer * boost;
      }

      if (length(uBoatWake.xy) > 0.1) {
        float boatLight = waterShadow(p, uBoatWake.xy, vec2(0.95, 1.45), 1.45);
        lanGlow += boatLight * waveShimmer * boost * 0.12;
      }
      baseCol += vec3(1.0, 0.68, 0.28) * lanGlow;
    }

    /* Eight live floating lotus river lantern reflections, including daytime visibility. */
    if (qianli) {
      float rlShimmer = 0.60 + 0.40 * pow(clamp(0.5 + N.z * 3.5 + N.x * 2.0, 0.0, 1.0), 1.4);
      float rlGain = mix(0.28, 0.68, smoothstep(0.3, 1.8, uLanternBoost));
      float rlSum = 0.0;
      for (int i = 0; i < 8; i++) {
        vec4 rl = uRiverLanterns[i];
        if (rl.w > 0.05) {
          vec2 dR = (p - rl.xy) / vec2(0.42, 0.68);
          rlSum += exp(-dot(dR, dR) * 1.65) * rl.z;
        }
      }
      baseCol += vec3(1.0, 0.72, 0.32) * rlSum * rlShimmer * rlGain;
    }

    /* Preserve mineral chroma by compressing only the brightest linear-light excursions. */
    if (qianli) {
      baseCol = waterShoulder(baseCol, 0.72, 0.31);
    } else if (fuchun) {
      baseCol = waterShoulder(baseCol, 0.805, 0.235);
    } else {
      baseCol = waterShoulder(baseCol, 0.735, 0.275);
    }

    /* Distance-aware atmospheric integration without a flat fog-coloured creek overlay. */
    float fogF = clamp(1.0 - exp(-vViewDist * uFogDensity * (0.68 + 0.56 * uMistStrength)), 0.0, 0.92);

    if (qianli) {
      fogF = mix(fogF, 1.0, smoothstep(105.0, 170.0, length(vWorldPos.xz - cameraPosition.xz)));
    } else if (fuchun) {
      fogF = clamp(fogF * 0.92 + smoothstep(58.0, 125.0, vViewDist) * 0.23, 0.0, 0.96);
    } else {
      float valleyMist = smoothstep(30.0, 77.0, vViewDist);
      fogF = clamp(fogF * 0.87 + valleyMist * (0.39 + 0.16 * clamp(uMistStrength, 0.0, 1.5)), 0.0, 0.95);
    }

    vec3 col = mix(baseCol, uFogColor, fogF);
    col = scrollBackground(col, -V, 0.72);

    /* Baimiao mode retains theme-specific water strokes and interactive rings. */
    if (uBlueprint > 0.01) {
      float bpLines = clamp(blueprintStroke * 3.5 + abs(intRipple) * 0.35 + wakeFoam * 0.17, 0.0, 1.0);
      vec3 bpPaper = vec3(0.90, 0.86, 0.78);
      vec3 bpInk = vec3(0.76, 0.80, 0.77);
      if (fuchun) {
        bpPaper = vec3(0.915, 0.877, 0.795);
        bpInk = vec3(0.707, 0.716, 0.664);
      }
      if (earlySpring) {
        bpPaper = vec3(0.891, 0.851, 0.767);
        bpInk = vec3(0.699, 0.752, 0.712);
      }
      vec3 bpWat = mix(bpPaper, bpInk, bpLines);
      col = mix(col, bpWat, clamp(uBlueprint * 0.88, 0.0, 1.0));
    }

    gl_FragColor = vec4(col, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

const WATERFALL_FRAG = /* glsl */`
  uniform float uFallOpacity;
  varying vec2 vUv;
  uniform float uFlowPhase; uniform vec3 uSunColor; uniform vec3 uPaintGrade; uniform sampler2D uBrushTex;
  uniform float uThemeId; uniform vec3 uFogColor;
  void main() {
    float s1 = texture2D(uBrushTex, vec2(vUv.x * 3.2, vUv.y * 1.4 + uFlowPhase * 0.85)).r;
    float s2 = texture2D(uBrushTex, vec2(vUv.x * 7.4 + 0.31, vUv.y * 2.8 + uFlowPhase * 1.42)).r;
    float s3 = texture2D(uBrushTex, vec2(vUv.x * 13.0 + 0.17, vUv.y * 4.5 + uFlowPhase * 2.05)).r;
    float edgeX = smoothstep(0.0, 0.34, vUv.x) * smoothstep(1.0, 0.66, vUv.x);
    float edgeY = smoothstep(0.0, 0.28, vUv.y) * smoothstep(1.0, 0.72, vUv.y);
    float threadA = smoothstep(0.26, 0.82, s1 * 0.44 + s2 * 0.36 + s3 * 0.24);
    float threadB = smoothstep(0.42, 0.88, s2 * 0.55 + s3 * 0.45);
    float foam = pow(clamp(threadA * 0.68 + threadB * 0.42, 0.0, 1.0), 1.25);
    float splashMist = smoothstep(0.30, 0.04, vUv.y) * smoothstep(0.0, 0.10, vUv.y) * (0.35 + 0.65 * s1);
    float fMix = clamp(foam + splashMist * 0.45, 0.0, 1.0);
    vec3 baseCol = uThemeId > 1.5
      ? mix(vec3(0.42, 0.35, 0.22), vec3(0.78, 0.71, 0.56), fMix)
      : mix(vec3(0.44, 0.52, 0.46), vec3(0.76, 0.75, 0.66), fMix);
    vec3 col = baseCol * uPaintGrade * (0.86 + 0.16 * uSunColor);
    float a = edgeX * (edgeY * (0.14 + 0.52 * foam) + splashMist * 0.24);
    a *= uFallOpacity;
    if (a < 0.02) discard;
    gl_FragColor = vec4(col, clamp(a, 0.0, 0.68));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

const PARTICLE_VERT = /* glsl */`
  attribute float aSeed;
  uniform float uTime; uniform float uMode; uniform float uWind; uniform vec3 uCamPos;
  varying float vAlpha; varying float vSeed; varying float vSlant;
  void main() {
    vSeed = aSeed;
    float wFac = clamp(uWind, 0.4, 2.6);
    vSlant = clamp(0.18 + 0.16 * wFac, 0.16, 0.56);
    vec3 p = position;
    float fallSpeed = uMode > 3.5 ? 0.95 : uMode > 2.5 ? 1.35 : uMode > 1.5 ? 13.5 : 0.25;
    float drift = uMode > 3.5 ? 1.6 : uMode > 2.5 ? 0.9 : uMode > 1.5 ? (1.8 * wFac) : 0.6;
    vec3 box = vec3(48.0, 28.0, 48.0);
    p.y -= uTime * fallSpeed * (0.75 + 0.5 * fract(aSeed * 13.7));
    if (uMode > 1.5 && uMode < 2.5) {
      p.x += uTime * drift * 0.85;
      p.z += uTime * drift * 0.48;
    } else {
      p.x += sin(uTime * 0.85 + aSeed * 19.0) * drift;
      p.z += cos(uTime * 0.72 + aSeed * 23.0) * drift;
    }
    vec3 rel = mod(p - uCamPos + box * 0.5, box) - box * 0.5;
    vec3 wp = uCamPos + rel;
    wp.y = max(0.25, wp.y);
    vec4 mvPos = viewMatrix * vec4(wp, 1.0);
    float dist = max(1.0, -mvPos.z);
    /* U3: Elongated wind-slanted rain streaks (larger sprite canvas for crisp thin rain threads) */
    float baseSize = uMode > 3.5 ? 15.0 : uMode > 2.5 ? 12.0 : uMode > 1.5 ? 18.5 : 10.0;
    gl_PointSize = clamp(baseSize * (16.0 / dist), 3.0, 34.0);
    vAlpha = smoothstep(28.0, 4.0, dist) * smoothstep(0.6, 2.2, dist);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const PARTICLE_FRAG = /* glsl */`
  uniform float uMode; uniform float uOpacity;
  varying float vAlpha; varying float vSeed; varying float vSlant;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float mask = 0.0; vec3 col = vec3(0.95);
    if (uMode > 3.5) {
      mask = smoothstep(0.5, 0.14, length(vec2(c.x * 1.15, c.y * 1.75)));
      col = mix(vec3(0.96, 0.78, 0.78), vec3(0.99, 0.91, 0.86), fract(vSeed * 7.3));
    } else if (uMode > 2.5) {
      mask = smoothstep(0.5, 0.10, length(c)); col = vec3(0.96, 0.97, 0.98);
    } else if (uMode > 1.5) {
      float thread = smoothstep(0.052, 0.010, abs(c.x + c.y * vSlant));
      float taper = smoothstep(0.50, 0.14, abs(c.y));
      mask = thread * taper * 0.88;
      col = vec3(0.84, 0.89, 0.90);
    } else {
      mask = smoothstep(0.5, 0.05, length(c)) * 0.45; col = vec3(0.95, 0.92, 0.84);
    }
    float a = mask * vAlpha * uOpacity;
    if (a < 0.02) discard;
    gl_FragColor = vec4(col, a);
  }
`;

function createCraneFleet(gltfLoader, shared, brushTex, count = 14) {
  const group = new THREE.Group();
  const birds = [];
  const pickMeshes = [];
  const fallbackMat = new THREE.MeshBasicMaterial({ color: 0xe6dec8, side: THREE.DoubleSide });

  const flightPaths = [
    /* Graceful low-gliding showcase cranes passing visibly over 江上长桥 & 烟波卧岛 (zero hill clipping!) */
    { cx: -4.5, cy: 11.4, cz: -18.5, rx: 10.2, rz: 6.2, speed: 0.16, scale: 0.44, phase: 0.3 },
    { cx: -3.2, cy: 12.2, cz: -20.5, rx: 11.8, rz: 6.8, speed: 0.15, scale: 0.42, phase: 1.1 },
    { cx:  3.8, cy: 11.8, cz: -16.5, rx:  9.8, rz: 5.6, speed: 0.17, scale: 0.42, phase: 2.4 },
    { cx: -8.5, cy: 12.6, cz: -30.5, rx: 14.0, rz: 8.0, speed: 0.14, scale: 0.46, phase: 3.7 },
    { cx:  8.0, cy: 13.4, cz: -28.0, rx: 14.5, rz: 7.5, speed: 0.13, scale: 0.45, phase: 4.5 },
    /* Mid-to-high soaring Northern Song crane flock circling 石青峰顶 & Left Twin Peaks */
    { cx: 22.0, cy: 13.5, cz: -38.0, rx: 16.0, rz: 9.0, speed: 0.12, scale: 0.70, phase: 0.8 },
    { cx: 26.5, cy: 14.8, cz: -42.0, rx: 14.5, rz: 8.5, speed: 0.11, scale: 0.65, phase: 1.9 },
    { cx: 18.0, cy: 12.6, cz: -34.0, rx: 13.0, rz: 7.5, speed: 0.13, scale: 0.60, phase: 3.0 },
    { cx: -20.0, cy: 11.4, cz: -25.0, rx: 13.5, rz: 7.5, speed: 0.13, scale: 0.64, phase: 4.1 },
    { cx: -16.5, cy: 12.2, cz: -28.0, rx: 12.0, rz: 6.5, speed: 0.14, scale: 0.58, phase: 5.2 },
    { cx:  0.0, cy: 11.8, cz: -36.0, rx: 18.0, rz: 9.5, speed: 0.11, scale: 0.66, phase: 2.1 },
    { cx: 12.0, cy: 15.6, cz: -46.0, rx: 17.0, rz: 9.0, speed: 0.10, scale: 0.72, phase: 5.7 },
    { cx: -10.0, cy: 14.0, cz: -44.0, rx: 16.0, rz: 8.5, speed: 0.12, scale: 0.64, phase: 0.2 },
    { cx: 32.0, cy: 16.4, cz: -49.0, rx: 15.0, rz: 8.5, speed: 0.11, scale: 0.70, phase: 3.5 }
  ];

  const makeFallbackBird = () => {
    const bird = new THREE.Group();
    const wL = new THREE.BufferGeometry();
    wL.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0,0,0.12,-0.65,0.05,-0.05,0,0,-0.18,-0.65,0.05,-0.05,-1.05,-0.04,-0.22,-0.32,0.02,-0.16]), 3));
    const wR = new THREE.BufferGeometry();
    wR.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0,0,0.12,0.65,0.05,-0.05,0,0,-0.18,0.65,0.05,-0.05,1.05,-0.04,-0.22,0.32,0.02,-0.16]), 3));
    const bd = new THREE.BufferGeometry();
    bd.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0,0,0.44,-0.07,0,-0.34,0.07,0,-0.34]), 3));
    const leftWing = new THREE.Mesh(wL, fallbackMat), rightWing = new THREE.Mesh(wR, fallbackMat), body = new THREE.Mesh(bd, fallbackMat);
    bird.add(leftWing, rightWing, body);
    return { bird, leftWing, rightWing };
  };

  for (let i = 0; i < Math.min(count, flightPaths.length); i++) {
    const fp = flightPaths[i];
    const fb = makeFallbackBird();
    fb.bird.rotation.order = 'YXZ';
    fb.bird.scale.setScalar(fp.scale);
    fb.bird.traverse((m) => {
      if (m.isMesh) {
        m.userData.interactKind = 'crane';
        m.userData.craneIndex = i;
        m.userData.interactLabel = '凌空仙鹤';
        pickMeshes.push(m);
      }
    });
    group.add(fb.bird);
    birds.push({
      mesh: fb.bird, leftWing: fb.leftWing, rightWing: fb.rightWing,
      isDetailed: false, swoop: 0, prevYaw: fp.phase, bank: 0, pitch: 0, wingPh: fp.phase * 3.1, ...fp
    });
  }

  /* Upgrade entire flock seamlessly to our articulated museum-grade Northern Song Red-Crowned Crane (crane_song.glb)! */
  gltfLoader.load(
    'models/crane_song.glb',
    (gltf) => {
      const template = gltf.scene;
      template.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(template);
      const size = new THREE.Vector3();
      box.getSize(size);
      const scaleNorm = size.x > 0.1 ? (2.2 / size.x) : 1.0;

      const stylizeCrane = (rootObj, craneIdx) => {
        const makeMat = (oldMat, hasVC) => {
          const mn = (oldMat && oldMat.name) || '';
          let baseCol = (oldMat && oldMat.color) ? oldMat.color.clone() : new THREE.Color(0xf0e8d4);
          if (/RedCrown/i.test(mn)) baseCol = new THREE.Color(0xc83224);
          else if (/Ink_Plume/i.test(mn)) baseCol = new THREE.Color(0x1b1e1c);
          else if (/Beak/i.test(mn)) baseCol = new THREE.Color(0xc69d52);
          else if (/Leg/i.test(mn)) baseCol = new THREE.Color(0x262928);
          const mapTex = oldMat && oldMat.map ? oldMat.map : null;
          const nrmTex = oldMat && oldMat.normalMap ? oldMat.normalMap : null;
          return new THREE.ShaderMaterial({
            vertexShader: HERO_VERT,
            fragmentShader: HERO_FRAG,
            vertexColors: hasVC,
            uniforms: {
              ...shared,
              uBaseColor: { value: baseCol },
              uEmissive: { value: new THREE.Color(0x000000) },
              uHasMap: { value: mapTex ? 1.0 : 0.0 },
              uMap: { value: mapTex || brushTex },
              uHasNormalMap: { value: nrmTex ? 1.0 : 0.0 },
              uNormalMap: { value: nrmTex || brushTex },
              uAlphaCutout: { value: 0.0 },
              uIsFoliage: { value: 0.0 },
              uIsLantern: { value: 0.0 },
              uIsWindow: { value: 0.0 },
              uRoughness: { value: 0.84 },
              uIsFigure: { value: 0.0 }
            },
            side: THREE.DoubleSide
          });
        };
        rootObj.traverse((obj) => {
          if (!obj.isMesh) return;
          const hasVC = Boolean(obj.geometry && obj.geometry.attributes && obj.geometry.attributes.color);
          obj.material = Array.isArray(obj.material)
            ? obj.material.map((m) => makeMat(m, hasVC))
            : makeMat(obj.material, hasVC);
          obj.userData.interactKind = 'crane';
          obj.userData.craneIndex = craneIdx;
          obj.userData.interactLabel = '凌空仙鹤';
          pickMeshes.push(obj);
        });
      };

      pickMeshes.length = 0;
      for (let i = 0; i < birds.length; i++) {
        const b = birds[i];
        group.remove(b.mesh);
        const holder = new THREE.Group();
        holder.rotation.order = 'YXZ';
        const inst = template.clone(true);
        inst.rotation.y = Math.PI;
        inst.scale.setScalar(scaleNorm);
        stylizeCrane(inst, i);
        holder.add(inst);
        holder.scale.setScalar(b.scale);
        group.add(holder);

        /* B3: Strictly match shoulder pivot nodes Crane_Wing_L / Crane_Wing_R (never overwrite with child geometry!) */
        let wL = null, wR = null;
        inst.traverse((o) => {
          const nm = o.name || '';
          if (!wL && /^Crane_Wing_L$/i.test(nm)) wL = o;
          if (!wR && /^Crane_Wing_R$/i.test(nm)) wR = o;
        });
        if (!wL || !wR) {
          inst.traverse((o) => {
            const nm = o.name || '';
            if (!wL && /wing_l|left_wing/i.test(nm)) wL = o;
            if (!wR && /wing_r|right_wing/i.test(nm)) wR = o;
          });
        }
        b.mesh = holder;
        b.leftWing = wL;
        b.rightWing = wR;
        b.isDetailed = true;
      }
    },
    undefined,
    (err) => { console.warn('crane_song.glb fallback active:', err); }
  );

  return { group, birds, pickMeshes };
}

/* Dedicated Northern Song Sightseeing Barge (专属观览画舫: open bow deck, rail, warm bow lanterns, low arched Daiwa canopy, animated stern oar & boatman) */
function createTourBarge(shared, brushTex, themeId = 0) {
  const holder = new THREE.Group();
  const makeMat = (hex, isLantern = false) => new THREE.ShaderMaterial({
    vertexShader: HERO_VERT,
    fragmentShader: HERO_FRAG,
    uniforms: {
      ...shared,
      uBaseColor: { value: new THREE.Color(hex) },
      uEmissive: { value: new THREE.Color(isLantern ? 0xffb856 : 0x000000) },
      uHasMap: { value: 0.0 }, uMap: { value: brushTex },
      uHasNormalMap: { value: 0.0 }, uNormalMap: { value: brushTex },
      uAlphaCutout: { value: 0.0 }, uIsFoliage: { value: 0.0 }, uIsLantern: { value: isLantern ? 1.0 : 0.0 },
      uIsWindow: { value: 0.0 }, uRoughness: { value: 0.82 }, uIsFigure: { value: 0.0 }
    },
    side: THREE.DoubleSide
  });

  const isQianli = themeId === 0;
  const isFuchun = themeId === 1;
  const hullMat = makeMat(isQianli ? 0x4b3522 : isFuchun ? 0x3b352c : 0x52412c);
  const gunwaleMat = makeMat(isQianli ? 0x873c2a : isFuchun ? 0x544b3c : 0x6b4e33);
  const deckMat = makeMat(isQianli ? 0x8a6d48 : isFuchun ? 0x887d68 : 0x7e6847);
  const canopyMat = makeMat(isQianli ? 0x24463e : isFuchun ? 0x3a3933 : 0x453d2f);
  const trimMat = makeMat(isQianli ? 0xc4a261 : 0x9b8c6e);
  const teaMat = makeMat(isQianli ? 0x6ea08e : 0x948c78);
  const lanternMat = makeMat(0xffc970, true);
  const robeMat = makeMat(isQianli ? 0x2b4b44 : 0x49463e);
  const hatMat = makeMat(0xa98d5c);

  /* Sculpted curved wooden hull along +Z bow axis (length 4.2, width 1.46, low profile so it glides cleanly under SongBridge!) */
  const hullGeo = new THREE.BoxGeometry(1.46, 0.30, 4.20, 6, 3, 16);
  const pos = hullGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const nz = z / 2.10;
    const taper = Math.max(0.14, 1.0 - Math.pow(Math.abs(nz), 2.2) * 0.84);
    x *= taper;
    const sheer = Math.pow(Math.abs(nz), 2.1) * 0.24 + (nz > 0 ? nz * 0.06 : 0);
    if (y < 0) x *= 0.68;
    pos.setXYZ(i, x, y + 0.08 + sheer, z);
  }
  hullGeo.computeVertexNormals();
  const hull = new THREE.Mesh(hullGeo, hullMat);
  holder.add(hull);

  /* Recessed flat wooden deck planks */
  const deck = new THREE.Mesh(new THREE.BoxGeometry(1.10, 0.05, 3.05), deckMat);
  deck.position.set(0, 0.19, 0.08);
  holder.add(deck);

  /* Carved bow side gunwales & low railings framing first-person forward view */
  for (const sx of [-1, 1]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.14, 2.35), gunwaleMat);
    rail.position.set(sx * 0.56, 0.29, 0.35);
    holder.add(rail);

    const trim = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.035, 2.38), trimMat);
    trim.position.set(sx * 0.56, 0.37, 0.35);
    holder.add(trim);

    /* Foredeck lantern stanchions (left & right bow corners) */
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.44, 6), gunwaleMat);
    post.position.set(sx * 0.44, 0.42, 1.48);
    holder.add(post);

    const lan = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), lanternMat);
    lan.name = 'TourBoat_Lantern_' + (sx < 0 ? 'L' : 'R');
    lan.scale.set(0.86, 1.22, 0.86);
    lan.position.set(sx * 0.44, 0.56, 1.54);
    holder.add(lan);
  }

  /* Bow cross-beam & low scholar tea table on foredeck */
  const bowBeam = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.08, 0.09), trimMat);
  bowBeam.position.set(0, 0.35, 1.50);
  holder.add(bowBeam);

  const table = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 0.32), hullMat);
  table.position.set(0, 0.27, 0.96);
  holder.add(table);
  const teapot = new THREE.Mesh(new THREE.SphereGeometry(0.052, 8, 6), teaMat);
  teapot.scale.set(1.0, 0.78, 1.0);
  teapot.position.set(-0.07, 0.37, 0.96);
  holder.add(teapot);

  /* Mid-aft low arched Northern Song canopy (kept <= 0.84 local height -> <= 0.52 world height for clean bridge clearance!) */
  const canGeo = new THREE.CylinderGeometry(0.58, 0.62, 1.55, 16, 1, true, 0, Math.PI);
  canGeo.rotateZ(Math.PI / 2);
  canGeo.rotateY(Math.PI / 2);
  canGeo.scale(1.0, 0.72, 1.0);
  const canopy = new THREE.Mesh(canGeo, canopyMat);
  canopy.position.set(0, 0.36, -0.58);
  holder.add(canopy);

  /* Canopy ridge & gold eaves trim */
  const ridge = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.05, 1.62), trimMat);
  ridge.position.set(0, 0.79, -0.58);
  holder.add(ridge);

  for (const sx of [-1, 1]) {
    for (const sz of [0.16, -1.30]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.42, 6), gunwaleMat);
      col.position.set(sx * 0.54, 0.40, sz);
      holder.add(col);
    }
  }

  /* Stern boatman silhouette (Song bamboo rain-hat + cyan robe) tending the sculling oar */
  const boatman = new THREE.Group();
  boatman.position.set(-0.08, 0.22, -1.56);
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.15, 0.38, 8), robeMat);
  torso.position.y = 0.20;
  boatman.add(torso);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), makeMat(0xcbb394));
  head.position.y = 0.44;
  boatman.add(head);
  const hat = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.10, 12), hatMat);
  hat.position.y = 0.50;
  boatman.add(hat);
  holder.add(boatman);

  /* Articulated stern sculling oar (橹) animated continuously as the barge glides */
  const oarPivot = new THREE.Group();
  oarPivot.position.set(0.36, 0.34, -1.48);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.028, 1.95, 6), deckMat);
  shaft.rotation.x = 1.18;
  shaft.position.set(0.08, -0.22, -0.68);
  oarPivot.add(shaft);
  const blade = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.022, 0.52), hullMat);
  blade.rotation.x = 0.42;
  blade.position.set(0.12, -0.50, -1.45);
  oarPivot.add(blade);
  holder.add(oarPivot);

  return { holder, oarPivot, boatman };
}

function createBlueprintOverlay(cfg) {
  const group = new THREE.Group();
  group.visible = false;
  const sites = (typeof FIELD_GUIDES !== 'undefined' && FIELD_GUIDES[cfg.id]?.sites) || [];
  if (sites.length < 2) return group;

  const pts = sites.map((s) => new THREE.Vector3(s.xyz[0], Math.max(1.2, (s.relative || 2.0)), s.xyz[2]));
  const curve = new THREE.CatmullRomCurve3(pts);
  group.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 64, 0.06, 8, false), new THREE.MeshBasicMaterial({ color: 0xc94a2d, transparent: true, opacity: 0.78 })));

  /* 4 Spatial SanYuan Depth-Tier Frames matching our real 3D Volumetric Mountain Bands */
  const tierZs = cfg.id === 0 ? [-14.0, -32.0, -52.0, -88.0] : [-13.0, -21.0, -31.0, -42.0];
  const tierCols = [0xc94a2d, 0xd49a3a, 0x3b7a6c, 0x2d5066];
  const rw = cfg.id === 2 ? 26.0 : cfg.id === 0 ? 74.0 : 62.0;
  const rh = cfg.id === 2 ? 36.0 : cfg.id === 0 ? 15.0 : 18.0;
  const yc = cfg.id === 2 ? 18.0 : cfg.id === 0 ? 7.5 : 9.0;
  tierZs.forEach((tz, idx) => {
    const edges = new THREE.EdgesGeometry(new THREE.PlaneGeometry(rw, rh));
    const line = new THREE.LineSegments(edges, new THREE.LineBasicMaterial({ color: tierCols[idx], transparent: true, opacity: 0.45 }));
    line.position.set(0, yc, tz);
    group.add(line);
  });

  const ringMat = new THREE.MeshBasicMaterial({ color: 0xdca549, transparent: true, opacity: 0.78, side: THREE.DoubleSide });
  for (const pt of pts) {
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.78, 28), ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(pt.x, 0.14, pt.z);
    group.add(ring);
    const poleGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(pt.x, 0.14, pt.z), new THREE.Vector3(pt.x, pt.y + 1.4, pt.z)]);
    group.add(new THREE.Line(poleGeo, new THREE.LineBasicMaterial({ color: 0xc94a2d, transparent: true, opacity: 0.7 })));
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.30, 12, 10), new THREE.MeshBasicMaterial({ color: 0xffe2a0 }));
    orb.position.set(pt.x, pt.y, pt.z);
    group.add(orb);
  }
  return group;
}

/* ================= MAIN ENGINE FACTORY ================= */
function buildLandscapeEngine(canvas, callbacks = {}) {
  const renderer = new THREE.WebGLRenderer({
    canvas, antialias: true, alpha: false, preserveDrawingBuffer: true, powerPreference: 'high-performance'
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.LinearToneMapping;
  renderer.toneMappingExposure = 1.00;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(44, 16 / 9, 0.12, 560);
  const maxAniso = Math.min(16, renderer.capabilities.getMaxAnisotropy ? renderer.capabilities.getMaxAnisotropy() : 8);

  const texLoader = new THREE.TextureLoader();
  const brushTex = createBrushTexture();
  const cloudTex = createCloudTexture();
  const glowTex = createGlowTexture();
  const softParticleTex = createSoftParticleTexture();
  const gltfLoader = new GLTFLoader();

  /* 2A: Real-Time Near-Shore Directional Sun Shadow Map (custom RGBA depth packer -> 4-tap PCF in terrain & hero shaders) */
  const sunShadowRT = new THREE.WebGLRenderTarget(1024, 1024, {
    minFilter: THREE.NearestFilter,
    magFilter: THREE.NearestFilter,
    depthBuffer: true,
    stencilBuffer: false
  });
  sunShadowRT.texture.generateMipmaps = false;
  const sunShadowCam = new THREE.OrthographicCamera(-24, 24, 18, -18, 2.0, 88.0);
  const sunShadowCenter = new THREE.Vector3(-6.5, 0.5, -15.5);
  const sunShadowMat = new THREE.ShaderMaterial({
    vertexShader: `void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */`
      void main() {
        float d = clamp(gl_FragCoord.z, 0.0, 1.0);
        vec4 enc = fract(vec4(1.0, 255.0, 65025.0, 16581375.0) * d);
        enc -= enc.yzww * vec4(1.0/255.0, 1.0/255.0, 1.0/255.0, 0.0);
        gl_FragColor = enc;
      }
    `,
    side: THREE.DoubleSide
  });
  const shared = {
    uTime: { value: 0 },
    uFlowPhase: { value: 0 },
    uWind: { value: 1.0 },
    uGustPos: { value: new THREE.Vector3(0, 0, -20) },
    uGustAmt: { value: 0.0 },
    uFigureAnim: { value: new THREE.Vector4(0, 0, 0, 0) },
    uSunDir: { value: new THREE.Vector3(0.46, 0.62, 0.64).normalize() },
    uSunColor: { value: new THREE.Color(0xfff6e0) },
    uAmbientColor: { value: new THREE.Color(0xc2b695) },
    uFogColor: { value: new THREE.Color(0x8b7847) },
    uInkColor: { value: new THREE.Color(0x162225) },
    uPaintGrade: { value: new THREE.Vector3(1.0, 1.0, 1.0) },
    uFogDensity: { value: 0.0068 },
    uMistStrength: { value: 1.0 },
    uPaperGain: { value: 0.16 },
    uInkOutline: { value: 0.30 },
    uSnow: { value: 0.0 },
    uWet: { value: 0.0 },
    uSeasonAutumn: { value: 0.0 },
    uLanternBoost: { value: 0.12 },
    uBlueprint: { value: 0.0 },
    uThemeId: { value: 0.0 },
    uCompare: { value: false },
    uClipBelowWater: { value: 0.0 },
    uSunShadowMap: { value: sunShadowRT.texture },
    uSunShadowMatrix: { value: new THREE.Matrix4() },
    uHasSunShadow: { value: 0.0 },
    uBrushTex: { value: brushTex }
  };

  /* Real-time Planar Water Reflection RenderTarget (F1) + Quality Preset Manager (I2) */
  const reflectCamera = new THREE.PerspectiveCamera(44, 16 / 9, 0.12, 560);
  let qualityMode = 'high'; /* 'high' | 'standard' | 'eco' */
  let planarReflEnabled = true;
  let reflectRT = new THREE.WebGLRenderTarget(512, 512, {
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    depthBuffer: true,
    stencilBuffer: false
  });
  reflectRT.texture.colorSpace = THREE.LinearSRGBColorSpace;
  function rebuildReflectRT(size) {
    if (reflectRT) reflectRT.dispose();
    reflectRT = new THREE.WebGLRenderTarget(size, size, {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      depthBuffer: true,
      stencilBuffer: false
    });
    reflectRT.texture.colorSpace = THREE.LinearSRGBColorSpace;
    waterUniforms.uPlanarRefl.value = reflectRT.texture;
  }

  /* N1: Self-contained 3-pass WebGL Selective Bloom + Antique-Silk Vignette (zero external deps, auto-off in Eco mode) */
  let bloomEnabled = true;
  const makePostRT = (w, h) => {
    const rt = new THREE.WebGLRenderTarget(Math.max(4, w), Math.max(4, h), {
      minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: true, stencilBuffer: false
    });
    rt.texture.colorSpace = THREE.LinearSRGBColorSpace;
    return rt;
  };
  let sceneRT = makePostRT(640, 380);
  let bloomRT_A = makePostRT(160, 96);
  let bloomRT_B = makePostRT(160, 96);
  const fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const fsScene = new THREE.Scene();
  const fsGeo = new THREE.PlaneGeometry(2, 2);
  const FS_VERT = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
  const bloomExtractMat = new THREE.ShaderMaterial({
    vertexShader: FS_VERT,
    fragmentShader: /* glsl */`
      varying vec2 vUv;
      uniform sampler2D tSrc;
      uniform vec2 uTexel;
      uniform float uThreshold;
      vec3 pickBright(vec2 uv) {
        vec3 c = texture2D(tSrc, clamp(uv, vec2(0.002), vec2(0.998))).rgb;
        float lm = dot(c, vec3(0.299, 0.587, 0.114));
        float w = smoothstep(uThreshold, uThreshold + 0.24, lm);
        return c * w;
      }
      void main() {
        vec3 sum = pickBright(vUv) * 0.227027;
        sum += (pickBright(vUv + vec2(uTexel.x * 1.4, 0.0)) + pickBright(vUv - vec2(uTexel.x * 1.4, 0.0))) * 0.1945946;
        sum += (pickBright(vUv + vec2(uTexel.x * 3.2, 0.0)) + pickBright(vUv - vec2(uTexel.x * 3.2, 0.0))) * 0.1216216;
        sum += (pickBright(vUv + vec2(uTexel.x * 5.2, 0.0)) + pickBright(vUv - vec2(uTexel.x * 5.2, 0.0))) * 0.054054;
        gl_FragColor = vec4(sum, 1.0);
      }
    `,
    uniforms: { tSrc: { value: sceneRT.texture }, uTexel: { value: new THREE.Vector2(1 / 320, 1 / 190) }, uThreshold: { value: 0.78 } },
    depthTest: false, depthWrite: false
  });
  const bloomBlurVMat = new THREE.ShaderMaterial({
    vertexShader: FS_VERT,
    fragmentShader: /* glsl */`
      varying vec2 vUv;
      uniform sampler2D tSrc;
      uniform vec2 uTexel;
      void main() {
        vec3 sum = texture2D(tSrc, vUv).rgb * 0.227027;
        sum += (texture2D(tSrc, clamp(vUv + vec2(0.0, uTexel.y * 1.4), vec2(0.002), vec2(0.998))).rgb +
                texture2D(tSrc, clamp(vUv - vec2(0.0, uTexel.y * 1.4), vec2(0.002), vec2(0.998))).rgb) * 0.1945946;
        sum += (texture2D(tSrc, clamp(vUv + vec2(0.0, uTexel.y * 3.2), vec2(0.002), vec2(0.998))).rgb +
                texture2D(tSrc, clamp(vUv - vec2(0.0, uTexel.y * 3.2), vec2(0.002), vec2(0.998))).rgb) * 0.1216216;
        sum += (texture2D(tSrc, clamp(vUv + vec2(0.0, uTexel.y * 5.2), vec2(0.002), vec2(0.998))).rgb +
                texture2D(tSrc, clamp(vUv - vec2(0.0, uTexel.y * 5.2), vec2(0.002), vec2(0.998))).rgb) * 0.054054;
        gl_FragColor = vec4(sum, 1.0);
      }
    `,
    uniforms: { tSrc: { value: bloomRT_A.texture }, uTexel: { value: new THREE.Vector2(1 / 320, 1 / 190) } },
    depthTest: false, depthWrite: false
  });
  /* G4 + I2: Live 3D Song Color Grading & Optional Photo Shallow-Focus Post Pass */
  let liveFilterMode = 0; /* 0=orig, 1=ink, 2=gold, 3=moon */
  let liveDofAmt = 0.0;
  const bloomCompMat = new THREE.ShaderMaterial({
    vertexShader: FS_VERT,
    fragmentShader: /* glsl */`
      varying vec2 vUv;
      uniform sampler2D tBase;
      uniform sampler2D tBloom;
      uniform vec2 uTexel;
      uniform float uStrength;
      uniform float uFilterMode;
      uniform float uDofAmt;
      void main() {
        vec3 base = texture2D(tBase, vUv).rgb;
        if (uDofAmt > 0.01) {
          float rad = smoothstep(0.18, 0.62, length(vUv - 0.5));
          float r = uDofAmt * rad * 3.8;
          if (r > 0.05) {
            vec3 acc = base * 0.28;
            acc += texture2D(tBase, clamp(vUv + vec2( uTexel.x * r,  uTexel.y * r), vec2(0.002), vec2(0.998))).rgb * 0.18;
            acc += texture2D(tBase, clamp(vUv + vec2(-uTexel.x * r,  uTexel.y * r), vec2(0.002), vec2(0.998))).rgb * 0.18;
            acc += texture2D(tBase, clamp(vUv + vec2( uTexel.x * r, -uTexel.y * r), vec2(0.002), vec2(0.998))).rgb * 0.18;
            acc += texture2D(tBase, clamp(vUv + vec2(-uTexel.x * r, -uTexel.y * r), vec2(0.002), vec2(0.998))).rgb * 0.18;
            base = acc;
          }
        }
        vec3 glow = texture2D(tBloom, vUv).rgb;
        vec3 col = 1.0 - (1.0 - clamp(base, 0.0, 1.0)) * (1.0 - clamp(glow * uStrength, 0.0, 0.85));
        /* G4: Live Song-painting color-grading presets */
        if (uFilterMode > 0.5 && uFilterMode < 1.5) {
          float lm = dot(col, vec3(0.299, 0.587, 0.114));
          vec3 inkT = vec3(lm * 1.06, lm * 1.02, lm * 0.90);
          col = mix(col, inkT, 0.62);
        } else if (uFilterMode >= 1.5 && uFilterMode < 2.5) {
          float lm = dot(col, vec3(0.299, 0.587, 0.114));
          col = mix(vec3(lm), col, 1.24) * vec3(1.06, 1.02, 0.92);
        } else if (uFilterMode >= 2.5) {
          float lm = dot(col, vec3(0.299, 0.587, 0.114));
          col = mix(vec3(lm), col, 0.88) * vec3(0.84, 0.95, 1.12);
        }
        /* Gentle antique-silk corner vignette + linear-to-sRGB output encoding */
        vec2 d = (vUv - 0.5) * vec2(1.15, 1.05);
        float vig = 1.0 - smoothstep(0.44, 0.96, dot(d, d)) * 0.14;
        gl_FragColor = vec4(col * vig, 1.0);
        #include <colorspace_fragment>
      }
    `,
    uniforms: {
      tBase: { value: sceneRT.texture },
      tBloom: { value: bloomRT_B.texture },
      uTexel: { value: new THREE.Vector2(1 / 640, 1 / 380) },
      uStrength: { value: 0.34 },
      uFilterMode: { value: 0.0 },
      uDofAmt: { value: 0.0 }
    },
    depthTest: false, depthWrite: false
  });
  const fsQuad = new THREE.Mesh(fsGeo, bloomCompMat);
  fsScene.add(fsQuad);
  function resizePostRTs(w, h) {
    const dpr = renderer.getPixelRatio();
    const rw = Math.max(8, Math.floor(w * dpr));
    const rh = Math.max(8, Math.floor(h * dpr));
    const bw = Math.max(8, Math.floor(rw * 0.25));
    const bh = Math.max(8, Math.floor(rh * 0.25));
    sceneRT.setSize(rw, rh);
    bloomRT_A.setSize(bw, bh);
    bloomRT_B.setSize(bw, bh);
    bloomExtractMat.uniforms.uTexel.value.set(1 / bw, 1 / bh);
    bloomBlurVMat.uniforms.uTexel.value.set(1 / bw, 1 / bh);
    bloomCompMat.uniforms.uTexel.value.set(1 / rw, 1 / rh);
  }
  function renderSceneToScreen() {
    const needFilterOrDof = liveFilterMode > 0 || liveDofAmt > 0.01;
    const runBloom = bloomEnabled && qualityMode !== 'eco' && blueprintAmt < 0.85;
    const usePost = (runBloom || needFilterOrDof) && blueprintAmt < 0.85;
    if (!usePost) {
      renderer.setRenderTarget(null);
      renderer.render(scene, camera);
      return;
    }
    const nightW = clamp((curMoodColors.lantern - 0.35) / 1.85, 0.0, 1.0);
    /* P3: Selective high threshold so only lanterns, moon & glints bloom — never washing out night water */
    bloomExtractMat.uniforms.uThreshold.value = lerp(0.80, 0.60, nightW);
    bloomCompMat.uniforms.uStrength.value = runBloom ? lerp(0.18, 0.36, nightW) : 0.0;
    bloomCompMat.uniforms.uFilterMode.value = liveFilterMode;
    bloomCompMat.uniforms.uDofAmt.value = liveDofAmt;
    renderer.setRenderTarget(sceneRT);
    renderer.clear();
    renderer.render(scene, camera);
    if (runBloom) {
      fsQuad.material = bloomExtractMat;
      renderer.setRenderTarget(bloomRT_A);
      renderer.render(fsScene, fsCam);
      fsQuad.material = bloomBlurVMat;
      renderer.setRenderTarget(bloomRT_B);
      renderer.render(fsScene, fsCam);
    }
    fsQuad.material = bloomCompMat;
    renderer.setRenderTarget(null);
    renderer.render(fsScene, fsCam);
  }

  const skyUniforms = {
    uSkyTop: { value: new THREE.Color(0x6b623f) },
    uSkyMid: { value: new THREE.Color(0x8a7a4a) },
    uSkyBot: { value: new THREE.Color(0xa5935f) },
    uFogColor: shared.uFogColor,
    uSunDir: shared.uSunDir,
    uSunDisc: { value: new THREE.Color(0xfff5d8) },
    uPaintGrade: shared.uPaintGrade,
    uTime: shared.uTime,
    uThemeId: shared.uThemeId,
    uMistStrength: shared.uMistStrength,
    uLanternBoost: shared.uLanternBoost,
    uLightning: { value: 0.0 },
    uBrushTex: shared.uBrushTex
  };
  const skyMesh = new THREE.Mesh(
    new THREE.SphereGeometry(360, 40, 24),
    new THREE.ShaderMaterial({ vertexShader: SKY_VERT, fragmentShader: SKY_FRAG, uniforms: skyUniforms, side: THREE.BackSide, depthWrite: false })
  );
  scene.add(skyMesh);

  const rippleArray = Array.from({ length: 12 }, () => new THREE.Vector4(0, 0, -99, 0));
  let rippleCursor = 0;
  function spawnRipple(x, z, strength = 1.0) {
    rippleArray[rippleCursor].set(x, z, shared.uTime.value, clamp(strength, 0.12, 1.6));
    rippleCursor = (rippleCursor + 1) % rippleArray.length;
  }

  const defaultHeightTex = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1, THREE.RGBAFormat);
  defaultHeightTex.needsUpdate = true;

  function buildTerrainHeightTexture(meta) {
    if (!meta || !meta.heights || !meta.gridW || !meta.gridH) return null;
    const w = meta.gridW, h = meta.gridH;
    const raw = meta.heights;
    let bufA = new Float32Array(w * h);
    let bufB = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) bufA[i] = Math.max(0, raw[i]);
    /* Multi-pass box diffusion to capture coastal mountain shadow & reflection reach */
    for (let pass = 0; pass < 4; pass++) {
      for (let y = 0; y < h; y++) {
        const y0 = Math.max(0, y - 1), y1 = Math.min(h - 1, y + 1);
        for (let x = 0; x < w; x++) {
          const x0 = Math.max(0, x - 1), x1 = Math.min(w - 1, x + 1);
          bufB[y * w + x] = (
            bufA[y * w + x] * 2.0 +
            bufA[y * w + x0] + bufA[y * w + x1] +
            bufA[y0 * w + x] + bufA[y1 * w + x]
          ) / 6.0;
        }
      }
      const tmp = bufA; bufA = bufB; bufB = tmp;
    }
    const data = new Uint8Array(w * h * 4);
    for (let i = 0; i < w * h; i++) {
      const rh = clamp((raw[i] + 1.0) / 5.0, 0, 1);
      const ao = clamp(bufA[i] / 2.6, 0, 1);
      data[i * 4] = Math.round(rh * 255);
      data[i * 4 + 1] = Math.round(ao * 255);
      data[i * 4 + 2] = 0;
      data[i * 4 + 3] = 255;
    }
    const tex = new THREE.DataTexture(data, w, h, THREE.RGBAFormat);
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.needsUpdate = true;
    return tex;
  }

  const bgBoatUniformArr = [
    new THREE.Vector4(0, 0, 0, 0),
    new THREE.Vector4(0, 0, 0, 0),
    new THREE.Vector4(0, 0, 0, 0)
  ];
  const riverLanternUniformArr = Array.from({ length: 8 }, () => new THREE.Vector4(0, 0, 0, 0));
  const waterUniforms = {
    uTime: shared.uTime,
    uFlowPhase: shared.uFlowPhase,
    uFlowDir: { value: new THREE.Vector2(0.88, 0.47).normalize() },
    uFlowSpeed: { value: 1.0 },
    uRipples: { value: rippleArray },
    uBoatWake: { value: new THREE.Vector4(0, 0, 0, 0) },
    uBgBoatPos: { value: bgBoatUniformArr },
    uRiverLanterns: { value: riverLanternUniformArr },
    uWaterDeep: { value: new THREE.Color(0x3b5b52) },
    uWaterShallow: { value: new THREE.Color(0x768b66) },
    uSkyTop: skyUniforms.uSkyTop,
    uSkyMid: skyUniforms.uSkyMid,
    uSkyBot: skyUniforms.uSkyBot,
    uFogColor: shared.uFogColor,
    uSunDir: shared.uSunDir,
    uSunDisc: skyUniforms.uSunDisc,
    uPaintGrade: shared.uPaintGrade,
    uFogDensity: shared.uFogDensity,
    uMistStrength: shared.uMistStrength,
    uThemeId: shared.uThemeId,
    uLanternBoost: shared.uLanternBoost,
    uBlueprint: shared.uBlueprint,
    uBrushTex: shared.uBrushTex,
    uQianliMap: { value: brushTex },
    uHeightMap: { value: defaultHeightTex },
    uHeightBounds: { value: new THREE.Vector4(-98, 98, -104, -7) },
    uHasHeightMap: { value: 0.0 },
    uPlanarRefl: { value: reflectRT.texture },
    uHasPlanarRefl: { value: 1.0 },
    uSunShadowMap: shared.uSunShadowMap,
    uSunShadowMatrix: shared.uSunShadowMatrix,
    uHasSunShadow: shared.uHasSunShadow
  };
  const waterMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(540, 540, 1, 1),
    new THREE.ShaderMaterial({ vertexShader: WATER_VERT, fragmentShader: WATER_FRAG, uniforms: waterUniforms })
  );
  waterMesh.rotation.x = -Math.PI / 2;
  waterMesh.position.y = 0.0;
  waterMesh.userData.interactKind = 'water';
  waterMesh.userData.interactLabel = '江面碧波';
  scene.add(waterMesh);

  /* Interactive Burst Particles (Tree-shake falling leaves/petals & water splash spray!) */
  const BURST_MAX = 128;
  const burstPos = new Float32Array(BURST_MAX * 3);
  const burstCol = new Float32Array(BURST_MAX * 3);
  const burstVel = Array.from({ length: BURST_MAX }, () => new THREE.Vector3());
  const burstLife = new Float32Array(BURST_MAX);
  const burstMaxLife = new Float32Array(BURST_MAX);
  const burstKind = new Uint8Array(BURST_MAX);
  let burstCursor = 0;
  const burstGeo = new THREE.BufferGeometry();
  burstGeo.setAttribute('position', new THREE.BufferAttribute(burstPos, 3));
  burstGeo.setAttribute('color', new THREE.BufferAttribute(burstCol, 3));
  const burstPoints = new THREE.Points(
    burstGeo,
    new THREE.PointsMaterial({ map: softParticleTex, size: 0.24, vertexColors: true, transparent: true, opacity: 0.86, alphaTest: 0.02, depthWrite: false })
  );
  burstPoints.frustumCulled = false;
  scene.add(burstPoints);

  function emitBurst(origin, kind = 'splash', count = 16) {
    const isLeaf = kind === 'leaf';
    for (let i = 0; i < count; i++) {
      const idx = burstCursor;
      burstCursor = (burstCursor + 1) % BURST_MAX;
      burstLife[idx] = 0.001;
      burstMaxLife[idx] = isLeaf ? (1.8 + Math.random() * 1.4) : (0.55 + Math.random() * 0.42);
      burstKind[idx] = isLeaf ? 1 : 0;
      const ang = Math.random() * Math.PI * 2;
      const rad = isLeaf ? Math.random() * 0.9 : Math.random() * 0.28;
      burstPos[idx * 3] = origin.x + Math.cos(ang) * rad;
      burstPos[idx * 3 + 1] = origin.y + (isLeaf ? Math.random() * 0.8 : 0.08);
      burstPos[idx * 3 + 2] = origin.z + Math.sin(ang) * rad;
      if (isLeaf) {
        const spd = 0.5 + Math.random() * 1.1;
        burstVel[idx].set(Math.cos(ang) * spd, 0.35 + Math.random() * 0.7, Math.sin(ang) * spd);
        const isAut = currentTheme === 0 && shared.uSeasonAutumn.value > 0.35;
        const palette = isAut ? (Math.random() < 0.5 ? [0.76, 0.28, 0.16] : [0.80, 0.50, 0.18])
          : currentTheme === 0 ? [0.24, 0.48, 0.34] : currentTheme === 1 ? [0.46, 0.42, 0.28] : [0.58, 0.44, 0.26];
        const shade = 0.85 + Math.random() * 0.3;
        burstCol[idx * 3] = palette[0] * shade;
        burstCol[idx * 3 + 1] = palette[1] * shade;
        burstCol[idx * 3 + 2] = palette[2] * shade;
      } else {
        const spd = 0.65 + Math.random() * 1.25;
        burstVel[idx].set(Math.cos(ang) * spd, 1.35 + Math.random() * 1.45, Math.sin(ang) * spd);
        burstCol[idx * 3] = 0.92;
        burstCol[idx * 3 + 1] = 0.90;
        burstCol[idx * 3 + 2] = 0.80;
      }
    }
    burstGeo.attributes.position.needsUpdate = true;
    burstGeo.attributes.color.needsUpdate = true;
  }

  function stepBurstParticles(dt, windMul) {
    let anyActive = false;
    const fDir = waterUniforms.uFlowDir.value;
    for (let i = 0; i < BURST_MAX; i++) {
      if (burstLife[i] <= 0) {
        burstPos[i * 3 + 1] = -999;
        continue;
      }
      burstLife[i] += dt;
      if (burstLife[i] >= burstMaxLife[i]) {
        burstLife[i] = 0;
        burstPos[i * 3 + 1] = -999;
        anyActive = true;
        continue;
      }
      anyActive = true;
      const v = burstVel[i];
      if (burstKind[i] === 1) {
        v.x += (fDir.x * 0.65 * windMul + Math.sin(shared.uTime.value * 3.2 + i) * 0.55) * dt;
        v.z += (fDir.y * 0.65 * windMul + Math.cos(shared.uTime.value * 2.8 + i) * 0.55) * dt;
        v.y -= 1.05 * dt;
        v.multiplyScalar(Math.max(0.85, 1.0 - dt * 0.9));
      } else {
        v.y -= 6.8 * dt;
      }
      burstPos[i * 3] += v.x * dt;
      burstPos[i * 3 + 1] = Math.max(0.03, burstPos[i * 3 + 1] + v.y * dt);
      burstPos[i * 3 + 2] += v.z * dt;
    }
    if (anyActive) burstGeo.attributes.position.needsUpdate = true;
  }

  /* Weather 3D GPU Particle Field */
  const PCOUNT = 1200;
  const pPos = new Float32Array(PCOUNT * 3);
  const pSeed = new Float32Array(PCOUNT);
  for (let i = 0; i < PCOUNT; i++) {
    pPos[i * 3] = (Math.random() - 0.5) * 48;
    pPos[i * 3 + 1] = Math.random() * 28;
    pPos[i * 3 + 2] = (Math.random() - 0.5) * 48;
    pSeed[i] = Math.random();
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  pGeo.setAttribute('aSeed', new THREE.BufferAttribute(pSeed, 1));
  const particleUniforms = { uTime: shared.uTime, uMode: { value: 0 }, uWind: shared.uWind, uOpacity: { value: 0 }, uCamPos: { value: new THREE.Vector3() } };
  const weatherPoints = new THREE.Points(
    pGeo,
    new THREE.ShaderMaterial({ vertexShader: PARTICLE_VERT, fragmentShader: PARTICLE_FRAG, uniforms: particleUniforms, transparent: true, depthWrite: false })
  );
  weatherPoints.frustumCulled = false;
  scene.add(weatherPoints);

  const craneFleet = createCraneFleet(gltfLoader, shared, brushTex, 14);
  scene.add(craneFleet.group);

  /* Per-Theme True-3D World Slots */
  const themeSlots = THEME_CONFIGS.map((cfg) => {
    const root = new THREE.Group();
    root.visible = false;
    scene.add(root);

    /* Load native Palace Museum 5.6K painting canvas, relief normal & authentic 斧劈皴 brushwork textures */
    const canvasTex = texLoader.load(cfg.id === 2 ? 'art/zaochun.webp' : `${cfg.hybridDir}/canvas_full.webp`);
    canvasTex.colorSpace = THREE.SRGBColorSpace;
    canvasTex.anisotropy = maxAniso;

    const reliefNrmTex = texLoader.load(`${cfg.hybridDir}/${cfg.id === 0 ? 'relief_normal.webp' : 'relief_normal.png'}`);
    reliefNrmTex.colorSpace = THREE.NoColorSpace;
    reliefNrmTex.anisotropy = maxAniso;

    const brush = cfg.id === 2 ? 'cliff11' : 'rock_cunfa';
    const rockCunfaTex = texLoader.load(`${cfg.hybridDir}/${brush}.webp`);
    rockCunfaTex.colorSpace = THREE.SRGBColorSpace;
    rockCunfaTex.wrapS = rockCunfaTex.wrapT = THREE.RepeatWrapping;
    rockCunfaTex.anisotropy = maxAniso;

    const rockCunfaNrm = texLoader.load(`${cfg.hybridDir}/${cfg.id === 0 ? 'rock_cunfa_normal.webp' : 'rock_cunfa_normal.png'}`);
    rockCunfaNrm.colorSpace = THREE.NoColorSpace;
    rockCunfaNrm.wrapS = rockCunfaNrm.wrapT = THREE.RepeatWrapping;
    rockCunfaNrm.anisotropy = maxAniso;

    let surroundMat = null;
    if (cfg.surroundModel && cfg.surroundMap) {
      const surroundTex = texLoader.load(cfg.surroundMap);
      surroundTex.colorSpace = THREE.SRGBColorSpace;
      surroundTex.wrapS = THREE.RepeatWrapping;
      surroundTex.wrapT = THREE.ClampToEdgeWrapping;
      surroundTex.anisotropy = maxAniso;
      surroundMat = new THREE.ShaderMaterial({
        vertexShader: SURROUND_MOUNTAIN_VERT,
        fragmentShader: SURROUND_MOUNTAIN_FRAG,
        vertexColors: true,
        uniforms: {
          ...shared,
          uSurroundMap: { value: surroundTex },
          uRockCunfaMap: { value: rockCunfaTex },
          uRockCunfaNormal: { value: rockCunfaNrm }
        },
        side: THREE.DoubleSide
      });
    }

    /* Ethereal Distant Sky-Scroll Veil only when configured (omitted for open-sky qianli!) */
    const sv = cfg.skyVeil;
    if (sv) {
      const veilMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(sv.W, sv.H),
        new THREE.ShaderMaterial({
          vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
          fragmentShader: VEIL_FRAG,
          uniforms: {
            uCanvasMap: { value: canvasTex },
            uPaintGrade: shared.uPaintGrade,
            uFogColor: shared.uFogColor,
            uVeilOpacity: { value: sv.op },
            uBlueprint: shared.uBlueprint
          },
          transparent: true,
          depthWrite: false,
          side: THREE.DoubleSide
        })
      );
      veilMesh.position.set(0, sv.yCenter, sv.zPos);
      root.add(veilMesh);
    }

    const terrainGroup = new THREE.Group();
    root.add(terrainGroup);

    const heroGroup = new THREE.Group();
    root.add(heroGroup);

    let wfMist = null;
    if (cfg.waterfallPos) {
      const wfMat = new THREE.ShaderMaterial({
        vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
        fragmentShader: WATERFALL_FRAG,
        uniforms: { uFallOpacity: { value: 1 }, uFlowPhase: shared.uFlowPhase, uSunColor: shared.uSunColor, uPaintGrade: shared.uPaintGrade, uBrushTex: shared.uBrushTex, uThemeId: shared.uThemeId, uFogColor: shared.uFogColor },
        transparent: true, depthWrite: false, side: THREE.DoubleSide
      });
      if (cfg.id === 0) {
        const makeCurtain = (w, h, arcZ, bendY) => {
          const g = new THREE.PlaneGeometry(w, h, 8, 12);
          const p = g.attributes.position;
          for (let i = 0; i < p.count; i++) {
            const x = p.getX(i), y = p.getY(i);
            const nx = x / (w * 0.5), ny = (y + h * 0.5) / h;
            const zCurve = (1.0 - nx * nx) * arcZ + (1.0 - ny) * (1.0 - ny) * bendY;
            p.setZ(i, zCurve);
          }
          g.computeVertexNormals();
          return new THREE.Mesh(g, wfMat);
        };
        const wfMain = makeCurtain(1.18, 4.5, 0.24, 0.42);
        wfMain.position.set(...cfg.waterfallPos);
        wfMain.rotation.y = -0.14;
        root.add(wfMain);
        const wfBack = makeCurtain(0.86, 4.2, 0.14, 0.24);
        wfBack.position.set(cfg.waterfallPos[0] + 0.18, cfg.waterfallPos[1] - 0.08, cfg.waterfallPos[2] - 0.16);
        wfBack.rotation.y = 0.06;
        root.add(wfBack);
        if (cfg.id === 0) {
          /* E2: Subtle rocky-ledge foam shimmer sitting cleanly on top of the real gorge trough (y=+1.58 at -28.8,-21.2) */
          const ledgeFoam = new THREE.Mesh(
            new THREE.RingGeometry(0.28, 1.25, 22),
            new THREE.MeshBasicMaterial({ map: softParticleTex, color: 0xefeade, transparent: true, opacity: 0.42, depthWrite: false, side: THREE.DoubleSide })
          );
          ledgeFoam.rotation.x = -Math.PI / 2;
          ledgeFoam.position.set(-28.80, 1.62, -21.20);
          root.add(ledgeFoam);
        }

        const MCOUNT = 34;
        const mPos = new Float32Array(MCOUNT * 3);
        const mSeed = new Float32Array(MCOUNT);
        for (let i = 0; i < MCOUNT; i++) {
          mSeed[i] = Math.random();
          mPos[i * 3] = cfg.waterfallPos[0] + (Math.random() - 0.5) * 1.4;
          mPos[i * 3 + 1] = cfg.waterfallPos[1] - 2.0 + Math.random() * 1.3;
          mPos[i * 3 + 2] = cfg.waterfallPos[2] + 0.55 + (Math.random() - 0.5) * 0.9;
        }
        const mGeo = new THREE.BufferGeometry();
        mGeo.setAttribute('position', new THREE.BufferAttribute(mPos, 3));
        const mMat = new THREE.PointsMaterial({
          map: softParticleTex, color: 0xd4ceb8, size: 0.78, transparent: true, opacity: 0.15, depthWrite: false
        });
        const mPts = new THREE.Points(mGeo, mMat);
        mPts.frustumCulled = false;
        root.add(mPts);
        wfMist = { opacity: wfMat.uniforms.uFallOpacity, geo: mGeo, pos: mPos, seeds: mSeed, mat: mMat, origin: [cfg.waterfallPos[0], cfg.waterfallPos[1] - 2.0, cfg.waterfallPos[2] + 0.55] };
      } else {
        wfMat.uniforms.uFallOpacity.value = 0.72;
        for (const offset of [-0.14, 0.14]) {
          const ribbon = new THREE.PlaneGeometry(offset < 0 ? 0.58 : 0.30, 8.2, 6, 40);
          const p = ribbon.attributes.position;
          for (let i = 0; i < p.count; i++) {
            const t = 0.5 - p.getY(i) / 8.2;
            const ledge = THREE.MathUtils.smoothstep(t, 0.38, 0.58);
            p.setXYZ(i, offset + p.getX(i) * (0.68 + 0.75 * t) - 0.32 * ledge + 0.08 * Math.sin(t * 8),
              2.2 - 8.2 * t, -1.6 + 2.5 * t + 1.0 * ledge + 0.38 * t * t);
          }
          const fall = new THREE.Mesh(ribbon, wfMat);
          fall.position.set(...cfg.waterfallPos);
          root.add(fall);
        }
        /* Upper cascade in Zaochun right-mid valley smoothly connecting into lower rock basin */
        const upRibbon = new THREE.PlaneGeometry(0.44, 6.2, 5, 28);
        const upPos = upRibbon.attributes.position;
        for (let i = 0; i < upPos.count; i++) {
          const t = 0.5 - upPos.getY(i) / 6.2;
          upPos.setXYZ(i, upPos.getX(i) * (0.65 + 0.65 * t) + 0.06 * Math.sin(t * 7), 1.8 - 6.2 * t, -0.8 + 2.3 * t);
        }
        const upFall = new THREE.Mesh(upRibbon, wfMat);
        upFall.position.set(6.21, 14.6, -20.6);
        root.add(upFall);
      }
    }

    const DRIFT_N = 84;
    const rz = cfg.riverZone || { minX: -28, maxX: 24, minZ: -36, maxZ: 6 };
    const driftPos = new Float32Array(DRIFT_N * 3);
    const driftCol = new Float32Array(DRIFT_N * 3);
    const driftSeeds = new Float32Array(DRIFT_N);
    for (let i = 0; i < DRIFT_N; i++) {
      driftPos[i * 3] = lerp(rz.minX, rz.maxX, Math.random());
      driftPos[i * 3 + 1] = 0.036;
      driftPos[i * 3 + 2] = lerp(rz.minZ, rz.maxZ, Math.random());
      driftSeeds[i] = Math.random() * Math.PI * 2;
      const isFoam = i % 3 === 0;
      if (isFoam) {
        driftCol[i * 3] = 0.88; driftCol[i * 3 + 1] = 0.85; driftCol[i * 3 + 2] = 0.74;
      } else if (cfg.id === 0) {
        driftCol[i * 3] = 0.48; driftCol[i * 3 + 1] = 0.60; driftCol[i * 3 + 2] = 0.36;
      } else if (cfg.id === 1) {
        driftCol[i * 3] = 0.52; driftCol[i * 3 + 1] = 0.44; driftCol[i * 3 + 2] = 0.30;
      } else {
        driftCol[i * 3] = 0.74; driftCol[i * 3 + 1] = 0.62; driftCol[i * 3 + 2] = 0.48;
      }
    }
    const driftGeo = new THREE.BufferGeometry();
    driftGeo.setAttribute('position', new THREE.BufferAttribute(driftPos, 3));
    driftGeo.setAttribute('color', new THREE.BufferAttribute(driftCol, 3));
    const driftPoints = new THREE.Points(
      driftGeo,
      new THREE.PointsMaterial({ map: softParticleTex, size: cfg.id === 2 ? 0.055 : 0.20, vertexColors: true, transparent: true, opacity: cfg.id === 2 ? 0.28 : 0.66, alphaTest: 0.02, depthWrite: false })
    );
    driftPoints.frustumCulled = false;
    root.add(driftPoints);

    const boats = [];
    const pickMeshes = [];
    const glowGroup = new THREE.Group();
    const glowSprites = [];
    const figures = [];
    let tourBoat = null;

    if (cfg.tourBoat && cfg.tourBoat.points?.length >= 3) {
      const tbCfg = cfg.tourBoat;
      const barge = createTourBarge(shared, brushTex, cfg.id);
      const curvePts = tbCfg.points.map(([x, z]) => new THREE.Vector3(x, -0.02, z));
      const curve = new THREE.CatmullRomCurve3(curvePts, true, 'catmullrom', 0.45);
      const dockPos = tbCfg.dockPos ? new THREE.Vector3(...tbCfg.dockPos) : curve.getPointAt(tbCfg.startT || 0);
      const tan0 = curve.getTangentAt(tbCfg.startT || 0);
      const dockHeading = Number.isFinite(tbCfg.dockHeading) ? tbCfg.dockHeading : Math.atan2(tan0.x, tan0.z);
      barge.holder.position.set(dockPos.x, -0.02, dockPos.z);
      barge.holder.scale.setScalar(tbCfg.scale || 0.60);
      barge.holder.rotation.y = dockHeading;
      heroGroup.add(barge.holder);
      barge.holder.updateMatrixWorld(true);

      const bIdx = 0;
      const bargeLabel = tbCfg.name + (tbCfg.dockAtStart ? '（岸边渡口停靠）' : '（自动游览航线）');
      barge.holder.traverse((o) => {
        if (!o.isMesh) return;
        o.userData.interactKind = 'boat';
        o.userData.boatIndex = bIdx;
        o.userData.isTourBoat = true;
        o.userData.interactLabel = bargeLabel;
        pickMeshes.push(o);
        if (/lantern/i.test(o.name || '') && !/(post|pole|bracket|roof|cap|tassel|frame|grp)/i.test(o.name || '')) {
          const spMat = new THREE.SpriteMaterial({
            map: glowTex, color: 0xffc66d, transparent: true, opacity: 0.42, blending: THREE.AdditiveBlending, depthWrite: false
          });
          const sp = new THREE.Sprite(spMat);
          sp.position.copy(o.position);
          sp.scale.set(0.46, 0.46, 1.0);
          barge.holder.add(sp);
          glowSprites.push({ sprite: sp, mat: spMat, phase: o.position.x * 2.1, attached: true });
        }
      });

      tourBoat = {
        obj: barge.holder,
        oarPivot: barge.oarPivot,
        boatman: barge.boatman,
        name: tbCfg.name,
        dockName: tbCfg.dockName || tbCfg.stops?.[0]?.name || '岸边渡口',
        nearbyLabel: tbCfg.nearbyLabel || '岸边泊舟',
        disembarkLabel: tbCfg.disembarkLabel || '归岸泊舟 · 登岸漫步',
        modelUrl: tbCfg.modelUrl || null,
        curve,
        stops: tbCfg.stops || [],
        baseSpeed: tbCfg.baseSpeed || 0.0085,
        scale: tbCfg.scale || 0.60,
        t: tbCfg.startT || 0,
        heading: dockHeading,
        dockAtStart: Boolean(tbCfg.dockAtStart),
        moored: Boolean(tbCfg.dockAtStart),
        dockPos: dockPos.clone(),
        dockHeading,
        disembarkPos: tbCfg.disembarkPos ? [...tbCfg.disembarkPos] : null,
        disembarkYaw: Number.isFinite(tbCfg.disembarkYaw) ? tbCfg.disembarkYaw : dockHeading,
        launchEase: 0,
        dockRippleTimer: 0.6,
        oarPhase: 0,
        wakeTimer: 0,
        speedWorld: 0,
        lastStopIdx: -1,
        loopCount: 0
      };
      boats.push({
        obj: barge.holder,
        oarPivot: barge.oarPivot,
        name: tbCfg.name,
        isTourBoat: true,
        basePos: barge.holder.position.clone(),
        baseRotZ: 0,
        baseRotX: 0,
        bowAxisOffset: 0.0,
        deckY: 0.20 * (tbCfg.scale || 0.60),
        halfLen: 2.0 * (tbCfg.scale || 0.60),
        phase: 0.2
      });
    }

    /* Warm golden riverside fireflies / dusk-night atmosphere around Qianli bridge, willows & ferry pier */
    let fireflies = null;
    if (cfg.id === 0) {
      const FCOUNT = 46;
      const fPos = new Float32Array(FCOUNT * 3);
      const fBase = new Float32Array(FCOUNT * 3);
      const fSeed = new Float32Array(FCOUNT);
      for (let i = 0; i < FCOUNT; i++) {
        const bx = -15.5 + Math.random() * 19.0;
        const by = 0.35 + Math.random() * 2.4;
        const bz = -21.5 + Math.random() * 10.5;
        fBase[i * 3] = fPos[i * 3] = bx;
        fBase[i * 3 + 1] = fPos[i * 3 + 1] = by;
        fBase[i * 3 + 2] = fPos[i * 3 + 2] = bz;
        fSeed[i] = Math.random() * Math.PI * 2;
      }
      const fGeo = new THREE.BufferGeometry();
      fGeo.setAttribute('position', new THREE.BufferAttribute(fPos, 3));
      const fMat = new THREE.PointsMaterial({
        map: glowTex, color: 0xffe296, size: 0.24, transparent: true, opacity: 0.0,
        blending: THREE.AdditiveBlending, depthWrite: false
      });
      const fPts = new THREE.Points(fGeo, fMat);
      fPts.frustumCulled = false;
      root.add(fPts);
      fireflies = { geo: fGeo, mat: fMat, pos: fPos, base: fBase, seeds: fSeed };
    }

    /* Delicate chimney smoke rising from LeftVillage & ValleyManor + sunlit willow catkins around bridge & cove */
    let villageSmoke = null;
    let willowCatkins = null;
    let mooringRope = null;
    let koiSchool = null;
    let riverGulls = null;
    if (cfg.id === 0) {
      /* G1: Dynamic catenary hemp mooring rope linking Shore_MooringPost (-11.40, -17.20) to moored barge bow */
      const ropeCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-11.40, 0.36, -17.20),
        new THREE.Vector3(-10.42, 0.14, -17.70),
        new THREE.Vector3(-9.36, 0.24, -18.10)
      ]);
      const ropeMesh = new THREE.Mesh(
        new THREE.TubeGeometry(ropeCurve, 14, 0.014, 6, false),
        new THREE.MeshBasicMaterial({ color: 0x8e744b })
      );
      root.add(ropeMesh);
      mooringRope = ropeMesh;

      /* G3: Shallow-water swimming Koi fish near willow cove & west bridge span (scatter on water clicks!) */
      const koiGroup = new THREE.Group();
      const koiList = [];
      const koiBodyGeo = new THREE.ConeGeometry(0.028, 0.14, 6);
      koiBodyGeo.rotateX(Math.PI * 0.5);
      const koiTailGeo = new THREE.PlaneGeometry(0.06, 0.036);
      koiTailGeo.rotateY(Math.PI * 0.5);
      const koiColors = [0x8e422e, 0x9c6836, 0xc2b89e, 0x7e3728, 0x9c7c40];
      for (let i = 0; i < 12; i++) {
        const isCove = i < 7;
        const cx = isCove ? -10.05 : -7.65;
        const cz = isCove ? -18.05 : -14.05;
        const fish = new THREE.Group();
        const kMat = new THREE.MeshBasicMaterial({
          color: koiColors[i % koiColors.length], transparent: true, opacity: 0.36, side: THREE.DoubleSide
        });
        const body = new THREE.Mesh(koiBodyGeo, kMat);
        const tail = new THREE.Mesh(koiTailGeo, kMat);
        tail.position.z = -0.085;
        fish.add(body, tail);
        koiGroup.add(fish);
        koiList.push({
          mesh: fish, tail, finL: null, finR: null, cx, cz,
          rx: 0.55 + (i % 4) * 0.28, rz: 0.45 + ((i + 1) % 3) * 0.25,
          x: cx + Math.cos(i * 1.15) * (0.45 + (i % 4) * 0.22),
          z: cz + Math.sin(i * 1.15) * (0.38 + ((i + 1) % 3) * 0.20),
          yaw: i * 1.15 + Math.PI * 0.5,
          pitch: 0,
          speed: 0.24 + (i % 4) * 0.05,
          turnRate: 0,
          swimPhase: i * 1.7,
          burstTimer: 0.8 + (i % 5) * 0.65,
          burstDur: 0,
          wanderYaw: i * 1.15 + Math.PI * 0.5,
          targetCrumb: -1,
          reactDelay: 0,
          nibbleTimer: 0,
          scurryTimer: 0,
          yOff: 0.012 - (i % 3) * 0.004
        });
      }
      root.add(koiGroup);
      koiSchool = { group: koiGroup, fish: koiList };

      /* G3: Low-skimming River Gulls gliding gracefully above the inner bay & bridge arches */
      const gullGroup = new THREE.Group();
      const gullList = [];
      const gullMat = new THREE.MeshBasicMaterial({ color: 0xefe9d8, side: THREE.DoubleSide });
      const tipMat = new THREE.MeshBasicMaterial({ color: 0x222a28, side: THREE.DoubleSide });
      const wLGeo = new THREE.BufferGeometry();
      wLGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, 0, 0.06, -0.34, 0.03, -0.02, 0, 0, -0.09]), 3));
      const wRGeo = new THREE.BufferGeometry();
      wRGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, 0, 0.06, 0.34, 0.03, -0.02, 0, 0, -0.09]), 3));
      const bGeo = new THREE.BufferGeometry();
      bGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, 0, 0.16, -0.04, 0, -0.14, 0.04, 0, -0.14]), 3));
      const gullPaths = [
        { cx: -8.5, cy: 2.00, cz: -22.0, rx: 6.2, rz: 3.8, spd: 0.42, ph: 0.4 },
        { cx: -6.2, cy: 2.50, cz: -24.5, rx: 7.8, rz: 4.4, spd: 0.36, ph: 1.9 },
        { cx: -13.5, cy: 2.20, cz: -29.5, rx: 7.2, rz: 4.0, spd: 0.38, ph: 3.1 },
        { cx: -4.2, cy: 1.85, cz: -8.4,  rx: 5.2, rz: 2.1, spd: 0.44, ph: 4.5 },
        { cx: -15.5, cy: 2.70, cz: -34.0, rx: 7.6, rz: 4.8, spd: 0.34, ph: 5.2 },
        { cx: -5.4, cy: 2.35, cz: -20.5, rx: 5.4, rz: 3.0, spd: 0.40, ph: 2.6 }
      ];
      for (const gp of gullPaths) {
        const g = new THREE.Group();
        g.rotation.order = 'YXZ';
        const wl = new THREE.Mesh(wLGeo, gullMat);
        const wr = new THREE.Mesh(wRGeo, gullMat);
        const bd = new THREE.Mesh(bGeo, tipMat);
        g.add(wl, wr, bd);
        gullGroup.add(g);
        gullList.push({ mesh: g, wl, wr, prevYaw: gp.ph, bank: 0, pitch: 0, wingPh: gp.ph * 2.0, ...gp });
      }
      root.add(gullGroup);
      riverGulls = { group: gullGroup, birds: gullList };

      const chimneys = [
        [-13.05, 1.95, -13.90],
        [10.75, 2.55, -20.05]
      ];
      const SCOUNT = 32;
      const sPos = new Float32Array(SCOUNT * 3);
      const sPhase = new Float32Array(SCOUNT);
      const sHome = new Uint8Array(SCOUNT);
      for (let i = 0; i < SCOUNT; i++) {
        sHome[i] = i % chimneys.length;
        sPhase[i] = Math.random();
        const ch = chimneys[sHome[i]];
        sPos[i * 3] = ch[0]; sPos[i * 3 + 1] = ch[1]; sPos[i * 3 + 2] = ch[2];
      }
      const sGeo = new THREE.BufferGeometry();
      sGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
      const sMat = new THREE.PointsMaterial({
        map: softParticleTex, color: 0xd9d2be, size: 0.36, transparent: true, opacity: 0.10, depthWrite: false
      });
      const sPts = new THREE.Points(sGeo, sMat);
      sPts.frustumCulled = false;
      root.add(sPts);
      villageSmoke = { geo: sGeo, pos: sPos, phase: sPhase, home: sHome, chimneys, mat: sMat };

      const CCOUNT = 38;
      const cPos = new Float32Array(CCOUNT * 3);
      const cBase = new Float32Array(CCOUNT * 3);
      const cSeed = new Float32Array(CCOUNT);
      for (let i = 0; i < CCOUNT; i++) {
        const bx = -13.8 + Math.random() * 18.5;
        const by = 0.55 + Math.random() * 2.8;
        const bz = -19.0 + Math.random() * 7.5;
        cBase[i * 3] = cPos[i * 3] = bx;
        cBase[i * 3 + 1] = cPos[i * 3 + 1] = by;
        cBase[i * 3 + 2] = cPos[i * 3 + 2] = bz;
        cSeed[i] = Math.random() * Math.PI * 2;
      }
      const cGeo = new THREE.BufferGeometry();
      cGeo.setAttribute('position', new THREE.BufferAttribute(cPos, 3));
      const cMat = new THREE.PointsMaterial({
        map: softParticleTex, color: 0xf7f1dc, size: 0.11, transparent: true, opacity: 0.42, depthWrite: false
      });
      const cPts = new THREE.Points(cGeo, cMat);
      cPts.frustumCulled = false;
      root.add(cPts);
      willowCatkins = { geo: cGeo, pos: cPos, base: cBase, seeds: cSeed, mat: cMat };
    }

    const cloudGroup = new THREE.Group();
    const clouds = [];
    for (const cb of cfg.cloudBands) {
      const cMat = new THREE.MeshBasicMaterial({
        map: cloudTex, color: new THREE.Color(0xf4eee0), transparent: true, opacity: cb.op, depthWrite: false, side: THREE.DoubleSide
      });
      const cm = new THREE.Mesh(new THREE.PlaneGeometry(cb.scale[0], cb.scale[1]), cMat);
      cm.position.set(cb.pos[0], cb.pos[1], cb.pos[2]);
      cloudGroup.add(cm);
      clouds.push({ mesh: cm, baseX: cb.pos[0], baseOp: cb.op, speed: cb.speed, mat: cMat });
    }
    root.add(cloudGroup);

    root.add(glowGroup);

    const blueprintGroup = createBlueprintOverlay(cfg);
    root.add(blueprintGroup);

    const wireGroup = new THREE.Group();
    wireGroup.visible = false;
    root.add(wireGroup);

    const pr = cfg.proj;
    const sceneKey = cfg.hybridDir.split('/').pop();
    const cunTex13 = makeCunTexture13(sceneKey, 512);
    const terrainMat = new THREE.ShaderMaterial({
      vertexShader: VOL_MOUNTAIN_VERT,
      fragmentShader: VOL_MOUNTAIN_FRAG_13,
      vertexColors: true,
      uniforms: {
        ...shared,
        uCanvasMap: { value: canvasTex },
        uInkTrace: { value: cfg.id === 0 ? canvasTex : texLoader.load(`${cfg.hybridDir}/ink12.webp`) },
        uCun13: { value: cunTex13 },
        uReliefNormalMap: { value: reliefNrmTex },
        uRockCunfaMap: { value: cunTex13 || rockCunfaTex },
        uRockCunfaNormal: { value: (cunTex13 && cunTex13.normalMap) || rockCunfaNrm },
        uProjEye: { value: new THREE.Vector3(...pr.eRef) },
        uProjZRef: { value: pr.zRef },
        uProjWH: { value: new THREE.Vector2(pr.wRef, pr.hRef) },
        uProjYBase: { value: pr.yBase }
      },
      side: THREE.DoubleSide
    });

    /* Q1: Volumetric Dawn/Dusk Sunbeams + Q2: River Lanterns + R2: Koi Bait + 3B: Perching Song White Egrets */
    let sunbeams = null;
    let riverLanterns = null;
    let koiBait = null;
    let egrets = null;
    if (cfg.id === 0) {
      const sbGroup = new THREE.Group();
      const sbMat = new THREE.ShaderMaterial({
        vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
        fragmentShader: /* glsl */`
          varying vec2 vUv;
          uniform float uTime; uniform float uStrength; uniform vec3 uColor; uniform sampler2D uBrushTex;
          void main() {
            float xFade = pow(sin(clamp(vUv.x, 0.0, 1.0) * 3.14159), 1.8);
            float yFade = smoothstep(0.0, 0.32, vUv.y) * smoothstep(1.0, 0.18, vUv.y);
            float streak = 0.55 + 0.45 * texture2D(uBrushTex, vec2(vUv.x * 2.4 + uTime * 0.012, vUv.y * 0.5)).r;
            float a = xFade * yFade * streak * uStrength;
            if (a < 0.004) discard;
            gl_FragColor = vec4(uColor, a);
          }
        `,
        uniforms: {
          uTime: shared.uTime,
          uStrength: { value: 0.0 },
          uColor: { value: new THREE.Color(0xffdca0) },
          uBrushTex: shared.uBrushTex
        },
        transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide
      });
      const beamSpecs = [
        { pos: [17.5, 8.8, -34.0], w: 6.5, h: 16.5, rotZ: -0.36, rotY: -0.22 },
        { pos: [6.5, 6.8, -26.5], w: 5.2, h: 13.5, rotZ: -0.34, rotY: -0.14 },
        { pos: [-20.5, 6.6, -24.0], w: 5.4, h: 13.0, rotZ: -0.32, rotY: 0.18 },
        { pos: [28.0, 10.6, -45.0], w: 7.5, h: 18.0, rotZ: -0.38, rotY: -0.28 }
      ];
      beamSpecs.forEach((bs) => {
        const m = new THREE.Mesh(new THREE.PlaneGeometry(bs.w, bs.h), sbMat);
        m.position.set(...bs.pos);
        m.rotation.set(0, bs.rotY, bs.rotZ);
        sbGroup.add(m);
      });
      root.add(sbGroup);
      sunbeams = { group: sbGroup, mat: sbMat };

      /* Q2: Floating Song Lotus River Lanterns container */
      const rlGroup = new THREE.Group();
      root.add(rlGroup);
      riverLanterns = { group: rlGroup, list: [] };

      /* R2: Koi Bait floating golden crumbs cluster (individual consumable crumbs for organic koi feeding!) */
      const bGeo = new THREE.BufferGeometry();
      const bPos = new Float32Array(18 * 3);
      bGeo.setAttribute('position', new THREE.BufferAttribute(bPos, 3));
      const bPts = new THREE.Points(
        bGeo,
        new THREE.PointsMaterial({ map: softParticleTex, color: 0xf4cf76, size: 0.085, transparent: true, opacity: 0.92, depthWrite: false })
      );
      bPts.visible = false;
      bPts.frustumCulled = false;
      root.add(bPts);
      koiBait = {
        active: false, x: 0, z: 0, timer: 0, seq: 0, pts: bPts, geo: bGeo, pos: bPos,
        crumbs: Array.from({ length: 18 }, () => ({ x: 0, z: 0, alive: false, phase: Math.random() * 6.28 }))
      };

      /* 3B + B1: 3 Sculpted Song White Egrets standing squarely on verified -0.03m shallow shoreline beds! */
      const egGroup = new THREE.Group();
      const egList = [];
      const egBodyMat = new THREE.MeshBasicMaterial({ color: 0xf4f0e4 });
      const egWingMat = new THREE.MeshBasicMaterial({ color: 0xebe6d6, side: THREE.DoubleSide });
      const egLegMat = new THREE.MeshBasicMaterial({ color: 0x262e2a });
      const egBeakMat = new THREE.MeshBasicMaterial({ color: 0xd9a246 });
      const egWingGeoL = new THREE.BufferGeometry();
      egWingGeoL.setAttribute('position', new THREE.BufferAttribute(new Float32Array([
        0, 0, 0.07, -0.34, 0.02, 0.01, -0.26, -0.02, -0.10,
        0, 0, 0.07, -0.26, -0.02, -0.10, 0, 0, -0.09
      ]), 3));
      const egWingGeoR = new THREE.BufferGeometry();
      egWingGeoR.setAttribute('position', new THREE.BufferAttribute(new Float32Array([
        0, 0, 0.07, 0.26, -0.02, -0.10, 0.34, 0.02, 0.01,
        0, 0, 0.07, 0, 0, -0.09, 0.26, -0.02, -0.10
      ]), 3));
      const egSpots = [
        { x: -10.65, z: -16.60, baseY: -0.029, yaw: 1.25, ph: 0.4, flyYaw: 2.35, flyRv: 5.2, flyRu: 3.6 },
        { x: -9.84,  z: -13.76, baseY: -0.032, yaw: 0.72, ph: 2.1, flyYaw: 0.45, flyRv: 5.0, flyRu: 3.4 },
        { x: -25.18, z: -10.44, baseY: -0.034, yaw: 1.08, ph: 3.8, flyYaw: 0.65, flyRv: 5.0, flyRu: 3.4 }
      ];
      for (const sp of egSpots) {
        const bird = new THREE.Group();
        bird.rotation.order = 'YXZ';
        const body = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), egBodyMat);
        body.scale.set(0.75, 0.85, 1.55);
        body.position.set(0, 0.30, 0);
        const legL = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.007, 0.28, 5), egLegMat);
        legL.position.set(-0.026, 0.14, 0.0);
        const legR = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.007, 0.28, 5), egLegMat);
        legR.position.set(0.026, 0.14, -0.02);
        const neckPivot = new THREE.Group();
        neckPivot.position.set(0, 0.34, 0.09);
        const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.026, 0.20, 7), egBodyMat);
        neck.position.set(0, 0.09, 0.03);
        neck.rotation.x = 0.26;
        const head = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 6), egBodyMat);
        head.scale.set(0.85, 0.85, 1.25);
        head.position.set(0, 0.19, 0.06);
        const beak = new THREE.Mesh(new THREE.ConeGeometry(0.011, 0.095, 5), egBeakMat);
        beak.rotation.x = Math.PI * 0.5;
        beak.position.set(0, 0.185, 0.13);
        neckPivot.add(neck, head, beak);
        const wl = new THREE.Mesh(egWingGeoL, egWingMat);
        wl.position.set(-0.04, 0.32, 0.02);
        wl.rotation.z = 1.18;
        const wr = new THREE.Mesh(egWingGeoR, egWingMat);
        wr.position.set(0.04, 0.32, 0.02);
        wr.rotation.z = -1.18;
        bird.add(body, legL, legR, neckPivot, wl, wr);
        bird.position.set(sp.x, sp.baseY, sp.z);
        bird.rotation.y = sp.yaw;
        egGroup.add(bird);
        egList.push({
          mesh: bird, neck: neckPivot, wl, wr, legL, legR,
          homeX: sp.x, homeZ: sp.z, baseY: sp.baseY, homeYaw: sp.yaw, ph: sp.ph,
          flyYaw: sp.flyYaw, flyRv: sp.flyRv, flyRu: sp.flyRu,
          state: 'idle', idleMode: 'still', idleTimer: 2.2 + sp.ph, idleHeadYaw: 0,
          flyT: 0, flyDur: 12.5, flyRad: 4.8 + sp.ph * 0.6, prevYaw: sp.yaw, wingPh: sp.ph,
          curY: sp.baseY, bank: 0, pitch: 0
        });
      }
      root.add(egGroup);
      egrets = { group: egGroup, birds: egList, willowLeafTimer: 2.4, upgraded: false };
    }

    return {
      cfg, root, terrainGroup, terrainMeshes: [], heroGroup, cloudGroup, clouds, glowGroup, glowSprites, figures,
      fireflies, wfMist, villageSmoke, willowCatkins, mooringRope, koiSchool, riverGulls, groundShadows: [],
      sunbeams, riverLanterns, riverLanternTpl: null, koiBait, egrets, walkColliders: [], foliageShadowMeshes: [],
      blueprintGroup, wireGroup, terrainMat, surroundMat, rockCunfaTex, rockCunfaNrm, terrainMeta: null, heightTex: null, groundedHolders: [],
      boats, tourBoat, pickMeshes, walkArchMeshes: [],
      drifters: { geo: driftGeo, pos: driftPos, seeds: driftSeeds, zone: rz },
      loaded: false, loading: false, terrainCanvas: null
    };
  });

  function stylizeHeroSubtree(subtree, slot, kind, meta = {}) {
    const wireMat = new THREE.MeshBasicMaterial({ color: 0x263834, wireframe: true, transparent: true, opacity: 0.28 });
    const interactKind = meta.interactKind || (kind === 'boat' ? 'boat'
      : kind === 'figure' ? 'figure'
      : kind === 'pier' ? 'pier'
      : kind === 'wildlife' ? 'wildlife'
      : kind === 'decor' ? 'decor'
      : (kind === 'tree' || kind === 'pine') ? 'tree' : 'arch');
    const interactLabel = meta.label || (
      interactKind === 'boat' ? '江上行舟'
      : interactKind === 'figure' ? '画中高士'
      : interactKind === 'pier' ? '柳岸渡口'
      : interactKind === 'tree' ? '古木松柳' : '亭桥院落'
    );
    subtree.updateMatrixWorld(true);
    subtree.traverse((obj) => {
      if (!obj.isMesh) return;
      const name = obj.name || '';
      /* Hide legacy crude wooden boatman meshes & floating flat cliff-saucer slabs in props_zaochun.glb */
      if (/Hero_Boat_(Lugsail|Canopy)_plaster_Merged|_CliffStone$|Cloud_Scroll_Mossy_Boulder_Promontory/i.test(name)) {
        obj.visible = false;
        return;
      }
      const isLanternTrim = /(post|pole|bracket|roof|cap|tassel|frame|grp|rock|stone|base|moss|pedestal)/i.test(name);
      const isLantern = /lantern/i.test(name) && !isLanternTrim;
      const hasVColor = Boolean(obj.geometry && obj.geometry.attributes && obj.geometry.attributes.color);

      let anyAlphaCutout = false;
      const makeHeroMat = (oldMat) => {
        const mn = (oldMat && oldMat.name) || '';
        const baseColor = (oldMat && oldMat.color) ? oldMat.color.clone() : new THREE.Color(0xffffff);
        const emissive = (oldMat && oldMat.emissive) ? oldMat.emissive.clone() : new THREE.Color(0x000000);
        const mapTex = oldMat && oldMat.map ? oldMat.map : null;
        const normalTex = oldMat && oldMat.normalMap ? oldMat.normalMap : null;
        if (mapTex) { mapTex.anisotropy = maxAniso; mapTex.wrapS = mapTex.wrapT = THREE.RepeatWrapping; }
        if (normalTex) { normalTex.anisotropy = maxAniso; normalTex.wrapS = normalTex.wrapT = THREE.RepeatWrapping; }

        const isMatLantern = (isLantern || /lantern/i.test(mn)) && !isLanternTrim;
        const isAlphaCutout = Boolean(
          (oldMat && (oldMat.alphaTest > 0.01 || oldMat.transparent)) ||
          /needle|foliage|leaf|canopy_card|pine_card|willow_foliage|frond|cards/i.test(name) ||
          /needle|foliage|leaf|canopy/i.test(mn)
        );
        if (isAlphaCutout) anyAlphaCutout = true;
        const isWillowFoliage = /willow|reed/i.test(name) || /willow|reed/i.test(mn);
        const isFoliage = !/koi|gull/i.test(name) && (isAlphaCutout || ((kind === 'pine' || kind === 'tree') && /needle|foliage|branch|twig|cards/i.test(name)));
        const foliageMode = isWillowFoliage ? 2.0 : isFoliage ? 1.0 : 0.0;
        const isFigureMesh = kind === 'figure' || Boolean(obj.userData?.isFigure) || /Boatman|Scholar/i.test(name);
        const isWindowMat = !isMatLantern && !isAlphaCutout && (
          /暖绢赭墙|Fine_Lattice/i.test(mn) ||
          (/Arch_(LeftVillage|ValleyManor|MeadowHamlet|MountainCompound)/i.test(name) && /plaster|lattice/i.test(mn))
        );
        const matRoughness = (oldMat && Number.isFinite(oldMat.roughness)) ? oldMat.roughness : 0.80;

        return new THREE.ShaderMaterial({
          vertexShader: HERO_VERT,
          fragmentShader: HERO_FRAG,
          defines: slot.cfg.id && (/Liuting_MossyRock/.test(mn) || /MossyRock/i.test(name)) ? { BANK_ROCK: 1 }
            : /Aged_Xuan_Timber/.test(mn) ? { XUAN_TIMBER: 1 } : {},
          vertexColors: hasVColor,
          uniforms: {
            ...shared,
            uBankInk: { value: slot.rockCunfaTex },
            uBaseColor: { value: baseColor },
            uEmissive: { value: emissive },
            uHasMap: { value: mapTex ? 1.0 : 0.0 },
            uMap: { value: mapTex || brushTex },
            uHasNormalMap: { value: normalTex ? 1.0 : 0.0 },
            uNormalMap: { value: normalTex || brushTex },
            uAlphaCutout: { value: isAlphaCutout ? 1.0 : 0.0 },
            uIsFoliage: { value: foliageMode },
            uIsLantern: { value: isMatLantern ? 1.0 : 0.0 },
            uIsWindow: { value: isWindowMat ? 1.0 : 0.0 },
            uRoughness: { value: matRoughness },
            uIsFigure: { value: isFigureMesh ? 1.0 : 0.0 }
          },
          transparent: false,
          side: THREE.DoubleSide
        });
      };

      /* Preserve ALL multi-material slots (Daiwa dark-slate tiles, reed thatch, antique cedar, silk plaster, woven bamboo fence!) */
      obj.material = Array.isArray(obj.material)
        ? obj.material.map((m) => makeHeroMat(m))
        : makeHeroMat(obj.material);

      obj.userData.interactKind = interactKind;
      obj.userData.interactLabel = interactLabel;
      if (meta.boatIndex !== undefined) obj.userData.boatIndex = meta.boatIndex;
      if (meta.figureIndex !== undefined) obj.userData.figureIndex = meta.figureIndex;
      if (meta.egretIndex !== undefined) obj.userData.egretIndex = meta.egretIndex;
      if (meta.isTourBoat) obj.userData.isTourBoat = true;
      if (!meta.skipPick) slot.pickMeshes.push(obj);
      if (anyAlphaCutout && slot.cfg.id === 0 && (kind === 'tree' || kind === 'pine')) {
        slot.foliageShadowMeshes?.push(obj);
      }
      if ((kind === 'arch' || kind === 'pier') && !anyAlphaCutout && !isLantern) {
        slot.walkArchMeshes.push(obj);
      }

      if (isLantern && !meta.skipGlow && !meta.attachLanternTo) {
        obj.geometry.computeBoundingBox();
        const c = new THREE.Vector3();
        obj.geometry.boundingBox.getCenter(c);
        obj.localToWorld(c);
        const spMat = new THREE.SpriteMaterial({
          map: glowTex, color: 0xffc66d, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false
        });
        const sp = new THREE.Sprite(spMat);
        sp.position.copy(c);
        sp.scale.set(0.65, 0.65, 1.0);
        slot.glowGroup.add(sp);
        slot.glowSprites.push({ sprite: sp, mat: spMat, phase: c.x * 1.7 + c.z });
      } else if (isLantern && meta.attachLanternTo) {
        obj.geometry.computeBoundingBox();
        const c = new THREE.Vector3();
        obj.geometry.boundingBox.getCenter(c);
        obj.localToWorld(c);
        meta.attachLanternTo.worldToLocal(c);
        const spMat = new THREE.SpriteMaterial({
          map: glowTex, color: 0xffc66d, transparent: true, opacity: 0.42, blending: THREE.AdditiveBlending, depthWrite: false
        });
        const sp = new THREE.Sprite(spMat);
        sp.position.copy(c);
        sp.scale.set(0.46, 0.46, 1.0);
        meta.attachLanternTo.add(sp);
        slot.glowSprites.push({ sprite: sp, mat: spMat, phase: c.x * 2.1, attached: true });
      }

      if (!anyAlphaCutout && !isLantern && !meta.skipWire && obj.geometry.attributes.position.count < 24000) {
        const wClone = new THREE.Mesh(obj.geometry, wireMat);
        wClone.matrixAutoUpdate = false;
        wClone.matrix.copy(obj.matrixWorld);
        slot.wireGroup.add(wClone);
      }
    });
  }

  /* Bilinear terrain elevation lookup so EVERY 3D courtyard, temple, willow & pine grounds on real 3D earth! */
  function sampleTerrainH(slot, x, z) {
    const m = slot.terrainMeta;
    if (!m || !m.heights) return 0.0;
    const u = clamp((x - m.xMin) / Math.max(0.01, m.xMax - m.xMin), 0, 1);
    const v = clamp((z - m.zMin) / Math.max(0.01, m.zMax - m.zMin), 0, 1);
    const gx = u * (m.gridW - 1), gz = v * (m.gridH - 1);
    const x0 = Math.floor(gx), z0 = Math.floor(gz);
    const x1 = Math.min(m.gridW - 1, x0 + 1), z1 = Math.min(m.gridH - 1, z0 + 1);
    const fx = gx - x0, fz = gz - z0;
    const h00 = m.heights[z0 * m.gridW + x0];
    const h10 = m.heights[z0 * m.gridW + x1];
    const h01 = m.heights[z1 * m.gridW + x0];
    const h11 = m.heights[z1 * m.gridW + x1];
    return lerp(lerp(h00, h10, fx), lerp(h01, h11, fx), fz);
  }

  const terrainRay = new THREE.Raycaster();
  const terrainRayOrigin = new THREE.Vector3();
  const terrainRayDown = new THREE.Vector3(0, -1, 0);

  /* Exact raycast elevation against the real 3D terrain GLB mesh (eliminates coarse terrain_meta height discrepancy!) */
  function sampleRealTerrainH(slot, x, z, radius = 0) {
    if (!slot.terrainMeshes || !slot.terrainMeshes.length) return sampleTerrainH(slot, x, z);
    const castOne = (px, pz) => {
      terrainRayOrigin.set(px, 42.0, pz);
      terrainRay.set(terrainRayOrigin, terrainRayDown);
      terrainRay.far = 48.0;
      const hits = terrainRay.intersectObjects(slot.terrainMeshes, false);
      return hits.length ? hits[0].point.y : null;
    };
    let best = castOne(x, z);
    if (radius > 0.001) {
      for (const [dx, dz] of [[radius, 0], [-radius, 0], [0, radius], [0, -radius]]) {
        const h = castOne(x + dx, z + dz);
        if (h !== null && (best === null || h > best)) best = h;
      }
    }
    return best !== null ? best : sampleTerrainH(slot, x, z);
  }

  function sampleArchDeckH(slot, x, z, rayStartY = 1.25, fallbackY = 0.0) {
    if (!slot.walkArchMeshes || !slot.walkArchMeshes.length) return fallbackY;
    terrainRayOrigin.set(x, rayStartY, z);
    terrainRay.set(terrainRayOrigin, terrainRayDown);
    terrainRay.far = rayStartY + 1.5;
    const hits = terrainRay.intersectObjects(slot.walkArchMeshes, false);
    if (hits.length) return hits[0].point.y;
    return fallbackY;
  }

  function sampleFigureFootH(slot, x, z, withLedge = false) {
    if (!slot.terrainMeshes || !slot.terrainMeshes.length) return sampleTerrainH(slot, x, z);
    const castOne = (px, pz) => {
      terrainRayOrigin.set(px, 42.0, pz);
      terrainRay.set(terrainRayOrigin, terrainRayDown);
      terrainRay.far = 48.0;
      const hits = terrainRay.intersectObjects(slot.terrainMeshes, false);
      return hits.length ? hits[0].point.y : null;
    };
    const hc = castOne(x, z);
    if (hc === null) return sampleTerrainH(slot, x, z);
    if (withLedge) return hc;
    /* Sample tight boot-span around center and bias toward the lower boot so NEITHER foot ever floats on a slope! */
    let hMin = hc;
    for (const [dx, dz] of [[0.065, 0], [-0.065, 0], [0, 0.065], [0, -0.065]]) {
      const h = castOne(x + dx, z + dz);
      if (h !== null && h < hMin) hMin = h;
    }
    return Math.min(hc, hMin + 0.015);
  }

  /* Smooth organic terrain terrace grading directly on terrain_qianli.glb vertices:
   * Levels gentle natural mountain pads under every hillside building & shoreline figure so
   * ZERO walls/roofs clip into slopes AND ZERO buildings/figures float — with ZERO fake square blocks! */
  function gradeTerrainTerraces(slot) {
    if (slot.cfg.id !== 0 || slot.terrainGraded || !slot.terrainMeshes.length) return;
    const sites = [];
    for (const gh of slot.groundedHolders) {
      if (gh.kind === 'arch' && gh.ground === 'terrain' && !gh.noTerrace && gh.hx > 0.05 && gh.hz > 0.05) {
        const hCtr = sampleRealTerrainH(slot, gh.x, gh.z, 0);
        const hTarget = Math.max(0.28, hCtr - 0.06);
        sites.push({
          x: gh.x, z: gh.z, rotY: gh.rotY || 0,
          inX: gh.hx + 0.72, inZ: gh.hz + 0.72,
          pad: gh.terracePad ?? 1.65, targetY: hTarget, gh, isShore: false
        });
      }
    }
    for (const fc of (slot.cfg.gongbiFigures || [])) {
      if (fc.ground === 'terrain' && fc.terraceRad > 0) {
        const hCtr = sampleRealTerrainH(slot, fc.pos[0], fc.pos[2], 0);
        sites.push({
          x: fc.pos[0], z: fc.pos[2], rotY: 0,
          inX: fc.terraceRad, inZ: fc.terraceRad,
          pad: 1.05, targetY: Math.max(0.22, hCtr - 0.05), gh: null, isShore: true
        });
      }
    }
    if (slot.cfg.tourBoat?.disembarkPos) {
      const dp = slot.cfg.tourBoat.disembarkPos;
      const hDis = sampleRealTerrainH(slot, dp[0], dp[2], 0);
      // Grade the bank beneath the stones in both the mesh and the walking height map.
      const steps = slot.cfg.heroPlacements.find(rule => rule.match.test('Shore_StoneStep'));
      if (steps) {
        for (const { pos } of [steps, ...steps.clones]) {
          sites.push({ x: pos[0], z: pos[2], inX: 0.32, inZ: 0.24, pad: 0.86,
            targetY: Math.max(0.18, hDis) + Math.max(0, pos[2] - dp[2] - 0.72) * 0.15 });
        }
      }
      sites.push({
        x: dp[0], z: dp[2], rotY: 0,
        inX: 0.72, inZ: 0.72,
        pad: 0.95, targetY: Math.max(0.18, hDis), gh: null, isShore: true
      });
    }
    // Staggered rock shelves behind the willow, shared by the mesh and walking map.
    sites.push(
      { x: -13.38, z: -18.31, inX: 0.33, inZ: 0.28, pad: 0.85, targetY: 1.06 },
      { x: -14.47, z: -17.44, inX: 0.46, inZ: 0.35, pad: 1.12, targetY: 2.69 },
      { x: -14.47, z: -19.18, inX: 0.31, inZ: 0.24, pad: 0.92, targetY: 2.32 }
    );
    slot.terrainGraded = true;

    const tmpV = new THREE.Vector3();
    for (const mesh of slot.terrainMeshes) {
      const geo = mesh.geometry;
      const posAttr = geo?.attributes?.position;
      if (!posAttr) continue;
      mesh.updateMatrixWorld(true);
      const invMat = mesh.matrixWorld.clone().invert();
      let modified = false;

      for (let i = 0; i < posAttr.count; i++) {
        tmpV.fromBufferAttribute(posAttr, i).applyMatrix4(mesh.matrixWorld);
        const vx = tmpV.x, vy = tmpV.y, vz = tmpV.z;
        /* Never raise underwater riverbed vertices above water (preserves cove shoreline & barge clearance!) */
        if (vy < 0.04) continue;
        let inCount = 0, inYSum = 0;
        let outW = 0, outYSum = 0, maxOutW = 0;
        for (const st of sites) {
          const dx = vx - st.x, dz = vz - st.z;
          const maxR = Math.max(st.inX, st.inZ) + st.pad;
          if (Math.abs(dx) > maxR || Math.abs(dz) > maxR) continue;
          const c = Math.cos(-(st.rotY || 0)), s = Math.sin(-(st.rotY || 0));
          const lx = dx * c + dz * s;
          const lz = -dx * s + dz * c;
          const ox = Math.max(0, Math.abs(lx) - st.inX);
          const oz = Math.max(0, Math.abs(lz) - st.inZ);
          const dOut = Math.hypot(ox, oz);
          if (dOut >= st.pad) continue;
          if (dOut <= 1e-4) {
            inCount++;
            inYSum += st.targetY;
          } else {
            const u = dOut / st.pad;
            const w = 1.0 - (u * u * (3.0 - 2.0 * u));
            const wp = w * w * w;
            outW += wp;
            outYSum += wp * st.targetY;
            if (w > maxOutW) maxOutW = w;
          }
        }
        let newY = vy;
        let changed = false;
        if (inCount > 0) {
          /* Strict inner-pad priority: neighboring skirts NEVER drag down a building's flat terrace! */
          newY = inYSum / inCount;
          changed = true;
        } else if (maxOutW > 0.0001 && outW > 0) {
          newY = lerp(vy, outYSum / outW, clamp(maxOutW, 0, 1));
          changed = true;
        }
        if (changed) {
          tmpV.set(vx, newY, vz).applyMatrix4(invMat);
          posAttr.setXYZ(i, tmpV.x, tmpV.y, tmpV.z);
          modified = true;
        }
      }
      if (modified) {
        posAttr.needsUpdate = true;
        geo.computeVertexNormals();
        geo.computeBoundingBox();
        geo.computeBoundingSphere();
      }
    }
    /* Remember exact graded terrace height on each arch holder */
    for (const st of sites) {
      if (st.gh) st.gh.gradedY = st.targetY;
    }
    /* Sync graded mountain terraces back into terrainMeta.heights & live water shoreline uHeightMap */
    const m = slot.terrainMeta;
    if (m && m.heights && m.gridW && m.gridH) {
      const w = m.gridW, h = m.gridH;
      let metaChanged = false;
      for (let gz = 0; gz < h; gz++) {
        const vz = lerp(m.zMin, m.zMax, gz / Math.max(1, h - 1));
        for (let gx = 0; gx < w; gx++) {
          const idx = gz * w + gx;
          const vy = m.heights[idx];
          if (vy < 0.04) continue;
          const vx = lerp(m.xMin, m.xMax, gx / Math.max(1, w - 1));
          let inCount = 0, inYSum = 0;
          let outW = 0, outYSum = 0, maxOutW = 0;
          for (const st of sites) {
            const dx = vx - st.x, dz = vz - st.z;
            const maxR = Math.max(st.inX, st.inZ) + st.pad;
            if (Math.abs(dx) > maxR || Math.abs(dz) > maxR) continue;
            const c = Math.cos(-(st.rotY || 0)), s = Math.sin(-(st.rotY || 0));
            const lx = dx * c + dz * s;
            const lz = -dx * s + dz * c;
            const ox = Math.max(0, Math.abs(lx) - st.inX);
            const oz = Math.max(0, Math.abs(lz) - st.inZ);
            const dOut = Math.hypot(ox, oz);
            if (dOut >= st.pad) continue;
            if (dOut <= 1e-4) {
              inCount++;
              inYSum += st.targetY;
            } else {
              const u = dOut / st.pad;
              const wt = 1.0 - (u * u * (3.0 - 2.0 * u));
              const wp = wt * wt * wt;
              outW += wp;
              outYSum += wp * st.targetY;
              if (wt > maxOutW) maxOutW = wt;
            }
          }
          if (inCount > 0) {
            m.heights[idx] = inYSum / inCount;
            metaChanged = true;
          } else if (maxOutW > 0.0001 && outW > 0) {
            m.heights[idx] = lerp(vy, outYSum / outW, clamp(maxOutW, 0, 1));
            metaChanged = true;
          }
        }
      }
      if (metaChanged) {
        const nextTex = buildTerrainHeightTexture(m);
        if (nextTex) {
          if (slot.heightTex && slot.heightTex !== defaultHeightTex) slot.heightTex.dispose();
          slot.heightTex = nextTex;
          if (slot.cfg.id === currentTheme) {
            waterUniforms.uHeightMap.value = nextTex;
            waterUniforms.uHeightBounds.value.set(m.xMin, m.xMax, m.zMin, m.zMax);
            waterUniforms.uHasHeightMap.value = 1.0;
          }
        }
        slot.terrainCanvas = null;
      }
    }
  }

  function snapGroundedProps(slot) {
    if (!slot.terrainMeta && (!slot.terrainMeshes || !slot.terrainMeshes.length)) return;
    for (const gh of slot.groundedHolders) {
      let targetY = gh.holder.position.y;
      if (gh.ground === 'arch') {
        targetY = sampleArchDeckH(slot, gh.x, gh.z, gh.rayStartY || 1.25, gh.fallbackY ?? targetY) - 0.004;
      } else if (gh.kind === 'figure') {
        const th = sampleFigureFootH(slot, gh.x, gh.z, Boolean(gh.stonePad));
        targetY = Math.max(-0.08, th - (gh.sink ?? 0.02));
      } else if (slot.cfg.id === 0 && gh.kind === 'arch' && Number.isFinite(gh.gradedY)) {
        /* Place building floor squarely on its freshly leveled natural mountain terrace (0% clipping, 0% tall stilts!) */
        const c = Math.cos(gh.rotY || 0), s = Math.sin(gh.rotY || 0);
        let thMax = Math.max(gh.gradedY, sampleRealTerrainH(slot, gh.x, gh.z, 0));
        for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
          const lx = sx * gh.hx * 0.55, lz = sz * gh.hz * 0.55;
          const wx = gh.x + lx * c - lz * s;
          const wz = gh.z + lx * s + lz * c;
          const h = sampleRealTerrainH(slot, wx, wz, 0);
          if (h > thMax) thMax = h;
        }
        targetY = Math.max(0.08, thMax - (gh.sink ?? 0.04));
      } else {
        const th = sampleRealTerrainH(slot, gh.x, gh.z, 0);
        let extraSink = 0.0;
        if (gh.kind === 'tree' || gh.kind === 'pine' || gh.kind === 'decor') {
          const eps = 0.48;
          const h1 = sampleRealTerrainH(slot, gh.x - eps, gh.z, 0);
          const h2 = sampleRealTerrainH(slot, gh.x + eps, gh.z, 0);
          const h3 = sampleRealTerrainH(slot, gh.x, gh.z - eps, 0);
          const h4 = sampleRealTerrainH(slot, gh.x, gh.z + eps, 0);
          const minN = Math.min(h1, h2, h3, h4);
          const slopeDrop = Math.max(0.0, th - minN);
          extraSink = Math.min(0.46, slopeDrop * 0.55);
          if (gh.kind === 'tree' || gh.kind === 'pine') {
            const supported = th >= 0.08 && slopeDrop <= 0.64 && Math.max(h1, h2, h3, h4) - minN <= 1.12;
            gh.holder.visible = supported;
            if (gh.shadowDisc) gh.shadowDisc.visible = supported;
          }
        }
        targetY = Math.max(-0.18, th - (gh.sink ?? 0.22) - extraSink);
      }
      const dy = targetY - gh.holder.position.y;
      if (!Number.isFinite(gh.holder.position.y) || Math.abs(dy) > 0.001) {
        const oldY = Number.isFinite(gh.holder.position.y) ? gh.holder.position.y : 0;
        gh.holder.position.y = targetY;
        gh.holder.updateMatrixWorld(true);
        for (const sp of gh.lanternSprites) sp.position.y += (targetY - oldY);
      }
      if (gh.shadowDisc) {
        const shH = sampleRealTerrainH(slot, gh.x, gh.z, 0);
        gh.shadowDisc.position.y = Math.max(0.03, shH + 0.045);
        /* K3: Tilt ground contact shadow disc to conform smoothly to local hillside normal */
        const eps = 0.38;
        const hL = sampleRealTerrainH(slot, gh.x - eps, gh.z, 0);
        const hR = sampleRealTerrainH(slot, gh.x + eps, gh.z, 0);
        const hD = sampleRealTerrainH(slot, gh.x, gh.z - eps, 0);
        const hU = sampleRealTerrainH(slot, gh.x, gh.z + eps, 0);
        const surfN = new THREE.Vector3(hL - hR, 2.0 * eps, hD - hU).normalize();
        gh.shadowDisc.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), surfN);
      }
      if (gh.kind === 'figure') {
        const fgMatch = slot.figures?.find((f) => f.obj === gh.holder);
        if (fgMatch) fgMatch.baseY = gh.holder.position.y;
      }
    }
  }

  function placeHeroesFromGLB(gltfScene, slot, url) {
    const placements = slot.cfg.heroPlacements || [];
    const topChildren = [...gltfScene.children];
    for (const rule of placements) {
      if (rule.source && rule.source !== url) continue;
      let targetObj = topChildren.find((ch) => rule.match.test(ch.name || ''));
      if (!targetObj) {
        gltfScene.traverse((o) => {
          if (!targetObj && o !== gltfScene && rule.match.test(o.name || '')) targetObj = o;
        });
      }
      if (!targetObj) continue;

      if (slot.cfg.id === 0 && targetObj.name === 'Prop_SongWillow') {
        const leaves = targetObj.children.find(o => /Gongbi/.test(o.name)).geometry;
        const { position, uv } = leaves.attributes;
        for (let i = 0; i < position.count; i++) {
          const x = position.getX(i), z = position.getZ(i);
          const tip = uv.getY(i) ** 2;
          const bend = Math.sin(3.4 * x + 2.2 * z);
          position.setXYZ(i, x + tip * (0.24 * x + 0.17 * bend),
            position.getY(i) + tip * (0.22 + 0.32 * Math.sin(5 * z - 3 * x)), z + tip * (0.21 * z - 0.14 * bend));
        }
        leaves.computeVertexNormals();
        leaves.computeBoundingBox();
        leaves.computeBoundingSphere();
      }
      if (slot.cfg.id === 0 && targetObj.name === 'Hero_SongBridge') {
        // Preserve headroom below the eaves and the deck used for walking.
        for (const part of targetObj.children) {
          const geo = part.geometry;
          const pos = geo.attributes.position;
          if (geo.boundingBox.max.y <= 3.51) continue;
          for (let i = 0; i < pos.count; i++) {
            const y = pos.getY(i);
            if (y > 3.51) pos.setY(i, 3.51 + (y - 3.51) * 0.49);
          }
          geo.computeVertexNormals();
          geo.computeBoundingBox();
          geo.computeBoundingSphere();
        }
        // Curved timber braces under the two longitudinal beams, one mesh per side.
        const shapes = [];
        for (const x of [-2.75, -1.02, 1.02, 2.75]) {
          for (const dir of [-1, 1]) {
            const brace = new THREE.Shape();
            brace.moveTo(x, 3.39);
            brace.lineTo(x + dir * 0.52, 3.39);
            brace.lineTo(x + dir * 0.52, 3.30);
            brace.quadraticCurveTo(x + dir * 0.18, 3.30, x + dir * 0.12, 3.02);
            brace.lineTo(x, 3.02);
            shapes.push(brace);
          }
        }
        const brackets = new THREE.ExtrudeGeometry(shapes, { depth: 0.11, bevelEnabled: false, curveSegments: 6 });
        const cedar = targetObj.children.find(o => /timber/i.test(o.name)).material;
        for (const z of [-0.935, 0.935]) {
          const trim = new THREE.Mesh(brackets, cedar);
          trim.position.z = z - 0.055;
          targetObj.add(trim);
        }
      }

      /* Clone BEFORE stylizing so clones preserve packed GLTF color/normal/alpha textures! */
      const extraClones = Array.isArray(rule.clones)
        ? rule.clones.map((cl) => ({ obj: targetObj.clone(true), cfgItem: cl }))
        : [];

      const placeInstance = (inst, cfgItem) => {
        const holder = new THREE.Group();
        const itemGround = cfgItem.ground || rule.ground;
        const itemSink = cfgItem.sink ?? rule.sink ?? 0.22;
        const px = cfgItem.pos[0], pz = cfgItem.pos[2];
        let py = cfgItem.pos[1];
        if (itemGround === 'terrain' && slot.terrainMeta) {
          const sampled = sampleTerrainH(slot, px, pz);
          py = Number.isFinite(sampled) ? Math.max(-0.08, sampled - itemSink) : 0.0;
        }
        holder.position.set(px, py, pz);
        holder.scale.setScalar(cfgItem.scale);
        holder.rotation.y = cfgItem.rotY || 0;
        inst.position.set(0, 0, 0);
        inst.updateMatrixWorld(true);
        const localBox = new THREE.Box3().setFromObject(inst);
        const localSize = new THREE.Vector3();
        if (!localBox.isEmpty()) localBox.getSize(localSize);
        if (/^Prop_ValleyPavilion$/i.test(inst.name || '')) {
          const stonePart = inst.getObjectByName('Prop_ValleyPavilion_Stone');
          if (stonePart) {
            const sb = new THREE.Box3().setFromObject(stonePart);
            inst.position.set(-(sb.min.x + sb.max.x) * 0.5, 0, -(sb.min.z + sb.max.z) * 0.5);
          }
          /* Strip corrupted stray roof shard extending past x=-5.1 in props_zaochun.glb */
          const roofPart = inst.getObjectByName('Prop_ValleyPavilion_Roof');
          if (roofPart && roofPart.geometry && roofPart.geometry.attributes?.position) {
            const posAttr = roofPart.geometry.attributes.position;
            const idxAttr = roofPart.geometry.index;
            if (idxAttr) {
              const keptIdx = [];
              for (let ti = 0; ti < idxAttr.count; ti += 3) {
                const a = idxAttr.getX(ti), b = idxAttr.getX(ti + 1), c = idxAttr.getX(ti + 2);
                if (posAttr.getX(a) < -5.0 && posAttr.getX(b) < -5.0 && posAttr.getX(c) < -5.0) {
                  keptIdx.push(a, b, c);
                }
              }
              if (keptIdx.length > 0 && keptIdx.length < idxAttr.count) {
                roofPart.geometry.setIndex(keptIdx);
                roofPart.geometry.computeBoundingBox();
                roofPart.geometry.computeBoundingSphere();
              }
            }
          }
        } else if ((rule.kind === 'tree' || rule.kind === 'pine') && itemGround === 'terrain') {
          // Anchor the foot of the trunk, not the centre of an asymmetric canopy.
          const roots = new THREE.Box3(), point = new THREE.Vector3();
          inst.traverse(part => {
            if (!part.isMesh) return;
            const vertices = part.geometry.attributes.position;
            for (let i = 0; i < vertices.count; i++) {
              point.fromBufferAttribute(vertices, i).applyMatrix4(part.matrixWorld);
              if (point.y <= localBox.min.y + localSize.y * 0.035) roots.expandByPoint(point);
            }
          });
          roots.getCenter(inst.position).negate();
          inst.position.y = -Math.max(0, roots.min.y);
        } else if (/^(Prop_|Arch_)/i.test(inst.name || '') && !localBox.isEmpty()) {
          inst.position.set(-(localBox.min.x + localBox.max.x) * 0.5, 0, -(localBox.min.z + localBox.max.z) * 0.5);
        }
        holder.add(inst);
        slot.heroGroup.add(holder);
        holder.updateMatrixWorld(true);

        const boatIndex = rule.kind === 'boat' ? slot.boats.length : undefined;
        const boatName = /Lugsail/i.test(inst.name || '') ? '硬帆客舟'
          : /Canopy/i.test(inst.name || '') ? '乌篷画舫'
          : /Fisherman/i.test(inst.name || '') ? '蓑笠渔舟'
          : /Wupeng/i.test(inst.name || '') ? '富春乌篷' : '江上行舟';
        const archLabel = /Bridge/i.test(inst.name || '') ? '跨江长桥'
          : /Temple/i.test(inst.name || '') ? '幽谷古寺'
          : /Cottage/i.test(inst.name || '') ? '临水草堂'
          : /Pavilion|Kiosk/i.test(inst.name || '') ? '临水亭阁' : '山间院落';
        const treeLabel = /Willow/i.test(inst.name || '') ? '垂柳烟丝'
          : /Pine|CrabClaw/i.test(inst.name || '') ? '苍崖古松' : '岸边疏林';
        const figureLabel = /Staff/i.test(inst.name || '') ? '携杖高士'
          : /Fan/i.test(inst.name || '') ? '执扇雅士' : '画中雅客';
        const figureIndex = rule.kind === 'figure' ? slot.figures.length : undefined;
        const label = cfgItem.label || rule.label || (
          rule.kind === 'boat' ? boatName
          : rule.kind === 'figure' ? figureLabel
          : rule.kind === 'pier' ? '柳岸渡口'
          : (rule.kind === 'tree' || rule.kind === 'pine') ? treeLabel : archLabel
        );

        const beforeLan = slot.glowSprites.length;
        stylizeHeroSubtree(holder, slot, rule.kind, { boatIndex, figureIndex, label });
        const addedLanterns = slot.glowSprites.slice(beforeLan).map((g) => g.sprite);

        if (itemGround === 'terrain') {
          const hx = !localBox.isEmpty() ? (localSize.x * 0.5 * cfgItem.scale) : 0;
          const hz = !localBox.isEmpty() ? (localSize.z * 0.5 * cfgItem.scale) : 0;
          /* F2: Soft painterly ground contact AO shadow under trees & hillside buildings (grounds meshes on slopes!) */
          let shadowDisc = null;
          if ((rule.kind === 'tree' || rule.kind === 'pine' || rule.kind === 'arch') && !/StoneStep|MossyRock|CliffStair|Terrace|HempBoulder|CloudBoulder/i.test(inst.name || '')) {
            const rad = (rule.kind === 'tree' || rule.kind === 'pine')
              ? clamp(Math.max(hx, hz) * 1.35, 0.45, 1.75)
              : clamp(Math.max(hx, hz) * 1.18, 0.70, 2.65);
            const sCol = slot.cfg.id === 0 ? 0x14221d : 0x221d16;
            const sMat = new THREE.MeshBasicMaterial({
              map: softParticleTex, color: sCol, transparent: true,
              opacity: slot.cfg.id === 0 ? (rule.kind === 'tree' ? 0.34 : 0.30) : 0.26, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1
            });
            shadowDisc = new THREE.Mesh(new THREE.PlaneGeometry(rad * 2.0, rad * 2.0), sMat);
            shadowDisc.rotation.x = -Math.PI / 2;
            shadowDisc.position.set(px, py + 0.03, pz);
            slot.heroGroup.add(shadowDisc);
            slot.groundShadows?.push(shadowDisc);
          }
          slot.groundedHolders.push({
            holder, kind: rule.kind, ground: itemGround, x: px, z: pz,
            scale: cfgItem.scale, rotY: cfgItem.rotY || 0, hx, hz,
            sink: itemSink, noTerrace: Boolean(cfgItem.noTerrace || rule.noTerrace),
            terracePad: cfgItem.terracePad ?? rule.terracePad,
            lanternSprites: addedLanterns, shadowDisc, plinthMesh: null
          });
          /* R1: Register solid horizontal walk colliders for hillside buildings & large tree trunks (excluding steps/rocks/bridges) */
          if (slot.cfg.id === 0 && !cfgItem.noTerrace && !rule.noTerrace && !/StoneStep|MossyRock|MooringPost/i.test(inst.name || '')) {
            if (rule.kind === 'arch') {
              slot.walkColliders.push({ x: px, z: pz, r: clamp(Math.min(hx, hz) * 0.72, 0.45, 1.85) });
            } else if (rule.kind === 'tree' && /SongWillow|SongPine|SongGrove/i.test(inst.name || '')) {
              slot.walkColliders.push({ x: px, z: pz, r: 0.28 });
            }
          }
        }

        if (rule.kind === 'figure') {
          slot.figures.push({
            obj: holder,
            label,
            spriteKey: cfgItem.spriteKey || rule.spriteKey || null,
            flipX: Boolean(cfgItem.flipX || rule.flipX),
            stonePad: cfgItem.stonePad || rule.stonePad || false,
            isSprite: false,
            baseRotY: holder.rotation.y,
            baseY: holder.position.y,
            phase: slot.figures.length * 1.9 + px * 0.35,
            greetTimer: 0,
            greetDur: 2.4,
            greetTargetYaw: holder.rotation.y
          });
        }

        if (rule.kind === 'boat') {
          const bowAxisOffset = localSize.x > localSize.z ? Math.PI * 0.5 : 0.0;
          const halfLen = clamp(Math.max(localSize.x, localSize.z) * cfgItem.scale * 0.5, 0.55, 2.2);
          const deckY = clamp(localSize.y * cfgItem.scale * 0.32, 0.22, 0.56);
          slot.boats.push({
            obj: holder,
            oarPivot: null,
            name: boatName,
            basePos: holder.position.clone(),
            baseRotZ: holder.rotation.z,
            baseRotX: holder.rotation.x,
            bowAxisOffset,
            deckY,
            halfLen,
            cruise: cfgItem.cruise || rule.cruise || null,
            rippleTimer: 1.2 + Math.random() * 1.5,
            phase: slot.boats.length * 1.8 + holder.position.x * 0.25
          });
        }
      };

      placeInstance(targetObj, rule);
      for (const ec of extraClones) placeInstance(ec.obj, ec.cfgItem);
    }

    /* Upgrade Koi, River Gulls, White Egrets (B1) & River Lantern template (E1) to sculpted Blender 3D Song models! */
    if (slot.cfg.id === 0) {
      let koiTpl = null, gullTpl = null, egretTpl = null, lanternTpl = null;
      gltfScene.traverse((o) => {
        if (!koiTpl && /^Prop_Koi_Song$/i.test(o.name || '')) koiTpl = o;
        if (!gullTpl && /^Prop_Gull_Song$/i.test(o.name || '')) gullTpl = o;
        if (!egretTpl && /^Prop_Egret_Song$/i.test(o.name || '')) egretTpl = o;
        if (!lanternTpl && /^Prop_RiverLantern_Song$/i.test(o.name || '')) lanternTpl = o;
      });
      if (lanternTpl && !slot.riverLanternTpl) {
        slot.riverLanternTpl = lanternTpl.clone(true);
        /* Pre-stylize once with shared ShaderMaterials (zero orphan glow sprites at origin, zero pick/walk leak!) */
        stylizeHeroSubtree(slot.riverLanternTpl, slot, 'decor', { skipWire: true, skipPick: true, skipGlow: true, label: '莲花河灯' });
      }
      if (koiTpl && slot.koiSchool && !slot.koiSchool.upgraded) {
        slot.koiSchool.upgraded = true;
        const koiTints = [
          new THREE.Color(0xffffff), new THREE.Color(0xffdfa8),
          new THREE.Color(0xffeae2), new THREE.Color(0xf6c68a), new THREE.Color(0xfff4e0)
        ];
        slot.koiSchool.fish.forEach((kf, idx) => {
          slot.koiSchool.group.remove(kf.mesh);
          const holder = new THREE.Group();
          const inst = koiTpl.clone(true);
          stylizeHeroSubtree(inst, slot, 'wildlife', { skipWire: true, interactKind: 'koi', label: '碧波游鲤' });
          const tint = koiTints[idx % koiTints.length];
          inst.traverse((m) => {
            if (m.isMesh && m.material?.uniforms?.uBaseColor) {
              m.material.uniforms.uBaseColor.value.multiply(tint);
            }
          });
          /* Subtle dark watercolor shadow disc under each koi for water-depth illusion */
          const kShd = new THREE.Mesh(
            new THREE.PlaneGeometry(0.14, 0.30),
            new THREE.MeshBasicMaterial({ map: softParticleTex, color: 0x10221c, transparent: true, opacity: 0.32, depthWrite: false })
          );
          kShd.rotation.x = -Math.PI / 2;
          kShd.position.y = -0.025;
          holder.add(inst, kShd);
          const sc = 0.88 + (idx % 4) * 0.14;
          holder.scale.setScalar(sc);
          let tailNode = null, finL = null, finR = null;
          inst.traverse((o) => {
            if (/^Koi_Tail$/i.test(o.name || '')) tailNode = o;
            if (/^Koi_Fin_L$/i.test(o.name || '')) finL = o;
            if (/^Koi_Fin_R$/i.test(o.name || '')) finR = o;
          });
          slot.koiSchool.group.add(holder);
          kf.mesh = holder;
          kf.tail = tailNode || kf.tail;
          kf.finL = finL;
          kf.finR = finR;
          kf.yOff = 0.012 - (idx % 3) * 0.004;
        });
      }
      if (gullTpl && slot.riverGulls && !slot.riverGulls.upgraded) {
        slot.riverGulls.upgraded = true;
        slot.riverGulls.birds.forEach((gl, idx) => {
          slot.riverGulls.group.remove(gl.mesh);
          const holder = new THREE.Group();
          holder.rotation.order = 'YXZ';
          const inst = gullTpl.clone(true);
          stylizeHeroSubtree(inst, slot, 'wildlife', { skipWire: true, interactKind: 'gull', label: '掠水江鸥' });
          holder.add(inst);
          holder.scale.setScalar(0.82 + (idx % 3) * 0.12);
          let wL = null, wR = null;
          inst.traverse((o) => {
            if (/^Gull_Wing_L$/i.test(o.name || '')) wL = o;
            if (/^Gull_Wing_R$/i.test(o.name || '')) wR = o;
          });
          slot.riverGulls.group.add(holder);
          gl.mesh = holder;
          gl.wl = wL || gl.wl;
          gl.wr = wR || gl.wr;
        });
      }
      if (egretTpl && slot.egrets && !slot.egrets.upgraded) {
        slot.egrets.upgraded = true;
        slot.egrets.birds.forEach((eg, idx) => {
          slot.egrets.group.remove(eg.mesh);
          const holder = new THREE.Group();
          holder.rotation.order = 'YXZ';
          const inst = egretTpl.clone(true);
          stylizeHeroSubtree(inst, slot, 'wildlife', { skipWire: true, interactKind: 'egret', egretIndex: idx, label: '涉水白鹭' });
          holder.add(inst);
          holder.scale.setScalar(slot.cfg.id === 0 ? 0.54 : 1.06);
          let neck = null, folded = null, wL = null, wR = null, legL = null, legR = null;
          inst.traverse((o) => {
            const nm = o.name || '';
            if (!neck && /^Egret_Neck$/i.test(nm)) neck = o;
            if (!folded && /^Egret_Folded$/i.test(nm)) folded = o;
            if (!wL && /^Egret_Wing_L$/i.test(nm)) wL = o;
            if (!wR && /^Egret_Wing_R$/i.test(nm)) wR = o;
            if (!legL && /^Egret_Leg_L$/i.test(nm)) legL = o;
            if (!legR && /^Egret_Leg_R$/i.test(nm)) legR = o;
          });
          if (wL) wL.visible = false;
          if (wR) wR.visible = false;
          if (folded) folded.visible = true;
          slot.egrets.group.add(holder);
          eg.mesh = holder;
          eg.neck = neck || eg.neck;
          eg.folded = folded;
          eg.wl = wL || eg.wl;
          eg.wr = wR || eg.wr;
          eg.legL = legL || eg.legL;
          eg.legR = legR || eg.legR;
          eg.isSculpted = true;
        });
      }
    }
  }

  /* ================= 2.5D SONG GONGBI FIGURE SPRITE UPGRADER ================= */
  const gongbiTexCache = new Map();
  function loadGongbiFigureSprite(url) {
    if (gongbiTexCache.has(url)) return gongbiTexCache.get(url);
    const p = new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        const maxSide = 768;
        const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
        const w = Math.max(16, Math.round(img.naturalWidth * scale));
        const h = Math.max(16, Math.round(img.naturalHeight * scale));
        const c = document.createElement('canvas');
        c.width = w; c.height = h;
        const ctx = c.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        const im = ctx.getImageData(0, 0, w, h);
        const d = im.data;

        /* If image has an opaque white/paper background, flood-fill remove from all 4 borders */
        const isLightBg = (idx) => {
          const r = d[idx], g = d[idx + 1], b = d[idx + 2], a = d[idx + 3];
          if (a < 20) return true;
          const maxC = Math.max(r, g, b), minC = Math.min(r, g, b);
          return (r + g + b) > 685 && (maxC - minC) < 28;
        };
        const cornerOpaque = [0, (w - 1) * 4, ((h - 1) * w) * 4, ((h - 1) * w + w - 1) * 4]
          .some((ci) => d[ci + 3] > 200 && isLightBg(ci));
        if (cornerOpaque) {
          const vis = new Uint8Array(w * h);
          const q = new Int32Array(w * h);
          let head = 0, tail = 0;
          const push = (x, y) => {
            const pIdx = y * w + x;
            if (vis[pIdx]) return;
            if (isLightBg(pIdx * 4)) { vis[pIdx] = 1; q[tail++] = pIdx; }
          };
          for (let x = 0; x < w; x++) { push(x, 0); push(x, h - 1); }
          for (let y = 0; y < h; y++) { push(0, y); push(w - 1, y); }
          while (head < tail) {
            const cur = q[head++];
            d[cur * 4 + 3] = 0;
            const cx = cur % w, cy = (cur - cx) / w;
            if (cx > 0) push(cx - 1, cy);
            if (cx < w - 1) push(cx + 1, cy);
            if (cy > 0) push(cx, cy - 1);
            if (cy < h - 1) push(cx, cy + 1);
          }
          /* Soften 1-pixel white fringe adjacent to cleared background */
          for (let y = 1; y < h - 1; y++) {
            for (let x = 1; x < w - 1; x++) {
              const pi = y * w + x;
              if (vis[pi] || d[pi * 4 + 3] < 20) continue;
              if (vis[pi - 1] || vis[pi + 1] || vis[pi - w] || vis[pi + w]) {
                const r = d[pi * 4], g = d[pi * 4 + 1], b = d[pi * 4 + 2];
                if ((r + g + b) > 630) d[pi * 4 + 3] = Math.round(d[pi * 4 + 3] * 0.35);
              }
            }
          }
        }
        /* Clear tiny corner watermark mark if isolated in bottom-right 8% corner */
        const wmX = Math.floor(w * 0.88), wmY = Math.floor(h * 0.90);
        for (let y = wmY; y < h; y++) {
          for (let x = wmX; x < w; x++) {
            const pi = (y * w + x) * 4;
            if (d[pi + 3] > 0 && d[pi - 4 + 3] === 0 && d[pi - w * 4 + 3] === 0) d[pi + 3] = 0;
          }
        }
        ctx.putImageData(im, 0, 0);

        /* Tight crop to visible ink pixels so feet sit strictly on y=0 */
        let minX = w, minY = h, maxX = 0, maxY = 0;
        for (let y = 0; y < h; y++) {
          for (let x = 0; x < w; x++) {
            if (d[(y * w + x) * 4 + 3] > 28) {
              if (x < minX) minX = x;
              if (x > maxX) maxX = x;
              if (y < minY) minY = y;
              if (y > maxY) maxY = y;
            }
          }
        }
        if (maxX <= minX || maxY <= minY) { minX = 0; minY = 0; maxX = w - 1; maxY = h - 1; }
        const padX = Math.round((maxX - minX) * 0.04);
        const padTop = Math.round((maxY - minY) * 0.02);
        const sx = Math.max(0, minX - padX);
        const sy = Math.max(0, minY - padTop);
        const cw = Math.min(w - sx, maxX - minX + padX * 2 + 1);
        const ch = Math.min(h - sy, maxY - minY + padTop + 1);

        const out = document.createElement('canvas');
        out.width = cw; out.height = ch;
        out.getContext('2d').drawImage(c, sx, sy, cw, ch, 0, 0, cw, ch);
        const tex = new THREE.CanvasTexture(out);
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = maxAniso;
        tex.needsUpdate = true;
        resolve({ tex, aspect: cw / Math.max(1, ch) });
      };
      img.onerror = reject;
      img.src = url;
    });
    gongbiTexCache.set(url, p);
    return p;
  }

  function buildGongbiFigureMesh(tex, aspect, height = 1.00, flipX = false, withStonePad = false, rockMap = null, rockNrm = null) {
    const w = height * aspect;
    const geo = new THREE.PlaneGeometry(w, height, 10, 14);
    const pos = geo.attributes.position;
    const uv = geo.attributes.uv;
    const footSink = height * 0.022; /* Grounds BOTH front & trailing 3/4-stance boots firmly onto deck/stone */
    for (let i = 0; i < pos.count; i++) {
      const px = pos.getX(i), py = pos.getY(i);
      const nx = w > 0.001 ? (px / (w * 0.5)) : 0;
      const ny = clamp((py + height * 0.5) / Math.max(0.001, height), 0, 1);
      /* Taper cylindrical relief smoothly to 0 at boot soles so feet sit dead-flat on z=0 inside contact shadow! */
      const bulge = (1.0 - nx * nx) * height * 0.072 * smoothstep(ny / 0.26);
      pos.setXYZ(i, px, py + height * 0.5 - footSink, bulge);
      if (flipX) uv.setX(i, 1.0 - uv.getX(i));
    }
    geo.computeVertexNormals();
    const figAnimUniform = { value: new THREE.Vector4(0, 0, 0, 0) };
    const mat = new THREE.ShaderMaterial({
      vertexShader: HERO_VERT,
      fragmentShader: HERO_FRAG,
      uniforms: {
        ...shared,
        uFigureAnim: figAnimUniform,
        uBaseColor: { value: new THREE.Color(0xffffff) },
        uEmissive: { value: new THREE.Color(0x000000) },
        uHasMap: { value: 1.0 },
        uMap: { value: tex },
        uHasNormalMap: { value: 0.0 },
        uNormalMap: { value: brushTex },
        uAlphaCutout: { value: 1.0 },
        uIsFoliage: { value: 3.0 },
        uIsLantern: { value: 0.0 },
        uIsWindow: { value: 0.0 },
        uRoughness: { value: 0.85 },
        uIsFigure: { value: 1.0 }
      },
      transparent: true,
      depthWrite: true,
      side: THREE.DoubleSide
    });
    /* Static ground-locked root (stone pad + double contact shadow + greet ring NEVER rotate, tilt, or lift!) */
    const group = new THREE.Group();
    const cardPivot = new THREE.Group();
    cardPivot.name = 'GongbiFigure_Pivot';
    const card = new THREE.Mesh(geo, mat);
    card.name = 'GongbiFigure_Card';
    cardPivot.add(card);
    group.add(cardPivot);

    /* Natural low weathered Song shoreline stepping-stone ledge (stays rock-steady in world space!) */
    if (withStonePad) {
      const isLedge = withStonePad === 'ledge';
      const isWaterRock = withStonePad === 'water';
      const padH = isLedge ? 0.56 : isWaterRock ? 1.55 : 0.72;
      const topR = isLedge ? w * 0.72 : isWaterRock ? w * 0.86 : w * 0.68;
      const botR = isLedge ? w * 1.24 : isWaterRock ? w * 1.45 : w * 1.05;
      const padGeo = new THREE.CylinderGeometry(topR, botR, padH, 16, 2);
      const pp = padGeo.attributes.position;
      for (let i = 0; i < pp.count; i++) {
        const vx = pp.getX(i), vy = pp.getY(i), vz = pp.getZ(i);
        const ang = Math.atan2(vz, vx);
        const crag = 1.0 + 0.14 * Math.sin(ang * 3.0 + 0.7) + 0.08 * Math.cos(ang * 5.0 - 0.4);
        pp.setXYZ(i, vx * crag, vy - padH * 0.5, vz * crag);
      }
      padGeo.computeVertexNormals();
      const padMat = new THREE.ShaderMaterial({
        vertexShader: HERO_VERT,
        fragmentShader: HERO_FRAG,
        uniforms: {
          ...shared,
          uBaseColor: { value: new THREE.Color(isLedge ? 0x998c66 : isWaterRock ? 0x627c6c : 0x697c6d) },
          uEmissive: { value: new THREE.Color(0x000000) },
          uHasMap: { value: rockMap ? 1.0 : 0.0 }, uMap: { value: rockMap || brushTex },
          uHasNormalMap: { value: rockNrm ? 1.0 : 0.0 }, uNormalMap: { value: rockNrm || brushTex },
          uAlphaCutout: { value: 0.0 }, uIsFoliage: { value: 0.0 },
          uIsLantern: { value: 0.0 }, uIsWindow: { value: 0.0 }, uRoughness: { value: 0.90 }, uIsFigure: { value: 0.0 }
        },
        side: THREE.DoubleSide
      });
      const padMesh = new THREE.Mesh(padGeo, padMat);
      padMesh.name = 'Scholar_MossyStonePad';
      group.add(padMesh);
    }

    /* Dual-layer soft ink contact shadow tightly grounding both boots onto the deck/stone */
    const shdMatOuter = new THREE.MeshBasicMaterial({
      map: softParticleTex, color: 0x16221e, transparent: true, opacity: 0.36, depthWrite: false
    });
    const shdOuter = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.92, w * 0.56), shdMatOuter);
    shdOuter.rotation.x = -Math.PI / 2;
    shdOuter.position.y = 0.004;
    const shdMatCore = new THREE.MeshBasicMaterial({
      map: softParticleTex, color: 0x101a17, transparent: true, opacity: 0.52, depthWrite: false
    });
    const shdCore = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.56, w * 0.30), shdMatCore);
    shdCore.rotation.x = -Math.PI / 2;
    shdCore.position.y = 0.006;
    group.add(shdOuter, shdCore);

    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xd9b36c, transparent: true, opacity: 0.0, side: THREE.DoubleSide, depthWrite: false
    });
    const greetRing = new THREE.Mesh(new THREE.RingGeometry(0.15, 0.20, 32), ringMat);
    greetRing.rotation.x = -Math.PI / 2;
    greetRing.position.y = 0.012;
    group.add(greetRing);
    return { group, cardPivot, card, mat, figAnimUniform, greetRing, ringMat };
  }

  function triggerFigureGreet(slot, fIdx) {
    const fg = Number.isInteger(fIdx) ? slot.figures[fIdx] : null;
    if (!fg) return;
    fg.greetTimer = fg.greetDur || 2.4;
    /* H2: Gently turn walking viewer toward the speaking scholar (shortest-angle wrapped in stepCamera!) */
    if (mode === 'walk') {
      const dx = fg.obj.position.x - walk.x;
      const dz = fg.obj.position.z - walk.z;
      const dist = Math.hypot(dx, dz);
      if (dist > 0.25 && dist < 4.8) {
        const targetYaw = Math.atan2(dx, dz);
        let dY = targetYaw - walk.curYaw;
        while (dY > Math.PI) dY -= Math.PI * 2;
        while (dY < -Math.PI) dY += Math.PI * 2;
        walk.yaw = walk.curYaw + dY;
        const targetY = fg.obj.position.y + (fg.baseScale || 0.60) * 0.72;
        walk.pitch = clamp(Math.atan2(targetY - (walk.y + WALK_EYE_H), dist), -0.32, 0.28);
        figFocusTimer = 2.6;
      }
    }
    callbacks.onEnvInteract?.('figure', {
      figureIndex: fIdx,
      label: fg.label || '画中高士',
      point: [fg.obj.position.x, fg.obj.position.y, fg.obj.position.z]
    });
  }

  function applyGongbiFigureSprites(slot) {
    if (slot.cfg.id !== 0) return;
    fetch(`${slot.cfg.hybridDir}/figures/manifest.json`, { cache: 'no-cache' })
      .then((r) => (r.ok ? r.json() : null))
      .then((manifest) => {
        if (!manifest || typeof manifest !== 'object') return;
        const resolveUrl = (k) => manifest[k] ? `${slot.cfg.hybridDir}/figures/${manifest[k]}` : null;

        /* 1. Spawn configured 2.5D Song Gongbi scholar cutouts directly (with R3 serene bridge stroll on 2 scholars!) */
        const STROLL_CFG = {
          '桥上携杖高士': { xMin: -8.35, xMax: -7.05, z: -14.94, speed: 0.14 },
          '桥东展卷雅士': { xMin: -3.95, xMax: -2.65, z: -15.10, speed: 0.13 }
        };
        const figConfigs = slot.cfg.gongbiFigures || [];
        figConfigs.forEach((fc) => {
          const holder = new THREE.Group();
          const px = fc.pos[0], pz = fc.pos[2];
          let py = fc.pos[1];
          if (fc.ground === 'arch') {
            py = sampleArchDeckH(slot, px, pz, fc.rayStartY || 1.25, py) - 0.004;
          } else if (fc.ground === 'terrain') {
            const hReal = sampleFigureFootH(slot, px, pz, Boolean(fc.stonePad));
            py = Math.max(-0.08, hReal - (fc.sink ?? 0.02));
          }
          holder.position.set(px, py, pz);
          holder.scale.setScalar(fc.scale || 0.44);
          slot.heroGroup.add(holder);
          if (fc.ground === 'terrain' || fc.ground === 'arch') {
            slot.groundedHolders.push({
              holder, kind: 'figure', ground: fc.ground, x: px, z: pz,
              sink: fc.sink ?? 0.02, stonePad: fc.stonePad || false,
              rayStartY: fc.rayStartY || 1.25, fallbackY: fc.pos[1], lanternSprites: []
            });
          }
          const fIdx = slot.figures.length;
          const fg = {
            obj: holder,
            label: fc.label || '画中高士',
            spriteKey: fc.spriteKey || null,
            flipX: Boolean(fc.flipX),
            stonePad: fc.stonePad || false,
            isSprite: false,
            baseRotY: 0,
            baseY: py,
            baseScale: fc.scale || 0.60,
            stroll: STROLL_CFG[fc.label] ? { ...STROLL_CFG[fc.label], dir: 1, pause: 1.5 + fIdx * 0.8 } : null,
            phase: fIdx * 1.9 + px * 0.35,
            greetTimer: 0,
            greetDur: 2.4,
            greetTargetYaw: 0
          };
          slot.figures.push(fg);

          const url = fg.spriteKey ? resolveUrl(fg.spriteKey) : null;
          if (!url) return;
          loadGongbiFigureSprite(url).then(({ tex, aspect }) => {
            const { group, cardPivot, card, mat, figAnimUniform, greetRing, ringMat } = buildGongbiFigureMesh(
              tex, aspect, 1.00, fg.flipX, fg.stonePad, slot.rockCunfaTex, slot.rockCunfaNrm
            );
            card.userData.interactKind = 'figure';
            card.userData.figureIndex = fIdx;
            card.userData.interactLabel = fg.label || '画中高士';
            card.userData.isFigure = true;
            slot.pickMeshes.push(card);
            fg.obj.add(group);
            fg.cardPivot = cardPivot;
            fg.figAnim = figAnimUniform;
            fg.isSprite = true;
            fg.cardMat = mat;
            fg.greetRing = greetRing;
            fg.ringMat = ringMat;
          }).catch(() => {});
        });

        /* 2. Mount 2.5D Song Gongbi boatman squarely inside the stern cedar deck on Boatman_Pivot */
        const bmUrl = resolveUrl('boatman');
        const bmPivot = slot.tourBoat?.boatman;
        if (bmUrl && bmPivot) {
          loadGongbiFigureSprite(bmUrl).then(({ tex, aspect }) => {
            bmPivot.traverse((o) => { if (o.isMesh) o.visible = false; });
            if (slot.tourBoat.oarPivot) {
              slot.tourBoat.oarPivot.traverse((o) => { if (o.isMesh) o.visible = false; });
            }
            const { group, card } = buildGongbiFigureMesh(tex, aspect, 1.04, false, false);
            group.position.set(0, 0.015, -0.14);
            card.userData.interactKind = 'boat';
            card.userData.boatIndex = 0;
            card.userData.isTourBoat = true;
            card.userData.interactLabel = (slot.tourBoat?.name || '青绿观览画舫') + '（摇橹舟子）';
            slot.pickMeshes.push(card);
            bmPivot.add(group);
            slot.tourBoat.boatmanSprite = group;
            /* E3: Also mount proportional Song Gongbi boatmen onto background cruising/moored vessels! */
            slot.boats.forEach((b) => {
              if (b.isTourBoat || b.bgBoatman || !b.obj) return;
              const bgBm = buildGongbiFigureMesh(tex, aspect, 0.34, false, false);
              bgBm.group.position.set(0, Math.max(0.14, (b.deckY || 0.24) * 0.72), -Math.min(0.45, (b.halfLen || 0.9) * 0.42));
              b.obj.add(bgBm.group);
              b.bgBoatman = bgBm.group;
            });
          }).catch(() => {});
        }
      })
      .catch(() => {});
  }

  function ensureThemeLoaded(themeId) {
    const slot = themeSlots[themeId];
    if (!slot) return;
    if (slot.loaded) {
      callbacks.onLoadProgress?.({ theme: themeId, done: 1, total: 1, ratio: 1, ready: true });
      return;
    }
    if (slot.loading) return;
    slot.loading = true;
    const shoreUrl = `models/shore${themeId === 0 ? 13 : 21}_${slot.cfg.hybridDir.split('/').pop()}.glb`;
    const allUrls = [
      shoreUrl, slot.cfg.terrainModel,
      ...(slot.cfg.surroundModel ? [slot.cfg.surroundModel] : []),
      ...(slot.tourBoat?.modelUrl ? [slot.tourBoat.modelUrl] : []),
      ...(slot.cfg.heroModels || [])
    ];
    const total = allUrls.length + 1;
    let remaining = total;
    callbacks.onLoadProgress?.({ theme: themeId, done: 0, total, ratio: 0.06, ready: false });
    const finishOne = () => {
      remaining--;
      const done = total - remaining;
      if (remaining <= 0) {
        gradeTerrainTerraces(slot);
        snapGroundedProps(slot);
        applyGongbiFigureSprites(slot);
        slot.loaded = true;
        slot.loading = false;
        slot.terrainCanvas = null;
        callbacks.onLoadProgress?.({ theme: themeId, done: total, total, ratio: 1, ready: true });
      } else {
        callbacks.onLoadProgress?.({ theme: themeId, done, total, ratio: done / total, ready: false });
      }
    };

    /* 0. Load ridge21/22.json height grid for exact millimeter prop grounding & real-time water shoreline depth! */
    fetch(`${slot.cfg.hybridDir}/ridge${themeId === 0 ? 21 : 22}.json`)
      .then((r) => (r.ok ? r.json() : null))
      .then((meta) => {
        if (meta) {
          if (themeId !== 0) {
            for (let i = 0; i < meta.heights.length; i++) {
              const x = lerp(meta.xMin, meta.xMax, (i % meta.gridW) / (meta.gridW - 1));
              const z = lerp(meta.zMin, meta.zMax, Math.floor(i / meta.gridW) / (meta.gridH - 1));
              meta.heights[i] = ridgeHeight(themeId, x,meta.heights[i], z);
            }
          }
          slot.terrainMeta = meta;
          slot.heightTex = buildTerrainHeightTexture(meta);
          if (themeId === currentTheme && slot.heightTex) {
            waterUniforms.uHeightMap.value = slot.heightTex;
            waterUniforms.uHeightBounds.value.set(meta.xMin, meta.xMax, meta.zMin, meta.zMax);
            waterUniforms.uHasHeightMap.value = 1.0;
          }
          snapGroundedProps(slot);
        }
        finishOne();
      })
      .catch(() => finishOne());

    /* 1. Load Sculpted True-3D Multi-Peak Mountains */
    gltfLoader.load(
      slot.cfg.terrainModel,
      (gltf) => {
        gltf.scene.traverse((obj) => {
          if (obj.isMesh) {
            if (themeId !== 0) {
              const g = obj.geometry, pos = g.attributes.position;
              for (let i = 0; i < pos.count; i++) {
                const x = pos.getX(i), z = pos.getZ(i);
                const y = ridgeHeight(themeId, x,pos.getY(i), z);
                pos.setY(i, y);
              }
              g.computeVertexNormals();
              g.computeBoundingBox();
              g.computeBoundingSphere();
            }
            obj.material = slot.terrainMat;
            obj.userData.interactKind = 'terrain';
            slot.pickMeshes.push(obj);
            slot.terrainMeshes.push(obj);
          }
        });
        slot.terrainGroup.add(gltf.scene);
        gltf.scene.updateMatrixWorld(true);
        snapGroundedProps(slot);
        finishOne();
      },
      undefined,
      (err) => { console.warn('Terrain GLB load warning:', slot.cfg.terrainModel, err); finishOne(); }
    );

    /* 1b. Load 360-Degree Encircling Distant Northern Song Mountain Ring (zero empty horizon voids!) */
    if (slot.cfg.surroundModel && slot.surroundMat) {
      gltfLoader.load(
        slot.cfg.surroundModel,
        (gltf) => {
          gltf.scene.traverse((obj) => {
            if (obj.isMesh) obj.material = slot.surroundMat;
          });
          slot.terrainGroup.add(gltf.scene);
          finishOne();
        },
        undefined,
        (err) => { console.warn('Surround GLB load warning:', slot.cfg.surroundModel, err); finishOne(); }
      );
    }

    /* 1c. Upgrade dedicated Sightseeing Barge + Sculpted Song Boatman to high-craft Blender GLB when configured */
    if (slot.tourBoat?.modelUrl) {
      const tb = slot.tourBoat;
      gltfLoader.load(
        tb.modelUrl,
        (gltf) => {
          const holder = tb.obj;
          /* Clear fallback primitives & attached fallback sprites before mounting museum-grade GLB */
          const oldSet = new Set();
          holder.traverse((o) => { if (o.isMesh) oldSet.add(o); });
          for (let i = slot.pickMeshes.length - 1; i >= 0; i--) {
            if (oldSet.has(slot.pickMeshes[i])) slot.pickMeshes.splice(i, 1);
          }
          for (let i = slot.glowSprites.length - 1; i >= 0; i--) {
            if (slot.glowSprites[i].attached && slot.glowSprites[i].sprite.parent === holder) {
              slot.glowSprites.splice(i, 1);
            }
          }
          holder.clear();
          const modelRoot = gltf.scene;
          holder.add(modelRoot);
          holder.updateMatrixWorld(true);

          let oarNode = null, boatmanNode = null;
          modelRoot.traverse((o) => {
            if (/Oar_Pivot/i.test(o.name || '')) oarNode = o;
            if (/Boatman_Pivot/i.test(o.name || '')) boatmanNode = o;
          });
          tb.oarPivot = oarNode;
          tb.boatman = boatmanNode;
          if (slot.boats[0]?.isTourBoat) slot.boats[0].oarPivot = oarNode;

          stylizeHeroSubtree(modelRoot, slot, 'boat', {
            boatIndex: 0,
            isTourBoat: true,
            attachLanternTo: holder,
            skipWire: true,
            label: tb.name + (tb.dockAtStart ? '（岸边渡口停靠）' : '（自动游览航线）')
          });
          finishOne();
        },
        undefined,
        (err) => { console.warn('Tour barge GLB fallback active:', tb.modelUrl, err); finishOne(); }
      );
    }

    /* 2. Load Hero + Companion Textured 3D Architecture & Calligraphic Brushwork Trees */
    gltfLoader.load(shoreUrl, (gltf) => {
      if (themeId !== 0) rebuildBank(gltf.scene, slot);
      slot.root.add(installShore13(gltf, slot.terrainMat));
      finishOne();
    }, undefined, err => { console.warn(shoreUrl, err); finishOne(); });
    for (const url of (slot.cfg.heroModels || [])) {
      gltfLoader.load(
        url,
        (gltf) => { placeHeroesFromGLB(gltf.scene, slot, url); finishOne(); },
        undefined,
        (err) => { console.warn('Hero/Prop GLB load warning:', url, err); finishOne(); }
      );
    }
  }

  /* ================= STATE & CAMERA CONTROLLER ================= */
  let cinemaTimer = 0;
  let cinemaLastShot = -1;
  let comfortMode = false;
  let manualTimeOfDay = null;
  let thunderTimer = 14.0;
  let lightningAmt = 0.0;
  let fpsCount = 0;
  let fpsAccum = 0;
  let curFps = 60;
  const CINEMA_SHOTS = [
    { e0: [-15.5, 5.2, 6.5],   e1: [-3.5, 4.4, 3.2],   t0: [-5.5, 1.4, -15.0], t1: [-5.5, 1.6, -15.0], fov: 42,
      title: '长桥卧波 · 宋代界画', sub: '十字重檐桥亭横跨碧波，两侧敞露木栈可游可望。', voiceKey: 'boat_stop_1' },
    { e0: [-9.2, 1.45, -15.6], e1: [-10.8, 1.25, -16.8], t0: [-10.6, 0.25, -17.6], t1: [-10.2, 0.25, -18.2], fov: 44,
      title: '柳汀锦鲤 · 水村清韵', sub: '垂柳拂水，锦鲤穿行荷底，静候一叶画舫解缆。', voiceKey: 'fig_cove_1' },
    { e0: [-19.5, 4.8, -11.5], e1: [-23.2, 4.2, -16.2], t0: [-28.8, 3.4, -23.2], t1: [-28.8, 3.6, -23.2], fov: 44,
      title: '西峡飞瀑 · 云气断山', sub: '悬崖双峰垂白练，幽谷松风起寒烟。', voiceKey: 'boat_stop_4' },
    { e0: [-13.5, 3.6, -34.0], e1: [-5.2, 3.2, -31.0], t0: [-7.5, 1.8, -46.8], t1: [-7.5, 2.2, -46.8], fov: 45,
      title: '烟波卧岛 · 平远冲融', sub: '四面浩渺江水顺绢留白，孤岛松亭舒展平远气度。', voiceKey: 'boat_stop_3' },
    { e0: [5.5, 3.6, -13.5],   e1: [8.4, 4.2, -15.8],  t0: [10.65, 2.4, -20.0], t1: [11.2, 2.8, -20.0], fov: 44,
      title: '深谷山庄 · 人间烟火', sub: '青峰环抱黛瓦庄院，藏于深远山坳的可居桃源。', voiceKey: 'boat_stop_2' },
    { e0: [6.0, 9.8, 6.0],     e1: [14.0, 11.2, -4.0], t0: [30.0, 9.2, -46.0], t1: [34.5, 10.6, -48.5], fov: 42,
      title: '青绿主峰 · 高远清明', sub: '三矾九染敷就石青石绿，千载之下犹见大宋青绿风骨。', voiceKey: 'sy_gaoyuan' }
  ];
  let currentTheme = 0;
  let active = false;
  let rafId = 0;
  let lastNow = 0;
  let mode = 'free';
  let activeSite = -1;
  let guideRunning = false;
  let guideProgress = 0;
  let exploded = false;
  let blueprintAmt = 0;

  let atmo = { mood: 'day', weather: 'clear', mist: 1.0 };
  const envState = { flowSpeed: 1.0, windStrength: 1.0, lanternOverride: null };
  let dayCycleOn = false;
  let dayCycleT = 0.25; /* 0.0=dawn, 0.25=day, 0.50=dusk, 0.75=night */
  let dayCycleLastMood = 'day';
  let lookSens = 1.0;
  let figFocusTimer = 0;

  const QIANLI_TREASURES = [
    {
      id: 'tr_bridge', name: '十字重檐桥亭', tag: '宋代界画木构',
      u: 0.405, v: 0.79, patch: 0.24, xyz: [-5.50, 1.55, -15.00],
      eye: [-8.2, 2.2, -10.8], target: [-5.50, 1.15, -15.00],
      technique: '敞露木栈 · 十字歇山重檐 · 斗拱飞檐',
      text: '王希孟以极细界笔勾出跨江木构长桥：两侧无棚栈道架木桩涉水，唯中央架起十字重檐桥亭。拉近原画可见梁柱、栏杆与桥面行人的毫厘笔法。'
    },
    {
      id: 'tr_mineral', name: '三矾九染青绿壁', tag: '矿彩重青绿',
      u: 0.785, v: 0.23, patch: 0.26, xyz: [31.5, 9.8, -46.5],
      eye: [16.5, 7.6, -28.0], target: [31.5, 9.5, -46.5],
      technique: '赭石打底 · 石绿敷腰 · 石青罩巅 · 小斧劈皴',
      text: '先以淡墨披麻与小斧劈皴立出山骨，再施胶矾固色，逐层薄染赭石、石绿与头青。历经九百余年，石青石绿矿彩依然晶莹厚重。'
    },
    {
      id: 'tr_manor', name: '深谷黛瓦山庄', tag: '可居人间尺度',
      u: 0.654, v: 0.655, patch: 0.22, xyz: [10.65, 2.75, -20.00],
      eye: [6.8, 3.6, -14.8], target: [10.65, 2.35, -20.00],
      technique: '院落轴线 · 竹篱敞廊 · 山亭呼应',
      text: '藏于东岸青峰环抱的山坳之中，门屋、二层主楼、东厢敞廊与侧坡小亭错落有致。以极小的人居建筑尺度，反衬出背后群峰的雄阔崇高。'
    },
    {
      id: 'tr_waterfall', name: '西峡双峰飞瀑', tag: '云气断山之法',
      u: 0.142, v: 0.50, patch: 0.28, xyz: [-28.8, 3.9, -23.2],
      eye: [-22.8, 3.8, -14.5], target: [-28.8, 3.6, -23.2],
      technique: '留绢写瀑 · 悬崖叠嶂 · 山腰烟岚',
      text: '在浓重石青石绿岩壁之间顺绢留出一道灵动白练，配以横贯山腰的淡墨云带，令左右峰峦顿生虚实相生、万仞幽深的空间层次。'
    },
    {
      id: 'tr_island', name: '烟波卧岛亭舍', tag: '平远留白气度',
      u: 0.436, v: 0.43, patch: 0.26, xyz: [-7.52, 2.35, -46.79],
      eye: [-11.5, 3.4, -36.0], target: [-7.52, 2.1, -46.79],
      technique: '阔水留白 · 苍松茅舍 · 岸亭远眺',
      text: '四面浩渺江水不着一墨，唯以古绢暖色托出青绿孤岛。岛上松荫茅舍与临水小亭相映，构成全卷从近桥向远山过渡的关键“平远”枢纽。'
    }
  ];
  const treasures = [QIANLI_TREASURES, [
    { id:'fc_hut', name:'草堂听水', tag:'洲渚', xyz:[6.6,1,-12.2], eye:[4.3,1.45,-7.7], u:.627, v:.75, patch:.32, technique:'屋舍留白', text:'从江面看过去，先找树下几块亮白。屋顶只占几笔，却能让人看出背后山有多高。' },
    { id:'fc_fish', name:'江心独钓', tag:'平远', xyz:[-9.8,.6,-9.8], eye:[-7.5,1.3,-6.1], u:.552,v:.85, patch:.26, technique:'以小衬大', text:'把视线压到船舷，沿水面看向远岸。纸上没落墨的地方，到了舟边就成了宽阔的江。' },
    { id:'fc_pine', name:'坡脚疏林', tag:'树法', xyz:[-22.6,2.1,-14.8], eye:[-19.7,2.8,-8.9], u:.508,v:.68, patch:.38, technique:'浓淡分丛', text:'沿岸看树干之间的空隙。近树用墨重，远树只留一层灰，坡脚便有了前后。' },
    { id:'fc_manor', name:'林间问舍', tag:'深远', xyz:[-4.8,5.5,-21.5], eye:[-8,7.6,-14], u:.58,v:.55, patch:.32, technique:'藏露相间', text:'从树梢上方向里看，顺山脚的折线找院落。再向侧面移动，看屋脊怎样隐进林中。' },
    { id:'fc_ridge', name:'岭上披麻', tag:'皴法', xyz:[14.5,9,-30], eye:[10,10,-17], u:.652,v:.36, patch:.46, technique:'长线披麻', text:'从山头顺着长线往下看，线条时聚时散。几道笔痕并不封口，却能把缓坡托起来。' }
  ], [
    { id:'zc_bridge', name:'溪桥泊舟', tag:'近景', xyz:[-1.4,.65,-8.8], eye:[-3.2,1.5,-4.3], u:.36,v:.91, patch:.2, technique:'小景定尺度', text:'从桥边看起，先辨近岸的石，再抬头找树。山越高，溪边的小景越显得亲近。' },
    { id:'zc_pine', name:'古松蟹爪', tag:'树法', xyz:[.4,7,-13.2], eye:[-2.6,6.7,-8], u:.43,v:.78, patch:.23, technique:'屈曲出枝', text:'顺着树干追到枝梢，留意向下回钩的细枝。透过枝间空隙，还能望见另一重山。' },
    { id:'zc_pavilion', name:'幽谷问亭', tag:'深远', xyz:[-6.5,12.2,-20], eye:[-3.8,13.5,-13.6], u:.23,v:.55, patch:.24, technique:'烟岚断山', text:'从左侧山坳向里望。山腰最淡的地方把两层岩壁分开，视线便能沿谷转进去。' },
    { id:'zc_fall', name:'循涧听瀑', tag:'水法', xyz:[6.45,8,-18], eye:[3.6,8.3,-12], u:.67,v:.63, patch:.23, technique:'夹墨留白', text:'沿两侧石壁之间的亮线向上找水源。水在岩后断开，再从下层岩台露出来。' },
    { id:'zc_temple', name:'山寺望峰', tag:'高远', xyz:[6.8,14.3,-21.5], eye:[2.2,15.8,-15.2], u:.58,v:.26, patch:.35, technique:'卷云皴', text:'越过檐角仰望主峰，找山石边缘向内回卷的线。近处的石和高处的峰，用的是相似的转折。' }
  ]];
  const cinemaByTheme = treasures.map((points, i) => i === 0 ? CINEMA_SHOTS : points.map(tr => ({
    title:tr.name, sub:tr.text, e0:tr.eye, e1:tr.eye.map((v,j) => lerp(v,tr.xyz[j],0.2)),
    t0:tr.xyz, t1:tr.xyz, fov:45
  })));
  let rainRippleTimer = 0;
  let waterfallRippleTimer = 0;
  let lastHoverCheck = 0;
  let hoverPrompt = null;
  let activePromptAction = null;
  let pointerMoved = 0;

  /* ================= DEDICATED TOUR BOAT CRUISE CONTROLLER (专属画舫定线巡游) ================= */
  const boatCtrl = {
    running: true,
    freeHelm: false,
    helmVel: 0,
    helmTurn: 0,
    speedMul: 1.0,
    camMode: 'first',
    lookYaw: 0,
    lookPitch: 0.06,
    curLookYaw: 0,
    curLookPitch: 0.06,
    returnToWalk: false,
    progressEmitAccum: 0
  };

  function getTourStopForT(tb, tNorm) {
    if (!tb || !tb.stops || !tb.stops.length) return { idx: -1, stop: null };
    let idx = 0;
    for (let i = 0; i < tb.stops.length; i++) {
      if (tNorm >= tb.stops[i].t) idx = i;
    }
    return { idx, stop: tb.stops[idx] };
  }

  function stepTourBoatEntity(slot, dt, isBoarded) {
    const tb = slot.tourBoat;
    if (!tb || !tb.curve) return;
    const tNow = shared.uTime.value;
    const baseY = slot.cfg.id === 0 ? 0.005 : -0.02;

    /* Moored calmly alongside the shore ferry pier awaiting boarding! */
    if (!isBoarded && tb.moored) {
      const p = tb.dockPos || tb.curve.getPointAt(0);
      tb.heading = tb.dockHeading;
      tb.speedWorld = lerp(tb.speedWorld, 0, Math.min(1, dt * 5.0));
      const heave = Math.sin(tNow * (1.28 + 0.16 * envState.flowSpeed)) * (0.011 + 0.005 * clamp(envState.windStrength, 0.4, 1.8));
      const roll = Math.sin(tNow * 0.96) * (0.012 + 0.006 * clamp(envState.windStrength, 0.4, 1.8));
      const pitch = Math.cos(tNow * 1.08) * 0.008;
      tb.obj.position.set(p.x, baseY + heave, p.z);
      tb.obj.rotation.set(pitch, tb.heading, roll);

      if (tb.oarPivot) {
        tb.oarPivot.rotation.y = lerp(tb.oarPivot.rotation.y, 0.06, Math.min(1, dt * 3.0));
        tb.oarPivot.rotation.x = lerp(tb.oarPivot.rotation.x, 0.0, Math.min(1, dt * 3.0));
      }
      if (tb.boatman) {
        tb.boatman.rotation.y = Math.sin(tNow * 0.85) * 0.055;
        tb.boatman.rotation.x = Math.cos(tNow * 0.72) * 0.022;
      }
      /* Keep barge world pos synced to shader for hull shadow & lantern glow, with zero wake foam */
      waterUniforms.uBoatWake.value.set(p.x, p.z, tb.heading, 0.0);
      tb.dockRippleTimer -= dt;
      if (tb.dockRippleTimer <= 0) {
        tb.dockRippleTimer = 2.4 + Math.random() * 1.2;
        spawnRipple(p.x + (Math.random() - 0.5) * 0.5, p.z + (Math.random() - 0.5) * 0.5, 0.24);
      }
      return;
    }

    /* H1: Free-Helm manual sailing inside the open inner lake (with smooth shore & bridge collision buffer!) */
    if (isBoarded && boatCtrl.freeHelm) {
      let thr = 0, steer = 0;
      if (keys.has('KeyW') || keys.has('ArrowUp')) thr += 1;
      if (keys.has('KeyS') || keys.has('ArrowDown')) thr -= 0.55;
      if (keys.has('KeyA') || keys.has('ArrowLeft')) steer += 1;
      if (keys.has('KeyD') || keys.has('ArrowRight')) steer -= 1;
      const targetSpd = thr * (2.65 * (0.75 + 0.25 * envState.flowSpeed));
      boatCtrl.helmVel = lerp(boatCtrl.helmVel, targetSpd, Math.min(1, dt * (thr ? 2.4 : 1.8)));
      boatCtrl.helmTurn = lerp(boatCtrl.helmTurn, steer * 0.92, Math.min(1, dt * 4.5));
      tb.heading += boatCtrl.helmTurn * dt * (0.55 + 0.45 * Math.min(1, Math.abs(boatCtrl.helmVel) / 1.5));

      const fwdX = Math.sin(tb.heading), fwdZ = Math.cos(tb.heading);
      const curX = tb.obj.position.x, curZ = tb.obj.position.z;
      const nx = clamp(curX + fwdX * boatCtrl.helmVel * dt, -30.5, 16.0);
      const nz = clamp(curZ + fwdZ * boatCtrl.helmVel * dt, -43.5, -17.6);
      const canFloat = (tx, tz) => {
        if (slot.cfg.id === 0 && tz > -17.55) return false; /* Stay cleanly north of SongBridge! */
        const hC = sampleRealTerrainH(slot, tx, tz, 0.65);
        if (hC >= -0.26) return false;
        /* L1: Soft clearance buffer against all background moored & cruising boats */
        for (const b of slot.boats) {
          if (b.isTourBoat || !b.obj) continue;
          if (Math.hypot(tx - b.obj.position.x, tz - b.obj.position.z) < 1.55) return false;
        }
        return true;
      };
      let fx = curX, fz = curZ;
      if (canFloat(nx, nz)) { fx = nx; fz = nz; }
      else if (canFloat(nx, curZ)) { fx = nx; boatCtrl.helmVel *= 0.6; }
      else if (canFloat(curX, nz)) { fz = nz; boatCtrl.helmVel *= 0.6; }
      else { boatCtrl.helmVel *= -0.25; }

      tb.speedWorld = Math.abs(boatCtrl.helmVel);
      const heave = Math.sin(tNow * (1.42 + 0.22 * envState.flowSpeed)) * (0.015 + 0.007 * clamp(envState.windStrength, 0.4, 1.8));
      const roll = Math.sin(tNow * 1.05) * (0.015 + 0.008 * envState.windStrength) - clamp(boatCtrl.helmTurn * 0.08, -0.07, 0.07);
      const pitch = Math.cos(tNow * 1.18) * 0.010 - clamp(tb.speedWorld * 0.008, 0, 0.028);
      tb.obj.position.set(fx, baseY + heave, fz);
      tb.obj.rotation.set(pitch, tb.heading, roll);

      if (tb.speedWorld > 0.25) {
        const prevStroke = Math.floor(tb.oarPhase / Math.PI);
        tb.oarPhase += dt * (2.4 + tb.speedWorld * 0.72);
        if (tb.oarPivot) {
          tb.oarPivot.rotation.y = Math.sin(tb.oarPhase) * 0.28;
          tb.oarPivot.rotation.x = Math.cos(tb.oarPhase) * 0.10;
        }
        if (tb.boatman) {
          tb.boatman.rotation.y = Math.sin(tb.oarPhase) * 0.18;
          tb.boatman.rotation.x = Math.cos(tb.oarPhase) * 0.08;
        }
        if (Math.floor(tb.oarPhase / Math.PI) !== prevStroke) {
          const rX = -fwdZ, rZ = fwdX;
          const ox = fx + rX * 0.32 - fwdX * (1.25 * tb.scale);
          const oz = fz + rZ * 0.32 - fwdZ * (1.25 * tb.scale);
          spawnRipple(ox, oz, 0.72);
          emitBurst(new THREE.Vector3(ox, 0.04, oz), 'splash', 6);
          callbacks.onBoatEvent?.('stroke', {});
        }
      }
      waterUniforms.uBoatWake.value.set(fx, fz, tb.heading, tb.speedWorld * 1.15);
      tb.wakeTimer -= dt;
      if (tb.speedWorld > 0.35 && tb.wakeTimer <= 0) {
        tb.wakeTimer = clamp(0.60 / Math.max(0.5, tb.speedWorld), 0.24, 0.65);
        spawnRipple(fx - fwdX * (1.5 * tb.scale), fz - fwdZ * (1.5 * tb.scale), clamp(tb.speedWorld * 0.28, 0.28, 0.72));
      }
      return;
    }

    const { idx: stopIdx, stop } = getTourStopForT(tb, tb.t);
    const stopSlow = stop?.slow ?? 1.0;
    const cruising = isBoarded ? boatCtrl.running : true;
    const effMul = isBoarded ? boatCtrl.speedMul : 0.72;
    const flowFactor = 0.75 + 0.25 * envState.flowSpeed;

    tb.launchEase = cruising
      ? Math.min(1.0, tb.launchEase + dt * 0.68)
      : Math.max(0.0, tb.launchEase - dt * 1.15);

    const prevPos = tb.obj.position.clone();
    const glideFactor = cruising
      ? (0.18 + 0.82 * smoothstep(tb.launchEase))
      : (0.88 * smoothstep(tb.launchEase));
    const prevT = tb.t;
    if (glideFactor > 0.002) {
      tb.t = (tb.t + dt * tb.baseSpeed * effMul * stopSlow * flowFactor * glideFactor) % 1.0;
      if (tb.t < prevT - 0.5) tb.loopCount = (tb.loopCount || 0) + 1;
    }
    const p = tb.curve.getPointAt(tb.t);
    const tan = tb.curve.getTangentAt(tb.t);
    const targetHeading = Math.atan2(tan.x, tan.z);
    let dH = targetHeading - tb.heading;
    while (dH > Math.PI) dH -= Math.PI * 2;
    while (dH < -Math.PI) dH += Math.PI * 2;
    tb.heading += dH * Math.min(1, dt * 4.2);

    const moved = Math.hypot(p.x - prevPos.x, p.z - prevPos.z);
    tb.speedWorld = dt > 0.0005 ? lerp(tb.speedWorld, moved / dt, Math.min(1, dt * 6.0)) : 0;

    const heave = Math.sin(tNow * (1.42 + 0.22 * envState.flowSpeed)) * (0.016 + 0.007 * clamp(envState.windStrength, 0.4, 1.8));
    const roll = Math.sin(tNow * 1.05) * (0.016 + 0.009 * clamp(envState.windStrength, 0.4, 1.8)) - clamp(dH * 0.45, -0.075, 0.075);
    const pitch = Math.cos(tNow * 1.18) * 0.011 - clamp(tb.speedWorld * 0.008, 0, 0.026);
    tb.obj.position.set(p.x, baseY + heave, p.z);
    tb.obj.rotation.set(pitch, tb.heading, roll);

    /* Rhythmic automated sculling oar & boatman sway */
    if (cruising) {
      const prevStroke = Math.floor(tb.oarPhase / Math.PI);
      tb.oarPhase += dt * (2.6 + tb.speedWorld * 0.65);
      if (tb.oarPivot) {
        tb.oarPivot.rotation.y = Math.sin(tb.oarPhase) * 0.28;
        tb.oarPivot.rotation.x = Math.cos(tb.oarPhase) * 0.10;
      }
      if (tb.boatman) {
        tb.boatman.rotation.y = Math.sin(tb.oarPhase) * 0.18;
        tb.boatman.rotation.x = Math.cos(tb.oarPhase) * 0.08;
      }
      if (Math.floor(tb.oarPhase / Math.PI) !== prevStroke) {
        const fwdX = Math.sin(tb.heading), fwdZ = Math.cos(tb.heading);
        const rX = -fwdZ, rZ = fwdX;
        const ox = p.x + rX * 0.32 - fwdX * (1.25 * tb.scale);
        const oz = p.z + rZ * 0.32 - fwdZ * (1.25 * tb.scale);
        spawnRipple(ox, oz, isBoarded ? 0.76 : 0.42);
        if (isBoarded) {
          emitBurst(new THREE.Vector3(ox, 0.04, oz), 'splash', 7);
          callbacks.onBoatEvent?.('stroke', {});
        }
      }
    } else if (tb.oarPivot) {
      tb.oarPivot.rotation.y = lerp(tb.oarPivot.rotation.y, 0.08, Math.min(1, dt * 3.0));
      tb.oarPivot.rotation.x = lerp(tb.oarPivot.rotation.x, 0.0, Math.min(1, dt * 3.0));
    }

    /* Live Kelvin V-wake & trailing ripples */
    waterUniforms.uBoatWake.value.set(p.x, p.z, tb.heading, tb.speedWorld * 1.15);
    tb.wakeTimer -= dt;
    if (tb.speedWorld > 0.35 && tb.wakeTimer <= 0) {
      tb.wakeTimer = clamp(0.62 / Math.max(0.5, tb.speedWorld), 0.24, 0.65);
      const fwdX = Math.sin(tb.heading), fwdZ = Math.cos(tb.heading);
      spawnRipple(p.x - fwdX * (1.5 * tb.scale), p.z - fwdZ * (1.5 * tb.scale), clamp(tb.speedWorld * 0.28, 0.28, 0.72));
    }

    if (isBoarded) {
      if (stopIdx !== tb.lastStopIdx && stop) {
        tb.lastStopIdx = stopIdx;
        const isRepeatLoop0 = stopIdx === 0 && (tb.loopCount || 0) > 0;
        callbacks.onBoatEvent?.('stop', {
          boatName: tb.name,
          stopIdx,
          stopCount: tb.stops.length,
          stopName: isRepeatLoop0 ? '再游清波' : stop.name,
          poem: isRepeatLoop0 ? '画舫过柳汀\n清波续壮游' : stop.poem,
          note: isRepeatLoop0
            ? '画舫过桥北柳汀而不泊，顺清波开启新一轮内江环游；若欲登岸漫步长桥，按 E 即可归泊。'
            : stop.note,
          silentVoice: isRepeatLoop0
        });
      }
      boatCtrl.progressEmitAccum += dt;
      if (boatCtrl.progressEmitAccum > 0.12) {
        boatCtrl.progressEmitAccum = 0;
        callbacks.onBoatEvent?.('progress', { progress: tb.t, stopIdx, stopCount: tb.stops.length });
      }
    }
  }

  function enterBoatMode() {
    const slot = themeSlots[currentTheme];
    const tb = slot.tourBoat;
    if (!tb) return false;

    if (document.pointerLockElement === canvas) {
      try { document.exitPointerLock(); } catch {}
    }
    if (active) startCamBlend(0.76);
    boatCtrl.returnToWalk = (mode === 'walk');
    walk.pointerLocked = false;
    boatCtrl.running = true;
    boatCtrl.freeHelm = false;
    boatCtrl.helmVel = 0;
    boatCtrl.helmTurn = 0;
    boatCtrl.speedMul = 1.0;
    boatCtrl.lookYaw = 0;
    boatCtrl.lookPitch = 0.07;
    boatCtrl.curLookYaw = 0;
    boatCtrl.curLookPitch = 0.07;

    if (tb.moored) {
      tb.moored = false;
      tb.t = 0.0;
      tb.launchEase = 0.0;
      tb.loopCount = 0;
    }

    mode = 'boat';
    activeSite = -1;
    guideRunning = false;
    fly = null;
    camFov = 52;
    const { idx, stop } = getTourStopForT(tb, tb.t);
    tb.lastStopIdx = idx;
    spawnRipple(tb.obj.position.x, tb.obj.position.z, 0.95);
    emitBurst(new THREE.Vector3(tb.obj.position.x, 0.08, tb.obj.position.z), 'splash', 10);
    callbacks.onBoatEvent?.('board', {
      name: tb.name,
      poem: stop?.poem || '一叶画舫随波去\n两岸青山入画来',
      note: stop?.note || '已自桥北柳汀登舟解缆，画舫正沿内江水路缓缓巡游：拖动画面可 360° 自由赏景，按空格泊舟听水，W/S 调速，按 E 或 B 归岸漫步。'
    });
    callbacks.onBoatEvent?.('progress', { progress: tb.t });
    canvas.focus({ preventScroll: true });
    return true;
  }

  function exitBoatMode(forceWalk = false, keepCruising = false) {
    if (mode !== 'boat') return;
    const slot = themeSlots[currentTheme];
    const tb = slot.tourBoat;
    const shouldWalk = !keepCruising && (forceWalk || boatCtrl.returnToWalk || Boolean(tb?.disembarkPos));
    boatCtrl.returnToWalk = false;

    /* Re-moor dock-based barge calmly back at its inner willow cove when stepping ashore */
    if (!keepCruising && tb?.dockAtStart) {
      tb.moored = true;
      tb.t = 0.0;
      tb.launchEase = 0.0;
      tb.speedWorld = 0.0;
      tb.heading = tb.dockHeading;
      tb.obj.position.set(tb.dockPos.x, -0.02, tb.dockPos.z);
      tb.obj.rotation.set(0, tb.dockHeading, 0);
      waterUniforms.uBoatWake.value.set(tb.dockPos.x, tb.dockPos.z, tb.dockHeading, 0.0);
    }

    if (shouldWalk && tb?.disembarkPos) {
      if (active) startCamBlend(0.72);
      enterWalkMode(tb.disembarkPos, tb.disembarkYaw, true);
    } else if (shouldWalk) {
      if (active) startCamBlend(0.72);
      enterWalkMode(null, null, true);
    } else {
      mode = 'free';
      const liftedEye = [camEye.x, Math.max(3.2, camEye.y + 2.8), camEye.z];
      const lookDir = camTarget.clone().sub(camEye).normalize();
      const liftedTgt = [liftedEye[0] + lookDir.x * 12, Math.max(1.2, liftedEye[1] + lookDir.y * 8 - 0.8), liftedEye[2] + lookDir.z * 12];
      startFlyTo(liftedEye, liftedTgt, THEME_CONFIGS[currentTheme].defaultFov || 42, 0.85);
    }
    callbacks.onBoatEvent?.('exit', { name: tb?.name || '游览画舫', docked: !keepCruising && Boolean(tb?.dockAtStart) });
  }

  function interactAtScreenPoint(clientX, clientY) {
    const r = canvas.getBoundingClientRect();
    const ndc = new THREE.Vector2(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
    const slot = themeSlots[currentTheme];
    const hits = raycaster.intersectObjects([...craneFleet.pickMeshes, ...slot.pickMeshes, waterMesh], false);
    if (!hits.length) return false;
    const h = hits[0];
    const kind = h.object.userData.interactKind || 'terrain';
    const label = h.object.userData.interactLabel || '';

    if (kind === 'boat') {
      if (mode === 'boat') {
        spawnRipple(h.point.x, h.point.z, 0.95);
        callbacks.onEnvInteract?.('water', { label: '轻拍舟舷生漪', point: [h.point.x, h.point.y, h.point.z] });
      } else {
        enterBoatMode();
        callbacks.onEnvInteract?.('boat', { label: slot.tourBoat?.name || '游览画舫' });
      }
      return true;
    }
    if (kind === 'pier') {
      if (mode !== 'boat' && slot.tourBoat?.moored) {
        enterBoatMode();
        callbacks.onEnvInteract?.('boat', { label: slot.tourBoat?.name || '游览画舫' });
      } else {
        const nextOn = envState.lanternOverride === null ? (curMoodColors.lantern < 1.2) : !envState.lanternOverride;
        envState.lanternOverride = nextOn;
        callbacks.onEnvInteract?.('lantern', { on: nextOn, label: '柳岸渡口' });
      }
      return true;
    }
    if (kind === 'figure') {
      const fi = h.object.userData.figureIndex;
      if (Number.isInteger(fi)) triggerFigureGreet(slot, fi);
      return true;
    }
    if (kind === 'water') {
      spawnRipple(h.point.x, h.point.z, 1.25);
      emitBurst(h.point, 'splash', 16);
      callbacks.onEnvInteract?.('water', { label: '点水生漪', point: [h.point.x, h.point.y, h.point.z] });
      return true;
    }
    if (kind === 'tree') {
      shared.uGustPos.value.copy(h.point);
      shared.uGustAmt.value = 1.0;
      emitBurst(h.point, 'leaf', 28);
      callbacks.onEnvInteract?.('tree', { label: label || '古木松柳', point: [h.point.x, h.point.y, h.point.z] });
      return true;
    }
    if (kind === 'arch') {
      const nextOn = envState.lanternOverride === null ? (curMoodColors.lantern < 1.2) : !envState.lanternOverride;
      envState.lanternOverride = nextOn;
      callbacks.onEnvInteract?.('lantern', { on: nextOn, label: label || '亭桥院落' });
      return true;
    }
    if (kind === 'crane') {
      const ci = h.object.userData.craneIndex ?? 0;
      const brd = craneFleet.birds[ci];
      if (brd) brd.swoop = 1.0;
      callbacks.onEnvInteract?.('crane', { label: '凌空仙鹤' });
      return true;
    }
    if (kind === 'koi') {
      spawnRipple(h.point.x, h.point.z, 0.95);
      emitBurst(h.point, 'splash', 10);
      callbacks.onEnvInteract?.('water', { label: '惊鲤生漪', point: [h.point.x, h.point.y, h.point.z] });
      return true;
    }
    if (kind === 'egret') {
      const ei = h.object.userData.egretIndex ?? 0;
      const eg = slot.egrets?.birds?.[ei];
      if (eg && eg.state === 'idle') {
        eg.state = 'fly';
        eg.flyT = 0;
        eg.prevYaw = eg.homeYaw;
        eg.curY = eg.baseY ?? -0.03;
        eg.prevY = eg.curY;
        eg.bank = 0;
        eg.pitch = -0.22;
        spawnRipple(eg.homeX, eg.homeZ, 0.55);
      }
      callbacks.onEnvInteract?.('egret_flush', { label: '涉水白鹭', point: [h.point.x, h.point.y, h.point.z] });
      return true;
    }
    if (kind === 'gull') {
      callbacks.onEnvInteract?.('gull', { label: '掠水江鸥', point: [h.point.x, h.point.y, h.point.z] });
      return true;
    }
    return false;
  }
  let curMoodColors = {
    skyTop: new THREE.Color(0x766439), skyMid: new THREE.Color(0x887443), skyBot: new THREE.Color(0x99844e),
    fog: new THREE.Color(0x8b7847), sunCol: new THREE.Color(0xfff6e0), ambCol: new THREE.Color(0xc2b695),
    sunDisc: new THREE.Color(0xfff4d4), sunDir: new THREE.Vector3(0.46, 0.62, 0.64).normalize(),
    paintGrade: new THREE.Vector3(1.0, 1.0, 1.0),
    waterDeep: new THREE.Color(0x696a40), waterShallow: new THREE.Color(0x8d8759),
    exposure: 1.02, lantern: 0.12, snow: 0.0, wet: 0.0, mist: 1.0
  };

  const camEye = new THREE.Vector3(0.0, 10.6, 20.0);
  const camTarget = new THREE.Vector3(0.0, 6.0, -10.0);
  let camFov = 40;
  let fly = null;
  const freeVel = new THREE.Vector3();
  const camBlend = { active: false, t: 0, dur: 0.68, e0: new THREE.Vector3(), t0: new THREE.Vector3(), f0: 42 };
  const blendTgtTmp = new THREE.Vector3();
  function startCamBlend(dur = 0.68) {
    camBlend.active = true;
    camBlend.t = 0;
    camBlend.dur = dur;
    camBlend.e0.copy(camera.position);
    camBlend.t0.copy(camTarget);
    camBlend.f0 = camera.fov || camFov;
  }
  let orbitCenter = new THREE.Vector3();
  let orbitYaw = 0, orbitPitch = 0.22, orbitDist = 8;

  const keys = new Set();
  let dragging = false, lastPtr = [0, 0], stickX = 0, stickY = 0, climbDir = 0;
  const raycaster = new THREE.Raycaster();

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(1, Math.floor(rect.width || window.innerWidth));
    const h = Math.max(1, Math.floor(rect.height || window.innerHeight));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    resizePostRTs(w, h);
  }
  window.addEventListener('resize', resize);

  function startFlyTo(e1, t1, fov1 = 44, dur = 1.25) {
    camBlend.active = false;
    freeVel.set(0, 0, 0);
    fly = {
      t: 0, dur,
      e0: camEye.clone(), e1: new THREE.Vector3(e1[0], e1[1], e1[2]),
      t0: camTarget.clone(), t1: new THREE.Vector3(t1[0], t1[1], t1[2]),
      f0: camFov, f1: fov1
    };
  }

  function applyThemeImmediate(themeId) {
    currentTheme = clamp(themeId | 0, 0, THEME_CONFIGS.length - 1);
    themeSlots.forEach((slot, idx) => { slot.root.visible = idx === currentTheme; });
    craneFleet.birds.forEach((b) => { b.curY = undefined; b.prevY = undefined; });
    const cfg = THEME_CONFIGS[currentTheme];
    shared.uThemeId.value = currentTheme;
    shared.uInkColor.value.copy(cfg.inkColor);
    shared.uPaperGain.value = cfg.paperGain;
    shared.uInkOutline.value = cfg.inkOutline;
    shared.uFogDensity.value = cfg.fogDensity;
    if (cfg.waterFlow) {
      waterUniforms.uFlowDir.value.set(cfg.waterFlow.dir[0], cfg.waterFlow.dir[1]).normalize();
    }
    const curSlot = themeSlots[currentTheme];
    const { uCanvasMap, uProjEye, uProjWH, uProjZRef, uProjYBase } = curSlot.terrainMat.uniforms;
    const projection = { uCompare: shared.uCompare, uQianliMap: uCanvasMap, uProjEye, uProjWH, uProjZRef, uProjYBase };
    Object.assign(waterUniforms, projection);
    Object.assign(skyUniforms, projection);
    if (curSlot?.heightTex && curSlot?.terrainMeta) {
      const m = curSlot.terrainMeta;
      waterUniforms.uHeightMap.value = curSlot.heightTex;
      waterUniforms.uHeightBounds.value.set(m.xMin, m.xMax, m.zMin, m.zMax);
      waterUniforms.uHasHeightMap.value = 1.0;
    } else {
      waterUniforms.uHeightMap.value = defaultHeightTex;
      waterUniforms.uHasHeightMap.value = 0.0;
    }
    waterUniforms.uBoatWake.value.w = 0;
    for (let i = 0; i < bgBoatUniformArr.length; i++) bgBoatUniformArr[i].set(0, 0, 0, 0);
    hoverPrompt = null;
    envState.lanternOverride = null;
    ensureThemeLoaded(currentTheme);
  }

  function snapAtmosphereImmediate() {
    const cfg = THEME_CONFIGS[currentTheme];
    const m = cfg.moods[atmo.mood] || cfg.moods.day;
    const wt = cfg.waterTint[atmo.mood] || cfg.waterTint.day;
    curMoodColors.skyTop.setHex(m.skyTop); curMoodColors.skyMid.setHex(m.skyMid); curMoodColors.skyBot.setHex(m.skyBot);
    curMoodColors.fog.setHex(m.fog); curMoodColors.sunCol.setHex(m.sunCol); curMoodColors.ambCol.setHex(m.ambCol);
    curMoodColors.sunDisc.setHex(m.sunDisc);
    curMoodColors.sunDir.set(m.sunDir[0], m.sunDir[1], m.sunDir[2]).normalize();
    curMoodColors.paintGrade.set(m.paintGrade[0], m.paintGrade[1], m.paintGrade[2]);
    curMoodColors.waterDeep.setHex(wt[0]); curMoodColors.waterShallow.setHex(wt[1]);
    curMoodColors.exposure = m.exposure; curMoodColors.lantern = m.lantern;
    curMoodColors.snow = atmo.weather === 'snow' ? 1.0 : 0.0;
    curMoodColors.wet = atmo.weather === 'rain' ? 1.0 : 0.0;
    curMoodColors.mist = atmo.mist ?? 1.0;
  }

  function worldToUV(x, z, y = null) {
    const cfg = THEME_CONFIGS[currentTheme];
    if (cfg.proj) {
      const pr = cfg.proj;
      const eRef = pr.eRef;
      let px = x, py = Number.isFinite(y) ? y : 2.2, pz = z;
      /* When viewing from in front of the scroll (z > 6), smoothly anchor marker toward focus target */
      if (pz > 6.0 && Number.isFinite(y)) {
        const blend = smoothstep((pz - 6.0) / 12.0);
        px = lerp(px, camTarget.x, blend);
        py = lerp(py, camTarget.y, blend);
        pz = lerp(pz, camTarget.z, blend);
      }
      const sRef = (eRef[2] - pr.zRef) / Math.max(2.5, eRef[2] - pz);
      const pRefX = eRef[0] + (px - eRef[0]) * sRef;
      const pRefY = eRef[1] + (py - eRef[1]) * sRef;
      const localU = pRefX / pr.wRef + 0.5;
      // The reconstructed section occupies only part of the full Fuchun scroll.
      const u = currentTheme === 1 ? (6953 + localU * 4284) / 15288 : localU;
      const vGl = (pRefY - pr.yBase) / pr.hRef;
      return [clamp(u, 0.03, 0.97), clamp(1.0 - vGl, 0.05, 0.95)];
    }
    const b = cfg.uvBounds;
    return [clamp((x - b.minX) / (b.maxX - b.minX), 0.03, 0.97), clamp((z - b.minZ) / (b.maxZ - b.minZ), 0.05, 0.95)];
  }

  function buildTerrainMapCanvas(themeId) {
    const slot = themeSlots[themeId];
    if (slot.terrainCanvas) return slot.terrainCanvas;
    const c = document.createElement('canvas');
    c.width = 320; c.height = 260;
    const ctx = c.getContext('2d');
    const xy = (x, z) => [((x + 41) / 82) * 320, ((z + 60) / 84) * 260];

    if (themeId === 0 && slot.terrainMeta && slot.terrainMeta.heights) {
      const img = ctx.createImageData(320, 260);
      const d = img.data;
      for (let py = 0; py < 260; py++) {
        const wz = (py / 260) * 84 - 60;
        for (let px = 0; px < 320; px++) {
          const wx = (px / 320) * 82 - 41;
          const h = sampleTerrainH(slot, wx, wz);
          const idx = (py * 320 + px) * 4;
          let r, g, b;
          if (h <= 0.04) {
            const shallow = clamp((h + 0.85) / 0.89, 0, 1);
            r = lerp(170, 198, shallow);
            g = lerp(186, 200, shallow);
            b = lerp(164, 166, shallow);
          } else {
            const tM = clamp(h / 11.5, 0, 1);
            if (tM < 0.30) {
              const k = tM / 0.30;
              r = lerp(196, 118, k); g = lerp(180, 152, k); b = lerp(130, 114, k);
            } else if (tM < 0.68) {
              const k = (tM - 0.30) / 0.38;
              r = lerp(118, 54, k); g = lerp(152, 112, k); b = lerp(114, 112, k);
            } else {
              const k = (tM - 0.68) / 0.32;
              r = lerp(54, 42, k); g = lerp(112, 82, k); b = lerp(112, 128, k);
            }
            const contour = Math.abs(((h * 0.72) % 1 + 1) % 1 - 0.5);
            if (contour < 0.055) { r *= 0.82; g *= 0.84; b *= 0.82; }
          }
          d[idx] = r | 0; d[idx + 1] = g | 0; d[idx + 2] = b | 0; d[idx + 3] = 255;
        }
      }
      ctx.putImageData(img, 0, 0);
      /* Draw bridge & tour boat inner-bay route subtly on terrain map */
      ctx.save();
      ctx.strokeStyle = 'rgba(138, 62, 42, 0.75)';
      ctx.lineWidth = 2.4;
      const [bx0, by0] = xy(-10.5, -15.0), [bx1, by1] = xy(-0.5, -15.0);
      ctx.beginPath(); ctx.moveTo(bx0, by0); ctx.lineTo(bx1, by1); ctx.stroke();
      const tbPts = THEME_CONFIGS[0].tourBoat?.points;
      if (tbPts && tbPts.length > 2) {
        ctx.strokeStyle = 'rgba(246, 238, 212, 0.78)';
        ctx.lineWidth = 1.3;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        tbPts.forEach(([tx, tz], i) => {
          const [ux, uy] = xy(tx, tz);
          if (i === 0) ctx.moveTo(ux, uy); else ctx.lineTo(ux, uy);
        });
        ctx.closePath();
        ctx.stroke();
      }
      ctx.restore();
    } else {
      ctx.fillStyle = themeId === 1 ? '#e4decb' : themeId === 2 ? '#c5baa0' : '#d8cfa9';
      ctx.fillRect(0, 0, 320, 260);
      ctx.fillStyle = themeId === 1 ? 'rgba(245,240,228,0.68)' : 'rgba(110,145,130,0.34)';
      ctx.beginPath(); ctx.ellipse(158, 175, 130, 62, -0.1, 0, Math.PI * 2); ctx.fill();
      const sites = (typeof FIELD_GUIDES !== 'undefined' && FIELD_GUIDES[themeId]?.sites) || [];
      for (const s of sites) {
        const [px, py] = xy(s.xyz[0], s.xyz[2]);
        const rings = Math.max(2, Math.min(5, Math.round((s.relative || 2) * 0.4)));
        for (let r = rings; r >= 1; r--) {
          ctx.strokeStyle = themeId === 0 ? 'rgba(38,94,83,0.36)' : 'rgba(62,56,46,0.34)';
          ctx.lineWidth = 1.1; ctx.beginPath(); ctx.ellipse(px, py, r * 10, r * 7, 0.25, 0, Math.PI * 2); ctx.stroke();
        }
      }
    }
    const rt = THEME_CONFIGS[themeId].route;
    if (rt && rt.length > 1) {
      ctx.save(); ctx.strokeStyle = 'rgba(162,74,50,0.62)'; ctx.lineWidth = 1.5; ctx.setLineDash([4, 4]); ctx.beginPath();
      rt.forEach((pt, idx) => { const [px, py] = xy(pt.eye[0], pt.eye[2]); if (idx === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py); });
      ctx.stroke(); ctx.restore();
    }
    slot.terrainCanvas = c;
    return c;
  }

  const guideCurves = THEME_CONFIGS.map(({ route }) => ({
    cEye: new THREE.CatmullRomCurve3(route.map(p => new THREE.Vector3(...p.eye))),
    cTgt: new THREE.CatmullRomCurve3(route.map(p => new THREE.Vector3(...p.target)))
  }));
  function sampleGuideSpline(t) {
    const { cEye, cTgt } = guideCurves[currentTheme];
    const ct = clamp(t, 0, 1);
    return { eye: cEye.getPoint(ct), target: cTgt.getPoint(ct) };
  }

  /* ================= ORGANIC FIRST-PERSON WALKING & JUMPING ENGINE (身临其境 · 自然漫步) ================= */
  const walkRay = new THREE.Raycaster();
  const walkRayOrigin = new THREE.Vector3();
  const walkDown = new THREE.Vector3(0, -1, 0);
  const WALK_EYE_H = 0.60;      /* Eye-level Northern Song scholar height inside the covered gallery bridge! */
  const WALK_GRAVITY = -14.8;
  const WALK_JUMP_V1 = 5.4;     /* Grounded, weighty natural leap */
  const WALK_JUMP_V2 = 6.0;     /* Poetic Chinese double-jump (轻功跃峰) */
  const walk = {
    x: -9.2, y: 0.72, z: -15.0,
    vx: 0, vy: 0, vz: 0,
    yaw: 1.54, pitch: 0.04,
    curYaw: 1.54, curPitch: 0.04,
    roll: 0,
    grounded: true,
    jumpsLeft: 2,
    coyote: 0,
    jumpBuf: 0,
    bobPhase: 0,
    bobAmp: 0,
    landDip: 0,
    landVel: 0,
    pitchDip: 0,
    breathPhase: 0,
    stepFired: false,
    surface: 'bridge',
    pointerLocked: false,
    cachedFloor: null,
    seated: false,
    seatName: '',
    seatBlend: 0
  };
  const QIANLI_SEATS = [
    { name: '重檐桥亭北栏', x: -5.50, y: 0.72, z: -15.88, yaw: 3.14, pitch: -0.02, radius: 1.35 },
    { name: '西岸临水小榭', x: -26.85, y: 0.27, z: -10.55, yaw: 1.25, pitch: -0.02, radius: 1.45 }
  ];
  const seats = [QIANLI_SEATS, [
    {name:'草堂水榭', x:7.65, y:.32, z:-11.7, yaw:-.85, pitch:.06, radius:1.65},
    {name:'疏林望江', x:-20.8, z:-15.8, yaw:1.04, pitch:-.06, radius:1.8}
  ], [
    {name:'溪桥望松', x:-1.2, y:.52, z:-8.98, yaw:2.84, pitch:.65, radius:1.45},
    {name:'山亭听瀑', x:-5.55, z:-19.3, yaw:1.41, pitch:-.28, radius:1.7}
  ]];
  function snapTourBoatToNearestCurveT(slot) {
    const tb = slot?.tourBoat;
    if (!tb || !tb.curve) return;
    const bx = tb.obj.position.x, bz = tb.obj.position.z;
    let bestT = tb.t, bestD = Infinity;
    for (let i = 0; i < 96; i++) {
      const ti = i / 96;
      const pt = tb.curve.getPointAt(ti);
      const d = Math.hypot(pt.x - bx, pt.z - bz);
      if (d < bestD) { bestD = d; bestT = ti; }
    }
    tb.t = bestT;
    tb.lastStopIdx = getTourStopForT(tb, tb.t).idx;
    if (active) startCamBlend(0.65);
  }
  function enterSeatSpot(spotIdx) {
    const st = seats[currentTheme][spotIdx];
    if (!st || mode !== 'walk') return false;
    walk.seated = true;
    walk.seatName = st.name;
    walk.x = st.x; walk.z = st.z; walk.y = st.y ?? sampleRealTerrainH(themeSlots[currentTheme], st.x, st.z);
    walk.vx = walk.vy = walk.vz = 0;
    let dSY = st.yaw - walk.curYaw;
    while (dSY > Math.PI) dSY -= Math.PI * 2;
    while (dSY < -Math.PI) dSY += Math.PI * 2;
    walk.yaw = walk.curYaw + dSY;
    walk.pitch = st.pitch;
    walk.grounded = true;
    if (active) startCamBlend(0.55);
    return true;
  }

  function sampleWalkFloor(slot, x, z, curFeetY, useExactMesh = false) {
    let floorY = 0.08; /* Shallow river wading floor so you never sink into void! */
    let surface = 'water';
    const th = useExactMesh ? sampleRealTerrainH(slot, x, z) : sampleTerrainH(slot, x, z);
    if (th > floorY) {
      floorY = th;
      surface = 'mountain';
    }
    /* Silky-smooth analytical walkable deck for 《千里江山图》 Open-Arm Cruciform Trestle Bridge & Far-Left Stilt Pavilion! */
    if (slot.cfg.id === 0) {
      const dx = x + 5.50, dz = z + 15.0;
      const cR = Math.cos(-0.03), sR = Math.sin(-0.03);
      const lx = (dx * cR - dz * sR) / 0.45;
      const lz = (dx * sR + dz * cR) / 0.45;
      const onMainSpan = Math.abs(lx) <= 11.4 && Math.abs(lz) <= 1.15;
      const onCrossBalcony = Math.abs(lx) <= 1.25 && Math.abs(lz) <= 2.45;
      if (onMainSpan || onCrossBalcony) {
        let localDeckZ = 1.85;
        if (Math.abs(lx) > 3.2) {
          const t = clamp((Math.abs(lx) - 3.2) / (11.5 - 3.2), 0, 1);
          const sm = t * t * (3.0 - 2.0 * t);
          localDeckZ = 1.85 + (0.72 - 1.85) * sm;
        }
        const deckY = localDeckZ * 0.45 - 0.10;
        /* Walk naturally up the trestle & INSIDE the cruciform pavilion; Space double-jump (curFeetY > 1.38) leaps onto the Daiwa roof! */
        if (curFeetY <= 1.38) {
          return { y: Math.max(floorY, deckY), surface: 'bridge' };
        }
      }
      /* Far-left riverside stilt pavilion aligned to exact WaterPavilion placement (-27.15, -10.65, scale=0.33, rotY=0.14) */
      const pdx = x + 27.15, pdz = z + 10.65;
      const pcR = Math.cos(-0.14), psR = Math.sin(-0.14);
      const plx = pdx * pcR - pdz * psR;
      const plz = pdx * psR + pdz * pcR;
      if (Math.abs(plx) <= 1.42 && Math.abs(plz) <= 0.92 && curFeetY <= 1.05) {
        return { y: Math.max(floorY, 0.268), surface: 'bridge' };
      }
    }
    /* Downward raycast against ALL walkable architectural decks, stone bridges & courtyard stone terraces! */
    if (slot.walkArchMeshes && slot.walkArchMeshes.length > 0) {
      const castTop = Math.max(curFeetY + 0.85, floorY + 0.85, 2.2);
      walkRayOrigin.set(x, castTop, z);
      walkRay.set(walkRayOrigin, walkDown);
      walkRay.far = castTop + 2.0;
      const hits = walkRay.intersectObjects(slot.walkArchMeshes, false);
      for (const h of hits) {
        const hy = h.point.y;
        /* Ignore overhead roofs & steep vertical walls; only stand on reachable walkable surfaces! */
        if (hy <= curFeetY + 0.80 && hy > floorY + 0.02) {
          floorY = hy;
          surface = 'bridge';
          break;
        }
      }
    }
    return { y: floorY, surface };
  }

  function triggerWalkJump() {
    if (mode !== 'walk') return false;
    if (walk.grounded || walk.coyote > 0) {
      walk.vy = WALK_JUMP_V1;
      walk.grounded = false;
      walk.coyote = 0;
      walk.jumpsLeft = 1;
      walk.jumpBuf = 0;
      callbacks.onWalkEvent?.('jump', { double: false, surface: walk.surface });
      return true;
    }
    if (walk.jumpsLeft > 0) {
      walk.vy = WALK_JUMP_V2;
      walk.jumpsLeft = 0;
      walk.jumpBuf = 0;
      callbacks.onWalkEvent?.('jump', { double: true, surface: 'air' });
      return true;
    }
    walk.jumpBuf = 0.14;
    return false;
  }

  function enterWalkMode(customPos = null, customYaw = null, skipBlend = false) {
    const cfg = THEME_CONFIGS[currentTheme];
    const slot = themeSlots[currentTheme];
    if (active && !skipBlend) startCamBlend(0.68);
    if (slot.tourBoat?.dockAtStart && !slot.tourBoat.moored && mode !== 'boat') {
      const tb = slot.tourBoat;
      tb.moored = true;
      tb.t = 0.0;
      tb.launchEase = 0.0;
      tb.speedWorld = 0.0;
      tb.heading = tb.dockHeading;
      tb.obj.position.set(tb.dockPos.x, -0.02, tb.dockPos.z);
      tb.obj.rotation.set(0, tb.dockHeading, 0);
      waterUniforms.uBoatWake.value.set(tb.dockPos.x, tb.dockPos.z, tb.dockHeading, 0.0);
    }
    const sp = cfg.walkSpawn || { pos: [-5.5, 0.72, -13.0], yaw: 0.4, pitch: -0.02 };
    const px = customPos ? customPos[0] : sp.pos[0];
    const pz = customPos ? customPos[2] : sp.pos[2];
    const hintY = customPos ? customPos[1] : sp.pos[1];
    const fl = sampleWalkFloor(slot, px, pz, hintY, true);
    walk.x = px;
    walk.z = pz;
    walk.y = Math.max(fl.y, customPos ? hintY : sp.pos[1]);
    walk.vx = walk.vy = walk.vz = 0;
    walk.yaw = Number.isFinite(customYaw)
      ? customYaw
      : customPos ? Math.atan2(camTarget.x - camEye.x, camTarget.z - camEye.z) : sp.yaw;
    walk.pitch = customPos ? -0.02 : sp.pitch;
    walk.curYaw = walk.yaw;
    walk.curPitch = walk.pitch;
    walk.roll = 0;
    walk.grounded = true;
    walk.jumpsLeft = 2;
    walk.coyote = 0.12;
    walk.jumpBuf = 0;
    walk.bobPhase = 0;
    walk.bobAmp = 0;
    walk.landDip = 0;
    walk.landVel = 0;
    walk.pitchDip = 0;
    walk.stepFired = false;
    walk.seated = false;
    walk.seatName = '';
    walk.seatBlend = 0;
    walk.surface = fl.surface;
    walk.cachedFloor = { theme: currentTheme, x: walk.x, z: walk.z, y: fl.y, surface: fl.surface };

    mode = 'walk';
    activeSite = -1;
    guideRunning = false;
    fly = null;
    freeVel.set(0, 0, 0);
    camFov = 50;
    const eyeY = walk.y + WALK_EYE_H;
    camEye.set(walk.x, eyeY, walk.z);
    camTarget.set(
      walk.x + Math.sin(walk.yaw) * Math.cos(walk.pitch) * 8.0,
      eyeY + Math.sin(walk.pitch) * 8.0,
      walk.z + Math.cos(walk.yaw) * Math.cos(walk.pitch) * 8.0
    );
    canvas.focus({ preventScroll: true });
  }

  function exitWalkMode() {
    if (document.pointerLockElement === canvas) {
      try { document.exitPointerLock(); } catch {}
    }
    walk.pointerLocked = false;
    mode = 'free';
    camFov = THEME_CONFIGS[currentTheme].defaultFov || 42;
  }

  document.addEventListener('pointerlockchange', () => {
    walk.pointerLocked = document.pointerLockElement === canvas;
  });

  /* ================= POINTER & KEYBOARD CONTROLS ================= */
  canvas.addEventListener('pointerdown', (e) => {
    if (!active) return;
    dragging = true;
    lastPtr = [e.clientX, e.clientY];
    pointerMoved = 0;
    canvas.setPointerCapture(e.pointerId); canvas.focus({ preventScroll: true });
    fly = null;
    if (mode === 'guide') { guideRunning = false; mode = 'free'; }
    if (mode === 'cinema') { mode = 'free'; cinemaLastShot = -1; }
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!active) return;
    const locked = document.pointerLockElement === canvas;
    if (!dragging && !locked) {
      const now = performance.now();
      if (now - lastHoverCheck > 130) {
        lastHoverCheck = now;
        const r = canvas.getBoundingClientRect();
        const ndc = new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
        raycaster.setFromCamera(ndc, camera);
        const slot = themeSlots[currentTheme];
        const hits = raycaster.intersectObjects([...craneFleet.pickMeshes, ...slot.pickMeshes, waterMesh], false);
        const h = hits[0];
        const k = h?.object?.userData?.interactKind;
        if (k === 'boat') {
          hoverPrompt = mode === 'boat'
            ? null
            : { kind: 'boat', key: 'E', label: '登舟入画 · ' + (slot.tourBoat?.name || '游览画舫') };
        } else if (k === 'pier') {
          hoverPrompt = (mode !== 'boat' && slot.tourBoat?.moored)
            ? { kind: 'boat', key: 'E', label: '柳汀登舟 · ' + (slot.tourBoat?.name || '游览画舫') }
            : { kind: 'arch', label: '柳岸渡口 · 切换灯火' };
        } else if (k === 'figure') {
          hoverPrompt = {
            kind: 'figure',
            figureIndex: h.object.userData.figureIndex ?? 0,
            label: (h.object.userData.interactLabel || '画中高士') + ' · 问礼叙诗'
          };
        } else if (k === 'tree') {
          hoverPrompt = { kind: 'tree', label: (h.object.userData.interactLabel || '古木松柳') + ' · 轻拂起风' };
        } else if (k === 'arch') {
          hoverPrompt = { kind: 'arch', label: (h.object.userData.interactLabel || '亭桥') + ' · 映波灯火' };
        } else if (k === 'crane') {
          hoverPrompt = { kind: 'crane', label: '凌空仙鹤 · 闻声振翼' };
        } else if (k === 'egret') {
          hoverPrompt = { kind: 'egret', label: '涉水白鹭 · 轻惊振翅' };
        } else if (k === 'koi') {
          hoverPrompt = { kind: 'koi', label: '碧波游鲤 · 点水戏鱼' };
        } else if (k === 'gull') {
          hoverPrompt = { kind: 'gull', label: '掠水江鸥 · 闻声清鸣' };
        } else {
          hoverPrompt = null;
        }
        canvas.style.cursor = (hoverPrompt || k === 'water') ? 'pointer' : 'grab';
      }
      return;
    }
    const dx = locked ? (e.movementX || 0) : (e.clientX - lastPtr[0]);
    const dy = locked ? (e.movementY || 0) : (e.clientY - lastPtr[1]);
    if (!locked) {
      lastPtr = [e.clientX, e.clientY];
      pointerMoved += Math.hypot(dx, dy);
    }

    if (mode === 'walk') {
      const sens = (locked ? 0.0024 : 0.0044) * lookSens;
      walk.yaw -= dx * sens;
      walk.pitch = clamp(walk.pitch - dy * sens * 0.88, -1.15, 1.22);
    } else if (mode === 'boat') {
      boatCtrl.lookYaw -= dx * 0.0046 * lookSens;
      boatCtrl.lookPitch = clamp(boatCtrl.lookPitch - dy * 0.0038 * lookSens, -0.55, 1.05);
    } else if (mode === 'site') {
      orbitYaw -= dx * 0.0065 * lookSens;
      orbitPitch = clamp(orbitPitch + dy * 0.005 * lookSens, -0.25, 1.12);
      const ox = orbitCenter.x + Math.sin(orbitYaw) * Math.cos(orbitPitch) * orbitDist;
      const oz = orbitCenter.z + Math.cos(orbitYaw) * Math.cos(orbitPitch) * orbitDist;
      const minSiteY = Math.max(0.75, sampleTerrainH(themeSlots[currentTheme], ox, oz) + 0.90);
      camEye.set(ox, Math.max(minSiteY, orbitCenter.y + Math.sin(orbitPitch) * orbitDist), oz);
      camTarget.copy(orbitCenter);
    } else {
      const look = camTarget.clone().sub(camEye);
      const len = Math.max(1.0, look.length());
      let yaw = Math.atan2(look.x, look.z) - dx * 0.0044 * lookSens;
      let pitch = clamp(Math.asin(clamp(look.y / len, -0.99, 0.99)) - dy * 0.0038 * lookSens, -0.95, 1.05);
      camTarget.set(camEye.x + Math.sin(yaw) * Math.cos(pitch) * len, camEye.y + Math.sin(pitch) * len, camEye.z + Math.cos(yaw) * Math.cos(pitch) * len);
    }
  });

  canvas.addEventListener('pointerup', (e) => {
    const wasDrag = dragging;
    dragging = false;
    if (wasDrag && e.button === 0 && e.detail < 2 && pointerMoved < 6 && !document.pointerLockElement) {
      interactAtScreenPoint(e.clientX, e.clientY);
    }
  });
  canvas.addEventListener('pointercancel', () => { dragging = false; });

  canvas.addEventListener('wheel', (e) => {
    if (!active) return;
    e.preventDefault(); fly = null;
    if (mode === 'cinema') { mode = 'free'; cinemaLastShot = -1; }
    if (mode === 'walk' || mode === 'boat') {
      camFov = clamp(camFov + (e.deltaY > 0 ? 2.5 : -2.5), 26, 68);
    } else if (mode === 'site') {
      orbitDist = clamp(orbitDist * (e.deltaY > 0 ? 1.09 : 0.91), 2.8, 38.0);
      const ox = orbitCenter.x + Math.sin(orbitYaw) * Math.cos(orbitPitch) * orbitDist;
      const oz = orbitCenter.z + Math.cos(orbitYaw) * Math.cos(orbitPitch) * orbitDist;
      const minSiteY = Math.max(0.75, sampleTerrainH(themeSlots[currentTheme], ox, oz) + 0.90);
      camEye.set(ox, Math.max(minSiteY, orbitCenter.y + Math.sin(orbitPitch) * orbitDist), oz);
    } else {
      const dir = camTarget.clone().sub(camEye).normalize();
      const step = e.deltaY > 0 ? -2.0 : 2.0;
      const slot = themeSlots[currentTheme];
      const prevY = camEye.y;
      camEye.addScaledVector(dir, step);
      const minFloorY = Math.max(0.75, sampleTerrainH(slot, camEye.x, camEye.z) + 0.85);
      camEye.y = clamp(camEye.y, minFloorY, 42.0);
      camEye.z = clamp(camEye.z, -82.0, 44.0);
      camTarget.addScaledVector(dir, step);
      camTarget.y += (camEye.y - (prevY + dir.y * step));
    }
  }, { passive: false });

  canvas.addEventListener('dblclick', (e) => {
    if (!active) return;
    const r = canvas.getBoundingClientRect();
    const ndc = new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
    const slot = themeSlots[currentTheme];
    const hits = raycaster.intersectObjects([waterMesh, ...slot.pickMeshes], false);
    if (hits.length > 0) {
      const pt = hits[0].point;
      if (mode === 'cinema') { mode = 'free'; cinemaLastShot = -1; }
      if (mode === 'boat') {
        spawnRipple(pt.x, pt.z, 1.35);
        emitBurst(pt, 'splash', 16);
      } else if (mode === 'walk') {
        const destX = clamp(pt.x, -76, 76), destZ = clamp(pt.z, -88, 36);
        const flCheck = sampleWalkFloor(slot, destX, destZ, Math.max(0.2, pt.y), true);
        if (flCheck.surface === 'water' && sampleRealTerrainH(slot, destX, destZ) < -0.35) {
          spawnRipple(pt.x, pt.z, 1.15);
          emitBurst(pt, 'splash', 14);
        } else {
          enterWalkMode([destX, Math.max(0.08, flCheck.y), destZ]);
        }
      } else {
        const back = camEye.clone().sub(pt).setY(0).normalize();
        const destEye = [clamp(pt.x + back.x * 7.2, -62, 62), clamp(pt.y + 2.4, 1.2, 36), clamp(pt.z + back.z * 7.2, -78, 36)];
        mode = 'free'; activeSite = -1;
        startFlyTo(destEye, [pt.x, pt.y + 0.8, pt.z], 44, 1.05);
      }
    }
  });

  window.addEventListener('keydown', (e) => {
    if (!active) return;
    if (document.activeElement && ['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;
    if (e.code === 'Space' && mode === 'walk') {
      e.preventDefault();
      if (!e.repeat) triggerWalkJump();
    }
    if (e.code === 'Space' && mode === 'boat') {
      e.preventDefault();
      if (!e.repeat) boatCtrl.running = !boatCtrl.running;
    }
    if (mode === 'boat' && !e.repeat && /^Digit[1-6]$/.test(e.code)) {
      const slot = themeSlots[currentTheme];
      const tb = slot?.tourBoat;
      const idx = Number(e.code.slice(5)) - 1;
      if (tb?.stops?.[idx]) {
        e.preventDefault();
        boatCtrl.freeHelm = false;
        boatCtrl.helmVel = 0;
        boatCtrl.helmTurn = 0;
        tb.t = clamp(tb.stops[idx].t + 0.002, 0, 0.999);
        tb.lastStopIdx = -1;
        boatCtrl.running = true;
      }
    }
    if (mode === 'boat' && !e.repeat && e.code === 'KeyR') {
      e.preventDefault();
      boatCtrl.lookYaw = 0;
      boatCtrl.lookPitch = boatCtrl.camMode === 'chase' ? 0.14 : 0.06;
    }
    if (mode === 'boat' && !e.repeat && e.code === 'KeyC') {
      e.preventDefault();
      boatCtrl.camMode = boatCtrl.camMode === 'first' ? 'chase' : 'first';
      boatCtrl.lookYaw = 0;
      boatCtrl.lookPitch = boatCtrl.camMode === 'chase' ? 0.14 : 0.06;
      if (active) startCamBlend(0.48);
    }
    if (mode === 'boat' && !e.repeat && e.code === 'KeyM') {
      e.preventDefault();
      boatCtrl.freeHelm = !boatCtrl.freeHelm;
      boatCtrl.helmVel = 0;
      boatCtrl.helmTurn = 0;
      if (!boatCtrl.freeHelm) {
        snapTourBoatToNearestCurveT(themeSlots[currentTheme]);
        boatCtrl.running = true;
      }
    }
    if (e.code === 'KeyF' && mode === 'walk' && !e.repeat) {
      if (document.pointerLockElement === canvas) {
        try { document.exitPointerLock(); } catch {}
      } else if (canvas.requestPointerLock) {
        try { canvas.requestPointerLock(); } catch {}
      }
    }
    if (e.code === 'KeyE' && !e.repeat && !document.querySelector('dialog[open]')) {
      const slot = themeSlots[currentTheme];
      const tb = slot?.tourBoat;
      if (mode === 'walk' && walk.seated) {
        e.preventDefault();
        walk.seated = false;
        walk.seatName = '';
        return;
      }
      if (mode === 'boat') {
        e.preventDefault();
        exitBoatMode(true);
        return;
      }
      if (activePromptAction?.kind === 'boat') {
        e.preventDefault();
        enterBoatMode();
        return;
      }
      if (activePromptAction?.kind === 'figure') {
        e.preventDefault();
        triggerFigureGreet(slot, activePromptAction.figureIndex);
        return;
      }
      if (activePromptAction?.kind === 'sit') {
        e.preventDefault();
        enterSeatSpot(activePromptAction.seatIndex);
        return;
      }
      if (tb) {
        const bd = Math.hypot(tb.obj.position.x - camEye.x, tb.obj.position.z - camEye.z);
        if ((mode === 'walk' ? bd <= 2.85 : bd < 12.0) || hoverPrompt?.kind === 'boat') {
          e.preventDefault();
          enterBoatMode();
          return;
        }
      }
    }
    keys.add(e.code);
  });
  window.addEventListener('keyup', (e) => { keys.delete(e.code); });

  /* ================= RENDER LOOP ================= */
  const _atmoColA = new THREE.Color();
  const _atmoColB = new THREE.Color();
  const _atmoVec = new THREE.Vector3();
  const _whiteCol = new THREE.Color(0xffffff);
  const _clearColTmp = new THREE.Color();
  function stepAtmosphere(dt) {
    const cfg = THEME_CONFIGS[currentTheme];
    const k = Math.min(1, dt * 3.5);
    /* F4 + V2: Zero-GC continuous four-phase / 12-shichen solar-lunar cycle */
    if (dayCycleOn || manualTimeOfDay !== null) {
      if (dayCycleOn) dayCycleT = (dayCycleT + dt / 72.0) % 1.0;
      else dayCycleT = manualTimeOfDay;
      const order = ['dawn', 'day', 'dusk', 'night'];
      const f = dayCycleT * 4.0;
      const i0 = Math.floor(f) % 4, i1 = (i0 + 1) % 4;
      const u = smoothstep(f - Math.floor(f));
      const m0 = cfg.moods[order[i0]], m1 = cfg.moods[order[i1]];
      const w0 = cfg.waterTint[order[i0]], w1 = cfg.waterTint[order[i1]];
      const mixInto = (dst, a, b) => dst.setHex(a).lerp(_atmoColB.setHex(b), u);
      mixInto(curMoodColors.skyTop, m0.skyTop, m1.skyTop);
      mixInto(curMoodColors.skyMid, m0.skyMid, m1.skyMid);
      mixInto(curMoodColors.skyBot, m0.skyBot, m1.skyBot);
      mixInto(curMoodColors.fog, m0.fog, m1.fog);
      mixInto(curMoodColors.sunCol, m0.sunCol, m1.sunCol);
      mixInto(curMoodColors.ambCol, m0.ambCol, m1.ambCol);
      mixInto(curMoodColors.sunDisc, m0.sunDisc, m1.sunDisc);
      curMoodColors.sunDir.set(
        lerp(m0.sunDir[0], m1.sunDir[0], u),
        lerp(m0.sunDir[1], m1.sunDir[1], u),
        lerp(m0.sunDir[2], m1.sunDir[2], u)
      ).normalize();
      curMoodColors.paintGrade.set(
        lerp(m0.paintGrade[0], m1.paintGrade[0], u),
        lerp(m0.paintGrade[1], m1.paintGrade[1], u),
        lerp(m0.paintGrade[2], m1.paintGrade[2], u)
      );
      mixInto(curMoodColors.waterDeep, w0[0], w1[0]);
      mixInto(curMoodColors.waterShallow, w0[1], w1[1]);
      curMoodColors.exposure = lerp(m0.exposure, m1.exposure, u);
      const cycLantern = lerp(m0.lantern, m1.lantern, u);
      const lanternTarget = envState.lanternOverride === true ? Math.max(cycLantern, 2.35)
        : envState.lanternOverride === false ? 0.08 : cycLantern;
      curMoodColors.lantern = lerp(curMoodColors.lantern, lanternTarget, k);
      const nearestMood = order[Math.round(f) % 4];
      if (nearestMood !== dayCycleLastMood) {
        dayCycleLastMood = nearestMood;
        atmo.mood = nearestMood;
        callbacks.onDayCycleMood?.(nearestMood, dayCycleT);
      }
    } else {
      const m = cfg.moods[atmo.mood] || cfg.moods.day;
      const wt = cfg.waterTint[atmo.mood] || cfg.waterTint.day;
      curMoodColors.skyTop.lerp(_atmoColA.setHex(m.skyTop), k);
      curMoodColors.skyMid.lerp(_atmoColA.setHex(m.skyMid), k);
      curMoodColors.skyBot.lerp(_atmoColA.setHex(m.skyBot), k);
      curMoodColors.fog.lerp(_atmoColA.setHex(m.fog), k);
      curMoodColors.sunCol.lerp(_atmoColA.setHex(m.sunCol), k);
      curMoodColors.ambCol.lerp(_atmoColA.setHex(m.ambCol), k);
      curMoodColors.sunDisc.lerp(_atmoColA.setHex(m.sunDisc), k);
      curMoodColors.sunDir.lerp(_atmoVec.set(m.sunDir[0], m.sunDir[1], m.sunDir[2]).normalize(), k).normalize();
      curMoodColors.paintGrade.lerp(_atmoVec.set(m.paintGrade[0], m.paintGrade[1], m.paintGrade[2]), k);
      curMoodColors.waterDeep.lerp(_atmoColA.setHex(wt[0]), k);
      curMoodColors.waterShallow.lerp(_atmoColA.setHex(wt[1]), k);

      curMoodColors.exposure = lerp(curMoodColors.exposure, m.exposure, k);
      const lanternTarget = envState.lanternOverride === true ? Math.max(m.lantern, 2.35)
        : envState.lanternOverride === false ? 0.08 : m.lantern;
      curMoodColors.lantern = lerp(curMoodColors.lantern, lanternTarget, k);
    }
    curMoodColors.snow = lerp(curMoodColors.snow, atmo.weather === 'snow' ? 1.0 : 0.0, k * 0.85);
    curMoodColors.wet = lerp(curMoodColors.wet, atmo.weather === 'rain' ? 1.0 : 0.0, k);
    curMoodColors.mist = lerp(curMoodColors.mist, atmo.mist ?? 1.0, k);

    skyUniforms.uSkyTop.value.copy(curMoodColors.skyTop);
    skyUniforms.uSkyMid.value.copy(curMoodColors.skyMid);
    skyUniforms.uSkyBot.value.copy(curMoodColors.skyBot);
    skyUniforms.uSunDisc.value.copy(curMoodColors.sunDisc);

    shared.uSunDir.value.copy(curMoodColors.sunDir);
    shared.uSunColor.value.copy(curMoodColors.sunCol);
    shared.uAmbientColor.value.copy(curMoodColors.ambCol);
    shared.uFogColor.value.copy(curMoodColors.fog);
    shared.uPaintGrade.value.copy(curMoodColors.paintGrade);
    shared.uLanternBoost.value = curMoodColors.lantern;
    shared.uSnow.value = curMoodColors.snow;
    shared.uWet.value = curMoodColors.wet;
    shared.uSeasonAutumn.value = lerp(shared.uSeasonAutumn.value, atmo.season === 'autumn' ? 1.0 : 0.0, k * 0.9);
    shared.uMistStrength.value = curMoodColors.mist;

    const flowEff = (cfg.waterFlow?.speed || 1.0) * envState.flowSpeed;
    waterUniforms.uFlowSpeed.value = flowEff;
    shared.uFlowPhase.value += dt * flowEff;
    shared.uGustAmt.value = Math.max(0, shared.uGustAmt.value - dt * 0.65);

    waterUniforms.uWaterDeep.value.copy(curMoodColors.waterDeep);
    waterUniforms.uWaterShallow.value.copy(curMoodColors.waterShallow);
    renderer.toneMappingExposure = curMoodColors.exposure;

    blueprintAmt = lerp(blueprintAmt, exploded ? 1.0 : 0.0, Math.min(1, dt * 4.5));
    shared.uBlueprint.value = blueprintAmt;
    const slot = themeSlots[currentTheme];
    slot.blueprintGroup.visible = exploded && blueprintAmt > 0.06;
    slot.wireGroup.visible = exploded && blueprintAmt > 0.10;

    const wMode = atmo.weather === 'petals' ? 4 : atmo.weather === 'snow' ? 3 : atmo.weather === 'rain' ? 2 : atmo.weather === 'mist' ? 1 : 0;
    particleUniforms.uMode.value = wMode;
    particleUniforms.uOpacity.value = lerp(particleUniforms.uOpacity.value, wMode > 0 ? 0.88 : 0.0, k);
    const weatherWind = atmo.weather === 'rain' ? 1.65 : atmo.weather === 'snow' ? 1.3 : 1.0;
    shared.uWind.value = weatherWind * envState.windStrength;

    if (atmo.weather === 'rain') {
      rainRippleTimer -= dt;
      if (rainRippleTimer <= 0) {
        rainRippleTimer = (0.24 + Math.random() * 0.22) / clamp(0.65 + 0.45 * envState.windStrength, 0.5, 2.0);
        spawnRipple(camEye.x + (Math.random() - 0.5) * 26, camEye.z + (Math.random() - 0.5) * 26, 0.36);
      }
      /* U3: Restrained distant mountain thunder & gentle cloud shimmer during rain */
      thunderTimer -= dt;
      if (thunderTimer <= 0) {
        thunderTimer = 18.0 + Math.random() * 16.0;
        lightningAmt = 0.85;
        callbacks.onWeatherEvent?.('thunder');
      }
    } else {
      thunderTimer = Math.max(thunderTimer, 10.0);
    }
    lightningAmt = Math.max(0, lightningAmt - dt * 2.8);
    skyUniforms.uLightning.value = lightningAmt;
    if (cfg.waterfallPos) {
      waterfallRippleTimer -= dt;
      if (waterfallRippleTimer <= 0) {
        waterfallRippleTimer = 0.58 / Math.max(0.5, envState.flowSpeed);
        spawnRipple(cfg.waterfallPos[0] + (Math.random() - 0.5) * 1.4, cfg.waterfallPos[2] + 1.2 + (Math.random() - 0.5) * 1.2, 0.72);
      }
    }
  }

  let comparing = false;
  function stepCamera(dt) {
    if (comparing) return;
    if (fly) {
      fly.t += dt / fly.dur;
      const s = smoothstep(fly.t);
      camEye.lerpVectors(fly.e0, fly.e1, s);
      camTarget.lerpVectors(fly.t0, fly.t1, s);
      camFov = lerp(fly.f0, fly.f1, s);
      if (fly.t >= 1) fly = null;
    } else if (mode === 'cinema') {
      /* S1 + X2: Slow cinematic multi-shot exhibition showcase with synchronized subtitles & recitation */
      cinemaTimer += dt;
      const shotDur = 9.5;
      const shots = cinemaByTheme[currentTheme];
      const totalShots = shots.length;
      const sIdx = Math.floor(cinemaTimer / shotDur) % totalShots;
      const u = smoothstep((cinemaTimer % shotDur) / shotDur);
      const sh = shots[sIdx];
      if (sIdx !== cinemaLastShot) {
        cinemaLastShot = sIdx;
        callbacks.onCinemaShot?.(sIdx, sh);
      }
      camEye.set(lerp(sh.e0[0], sh.e1[0], u), lerp(sh.e0[1], sh.e1[1], u), lerp(sh.e0[2], sh.e1[2], u));
      camTarget.set(lerp(sh.t0[0], sh.t1[0], u), lerp(sh.t0[1], sh.t1[1], u), lerp(sh.t0[2], sh.t1[2], u));
      camFov = lerp(camFov, sh.fov || 44, Math.min(1, dt * 3.0));
    } else if (mode === 'guide' && guideRunning) {
      guideProgress = (guideProgress + dt * 0.024) % 1.0;
      const sample = sampleGuideSpline(guideProgress);
      camEye.lerp(sample.eye, Math.min(1, dt * 4.0));
      camTarget.lerp(sample.target, Math.min(1, dt * 4.0));
      callbacks.onTravel?.(guideProgress, true);
    } else if (mode === 'walk') {
      const slot = themeSlots[currentTheme];
      /* Smooth damped head orientation (eliminates robotic pixel-stepping while staying responsive!) */
      const lookAlpha = 1.0 - Math.exp(-16.0 * dt);
      let dYaw = walk.yaw - walk.curYaw;
      while (dYaw > Math.PI) dYaw -= Math.PI * 2;
      while (dYaw < -Math.PI) dYaw += Math.PI * 2;
      walk.curYaw += dYaw * lookAlpha;
      walk.curPitch += (walk.pitch - walk.curPitch) * lookAlpha;

      const fwdX = Math.sin(walk.curYaw), fwdZ = Math.cos(walk.curYaw);
      const rightX = -fwdZ, rightZ = fwdX;
      let mx = stickX, mz = -stickY;
      if (keys.has('KeyW') || keys.has('ArrowUp')) mz += 1;
      if (keys.has('KeyS') || keys.has('ArrowDown')) mz -= 1;
      if (keys.has('KeyD') || keys.has('ArrowRight')) mx += 1;
      if (keys.has('KeyA') || keys.has('ArrowLeft')) mx -= 1;
      const mLen = Math.hypot(mx, mz);
      if (mLen > 1) { mx /= mLen; mz /= mLen; }

      const sprinting = keys.has('ShiftLeft') || keys.has('ShiftRight');
      const dirX = fwdX * mz + rightX * mx;
      const dirZ = fwdZ * mz + rightZ * mx;
      const inputMag = Math.hypot(dirX, dirZ);

      /* Slope-aware & surface-aware natural walking pace (no more ice-skating speed!) */
      let paceMul = walk.surface === 'water' ? 0.72 : 1.0;
      if (inputMag > 0.05 && walk.grounded) {
        const probe = sampleWalkFloor(slot, walk.x + (dirX / inputMag) * 0.45, walk.z + (dirZ / inputMag) * 0.45, walk.y);
        const slope = (probe.y - walk.y) / 0.45;
        if (slope > 0.12) paceMul *= clamp(1.0 - slope * 0.34, 0.58, 1.0);
        else if (slope < -0.15) paceMul *= clamp(1.0 - slope * 0.12, 1.0, 1.14);
      }
      const baseSpd = (sprinting ? 3.85 : 2.15) * paceMul;
      const targVx = dirX * baseSpd;
      const targVz = dirZ * baseSpd;
      const accel = walk.grounded ? (inputMag > 0.05 ? 8.5 : 11.5) : 3.2;
      const velAlpha = 1.0 - Math.exp(-accel * dt);
      walk.vx += (targVx - walk.vx) * velAlpha;
      walk.vz += (targVz - walk.vz) * velAlpha;

      /* Smooth wall-sliding against steep cliffs, bridge side railings & deep river drop-offs (0 raycasts while idle!) */
      const prevX = walk.x, prevZ = walk.z;
      const nextX = clamp(walk.x + walk.vx * dt, -86, 86);
      const nextZ = clamp(walk.z + walk.vz * dt, -96, 44);
      const movedHoriz = Math.hypot(nextX - prevX, nextZ - prevZ) > 1e-4;
      const maxStepUp = 0.56;
      const onQianliBridgeNow = slot.cfg.id === 0 && walk.grounded && walk.surface === 'bridge' && walk.y <= 1.25;
      const hitBridgeRailing = (tx, tz) => {
        if (!onQianliBridgeNow) return false;
        const cR = Math.cos(-0.03), sR = Math.sin(-0.03);
        const curLx = ((prevX + 5.50) * cR - (prevZ + 15.0) * sR) / 0.45;
        const curLz = ((prevX + 5.50) * sR + (prevZ + 15.0) * cR) / 0.45;
        if (Math.abs(curLx) > 11.2 || Math.abs(curLz) > 2.40) return false;
        const nLx = ((tx + 5.50) * cR - (tz + 15.0) * sR) / 0.45;
        const nLz = ((tx + 5.50) * sR + (tz + 15.0) * cR) / 0.45;
        if (Math.abs(nLx) > 11.0) return false; /* Allow walking off both bridge ends onto shore */
        const maxHalfZ = Math.abs(nLx) <= 1.15 ? 2.28 : 1.00;
        return Math.abs(nLz) > maxHalfZ;
      };
      let flCur = null;
      const hitWalkCollider = (tx, tz) => {
        if (!slot.walkColliders?.length) return false;
        for (const col of slot.walkColliders) {
          if (Math.hypot(tx - col.x, tz - col.z) < col.r + 0.24) return true;
        }
        return false;
      };
      const probeStep = (tx, tz) => {
        if (hitBridgeRailing(tx, tz) || hitWalkCollider(tx, tz)) return null;
        const fl = sampleWalkFloor(slot, tx, tz, walk.y, true);
        if (fl.y - walk.y > maxStepUp && walk.grounded) return null;
        if (fl.surface === 'water' && sampleRealTerrainH(slot, tx, tz) < -0.42) return null;
        return fl;
      };
      if (movedHoriz) {
        let ok = probeStep(nextX, nextZ);
        if (ok) {
          walk.x = nextX; walk.z = nextZ; flCur = ok;
        } else if ((ok = probeStep(nextX, prevZ))) {
          walk.x = nextX; walk.vz *= 0.25; flCur = ok;
        } else if ((ok = probeStep(prevX, nextZ))) {
          walk.z = nextZ; walk.vx *= 0.25; flCur = ok;
        } else {
          walk.vx *= 0.15; walk.vz *= 0.15;
        }
      }

      /* Vertical gravity + buffered jump + coyote time + spring-damper landing weight (exact real-mesh footing!) */
      if (!flCur) {
        const cf = walk.cachedFloor;
        if (walk.grounded && cf && cf.theme === currentTheme && Math.hypot(walk.x - cf.x, walk.z - cf.z) < 1e-4) {
          flCur = { y: cf.y, surface: cf.surface };
        } else {
          flCur = sampleWalkFloor(slot, walk.x, walk.z, walk.y, true);
        }
      }
      walk.cachedFloor = { theme: currentTheme, x: walk.x, z: walk.z, y: flCur.y, surface: flCur.surface };
      walk.surface = flCur.surface;
      if (walk.grounded) {
        walk.coyote = 0.12;
        if (walk.y > flCur.y + 0.34) {
          walk.grounded = false;
        } else {
          walk.y = lerp(walk.y, flCur.y, 1.0 - Math.exp(-18.0 * dt));
          walk.vy = 0;
          walk.jumpsLeft = 2;
        }
      } else {
        walk.coyote = Math.max(0, walk.coyote - dt);
        walk.vy += WALK_GRAVITY * dt;
        walk.y += walk.vy * dt;
        if (walk.y <= flCur.y && walk.vy <= 0) {
          const impact = clamp(-walk.vy / 9.5, 0.05, 0.28);
          walk.y = flCur.y;
          walk.vy = 0;
          walk.grounded = true;
          walk.jumpsLeft = 2;
          walk.landVel -= impact * 7.8;
          walk.pitchDip -= impact * 0.18;
          if (flCur.surface === 'water') {
            spawnRipple(walk.x, walk.z, 1.05);
            emitBurst(new THREE.Vector3(walk.x, 0.06, walk.z), 'splash', 14);
          }
          callbacks.onWalkEvent?.('land', { surface: flCur.surface, impact });
        }
      }
      if (walk.jumpBuf > 0) {
        walk.jumpBuf = Math.max(0, walk.jumpBuf - dt);
        if (walk.grounded) triggerWalkJump();
      }

      /* Spring-damper landing crouch recovery (feels physically grounded instead of stiff!) */
      const springForce = -walk.landDip * 88.0 - walk.landVel * 14.5;
      walk.landVel += springForce * dt;
      walk.landDip = clamp(walk.landDip + walk.landVel * dt, -0.16, 0.04);
      walk.pitchDip = lerp(walk.pitchDip, 0, 1.0 - Math.exp(-9.0 * dt));

      /* Organic asymmetric human gait (heel-strike weight + gentle sway + subtle strafe roll + idle breathing) */
      const hSpd = Math.hypot(walk.vx, walk.vz);
      const speedNorm = clamp(hSpd / 2.4, 0, 1.6);
      const moving = walk.grounded && hSpd > 0.22;
      walk.breathPhase += dt * 1.65;
      if (moving) {
        const strideRate = 4.6 + speedNorm * 2.55;
        walk.bobPhase = (walk.bobPhase + dt * strideRate) % (Math.PI * 2);
        const sWave = Math.sin(walk.bobPhase * 2.0);
        if (sWave < -0.78 && !walk.stepFired) {
          walk.stepFired = true;
          walk.landVel -= (sprinting ? 0.52 : 0.28);
          if (walk.surface === 'water') {
            spawnRipple(walk.x, walk.z, sprinting ? 0.72 : 0.46);
            emitBurst(new THREE.Vector3(walk.x, 0.05, walk.z), 'splash', 6);
          }
          callbacks.onWalkEvent?.('step', { surface: walk.surface, sprinting });
        } else if (sWave > 0.0) {
          walk.stepFired = false;
        }
      } else {
        walk.stepFired = false;
      }

      const targetAmp = moving ? clamp(0.017 + speedNorm * 0.013, 0.015, 0.036) : 0.0;
      walk.bobAmp = lerp(walk.bobAmp, targetAmp, 1.0 - Math.exp(-8.5 * dt));
      const rawStep = Math.sin(walk.bobPhase * 2.0);
      const gaitY = (rawStep - 0.22 * Math.sin(walk.bobPhase * 4.0)) * walk.bobAmp;
      const idleBreath = Math.sin(walk.breathPhase) * 0.0085 * (1.0 - clamp(speedNorm, 0, 1));
      const bobSway = Math.cos(walk.bobPhase) * walk.bobAmp * 0.68;

      /* Subtle natural camera roll from strafing + stride weight shift */
      const targetRoll = -mx * 0.015 * (walk.grounded ? 1.0 : 0.5) + Math.cos(walk.bobPhase) * walk.bobAmp * 0.32;
      walk.roll = lerp(walk.roll, targetRoll, 1.0 - Math.exp(-9.0 * dt));

      /* N3: Any horizontal movement key gently stands up from pavilion seating */
      if (walk.seated && (inputMag > 0.05 || keys.has('Space'))) {
        walk.seated = false;
        walk.seatName = '';
      }
      walk.seatBlend = lerp(walk.seatBlend, walk.seated ? 1.0 : 0.0, 1.0 - Math.exp(-7.0 * dt));

      /* Subtle FOV breath during sprint, intimate zoom-in on scholar talk (H2), or serene wide view when seated (N3) */
      if (moving) figFocusTimer = Math.max(0, figFocusTimer - dt * 4.0);
      else if (figFocusTimer > 0) figFocusTimer = Math.max(0, figFocusTimer - dt);
      const targetFov = walk.seated ? 55.0 : figFocusTimer > 0 ? 47.5 : (sprinting && moving) ? 54.5 : 50.0;
      camFov = lerp(camFov, targetFov, 1.0 - Math.exp(-6.0 * dt));

      const seatDrop = walk.seatBlend * 0.17;
      const cmf = comfortMode ? 0.16 : 1.0;
      const eyeY = walk.y + WALK_EYE_H - seatDrop + (gaitY + idleBreath + walk.landDip) * cmf;
      const effPitch = clamp(walk.curPitch + walk.pitchDip * cmf, -1.15, 1.22);
      camEye.set(walk.x + rightX * bobSway * cmf, eyeY, walk.z + rightZ * bobSway * cmf);
      camTarget.set(
        camEye.x + Math.sin(walk.curYaw) * Math.cos(effPitch) * 8.0,
        camEye.y + Math.sin(effPitch) * 8.0,
        camEye.z + Math.cos(walk.curYaw) * Math.cos(effPitch) * 8.0
      );
    } else if (mode === 'boat') {
      const slot = themeSlots[currentTheme];
      const tb = slot.tourBoat;
      if (!tb) {
        mode = 'free';
      } else {
        /* Gentle speed trim via W/S when on auto-route; freeHelm uses WASD for direct throttle & rudder */
        if (!boatCtrl.freeHelm) {
          if (keys.has('KeyW') || keys.has('ArrowUp')) boatCtrl.speedMul = clamp(boatCtrl.speedMul + dt * 0.7, 0.45, 2.0);
          if (keys.has('KeyS') || keys.has('ArrowDown')) boatCtrl.speedMul = clamp(boatCtrl.speedMul - dt * 0.7, 0.45, 2.0);
          if (keys.has('KeyA') || keys.has('ArrowLeft')) boatCtrl.lookYaw += dt * 1.1;
          if (keys.has('KeyD') || keys.has('ArrowRight')) boatCtrl.lookYaw -= dt * 1.1;
        }

        stepTourBoatEntity(slot, dt, true);

        const lookAlpha = 1.0 - Math.exp(-14.0 * dt);
        let dBY = boatCtrl.lookYaw - boatCtrl.curLookYaw;
        while (dBY > Math.PI) dBY -= Math.PI * 2;
        while (dBY < -Math.PI) dBY += Math.PI * 2;
        boatCtrl.curLookYaw += dBY * lookAlpha;
        boatCtrl.curLookPitch += (boatCtrl.lookPitch - boatCtrl.curLookPitch) * lookAlpha;

        /* First-person foredeck seat OR Third-person chase camera framing the painted barge & Kelvin V-wake! */
        const fwdX = Math.sin(tb.heading), fwdZ = Math.cos(tb.heading);
        const viewYaw = tb.heading + boatCtrl.curLookYaw;
        if (boatCtrl.camMode === 'chase') {
          const chaseDist = 3.55;
          const chasePitch = clamp(boatCtrl.curLookPitch, -0.08, 0.72);
          const focusX = tb.obj.position.x + fwdX * (0.28 * tb.scale);
          const focusY = tb.obj.position.y + 0.55 * tb.scale;
          const focusZ = tb.obj.position.z + fwdZ * (0.28 * tb.scale);
          const chX = focusX - Math.sin(viewYaw) * Math.cos(chasePitch) * chaseDist;
          const chZ = focusZ - Math.cos(viewYaw) * Math.cos(chasePitch) * chaseDist;
          const chMinY = Math.max(0.55, sampleTerrainH(slot, chX, chZ) + 0.80);
          camEye.set(chX, Math.max(chMinY, focusY + 1.05 + Math.sin(chasePitch) * chaseDist), chZ);
          camTarget.set(focusX + fwdX * 1.8, focusY + 0.15, focusZ + fwdZ * 1.8);
          camFov = lerp(camFov, 48, Math.min(1, dt * 6.0));
        } else {
          const seatFwd = 0.42 * tb.scale;
          const eyeY = Math.max(0.36, tb.obj.position.y + 0.84 * tb.scale);
          camEye.set(tb.obj.position.x + fwdX * seatFwd, eyeY, tb.obj.position.z + fwdZ * seatFwd);
          camTarget.set(
            camEye.x + Math.sin(viewYaw) * Math.cos(boatCtrl.curLookPitch) * 12.0,
            camEye.y + Math.sin(boatCtrl.curLookPitch) * 12.0,
            camEye.z + Math.cos(viewYaw) * Math.cos(boatCtrl.curLookPitch) * 12.0
          );
          camFov = lerp(camFov, 52, Math.min(1, dt * 6.0));
        }
      }
    } else if (mode === 'free') {
      const fwd = camTarget.clone().sub(camEye).setY(0);
      if (fwd.lengthSq() > 0.0001) fwd.normalize(); else fwd.set(0, 0, -1);
      const right = new THREE.Vector3().crossVectors(fwd, new THREE.Vector3(0, 1, 0)).normalize();
      let mx = stickX, mz = -stickY, my = climbDir;
      if (keys.has('KeyW') || keys.has('ArrowUp')) mz += 1;
      if (keys.has('KeyS') || keys.has('ArrowDown')) mz -= 1;
      if (keys.has('KeyD') || keys.has('ArrowRight')) mx += 1;
      if (keys.has('KeyA') || keys.has('ArrowLeft')) mx -= 1;
      if (keys.has('KeyE') || keys.has('Space')) my += 1;
      if (keys.has('KeyQ') || keys.has('ShiftLeft')) my -= 1;
      const hasInput = Boolean(mx || mz || my);
      const targetVel = new THREE.Vector3()
        .addScaledVector(fwd, mz * 11.5)
        .addScaledVector(right, mx * 11.5);
      targetVel.y = my * 8.2;
      const damp = 1.0 - Math.exp(-(hasInput ? 8.2 : 6.4) * dt);
      freeVel.lerp(targetVel, damp);
      if (freeVel.lengthSq() > 0.0004) {
        const slot = themeSlots[currentTheme];
        const prevX = camEye.x, prevY = camEye.y, prevZ = camEye.z;
        camEye.x = clamp(camEye.x + freeVel.x * dt, -86, 86);
        camEye.z = clamp(camEye.z + freeVel.z * dt, -92, 44);
        /* U1: Smooth terrain clearance so free-fly camera never clips inside mountain slopes */
        const minFreeY = Math.max(0.75, sampleTerrainH(slot, camEye.x, camEye.z) + 0.85);
        camEye.y = clamp(camEye.y + freeVel.y * dt, minFreeY, 44);
        camTarget.x += camEye.x - prevX;
        camTarget.y += camEye.y - prevY;
        camTarget.z += camEye.z - prevZ;
      }
    }

    if (camBlend.active) {
      camBlend.t += dt / camBlend.dur;
      const s = smoothstep(camBlend.t);
      const bFov = lerp(camBlend.f0, camFov, s);
      if (Math.abs(camera.fov - bFov) > 0.05) { camera.fov = bFov; camera.updateProjectionMatrix(); }
      camera.position.lerpVectors(camBlend.e0, camEye, s);
      blendTgtTmp.lerpVectors(camBlend.t0, camTarget, s);
      camera.up.set(0, 1, 0);
      camera.lookAt(blendTgtTmp);
      if (camBlend.t >= 1) camBlend.active = false;
    } else {
      if (Math.abs(camera.fov - camFov) > 0.05) { camera.fov = camFov; camera.updateProjectionMatrix(); }
      camera.position.copy(camEye);
      const rollMul = comfortMode ? 0.12 : 1.0;
      if (mode === 'walk') {
        const rX = -Math.cos(walk.curYaw), rZ = Math.sin(walk.curYaw);
        camera.up.set(rX * Math.sin(walk.roll * rollMul), Math.cos(walk.roll * rollMul), rZ * Math.sin(walk.roll * rollMul));
      } else if (mode === 'boat' && themeSlots[currentTheme].tourBoat) {
        const tbRoll = themeSlots[currentTheme].tourBoat.obj.rotation.z * 0.45 * rollMul;
        const viewYaw = themeSlots[currentTheme].tourBoat.heading + boatCtrl.curLookYaw;
        const rX = -Math.cos(viewYaw), rZ = Math.sin(viewYaw);
        camera.up.set(rX * Math.sin(tbRoll), Math.cos(tbRoll), rZ * Math.sin(tbRoll));
      } else {
        camera.up.set(0, 1, 0);
      }
      camera.lookAt(camTarget);
    }
    skyMesh.position.copy(camera.position);
    particleUniforms.uCamPos.value.copy(camera.position);
  }

  function stepLivingActors(t, dt) {
    const slot = themeSlots[currentTheme];
    const windMul = envState.windStrength;
    const flowEff = (slot.cfg.waterFlow?.speed || 1.0) * envState.flowSpeed;
    const fDir = waterUniforms.uFlowDir.value;

    /* Dedicated sightseeing barge cruises continuously even when viewing from bridge or sky! */
    if (mode !== 'boat' && slot.tourBoat) {
      stepTourBoatEntity(slot, dt, false);
    }

    for (const cl of slot.clouds) {
      cl.mesh.position.x = cl.baseX + Math.sin(t * 0.10 * Math.sign(cl.speed) * (0.65 + 0.45 * windMul) + cl.baseX) * 3.8;
      cl.mesh.lookAt(camEye.x, cl.mesh.position.y, camEye.z);
      cl.mat.color.copy(curMoodColors.fog).lerp(_whiteCol, 0.28);
      /* Soft camera-proximity fade eliminates flat billboard edge clipping when flying near clouds */
      const distC = camEye.distanceTo(cl.mesh.position);
      const nearFade = smoothstep((distC - 4.5) / 9.0);
      cl.mat.opacity = clamp(cl.baseOp * curMoodColors.mist * nearFade, 0.0, 0.72);
    }
    for (const gl of slot.glowSprites) {
      const pulse = 0.90 + 0.10 * Math.sin(t * 3.1 + gl.phase);
      const vis = gl.attached
        ? clamp(0.32 + curMoodColors.lantern * 0.35, 0.32, 0.85)
        : clamp((curMoodColors.lantern - 0.35) * 0.42, 0.0, 0.72);
      gl.mat.opacity = vis * pulse * 0.58;
      const sc = gl.attached ? (0.38 + vis * 0.26) : (0.42 + vis * 0.50);
      gl.sprite.scale.set(sc, sc, 1);
    }
    slot.boats.forEach((b) => {
      if (b.isTourBoat) return;
      /* Bounded buoyancy heave (max ±0.012) guarantees boat hulls stay proudly above waterline even in high wind! */
      const swayScale = clamp(0.65 + 0.25 * envState.windStrength, 0.5, 1.25);
      if (b.cruise) {
        const cr = b.cruise;
        const ang = t * cr.speed * (0.65 + 0.35 * Math.max(0.4, envState.flowSpeed)) + cr.phase;
        const nx = cr.cx + Math.cos(ang) * cr.rx;
        const nz = cr.cz + Math.sin(ang) * cr.rz;
        const vx = -Math.sin(ang) * cr.rx * cr.speed;
        const vz = Math.cos(ang) * cr.rz * cr.speed;
        const heading = Math.atan2(vx, vz);
        b.obj.position.set(nx, b.basePos.y + Math.sin(t * 1.38 + b.phase) * 0.011 * swayScale, nz);
        b.obj.rotation.y = heading + b.bowAxisOffset;
        b.obj.rotation.z = b.baseRotZ + Math.sin(t * 1.12 + b.phase) * 0.015 * swayScale;
        b.obj.rotation.x = b.baseRotX + Math.cos(t * 1.28 + b.phase) * 0.012 * swayScale;
        if (Number.isInteger(cr.slotIdx) && bgBoatUniformArr[cr.slotIdx]) {
          bgBoatUniformArr[cr.slotIdx].set(nx, nz, heading, 1.0);
        }
        b.rippleTimer -= dt;
        if (b.rippleTimer <= 0) {
          b.rippleTimer = 2.6 + Math.random() * 1.4;
          spawnRipple(nx - Math.sin(heading) * 0.7, nz - Math.cos(heading) * 0.7, 0.22);
        }
      } else {
        b.obj.position.y = b.basePos.y + Math.sin(t * 1.38 + b.phase) * 0.012 * swayScale;
        b.obj.position.x = b.basePos.x + Math.sin(t * 0.18 * Math.max(0.5, envState.flowSpeed) + b.phase) * 0.38;
        b.obj.rotation.z = b.baseRotZ + Math.sin(t * 1.12 + b.phase) * 0.016 * swayScale;
        b.obj.rotation.x = b.baseRotX + Math.cos(t * 1.28 + b.phase) * 0.013 * swayScale;
      }
      /* #2: Smooth Y-axis billboarding for every background boatman so 2.5D sprites never flatten edge-on */
      if (b.bgBoatman) {
        const wYaw = Math.atan2(camEye.x - b.obj.position.x, camEye.z - b.obj.position.z);
        const locT = wYaw - b.obj.rotation.y;
        let dY = locT - b.bgBoatman.rotation.y;
        while (dY > Math.PI) dY -= Math.PI * 2;
        while (dY < -Math.PI) dY += Math.PI * 2;
        b.bgBoatman.rotation.y += dY * (1.0 - Math.exp(-10.0 * dt));
      }
    });

    /* G1: Hide mooring rope cleanly whenever the sightseeing barge unties & sets sail */
    if (slot.mooringRope && slot.tourBoat) {
      slot.mooringRope.visible = Boolean(slot.tourBoat.moored);
    }

    /* G3 + R2: Lifelike Aquatic Koi Steering (burst-and-glide wandering + organic nose-first feeding & crumb eating!) */
    if (slot.koiBait && slot.koiBait.active) {
      slot.koiBait.timer -= dt;
      let anyAlive = false;
      const bp = slot.koiBait.pos;
      for (let i = 0; i < slot.koiBait.crumbs.length; i++) {
        const cr = slot.koiBait.crumbs[i];
        if (!cr.alive) {
          bp[i * 3 + 1] = -99.0;
          continue;
        }
        anyAlive = true;
        cr.x += Math.sin(t * 0.9 + cr.phase) * 0.008 * dt;
        cr.z += Math.cos(t * 0.8 + cr.phase) * 0.008 * dt;
        bp[i * 3] = cr.x;
        bp[i * 3 + 1] = 0.026 + Math.sin(t * 2.8 + cr.phase) * 0.005;
        bp[i * 3 + 2] = cr.z;
      }
      slot.koiBait.geo.attributes.position.needsUpdate = true;
      if (slot.koiBait.timer <= 0 || !anyAlive) {
        slot.koiBait.active = false;
        slot.koiBait.pts.visible = false;
      }
    }
    if (slot.koiSchool) {
      const latestRp = rippleArray[(rippleCursor + rippleArray.length - 1) % rippleArray.length];
      const rpAge = latestRp ? (t - latestRp.z) : 99;
      const bait = slot.koiBait;
      const allFish = slot.koiSchool.fish;
      for (let ki = 0; ki < allFish.length; ki++) {
        const kf = allFish[ki];
        if (!Number.isFinite(kf.x)) { kf.x = kf.cx; kf.z = kf.cz; kf.yaw = ki * 1.1; kf.speed = 0.25; }
        let desYaw = kf.wanderYaw ?? kf.yaw;
        let desSpeed = 0.22;
        let desPitch = 0.0;
        let desY = kf.yOff;

        /* 1. Flee briefly from loud splash/click ripples (unless actively feeding on bait) */
        const loudSplash = rpAge < 0.7 && latestRp.w > 0.72 && !(bait && bait.active);
        if (loudSplash) {
          const sdx = kf.x - latestRp.x, sdz = kf.z - latestRp.y;
          const sd = Math.hypot(sdx, sdz);
          if (sd < 2.6 && sd > 0.05) {
            kf.scurryTimer = 1.3;
            kf.wanderYaw = Math.atan2(sdx, sdz);
          }
        }
        if (kf.scurryTimer > 0) kf.scurryTimer = Math.max(0, kf.scurryTimer - dt);
        if (kf.nibbleTimer > 0) kf.nibbleTimer = Math.max(0, kf.nibbleTimer - dt);

        /* 2. Organic Feeding State: attracted koi swim nose-first right to the player's bait crumbs! */
        let feeding = false;
        if (bait && bait.active && kf.baitTag === bait.seq) {
          if (kf.reactDelay > 0) {
            kf.reactDelay -= dt;
          } else {
            let tc = (kf.targetCrumb >= 0 && bait.crumbs[kf.targetCrumb]?.alive) ? bait.crumbs[kf.targetCrumb] : null;
            if (!tc) {
              let bestIdx = -1, bestD = 99;
              for (let ci = 0; ci < bait.crumbs.length; ci++) {
                const c = bait.crumbs[ci];
                if (!c.alive) continue;
                const cd = Math.hypot(c.x - kf.x, c.z - kf.z) + (((ci + ki) % 3) * 0.14);
                if (cd < bestD) { bestD = cd; bestIdx = ci; }
              }
              kf.targetCrumb = bestIdx;
              tc = bestIdx >= 0 ? bait.crumbs[bestIdx] : null;
            }
            if (tc) {
              feeding = true;
              const dx = tc.x - kf.x, dz = tc.z - kf.z;
              const dist = Math.hypot(dx, dz);
              desYaw = Math.atan2(dx, dz);
              if (kf.nibbleTimer > 0) {
                desSpeed = 0.12;
                desPitch = -0.18;
                desY = 0.017;
              } else if (dist < 0.14) {
                /* Consume crumb with delicate surface kiss ripple! */
                tc.alive = false;
                kf.targetCrumb = -1;
                kf.nibbleTimer = 0.28;
                kf.burstDur = 0.45;
                spawnRipple(tc.x, tc.z, 0.24);
                desSpeed = 0.14;
                desPitch = -0.22;
                desY = 0.018;
              } else if (dist < 0.50) {
                /* Slow smoothly & pitch snout upward toward surface crumb */
                desSpeed = lerp(0.20, 0.52, dist / 0.50);
                desPitch = -0.20 * (1.0 - dist / 0.50);
                desY = lerp(0.017, kf.yOff, dist / 0.50);
              } else {
                desSpeed = clamp(0.46 + dist * 0.18, 0.46, 0.92);
              }
            }
          }
        }

        /* 3. Natural Burst-and-Glide Wandering when not feeding */
        if (!feeding) {
          kf.targetCrumb = -1;
          if (kf.scurryTimer > 0) {
            desYaw = kf.wanderYaw;
            desSpeed = 0.82;
          } else {
            kf.burstTimer -= dt;
            if (kf.burstTimer <= 0) {
              kf.burstTimer = 2.4 + Math.random() * 2.4;
              kf.burstDur = 0.65 + Math.random() * 0.35;
              kf.wanderYaw += (Math.random() - 0.5) * 1.45;
            }
            if (kf.burstDur > 0) kf.burstDur = Math.max(0, kf.burstDur - dt);
            desSpeed = kf.burstDur > 0 ? 0.46 : 0.17;
            /* Gentle cove tether pulls fish smoothly back into its shallow home bay */
            const hdx = kf.cx - kf.x, hdz = kf.cz - kf.z;
            const hd = Math.hypot(hdx, hdz);
            if (hd > 1.35) {
              const homeAng = Math.atan2(hdx, hdz);
              let dh = homeAng - kf.wanderYaw;
              while (dh > Math.PI) dh -= Math.PI * 2;
              while (dh < -Math.PI) dh += Math.PI * 2;
              kf.wanderYaw += dh * Math.min(1, dt * 1.6);
            }
            desYaw = kf.wanderYaw + Math.sin(t * 0.7 + ki * 1.3) * 0.25;
          }
        }

        /* 4. Soft neighbor separation & shallow-bank avoidance so fish never stack or beach */
        let sepX = 0, sepZ = 0;
        for (let oi = 0; oi < allFish.length; oi++) {
          if (oi === ki) continue;
          const o = allFish[oi];
          if (!Number.isFinite(o.x)) continue;
          const ndx = kf.x - o.x, ndz = kf.z - o.z;
          const nd = Math.hypot(ndx, ndz);
          if (nd > 0.001 && nd < 0.32) {
            const push = (0.32 - nd) / 0.32;
            sepX += (ndx / nd) * push;
            sepZ += (ndz / nd) * push;
          }
        }
        const aheadX = kf.x + Math.sin(kf.yaw) * 0.40, aheadZ = kf.z + Math.cos(kf.yaw) * 0.40;
        if (sampleTerrainH(slot, aheadX, aheadZ) > -0.16) {
          /* Steer smoothly toward whichever lateral side has deeper open water (never beaches!) */
          const leftA = kf.yaw + 0.85, rightA = kf.yaw - 0.85;
          const hL = sampleTerrainH(slot, kf.x + Math.sin(leftA) * 0.55, kf.z + Math.cos(leftA) * 0.55);
          const hR = sampleTerrainH(slot, kf.x + Math.sin(rightA) * 0.55, kf.z + Math.cos(rightA) * 0.55);
          const deepA = hL <= hR ? leftA : rightA;
          sepX += Math.sin(deepA) * 1.4;
          sepZ += Math.cos(deepA) * 1.4;
        }
        if (Math.hypot(sepX, sepZ) > 0.08) {
          const avoidAng = Math.atan2(sepX, sepZ);
          let da = avoidAng - desYaw;
          while (da > Math.PI) da -= Math.PI * 2;
          while (da < -Math.PI) da += Math.PI * 2;
          desYaw += da * 0.52;
        }

        /* 5. Finite-radius aquatic steering: head ALWAYS follows velocity! */
        let dYaw = desYaw - kf.yaw;
        while (dYaw > Math.PI) dYaw -= Math.PI * 2;
        while (dYaw < -Math.PI) dYaw += Math.PI * 2;
        const maxTurn = (feeding ? 3.4 : kf.scurryTimer > 0 ? 4.2 : 1.9) * dt;
        const stepYaw = clamp(dYaw, -maxTurn, maxTurn);
        kf.yaw += stepYaw;
        kf.turnRate = lerp(kf.turnRate, dt > 1e-4 ? (stepYaw / dt) : 0, Math.min(1, dt * 8.0));
        kf.speed = lerp(kf.speed, desSpeed, Math.min(1, dt * (desSpeed > kf.speed ? 4.2 : 1.9)));
        kf.pitch = lerp(kf.pitch || 0, desPitch, Math.min(1, dt * 7.5));
        kf.y = lerp(Number.isFinite(kf.y) ? kf.y : kf.yOff, desY, Math.min(1, dt * 4.0));

        const nextKx = kf.x + Math.sin(kf.yaw) * kf.speed * dt;
        const nextKz = kf.z + Math.cos(kf.yaw) * kf.speed * dt;
        if (sampleTerrainH(slot, nextKx, nextKz) < -0.10) {
          kf.x = nextKx;
          kf.z = nextKz;
        } else {
          kf.yaw += 0.9 * dt * 4.0;
          kf.speed *= 0.65;
        }
        kf.swimPhase += dt * (4.6 + kf.speed * 15.0);
        const tailAmp = clamp(0.14 + kf.speed * 0.44, 0.14, 0.48);
        const tailWag = Math.sin(kf.swimPhase) * tailAmp - clamp(kf.turnRate * 0.12, -0.25, 0.25);

        kf.mesh.rotation.order = 'YXZ';
        kf.mesh.position.set(kf.x, kf.y, kf.z);
        kf.mesh.rotation.y = kf.yaw - tailWag * 0.08;
        kf.mesh.rotation.x = kf.pitch;
        kf.mesh.rotation.z = clamp(-kf.turnRate * 0.08, -0.18, 0.18);
        kf.tail.rotation.y = tailWag;
        const finScull = Math.sin(kf.swimPhase * 0.52 + ki) * (0.28 - clamp(kf.speed * 0.22, 0, 0.16));
        if (kf.finL) kf.finL.rotation.y = -0.22 + finScull;
        if (kf.finR) kf.finR.rotation.y = 0.22 - finScull;
      }
    }

    /* Q1: Volumetric Dawn/Dusk Mountain-Valley Sunbeams */
    if (slot.sunbeams) {
      const isGolden = atmo.mood === 'dawn' || atmo.mood === 'dusk';
      const sunY = curMoodColors.sunDir.y;
      const targetStr = (qualityMode === 'eco' || blueprintAmt > 0.4 || atmo.weather === 'rain')
        ? 0.0
        : isGolden ? clamp(0.11 * (0.7 + 0.3 * curMoodColors.mist), 0.04, 0.14)
        : clamp((0.50 - sunY) * 0.26, 0.0, 0.07);
      slot.sunbeams.mat.uniforms.uStrength.value = lerp(slot.sunbeams.mat.uniforms.uStrength.value, targetStr, Math.min(1, dt * 2.5));
      slot.sunbeams.mat.uniforms.uColor.value.copy(curMoodColors.sunDisc);
      slot.sunbeams.group.visible = slot.sunbeams.mat.uniforms.uStrength.value > 0.004;
    }

    /* Q2: Floating Song Lotus River Lanterns drifting gently downstream */
    if (slot.riverLanterns && slot.riverLanterns.list.length) {
      for (let i = slot.riverLanterns.list.length - 1; i >= 0; i--) {
        const rl = slot.riverLanterns.list[i];
        rl.age += dt;
        const driftSpd = 0.28 * flowEff;
        rl.x += (fDir.x * driftSpd + Math.sin(t * 0.7 + rl.seed) * 0.035) * dt;
        rl.z += (fDir.y * driftSpd + Math.cos(t * 0.6 + rl.seed) * 0.035) * dt;
        const bob = Math.sin(t * 1.9 + rl.seed) * 0.010;
        const fade = clamp(rl.age / 1.2, 0, 1) * clamp((48.0 - rl.age) / 4.0, 0, 1);
        rl.group.position.set(rl.x, 0.018 + bob, rl.z);
        rl.group.rotation.y += dt * 0.22;
        const pulse = 0.88 + 0.12 * Math.sin(t * 3.8 + rl.seed);
        rl.haloMat.opacity = 0.72 * fade * pulse;
        rl.group.scale.setScalar(0.85 + 0.15 * fade);
        rl.ripTimer -= dt;
        if (rl.ripTimer <= 0 && fade > 0.2) {
          rl.ripTimer = 2.8 + Math.random() * 1.4;
          spawnRipple(rl.x, rl.z, 0.18);
        }
        if (rl.age >= 48.0 || sampleTerrainH(slot, rl.x, rl.z) > -0.02) {
          slot.riverLanterns.group.remove(rl.group);
          rl.haloMat?.dispose?.();
          slot.riverLanterns.list.splice(i, 1);
        }
      }
    }
    /* U2: Sync up to 8 active river lantern positions & fades to WATER_FRAG for real-time water glow reflections */
    const rlList = slot.riverLanterns?.list || [];
    for (let i = 0; i < 8; i++) {
      if (i < rlList.length) {
        const rl = rlList[i];
        const fd = clamp(rl.age / 1.2, 0, 1) * clamp((48.0 - rl.age) / 4.0, 0, 1);
        riverLanternUniformArr[i].set(rl.x, rl.z, fd, 1.0);
      } else {
        riverLanternUniformArr[i].set(0, 0, 0, 0);
      }
    }

    /* Shared avian terrain + SongBridge roof clearance sampler (prevents ANY crane, gull, or egret from clipping hills/roofs!) */
    const sampleAvianObstacleH = (x, z, r = 0.85) => {
      let h = Math.max(
        sampleTerrainH(slot, x, z),
        sampleTerrainH(slot, x + r, z),
        sampleTerrainH(slot, x - r, z),
        sampleTerrainH(slot, x, z + r),
        sampleTerrainH(slot, x, z - r)
      );
      if (slot.cfg.id === 0) {
        if (Math.abs(x + 5.5) < 1.55 && Math.abs(z + 15.0) < 1.65) h = Math.max(h, 3.65);
        else if (Math.abs(x + 5.5) < 5.45 && Math.abs(z + 15.0) < 1.15) h = Math.max(h, 1.90);
      }
      return h;
    };

    /* G3 + B2: Sculpted 3D River Gulls (inward banking, lift, V-glide + dynamic terrain/bridge avoidance!) */
    if (slot.riverGulls) {
      for (const gl of slot.riverGulls.birds) {
        const effSpd = gl.spd * (0.85 + 0.15 * windMul);
        const a = t * effSpd + gl.ph;
        const gx = gl.cx + Math.cos(a) * gl.rx;
        const gz = gl.cz + Math.sin(a * 1.5) * gl.rz;
        const glideCycle = smoothstep((Math.sin(t * 0.58 + gl.ph * 1.7) + 0.15) / 0.85);
        gl.wingPh = (gl.wingPh || 0) + dt * (5.2 + 1.2 * glideCycle);
        const asym = Math.sin(gl.wingPh) + 0.22 * Math.sin(gl.wingPh * 2.0 - 0.5);
        const baseGy = gl.cy + Math.sin(a * 2.0) * 0.32 + asym * 0.032 * glideCycle;
        const minGy = Math.max(0.75, sampleAvianObstacleH(gx, gz, 0.65) + 1.15);
        const targetGy = Math.max(baseGy, minGy);
        gl.curY = Number.isFinite(gl.curY) ? lerp(gl.curY, targetGy, Math.min(1, dt * (targetGy > gl.curY ? 5.5 : 2.2))) : targetGy;
        const gy = Math.max(gl.curY, minGy - 0.12);
        const dx = -Math.sin(a) * gl.rx * effSpd;
        const dz = Math.cos(a * 1.5) * 1.5 * gl.rz * effSpd;
        const dy = Number.isFinite(gl.prevY) && dt > 1e-4 ? (gy - gl.prevY) / dt : 0;
        gl.prevY = gy;
        const yaw = Math.atan2(dx, dz);
        let dYaw = yaw - (gl.prevYaw ?? yaw);
        while (dYaw > Math.PI) dYaw -= Math.PI * 2;
        while (dYaw < -Math.PI) dYaw += Math.PI * 2;
        gl.prevYaw = yaw;
        const yawRate = dt > 1e-4 ? dYaw / dt : 0;
        gl.bank = lerp(gl.bank || 0, clamp(-yawRate * 0.62, -0.44, 0.44), Math.min(1, dt * 5.0));
        gl.pitch = lerp(gl.pitch || 0, clamp(-Math.atan2(dy, Math.hypot(dx, dz) + 0.05) * 0.65, -0.26, 0.26), Math.min(1, dt * 5.0));
        gl.mesh.rotation.order = 'YXZ';
        gl.mesh.position.set(gx, gy, gz);
        gl.mesh.rotation.set(gl.pitch, yaw, gl.bank);
        const fl = asym * (0.06 + 0.36 * glideCycle) - (1.0 - glideCycle) * 0.10;
        gl.wl.rotation.z = fl;
        gl.wr.rotation.z = -fl;
        gl.wl.rotation.x = Math.cos(gl.wingPh) * 0.09 * glideCycle;
        gl.wr.rotation.x = Math.cos(gl.wingPh) * 0.09 * glideCycle;
      }
    }

    /* 3B + B1: Sculpted Song White Egrets (poised hunting idle, shortest-angle landing yaw, true inward bank & lift) */
    if (slot.egrets) {
      for (const eg of slot.egrets.birds) {
        eg.mesh.rotation.order = 'YXZ';
        if (eg.state === 'idle') {
          const dView = Math.hypot(eg.homeX - camEye.x, eg.homeZ - camEye.z);
          if ((mode === 'walk' || mode === 'boat') && dView < 4.2) {
            eg.state = 'fly';
            eg.flyT = 0;
            eg.prevYaw = eg.homeYaw;
            eg.curY = eg.baseY ?? -0.03;
            eg.prevY = eg.curY;
            eg.bank = 0;
            eg.pitch = -0.22;
            spawnRipple(eg.homeX, eg.homeZ, 0.55);
            callbacks.onEnvInteract?.('egret_flush', { point: [eg.homeX, 0.2, eg.homeZ] });
          } else {
            /* Stateful poised heron hunting behavior: long calm stillness -> alert scan or delicate water peer */
            eg.idleTimer -= dt;
            if (eg.idleTimer <= 0) {
              const r = Math.random();
              if (eg.idleMode === 'peer') { eg.idleMode = 'strike'; eg.idleTimer = 0.42; }
              else if (r < 0.52) { eg.idleMode = 'still'; eg.idleTimer = 3.0 + Math.random() * 2.8; eg.idleHeadYaw = 0; }
              else if (r < 0.80) { eg.idleMode = 'scan'; eg.idleTimer = 2.0 + Math.random() * 1.4; eg.idleHeadYaw = (Math.random() - 0.5) * 0.72; }
              else { eg.idleMode = 'peer'; eg.idleTimer = 1.6 + Math.random() * 0.8; eg.idleHeadYaw = (Math.random() - 0.5) * 0.25; }
            }
            const targetNeckX = eg.idleMode === 'strike' ? 0.54 : eg.idleMode === 'peer' ? 0.28 : 0.04;
            eg.mesh.position.set(eg.homeX, eg.baseY ?? -0.03, eg.homeZ);
            let dHomeY = eg.homeYaw - eg.mesh.rotation.y;
            while (dHomeY > Math.PI) dHomeY -= Math.PI * 2;
            while (dHomeY < -Math.PI) dHomeY += Math.PI * 2;
            eg.mesh.rotation.set(0, eg.mesh.rotation.y + dHomeY * Math.min(1, dt * 3.2), 0);
            eg.neck.rotation.x = lerp(eg.neck.rotation.x, targetNeckX, Math.min(1, dt * (eg.idleMode === 'strike' ? 10.0 : 2.8)));
            eg.neck.rotation.y = lerp(eg.neck.rotation.y, eg.idleHeadYaw || 0, Math.min(1, dt * 2.6));
            if (eg.isSculpted) {
              if (eg.folded) eg.folded.visible = true;
              if (eg.wl) eg.wl.visible = false;
              if (eg.wr) eg.wr.visible = false;
            } else {
              eg.wl.rotation.z = lerp(eg.wl.rotation.z, 1.18, Math.min(1, dt * 6));
              eg.wr.rotation.z = lerp(eg.wr.rotation.z, -1.18, Math.min(1, dt * 6));
            }
            eg.legL.rotation.x = lerp(eg.legL.rotation.x, 0, Math.min(1, dt * 6));
            eg.legR.rotation.x = lerp(eg.legR.rotation.x, 0, Math.min(1, dt * 6));
          }
        } else {
          eg.flyT += dt / eg.flyDur;
          if (eg.flyT >= 1.0) {
            eg.state = 'idle';
            eg.flyT = 0;
            eg.idleMode = 'still';
            eg.idleTimer = 3.2;
            spawnRipple(eg.homeX, eg.homeZ, 0.34);
          } else {
            const p = eg.flyT;
            const fy = eg.flyYaw ?? 2.35;
            const rv = eg.flyRv ?? 5.0, ru = eg.flyRu ?? 3.4;
            const evalEg = (pp) => {
              const sp = Math.sin(pp * Math.PI);
              const v = sp * (1.0 + 0.25 * sp) * rv;
              const u = Math.sin(pp * 2.0 * Math.PI) * sp * 0.55 * ru;
              return {
                x: eg.homeX + Math.sin(fy) * v + Math.cos(fy) * u,
                z: eg.homeZ + Math.cos(fy) * v - Math.sin(fy) * u,
                y: (eg.baseY ?? -0.03) + Math.pow(sp, 0.72) * 2.75,
                sp
              };
            };
            const cur = evalEg(p);
            const nxt = evalEg(Math.min(0.999, p + 0.012));
            const easeEnv = cur.sp;
            const nx = cur.x, nz = cur.z;
            const vx = nxt.x - nx, vz = nxt.z - nz;
            const yaw = (Math.hypot(vx, vz) > 1e-4) ? Math.atan2(vx, vz) : eg.prevYaw;
            let dYaw = yaw - (eg.prevYaw ?? yaw);
            while (dYaw > Math.PI) dYaw -= Math.PI * 2;
            while (dYaw < -Math.PI) dYaw += Math.PI * 2;
            eg.prevYaw = yaw;
            const yawRate = dt > 1e-4 ? dYaw / dt : 0;

            const isClimb = p < 0.24, isLand = p > 0.76;
            const cruiseGlide = (!isClimb && !isLand) ? smoothstep((Math.sin(p * Math.PI * 4.0) + 0.3) / 0.9) : 1.0;
            const beatFreq = isClimb ? 7.2 : isLand ? 7.6 : 4.8;
            eg.wingPh = (eg.wingPh || 0) + dt * beatFreq;
            const asym = Math.sin(eg.wingPh) + 0.25 * Math.sin(eg.wingPh * 2.0 - 0.5);
            const bodyHeave = asym * 0.048 * cruiseGlide;

            /* Enforce smooth mid-flight clearance over shoreline rocks, bridge & banks */
            const midMask = smoothstep(p / 0.14) * (1.0 - smoothstep((p - 0.86) / 0.14));
            const obsMinY = (sampleAvianObstacleH(nx, nz, 0.55) + 0.85) * midMask + (eg.baseY ?? -0.03) * (1.0 - midMask);
            const targetY = Math.max(eg.baseY ?? -0.03, Math.max(cur.y + bodyHeave, obsMinY));
            eg.curY = Number.isFinite(eg.curY) ? lerp(eg.curY, targetY, Math.min(1, dt * (targetY > eg.curY ? 7.5 : 4.5))) : targetY;
            const finalY = Math.max(eg.curY, obsMinY);
            const vy = Number.isFinite(eg.prevY) && dt > 1e-4 ? (finalY - eg.prevY) / dt : (nxt.y - cur.y);
            eg.prevY = finalY;

            /* True aerodynamic nose pitch: pitch UP on takeoff & landing flare, follow glide path in cruise */
            const tPitch = isClimb ? -0.26 * (1.0 - p / 0.24) - 0.06
              : isLand ? -0.32 * smoothstep((p - 0.76) / 0.24)
              : clamp(-Math.atan2(vy, Math.hypot(vx, vz) * 80.0 + 0.2) * 0.48, -0.20, 0.20);
            eg.pitch = lerp(eg.pitch || 0, tPitch, Math.min(1, dt * 6.0));
            eg.bank = lerp(eg.bank || 0, clamp(-yawRate * 0.48, -0.36, 0.36) * easeEnv, Math.min(1, dt * 5.0));

            eg.mesh.position.set(nx, finalY, nz);
            eg.mesh.rotation.set(eg.pitch, yaw, eg.bank);
            /* Authentic heron S-retracted neck in cruise, slightly extended on climb/landing */
            eg.neck.rotation.x = lerp(eg.neck.rotation.x, (isClimb || isLand) ? 0.18 : -0.12, Math.min(1, dt * 5.0));
            eg.neck.rotation.y = lerp(eg.neck.rotation.y, 0, Math.min(1, dt * 6.0));
            if (eg.isSculpted) {
              if (eg.folded) eg.folded.visible = false;
              if (eg.wl) eg.wl.visible = true;
              if (eg.wr) eg.wr.visible = true;
            }
            const flap = asym * (0.08 + 0.42 * cruiseGlide) - (1.0 - cruiseGlide) * 0.11;
            eg.wl.rotation.z = flap;
            eg.wr.rotation.z = -flap;
            eg.wl.rotation.x = Math.cos(eg.wingPh) * 0.11 * cruiseGlide;
            eg.wr.rotation.x = Math.cos(eg.wingPh) * 0.11 * cruiseGlide;
            /* CRITICAL FIX: POSITIVE rotation.x swings hanging legs straight BACKWARD (-Z) behind tail in flight! */
            const trailAmt = smoothstep(p / 0.18) * (1.0 - smoothstep((p - 0.80) / 0.18));
            eg.legL.rotation.x = lerp(eg.legL.rotation.x, trailAmt * 1.38, Math.min(1, dt * 7.0));
            eg.legR.rotation.x = lerp(eg.legR.rotation.x, trailAmt * 1.44, Math.min(1, dt * 7.0));
          }
        }
      }
      /* Gentle breeze-driven stray willow leaves fluttering from bridgehead & cove canopies */
      slot.egrets.willowLeafTimer -= dt * clamp(windMul, 0.5, 2.2);
      if (slot.egrets.willowLeafTimer <= 0) {
        slot.egrets.willowLeafTimer = 2.6 + Math.random() * 2.4;
        const canopies = [[-11.35, 1.55, -13.10], [-12.15, 1.45, -16.65], [0.35, 1.65, -14.60], [1.65, 1.55, -14.20]];
        const pick = canopies[Math.floor(Math.random() * canopies.length)];
        emitBurst(new THREE.Vector3(pick[0] + (Math.random() - 0.5) * 0.8, pick[1], pick[2] + (Math.random() - 0.5) * 0.8), 'leaf', 2);
      }
    }

    if (slot.drifters) {
      const { geo, pos, seeds, zone } = slot.drifters;
      const n = seeds.length;
      const fPerpX = -fDir.y, fPerpZ = fDir.x;
      const tbPos = slot.tourBoat?.obj?.position;
      for (let i = 0; i < n; i++) {
        let x = pos[i * 3], z = pos[i * 3 + 2];
        const spd = (0.48 + (i % 5) * 0.14) * flowEff;
        x += (fDir.x * spd + fPerpX * Math.sin(t * 0.9 + seeds[i]) * 0.12) * dt;
        z += (fDir.y * spd + fPerpZ * Math.cos(t * 0.8 + seeds[i]) * 0.12) * dt;
        if (tbPos) {
          const bx = x - tbPos.x, bz = z - tbPos.z;
          const bd = Math.hypot(bx, bz);
          if (bd > 0.05 && bd < 2.4) {
            const push = (2.4 - bd) * 0.95 * dt;
            x += (bx / bd) * push;
            z += (bz / bd) * push;
          }
        }
        if (x > zone.maxX) x = zone.minX;
        if (x < zone.minX) x = zone.maxX;
        if (z > zone.maxZ) z = zone.minZ;
        if (z < zone.minZ) z = zone.maxZ;
        const th = sampleTerrainH(slot, x, z);
        pos[i * 3] = x;
        pos[i * 3 + 1] = th > 0.16 ? -2.0 : 0.038 + Math.sin(t * 2.2 + seeds[i]) * 0.008;
        pos[i * 3 + 2] = z;
      }
      geo.attributes.position.needsUpdate = true;
    }

    /* Smooth Y-axis billboard facing viewer for 2.5D Gongbi boatman (zero edge-on flattening, zero awkward tilting) */
    if (slot.tourBoat?.boatmanSprite && slot.tourBoat?.boatman) {
      const bmPos = new THREE.Vector3();
      slot.tourBoat.boatman.getWorldPosition(bmPos);
      const worldFaceYaw = Math.atan2(camEye.x - bmPos.x, camEye.z - bmPos.z);
      const localTarget = worldFaceYaw - slot.tourBoat.heading;
      const bmSp = slot.tourBoat.boatmanSprite;
      let dY = localTarget - bmSp.rotation.y;
      while (dY > Math.PI) dY -= Math.PI * 2;
      while (dY < -Math.PI) dY += Math.PI * 2;
      bmSp.rotation.y += dY * (1.0 - Math.exp(-12.0 * dt));
      bmSp.rotation.x = 0;
      bmSp.rotation.z = 0;
    }

    /* Grounded 2.5D Song literati: feet stay 100% locked flat on deck/stone; only waist-up bends, breathes & sways! */
    if (slot.figures && slot.figures.length) {
      const faceAlpha = 1.0 - Math.exp(-10.0 * dt);
      for (const fg of slot.figures) {
        let isStrollingNow = false;
        if (fg.stroll && fg.greetTimer <= 0) {
          const dCam = Math.hypot(fg.obj.position.x - camEye.x, fg.obj.position.z - camEye.z);
          if (dCam > 3.1) {
            if (fg.stroll.pause > 0) {
              fg.stroll.pause -= dt;
            } else {
              isStrollingNow = true;
              let nx = fg.obj.position.x + fg.stroll.dir * fg.stroll.speed * dt;
              if (nx >= fg.stroll.xMax) { nx = fg.stroll.xMax; fg.stroll.dir = -1; fg.stroll.pause = 2.8; }
              else if (nx <= fg.stroll.xMin) { nx = fg.stroll.xMin; fg.stroll.dir = 1; fg.stroll.pause = 2.8; }
              fg.obj.position.x = nx;
              /* Lock strolling feet smoothly to exact SongBridge analytical deck height (ZERO hopping off deck!) */
              const dxB = nx + 5.50, dzB = fg.stroll.z + 15.0;
              const lx = (dxB * Math.cos(-0.03) - dzB * Math.sin(-0.03)) / 0.45;
              let locZ = 1.85;
              if (Math.abs(lx) > 3.2) {
                const tt = clamp((Math.abs(lx) - 3.2) / (11.5 - 3.2), 0, 1);
                locZ = 1.85 + (0.72 - 1.85) * (tt * tt * (3.0 - 2.0 * tt));
              }
              fg.baseY = locZ * 0.45 - 0.102;
            }
          }
        }
        /* Keep root holder strictly level & grounded (stone pad + contact shadow + boots never tilt or lift!) */
        fg.obj.rotation.set(0, 0, 0);
        if (Number.isFinite(fg.baseY)) fg.obj.position.y = fg.baseY;

        /* Only rotate the inner cardPivot smoothly on Y to face the viewer */
        const rotTarget = fg.cardPivot || fg.obj;
        const targetYaw = fg.isSprite
          ? Math.atan2(camEye.x - fg.obj.position.x, camEye.z - fg.obj.position.z)
          : fg.baseRotY;
        let dY = targetYaw - rotTarget.rotation.y;
        while (dY > Math.PI) dY -= Math.PI * 2;
        while (dY < -Math.PI) dY += Math.PI * 2;
        rotTarget.rotation.y += dY * faceAlpha;

        const bSc = fg.baseScale || fg.obj.scale.x || 0.60;
        fg.obj.scale.set(bSc, bSc, bSc);
        const breath = Math.sin(t * 1.65 + fg.phase) * 0.55;
        const idleSway = Math.sin(t * 0.92 + fg.phase * 1.3) * 0.45;
        const stepBob = isStrollingNow ? Math.sin(t * 3.8 + fg.phase) * 0.35 : 0.0;

        if (fg.greetTimer > 0) {
          fg.greetTimer = Math.max(0, fg.greetTimer - dt);
          const p = 1.0 - fg.greetTimer / (fg.greetDur || 2.4);
          /* Smooth, dignified Northern Song waist bow (slow dip -> brief polite hold -> graceful rise) */
          const bowCurve = Math.pow(Math.sin(p * Math.PI), 1.25);
          if (fg.figAnim) {
            fg.figAnim.value.set(bowCurve, idleSway * 0.35, breath * 0.5, 0.0);
          }
          if (fg.greetRing && fg.ringMat) {
            const ringScale = 1.0 + p * 2.0;
            fg.greetRing.scale.set(ringScale, ringScale, 1.0);
            fg.ringMat.opacity = bowCurve * 0.46;
          }
          if (fg.cardMat?.uniforms?.uBaseColor) {
            const boost = 1.0 + bowCurve * 0.11;
            fg.cardMat.uniforms.uBaseColor.value.setRGB(boost, boost * 0.99, boost * 0.95);
          }
        } else {
          if (fg.figAnim) {
            fg.figAnim.value.x = lerp(fg.figAnim.value.x, 0.0, Math.min(1, dt * 8.0));
            fg.figAnim.value.y = lerp(fg.figAnim.value.y, idleSway, Math.min(1, dt * 6.0));
            fg.figAnim.value.z = breath;
            fg.figAnim.value.w = lerp(fg.figAnim.value.w, stepBob, Math.min(1, dt * 8.0));
          }
          if (fg.ringMat && fg.ringMat.opacity > 0.004) {
            fg.ringMat.opacity = lerp(fg.ringMat.opacity, 0, Math.min(1, dt * 6.0));
          }
          if (fg.cardMat?.uniforms?.uBaseColor) {
            fg.cardMat.uniforms.uBaseColor.value.setRGB(1.0, 1.0, 1.0);
          }
        }
      }
    }

    /* Warm golden riverside fireflies drifting lazily at dusk & moonlit night */
    if (slot.fireflies) {
      const ff = slot.fireflies;
      const nightGlow = clamp((curMoodColors.lantern - 0.55) / 1.45, 0.0, 1.0);
      ff.mat.opacity = nightGlow * (0.58 + 0.22 * Math.sin(t * 2.1));
      if (nightGlow > 0.02) {
        const n = ff.seeds.length;
        for (let i = 0; i < n; i++) {
          const sd = ff.seeds[i];
          ff.pos[i * 3] = ff.base[i * 3] + Math.sin(t * 0.52 + sd) * 0.85;
          ff.pos[i * 3 + 1] = ff.base[i * 3 + 1] + Math.sin(t * 1.15 + sd * 1.7) * 0.34;
          ff.pos[i * 3 + 2] = ff.base[i * 3 + 2] + Math.cos(t * 0.46 + sd * 1.3) * 0.72;
        }
        ff.geo.attributes.position.needsUpdate = true;
      }
    }

    /* Rising gorge mist spray at West Cliff Waterfall */
    if (slot.wfMist) {
      const wm = slot.wfMist;
      const ox = wm.origin[0], oy = wm.origin[1], oz = wm.origin[2];
      const n = wm.seeds.length;
      for (let i = 0; i < n; i++) {
        const u = (wm.seeds[i] + t * 0.28 * (0.7 + 0.3 * flowEff)) % 1.0;
        const ang = wm.seeds[i] * 28.0 + t * 0.6;
        const rad = 0.25 + u * 0.95;
        wm.pos[i * 3] = ox + Math.cos(ang) * rad;
        wm.pos[i * 3 + 1] = oy + u * 1.45;
        wm.pos[i * 3 + 2] = oz + Math.sin(ang) * rad * 0.7;
      }
      wm.geo.attributes.position.needsUpdate = true;
      const eyeDistance = camera.position.distanceTo(slot.terrainMat.uniforms.uProjEye.value);
      wm.opacity.value = 0.03 + 0.97 * THREE.MathUtils.smoothstep(eyeDistance, 0, 14);
      wm.mat.opacity = clamp(0.26 + 0.12 * curMoodColors.mist, 0.16, 0.46) * wm.opacity.value;
    }

    /* Gentle curling chimney smoke from LeftVillage & ValleyManor */
    if (slot.villageSmoke) {
      const vs = slot.villageSmoke;
      const n = vs.phase.length;
      for (let i = 0; i < n; i++) {
        const u = (vs.phase[i] + t * 0.085) % 1.0;
        const ch = vs.chimneys[vs.home[i]];
        vs.pos[i * 3] = ch[0] + u * 1.65 * windMul + Math.sin(t * 0.9 + i * 1.7) * 0.18 * u;
        vs.pos[i * 3 + 1] = ch[1] + u * 2.35;
        vs.pos[i * 3 + 2] = ch[2] + u * 0.95 * windMul + Math.cos(t * 0.8 + i * 1.3) * 0.14 * u;
      }
      vs.geo.attributes.position.needsUpdate = true;
      vs.mat.opacity = clamp(0.18 * clamp(curMoodColors.paintGrade.x, 0.4, 1.0), 0.08, 0.24);
    }

    /* Daytime sunlit willow catkins / silk motes (fade out smoothly at night as fireflies awaken) */
    if (slot.willowCatkins) {
      const wc = slot.willowCatkins;
      const dayMask = clamp(1.0 - (curMoodColors.lantern - 0.35) / 1.1, 0.0, 1.0) * (atmo.weather === 'rain' ? 0.15 : 1.0);
      wc.mat.opacity = dayMask * 0.42;
      if (dayMask > 0.03) {
        const n = wc.seeds.length;
        for (let i = 0; i < n; i++) {
          const sd = wc.seeds[i];
          wc.pos[i * 3] = wc.base[i * 3] + Math.sin(t * 0.38 * windMul + sd) * 1.15;
          wc.pos[i * 3 + 1] = wc.base[i * 3 + 1] + Math.sin(t * 0.72 + sd * 1.9) * 0.42;
          wc.pos[i * 3 + 2] = wc.base[i * 3 + 2] + Math.cos(t * 0.34 * windMul + sd * 1.4) * 0.95;
        }
        wc.geo.attributes.position.needsUpdate = true;
      }
    }

    stepBurstParticles(dt, windMul);

    /* B3: Dignified Song Red-Crowned Cranes with real-time mountain peak avoidance across ALL 3 paintings! */
    for (const brd of craneFleet.birds) {
      if (brd.swoop > 0) brd.swoop = Math.max(0, brd.swoop - dt * 0.45);
      const effSpd = brd.speed * (1.0 + brd.swoop * 0.85);
      const ang = t * effSpd + brd.phase;
      const nx = brd.cx + Math.cos(ang) * brd.rx;
      const nz = brd.cz + Math.sin(ang * 2.0) * brd.rz * 0.55;
      const dx = -Math.sin(ang) * brd.rx * effSpd;
      const dz = Math.cos(ang * 2.0) * 2.0 * brd.rz * 0.55 * effSpd;
      const spdXZ = Math.hypot(dx, dz) + 0.05;
      /* Look ahead 2.5m along flight vector so cranes gracefully thermal-climb BEFORE reaching mountain ridges! */
      const laX = nx + (dx / spdXZ) * 2.5, laZ = nz + (dz / spdXZ) * 2.5;
      const ridgeH = Math.max(sampleAvianObstacleH(nx, nz, 1.35), sampleAvianObstacleH(laX, laZ, 1.35));
      const minSafeY = ridgeH + 2.6;

      const glideCycle = Math.sin(t * 0.42 + brd.phase * 1.7);
      const needClimb = Number.isFinite(brd.curY) && minSafeY > brd.curY + 0.35;
      const flapGain = Math.min(1.0, smoothstep((glideCycle + 0.15) / 0.75) + brd.swoop * 0.85 + (needClimb ? 0.55 : 0.0));
      brd.wingPh = (brd.wingPh || 0) + dt * (3.6 + brd.swoop * 3.0 + (needClimb ? 1.1 : 0.0));
      const asym = Math.sin(brd.wingPh) + 0.24 * Math.sin(brd.wingPh * 2.0 - 0.45);
      const flap = asym * (0.07 + 0.36 * flapGain) - (1.0 - flapGain) * 0.11;
      const lift = asym * 0.065 * flapGain - Math.sin(brd.swoop * Math.PI) * 1.15;
      const baseNy = brd.cy + Math.sin(ang * 1.3) * 0.75 + lift + (currentTheme === 2 ? 12.0 : 0);
      const targetNy = Math.max(baseNy, minSafeY);
      brd.curY = Number.isFinite(brd.curY) ? lerp(brd.curY, targetNy, Math.min(1, dt * (targetNy > brd.curY ? 4.2 : 1.6))) : targetNy;
      const ny = Math.max(brd.curY, ridgeH + 1.85);
      const dy = Number.isFinite(brd.prevY) && dt > 1e-4 ? (ny - brd.prevY) / dt : 0;
      brd.prevY = ny;

      const yaw = Math.atan2(dx, dz);
      let dYaw = yaw - (brd.prevYaw ?? yaw);
      while (dYaw > Math.PI) dYaw -= Math.PI * 2;
      while (dYaw < -Math.PI) dYaw += Math.PI * 2;
      brd.prevYaw = yaw;
      const yawRate = dt > 1e-4 ? dYaw / dt : 0;
      brd.bank = lerp(brd.bank || 0, clamp(-yawRate * 0.92 - brd.swoop * 0.18, -0.40, 0.40), Math.min(1, dt * 4.2));
      brd.pitch = lerp(brd.pitch || 0, clamp(-Math.atan2(dy, spdXZ) * 0.65, -0.26, 0.24), Math.min(1, dt * 4.2));
      brd.mesh.rotation.order = 'YXZ';
      brd.mesh.position.set(nx, ny, nz);
      brd.mesh.rotation.set(brd.pitch, yaw, brd.bank);
      if (brd.leftWing) {
        brd.leftWing.rotation.z = flap;
        brd.leftWing.rotation.x = -Math.cos(brd.wingPh) * 0.08 * flapGain;
      }
      if (brd.rightWing) {
        brd.rightWing.rotation.z = -flap;
        brd.rightWing.rotation.x = -Math.cos(brd.wingPh) * 0.08 * flapGain;
      }
    }
  }

  function isUnderBridgeDeck(x, z) {
    const cR = Math.cos(-0.03), sR = Math.sin(-0.03);
    const lx = ((x + 5.50) * cR - (z + 15.0) * sR) / 0.45;
    const lz = ((x + 5.50) * sR + (z + 15.0) * cR) / 0.45;
    if (Math.abs(lx) <= 1.35 && Math.abs(lz) <= 2.55) return true;
    if (Math.abs(lx) <= 11.4 && Math.abs(lz) <= 1.25) return true;
    return false;
  }
  function isOpenKoiWater(slot, x, z, minDepth = -0.20) {
    if (!slot) return false;
    if (x < -36 || x > 22 || z < -46 || z > 10) return false;
    if (sampleTerrainH(slot, x, z) >= minDepth) return false;
    if (slot.cfg.id === 0 && isUnderBridgeDeck(x, z)) return false;
    if (slot.cfg.id === 0 && Math.hypot(x + 27.15, z + 10.65) < 1.05) return false;
    return true;
  }
  function hasClearWaterPath(slot, x0, z0, x1, z1) {
    const dist = Math.hypot(x1 - x0, z1 - z0);
    const steps = Math.max(3, Math.ceil(dist / 0.65));
    for (let i = 1; i < steps; i++) {
      const f = i / steps;
      if (sampleTerrainH(slot, x0 + (x1 - x0) * f, z0 + (z1 - z0) * f) > -0.10) return false;
    }
    return true;
  }
  function findKoiFeedSpot(slot) {
    if (!slot || slot.cfg.id !== 0 || !slot.koiBait || !slot.koiSchool) {
      return { ok: false, reason: 'unsupported' };
    }
    if (mode === 'cinema') return { ok: false, reason: 'cinema' };

    let ox, oz, oy, fx, fz, minReach, maxReach;
    if (mode === 'boat' && slot.tourBoat) {
      ox = slot.tourBoat.obj.position.x;
      oz = slot.tourBoat.obj.position.z;
      oy = 0.25;
      const lx = camTarget.x - camEye.x, lz = camTarget.z - camEye.z;
      const lLen = Math.hypot(lx, lz);
      if (lLen > 1e-3) { fx = lx / lLen; fz = lz / lLen; }
      else { fx = Math.sin(slot.tourBoat.heading); fz = Math.cos(slot.tourBoat.heading); }
      minReach = 1.45;
      maxReach = 3.6;
    } else if (mode === 'walk') {
      ox = walk.x;
      oz = walk.z;
      oy = walk.y;
      fx = Math.sin(walk.curYaw);
      fz = Math.cos(walk.curYaw);
      if (oy > 2.15) return { ok: false, reason: 'too_high' };
      minReach = walk.surface === 'bridge' ? 1.35 : 1.05;
      maxReach = walk.surface === 'bridge' ? 3.8 : 4.2;
    } else {
      ox = camEye.x;
      oz = camEye.z;
      oy = camEye.y;
      if (oy > 3.6) return { ok: false, reason: 'too_high' };
      const lx = camTarget.x - camEye.x, lz = camTarget.z - camEye.z;
      const lLen = Math.hypot(lx, lz);
      if (lLen > 1e-3) { fx = lx / lLen; fz = lz / lLen; }
      else { fx = 0; fz = -1; }
      minReach = 1.4;
      maxReach = 4.6;
    }

    const baseAng = Math.atan2(fx, fz);
    const angleOffsets = [0, 0.26, -0.26, 0.56, -0.56, 0.92, -0.92, 1.32, -1.32, 1.75, -1.75, 2.25, -2.25];
    const distSteps = [minReach + 0.35, minReach + 1.05, minReach + 1.85, maxReach];
    for (const dAng of angleOffsets) {
      const a = baseAng + dAng;
      const dx = Math.sin(a), dz = Math.cos(a);
      for (const dist of distSteps) {
        if (dist > maxReach) continue;
        const tx = ox + dx * dist;
        const tz = oz + dz * dist;
        if (!isOpenKoiWater(slot, tx, tz, -0.22)) continue;
        const midH = sampleTerrainH(slot, (ox + tx) * 0.5, (oz + tz) * 0.5);
        if (midH > oy + 0.85) continue;
        if (mode === 'boat' && slot.tourBoat && Math.hypot(tx - ox, tz - oz) < 1.35) continue;
        const spotName = mode === 'boat' ? '舟舷碧波'
          : (mode === 'walk' && Math.hypot(ox + 27.15, oz + 10.65) < 2.2) ? '水榭临波'
          : mode === 'walk' && walk.surface === 'bridge' ? '长桥栏外'
          : mode === 'walk' && walk.surface === 'pier' ? '柳岸渡口'
          : '岸边浅湾';
        return { ok: true, x: tx, z: tz, spotName };
      }
    }
    return { ok: false, reason: 'far_from_water' };
  }

  function emitCameraState() {
    const cfg = THEME_CONFIGS[currentTheme];
    const slot = themeSlots[currentTheme];
    const sites = (typeof FIELD_GUIDES !== 'undefined' && FIELD_GUIDES[currentTheme]?.sites) || [];
    const pins = sites.map((s) => {
      const v = new THREE.Vector3(s.xyz[0], (s.relative || 2.0) + 0.8, s.xyz[2]);
      const dist = camEye.distanceTo(v);
      v.project(camera);
      if (v.z > 1 || v.z < -1) return null;
      return [(v.x * 0.5 + 0.5), (-v.y * 0.5 + 0.5), dist];
    });
    const fwd = camTarget.clone().sub(camEye);
    const heading = Math.atan2(fwd.x, -fwd.z);
    const wf = cfg.waterfallPos;
    const distWF = wf ? camEye.distanceTo(new THREE.Vector3(...wf)) : 999;
    const pk = cfg.peakPos;
    const distPeak = pk ? camEye.distanceTo(new THREE.Vector3(...pk)) : 30;

    let interactPrompt = hoverPrompt;
    let boatPrompt = null;
    const tb = slot.tourBoat;
    if (tb && mode !== 'boat') {
      const bd = Math.hypot(tb.obj.position.x - camEye.x, tb.obj.position.z - camEye.z);
      if (mode === 'walk' && bd <= 11.5) {
        const anchor = new THREE.Vector3(tb.obj.position.x, tb.obj.position.y + 0.42, tb.obj.position.z);
        anchor.project(camera);
        if (anchor.z >= -1 && anchor.z <= 1) {
          const sx = anchor.x * 0.5 + 0.5;
          const sy = -anchor.y * 0.5 + 0.5;
          if (sx > 0.03 && sx < 0.97 && sy > 0.08 && sy < 0.88) {
            const cx = clamp(sx, 0.11, 0.89);
            const cy = clamp(sy, 0.12, 0.84);
            boatPrompt = bd <= 3.15
              ? { state: 'ready', x: cx, y: cy, key: 'E', title: '登舟入画', sub: tb.dockName || '岸边渡口', dist: bd }
              : { state: 'nearby', x: cx, y: cy, title: tb.nearbyLabel || '岸边泊舟', dist: bd };
          }
        }
        if (interactPrompt?.kind === 'boat') interactPrompt = null;
      } else if (mode === 'free' && bd < 10.0 && hoverPrompt?.kind === 'boat') {
        interactPrompt = { kind: 'boat', key: 'E', label: '登舟入画 · ' + tb.name };
      }
    } else if (tb && mode === 'boat') {
      interactPrompt = { kind: 'disembark', key: 'E', label: tb.disembarkLabel || '归岸泊舟 · 登岸漫步' };
    }

    /* When walking close to any Song scholar, prioritize [E] 问礼叙诗 unless moored boat is ready and closer */
    if (mode === 'walk' && slot.figures?.length) {
      let bestFg = null, bestFi = -1, bestFd = 2.15;
      slot.figures.forEach((fg, idx) => {
        const fd = Math.hypot(fg.obj.position.x - camEye.x, fg.obj.position.z - camEye.z);
        if (fd < bestFd) { bestFd = fd; bestFg = fg; bestFi = idx; }
      });
      const boatIsCloserReady = boatPrompt?.state === 'ready' && (boatPrompt.dist <= bestFd + 0.55);
      if (bestFg && !boatIsCloserReady) {
        const headH = (bestFg.obj.scale?.y || 0.45) * 1.18;
        const anchor = new THREE.Vector3(bestFg.obj.position.x, bestFg.obj.position.y + headH, bestFg.obj.position.z);
        anchor.project(camera);
        if (anchor.z >= -1 && anchor.z <= 1) {
          const sx = anchor.x * 0.5 + 0.5;
          const sy = -anchor.y * 0.5 + 0.5;
          if (sx > 0.03 && sx < 0.97 && sy > 0.08 && sy < 0.88) {
            boatPrompt = {
              state: 'ready',
              kind: 'figure',
              figureIndex: bestFi,
              x: clamp(sx, 0.11, 0.89),
              y: clamp(sy, 0.12, 0.84),
              key: 'E',
              title: '攀谈赏画',
              sub: bestFg.label || '画中高士',
              dist: bestFd
            };
            if (interactPrompt?.kind === 'figure') interactPrompt = null;
          }
        }
      }
    }

    /* N3: Pavilion "凭栏小坐" seat prompt when walking inside bridge pavilion north balcony or west water pavilion */
    if (mode === 'walk' && !boatPrompt) {
      if (walk.seated) {
        interactPrompt = { kind: 'stand', key: 'E', label: `起身漫步 · ${walk.seatName || '凭栏小坐'}` };
      } else {
        for (const [si, st] of seats[currentTheme].entries()) {
          const sd = Math.hypot(st.x - camEye.x, st.z - camEye.z);
          if (sd <= st.radius) {
            const anchor = new THREE.Vector3(st.x, (st.y ?? walk.y) + 0.52, st.z);
            anchor.project(camera);
            if (anchor.z >= -1 && anchor.z <= 1) {
              const sx = anchor.x * 0.5 + 0.5, sy = -anchor.y * 0.5 + 0.5;
              if (sx > 0.05 && sx < 0.95 && sy > 0.08 && sy < 0.88) {
                boatPrompt = {
                  state: 'ready', kind: 'sit', seatIndex: si,
                  x: clamp(sx, 0.12, 0.88), y: clamp(sy, 0.14, 0.84),
                  key: 'E', title: '凭栏小坐', sub: st.name, dist: sd
                };
              }
            }
            break;
          }
        }
      }
    }

    if (boatPrompt?.state === 'ready') {
      activePromptAction = boatPrompt.kind === 'figure'
        ? { kind: 'figure', figureIndex: boatPrompt.figureIndex }
        : boatPrompt.kind === 'sit'
          ? { kind: 'sit', seatIndex: boatPrompt.seatIndex }
          : { kind: 'boat' };
    } else if (interactPrompt?.kind === 'boat') {
      activePromptAction = { kind: 'boat' };
    } else {
      activePromptAction = null;
    }

    const curStopInfo = tb ? getTourStopForT(tb, tb.t) : { idx: -1, stop: null };
    const curStop = curStopInfo.stop;
    const fwdN = fwd.lengthSq() > 1e-6 ? fwd.clone().normalize() : new THREE.Vector3(0, 0, -1);
    const rightN = new THREE.Vector3().crossVectors(fwdN, new THREE.Vector3(0, 1, 0));
    if (rightN.lengthSq() > 1e-6) rightN.normalize(); else rightN.set(1, 0, 0);
    /* Acoustic shelter occlusion: under barge canopy, central cruciform bridge pavilion, or west water pavilion */
    let shelterAmt = 0.0;
    let onBridge = false;
    if (mode === 'boat') {
      shelterAmt = boatCtrl.camMode === 'first' ? 0.92 : 0.25;
    } else if (mode === 'walk' && currentTheme === 0) {
      onBridge = walk.surface === 'bridge';
      const dxB = walk.x + 5.50, dzB = walk.z + 15.0;
      const inBridgePav = Math.abs(dxB) <= 1.25 && Math.abs(dzB) <= 1.35 && walk.y <= 1.35;
      const inWaterPav = Math.hypot(walk.x + 27.15, walk.z + 10.65) <= 1.35 && walk.y <= 1.05;
      if (inBridgePav || inWaterPav) shelterAmt = 1.0;
    }
    const treasurePins = treasures[currentTheme].map((tr) => {
          const v = new THREE.Vector3(...tr.xyz);
          const dist = camEye.distanceTo(v);
          v.project(camera);
          if (v.z > 1 || v.z < -1) return null;
          return [v.x * 0.5 + 0.5, -v.y * 0.5 + 0.5, dist];
        });
    callbacks.onCamera?.({
      theme: currentTheme,
      mode, site: activeSite, running: guideRunning, exploded,
      eye: [camEye.x, camEye.y, camEye.z],
      target: [camTarget.x, camTarget.y, camTarget.z],
      forward: [fwdN.x, fwdN.y, fwdN.z],
      camRight: [rightN.x, rightN.y, rightN.z],
      heading, uv: worldToUV(camEye.x, camEye.z, camEye.y), pins, treasurePins,
      walkState: mode === 'walk' ? { grounded: walk.grounded, surface: walk.surface, vy: walk.vy, jumpsLeft: walk.jumpsLeft, locked: walk.pointerLocked, seated: walk.seated, seatName: walk.seatName } : null,
      boatState: mode === 'boat' && tb ? { name: tb.name, running: boatCtrl.running, freeHelm: boatCtrl.freeHelm, camMode: boatCtrl.camMode, stopIdx: curStopInfo.idx, stopCount: tb.stops?.length || 0, stopName: boatCtrl.freeHelm ? '自由掌舵' : (curStop?.name || '水路巡游'), speed: tb.speedWorld, speedMul: boatCtrl.speedMul, flowSpeed: envState.flowSpeed, progress: tb.t } : null,
      envState: { flowSpeed: envState.flowSpeed, windStrength: envState.windStrength, lanternsOn: curMoodColors.lantern > 0.9 },
      interactPrompt,
      boatPrompt,
      canFeedKoi: currentTheme === 0 ? findKoiFeedSpot(slot).ok : false,
      shelterAmt,
      onBridge,
      flowSpeed: envState.flowSpeed,
      windStrength: envState.windStrength,
      boatSpeed: mode === 'boat' && tb ? tb.speedWorld : 0,
      fps: curFps,
      loaded: Boolean(slot.loaded),
      waterfallPos: wf,
      distanceToWater: Math.max(0, camEye.y), distanceToPeak: distPeak, distanceToWaterfall: distWF
    });
  }

  const reflTargetTmp = new THREE.Vector3();
  const lastReflEye = new THREE.Vector3(999, 999, 999);
  const lastReflTgt = new THREE.Vector3(999, 999, 999);
  let frameIdx = 0;

  /* 2A + G2: Real-Time Near-Shore Directional Sun Shadow Pass with Alpha-Cutout Dappled Leaf Shadows! */
  const foliageShadowMatCache = new WeakMap();
  function getAlphaShadowMat(tex) {
    if (!tex) return sunShadowMat;
    if (foliageShadowMatCache.has(tex)) return foliageShadowMatCache.get(tex);
    const m = new THREE.ShaderMaterial({
      vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: /* glsl */`
        varying vec2 vUv;
        uniform sampler2D uMap;
        void main() {
          if (texture2D(uMap, vUv).a < 0.28) discard;
          float d = clamp(gl_FragCoord.z, 0.0, 1.0);
          vec4 enc = fract(vec4(1.0, 255.0, 65025.0, 16581375.0) * d);
          enc -= enc.yzww * vec4(1.0/255.0, 1.0/255.0, 1.0/255.0, 0.0);
          gl_FragColor = enc;
        }
      `,
      uniforms: { uMap: { value: tex } },
      side: THREE.DoubleSide
    });
    foliageShadowMatCache.set(tex, m);
    return m;
  }

  function renderSunShadow(force = false) {
    const canShadow = currentTheme === 0 && qualityMode !== 'eco' && blueprintAmt < 0.5 && shared.uSunDir.value.y > 0.14;
    shared.uHasSunShadow.value = canShadow ? 1.0 : 0.0;
    if (!canShadow) return;
    if (!force && (frameIdx % 2 !== 0)) return;
    const slot = themeSlots[currentTheme];
    if (!slot || !slot.loaded) return;

    sunShadowCam.position.copy(sunShadowCenter).addScaledVector(shared.uSunDir.value, 36.0);
    sunShadowCam.lookAt(sunShadowCenter);
    sunShadowCam.updateMatrixWorld(true);
    shared.uSunShadowMatrix.value.multiplyMatrices(sunShadowCam.projectionMatrix, sunShadowCam.matrixWorldInverse);

    /* Unbind sunShadowRT.texture from shared uniform while sunShadowRT is the active framebuffer (prevents WebGL feedback loop!) */
    shared.uSunShadowMap.value = defaultHeightTex;

    const prevOverride = scene.overrideMaterial;
    const folMeshes = slot.foliageShadowMeshes || [];
    const folSet = new Set(folMeshes);
    const hideList = [waterMesh, skyMesh, weatherPoints, burstPoints, craneFleet.group,
      slot.cloudGroup, slot.glowGroup, slot.sunbeams?.group, slot.koiSchool?.group, slot.riverLanterns?.group,
      ...(slot.groundShadows || []), ...(slot.figures || []).map((f) => f.obj), ...folMeshes];
    const prevVis = hideList.map((o) => (o ? o.visible : false));
    hideList.forEach((o) => { if (o) o.visible = false; });

    scene.overrideMaterial = sunShadowMat;
    const prevRT = renderer.getRenderTarget();
    const prevClearCol = renderer.getClearColor(_clearColTmp);
    const prevClearAlpha = renderer.getClearAlpha();
    renderer.setRenderTarget(sunShadowRT);
    renderer.setClearColor(0xffffff, 1);
    renderer.clear();
    renderer.render(scene, sunShadowCam);
    scene.overrideMaterial = prevOverride;

    /* G2: Second lightweight pass for alpha-cutout foliage (dappled leafy willow/pine shadows, zero non-foliage draws!) */
    if (folMeshes.length) {
      const prevAutoClear = renderer.autoClear;
      renderer.autoClear = false;
      const savedMats = [];
      const opaqueHidden = [];
      slot.root.traverse((o) => {
        if (o.isMesh && o.visible && !folSet.has(o)) {
          opaqueHidden.push(o);
          o.visible = false;
        }
      });
      folMeshes.forEach((fm) => {
        fm.visible = true;
        savedMats.push(fm.material);
        const mapTex = Array.isArray(fm.material) ? fm.material[0]?.uniforms?.uMap?.value : fm.material?.uniforms?.uMap?.value;
        fm.material = getAlphaShadowMat(mapTex);
      });
      renderer.render(scene, sunShadowCam);
      folMeshes.forEach((fm, idx) => { fm.material = savedMats[idx]; });
      opaqueHidden.forEach((o) => { o.visible = true; });
      renderer.autoClear = prevAutoClear;
    }

    renderer.setClearColor(prevClearCol, prevClearAlpha);
    renderer.setRenderTarget(prevRT);
    hideList.forEach((o, i) => { if (o) o.visible = prevVis[i]; });
    shared.uSunShadowMap.value = sunShadowRT.texture;
  }

  /* 4A: Adaptive Planar Reflection Throttle (skips redundant odd frames when camera is still or in standard mode) */
  function renderPlanarReflection(force = false) {
    const canRefl = planarReflEnabled && camera.position.y > 0.08 && blueprintAmt < 0.85;
    waterUniforms.uHasPlanarRefl.value = canRefl ? 1.0 : 0.0;
    if (!canRefl) return;
    const camMoved = lastReflEye.distanceToSquared(camera.position) + lastReflTgt.distanceToSquared(camTarget);
    if (!force && (frameIdx % 2 !== 0) && (qualityMode === 'standard' || camMoved < 0.00015)) return;
    lastReflEye.copy(camera.position);
    lastReflTgt.copy(camTarget);

    reflectCamera.fov = camera.fov;
    reflectCamera.aspect = camera.aspect;
    reflectCamera.near = camera.near;
    reflectCamera.far = camera.far;
    reflectCamera.updateProjectionMatrix();
    reflectCamera.position.set(camera.position.x, -camera.position.y, camera.position.z);
    reflTargetTmp.set(camTarget.x, -camTarget.y, camTarget.z);
    reflectCamera.up.set(-camera.up.x, camera.up.y, -camera.up.z);
    reflectCamera.lookAt(reflTargetTmp);
    skyMesh.position.copy(reflectCamera.position);
    waterMesh.visible = false;
    const slot = themeSlots[currentTheme];
    const koiGrp = slot?.koiSchool?.group;
    const prevKoiVis = koiGrp ? koiGrp.visible : false;
    if (koiGrp) koiGrp.visible = false;
    shared.uClipBelowWater.value = 1.0;
    const prevRT = renderer.getRenderTarget();
    renderer.setRenderTarget(reflectRT);
    renderer.clear();
    renderer.render(scene, reflectCamera);
    renderer.setRenderTarget(prevRT);
    shared.uClipBelowWater.value = 0.0;
    waterMesh.visible = true;
    if (koiGrp) koiGrp.visible = prevKoiVis;
    skyMesh.position.copy(camera.position);
  }

  function frame(now) {
    if (!active) return;
    /* S2: Zero-burn background tab sleep — skip rendering while tab is hidden */
    if (document.hidden) {
      lastNow = 0;
      rafId = requestAnimationFrame(frame);
      return;
    }
    frameIdx++;
    const dt = lastNow ? Math.min(0.14, (now - lastNow) / 1000) : 0.016;
    lastNow = now;
    fpsCount++;
    fpsAccum += dt;
    if (fpsAccum >= 0.45) {
      curFps = Math.round(fpsCount / fpsAccum);
      fpsCount = 0;
      fpsAccum = 0;
    }
    shared.uTime.value += dt;
    stepAtmosphere(dt);
    stepCamera(dt);
    stepLivingActors(shared.uTime.value, dt);
    renderSunShadow(false);
    renderPlanarReflection(false);
    renderSceneToScreen();
    emitCameraState();
    rafId = requestAnimationFrame(frame);
  }

  applyThemeImmediate(0);
  snapAtmosphereImmediate();
  resize();

  function cleanupActiveRig(reMoorBoat = true) {
    if (document.pointerLockElement === canvas) {
      try { document.exitPointerLock(); } catch {}
    }
    walk.pointerLocked = false;
    if (mode === 'boat') {
      const slot = themeSlots[currentTheme];
      const tb = slot?.tourBoat;
      boatCtrl.returnToWalk = false;
      if (reMoorBoat && tb?.dockAtStart) {
        tb.moored = true;
        tb.t = 0.0;
        tb.launchEase = 0.0;
        tb.speedWorld = 0.0;
        tb.heading = tb.dockHeading;
        tb.obj.position.set(tb.dockPos.x, -0.02, tb.dockPos.z);
        tb.obj.rotation.set(0, tb.dockHeading, 0);
        waterUniforms.uBoatWake.value.set(tb.dockPos.x, tb.dockPos.z, tb.dockHeading, 0.0);
      } else {
        waterUniforms.uBoatWake.value.w = 0.0;
      }
      callbacks.onBoatEvent?.('exit', { name: tb?.name || '游览画舫', docked: Boolean(reMoorBoat && tb?.dockAtStart) });
    }
  }

  return {
    select(i) {
      cleanupActiveRig(true);
      applyThemeImmediate(i);
      const cfg = THEME_CONFIGS[currentTheme];
      camEye.set(...cfg.defaultEye); camTarget.set(...cfg.defaultTarget); camFov = cfg.defaultFov || 44;
      mode = 'free'; activeSite = -1; guideRunning = false; exploded = false; blueprintAmt = 0; fly = null;
      dayCycleOn = false; manualTimeOfDay = null; liveDofAmt = 0;
      camBlend.active = false; freeVel.set(0, 0, 0);
      if (typeof WORKS !== 'undefined' && WORKS[currentTheme]?.defaultAtmosphere) atmo = { ...WORKS[currentTheme].defaultAtmosphere, season: 'spring' };
      shared.uSeasonAutumn.value = 0.0;
      snapAtmosphereImmediate();
    },
    enter() {
      resize(); ensureThemeLoaded(currentTheme);
      const cfg = THEME_CONFIGS[currentTheme];
      mode = 'free'; activeSite = -1; guideRunning = false; exploded = false; fly = null;
      dayCycleOn = false; manualTimeOfDay = null; liveDofAmt = 0;
      atmo.season = 'spring'; shared.uSeasonAutumn.value = 0.0;
      camBlend.active = false; freeVel.set(0, 0, 0);
      if (currentTheme === 0) {
        /* 3A: Ceremonial scroll-unrolling swoop from cloud-level down to classic front scroll vantage */
        camEye.set(-14.5, 16.2, 29.5);
        camTarget.set(-2.0, 5.4, -15.0);
        camFov = 48;
        startFlyTo(cfg.defaultEye, cfg.defaultTarget, cfg.defaultFov || 42, 2.2);
      } else {
        camEye.set(...cfg.defaultEye); camTarget.set(...cfg.defaultTarget); camFov = cfg.defaultFov || 44;
      }
      snapAtmosphereImmediate();
      if (!active) { active = true; lastNow = 0; rafId = requestAnimationFrame(frame); }
    },
    exit() {
      if (mode === 'boat') exitBoatMode(false);
      else cleanupActiveRig(false);
      dayCycleOn = false; manualTimeOfDay = null; liveDofAmt = 0;
      atmo.season = 'spring'; shared.uSeasonAutumn.value = 0.0;
      hoverPrompt = null;
      waterUniforms.uBoatWake.value.w = 0;
      active = false; guideRunning = false; cancelAnimationFrame(rafId);
    },
    inspect(siteIdx) {
      const sites = (typeof FIELD_GUIDES !== 'undefined' && FIELD_GUIDES[currentTheme]?.sites) || [];
      const s = sites[siteIdx];
      if (!s) return;
      cleanupActiveRig(true);
      mode = 'site'; activeSite = siteIdx; guideRunning = false;
      const targetPt = [s.xyz[0], (s.relative || 2.0), s.xyz[2]];
      const eyeOffset = s.eye || [4.5, 2.2, 7.0];
      const eyePt = [targetPt[0] + eyeOffset[0], Math.max(1.0, targetPt[1] + eyeOffset[1]), targetPt[2] + eyeOffset[2]];
      orbitCenter.set(...targetPt);
      const diff = new THREE.Vector3(...eyePt).sub(orbitCenter);
      orbitDist = diff.length();
      orbitYaw = Math.atan2(diff.x, diff.z);
      orbitPitch = Math.asin(clamp(diff.y / Math.max(0.1, orbitDist), -0.8, 0.95));
      startFlyTo(eyePt, targetPt, 44, 1.2);
    },
    setSanYuan(kind) {
      const w = typeof WORKS !== 'undefined' ? WORKS[currentTheme] : null;
      const preset = w && w.sanyuan && w.sanyuan[kind];
      if (!preset) return;
      cleanupActiveRig(true);
      mode = 'free'; activeSite = -1; guideRunning = false;
      startFlyTo(preset.eye, preset.target, preset.fov ? clamp(preset.fov * 84, 38, 58) : 44, 1.3);
    },
    setAtmosphere(patch) { atmo = { ...atmo, ...patch }; },
    guide() { cleanupActiveRig(true); mode = 'guide'; activeSite = -1; guideRunning = true; fly = null; callbacks.onTravel?.(guideProgress, true); },
    toggle() {
      if (mode !== 'guide') { cleanupActiveRig(true); mode = 'guide'; activeSite = -1; guideRunning = true; fly = null; }
      else guideRunning = !guideRunning;
      callbacks.onTravel?.(guideProgress, guideRunning);
    },
    seek(p) {
      cleanupActiveRig(true);
      mode = 'guide'; guideRunning = false; guideProgress = clamp(p, 0, 1);
      const sample = sampleGuideSpline(guideProgress);
      camEye.copy(sample.eye); camTarget.copy(sample.target);
      callbacks.onTravel?.(guideProgress, false);
    },
    free() {
      if (mode === 'boat') exitBoatMode(false, true);
      else exitWalkMode();
      activeSite = -1; guideRunning = false; fly = null;
    },
    enterWalk(pos = null) {
      if (mode === 'boat') exitBoatMode(false);
      enterWalkMode(pos);
    },
    exitWalk() { exitWalkMode(); },
    toggleWalk() {
      if (mode === 'walk') exitWalkMode();
      else { if (mode === 'boat') exitBoatMode(false); enterWalkMode(); }
    },
    isWalking() { return mode === 'walk'; },
    enterBoat() { return enterBoatMode(); },
    exitBoat() { exitBoatMode(false); },
    toggleBoat() { if (mode === 'boat') { exitBoatMode(false); return false; } return enterBoatMode(); },
    toggleBoatPause() {
      if (mode !== 'boat') return false;
      boatCtrl.running = !boatCtrl.running;
      return boatCtrl.running;
    },
    toggleBoatHelm() {
      if (mode !== 'boat') return false;
      boatCtrl.freeHelm = !boatCtrl.freeHelm;
      boatCtrl.helmVel = 0;
      boatCtrl.helmTurn = 0;
      if (!boatCtrl.freeHelm) {
        snapTourBoatToNearestCurveT(themeSlots[currentTheme]);
        boatCtrl.running = true;
      }
      return boatCtrl.freeHelm;
    },
    setBloom(on) {
      bloomEnabled = Boolean(on);
      return bloomEnabled;
    },
    releaseRiverLantern() {
      const slot = themeSlots[currentTheme];
      if (!slot || !slot.riverLanterns) return false;
      const fwd = camTarget.clone().sub(camEye).setY(0);
      if (fwd.lengthSq() > 1e-5) fwd.normalize(); else fwd.set(0, 0, -1);
      let lx = camEye.x + fwd.x * 2.2, lz = camEye.z + fwd.z * 2.2;
      if (sampleRealTerrainH(slot, lx, lz, 0) > -0.05) {
        /* Fallback to serene open water beside bridge/cove */
        lx = -7.6 + (Math.random() - 0.5) * 3.0;
        lz = -17.6 - Math.random() * 1.8;
      }
      if (slot.riverLanterns.list.length >= 16) {
        const old = slot.riverLanterns.list.shift();
        slot.riverLanterns.group.remove(old.group);
        old.haloMat?.dispose?.();
      }
      const grp = new THREE.Group();
      if (slot.riverLanternTpl) {
        /* E1: Clone pre-stylized multi-petal Song Lotus River Lantern (shared ShaderMaterials, zero leaks!) */
        grp.add(slot.riverLanternTpl.clone(true));
      } else {
        const baseM = new THREE.Mesh(
          new THREE.CylinderGeometry(0.12, 0.09, 0.035, 10),
          new THREE.MeshBasicMaterial({ color: 0x3b5d44 })
        );
        const petalMat = new THREE.MeshBasicMaterial({ color: 0xf4a89c, side: THREE.DoubleSide });
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2;
          const p = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.11, 4), petalMat);
          p.position.set(Math.cos(a) * 0.085, 0.048, Math.sin(a) * 0.085);
          p.rotation.z = -Math.cos(a) * 0.58;
          p.rotation.x = Math.sin(a) * 0.58;
          grp.add(p);
        }
        const flame = new THREE.Mesh(
          new THREE.SphereGeometry(0.036, 8, 8),
          new THREE.MeshBasicMaterial({ color: 0xffe49a })
        );
        flame.position.y = 0.068;
        grp.add(baseM, flame);
      }
      const haloMat = new THREE.SpriteMaterial({
        map: glowTex, color: 0xffbc5e, transparent: true, opacity: 0.72, blending: THREE.AdditiveBlending, depthWrite: false
      });
      const halo = new THREE.Sprite(haloMat);
      halo.position.y = 0.10;
      halo.scale.set(0.68, 0.68, 1);
      grp.add(halo);
      grp.position.set(lx, 0.016, lz);
      slot.riverLanterns.group.add(grp);
      slot.riverLanterns.list.push({ group: grp, haloMat, x: lx, z: lz, age: 0, seed: Math.random() * 10, ripTimer: 0.5 });
      spawnRipple(lx, lz, 0.55);
      return true;
    },
    canFeedKoi() {
      return findKoiFeedSpot(themeSlots[currentTheme]).ok;
    },
    feedKoi() {
      const slot = themeSlots[currentTheme];
      const spot = findKoiFeedSpot(slot);
      if (!spot.ok) return { ok: false, reason: spot.reason || 'far_from_water' };
      const bx = spot.x, bz = spot.z;
      slot.koiBait.active = true;
      slot.koiBait.x = bx;
      slot.koiBait.z = bz;
      slot.koiBait.timer = 15.0;
      slot.koiBait.seq = (slot.koiBait.seq || 0) + 1;
      const seq = slot.koiBait.seq;
      for (let i = 0; i < 18; i++) {
        let cx = bx, cz = bz;
        for (let tries = 0; tries < 8; tries++) {
          const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * 0.54;
          const tx = bx + Math.cos(a) * r, tz = bz + Math.sin(a) * r;
          if (isOpenKoiWater(slot, tx, tz, -0.18)) { cx = tx; cz = tz; break; }
        }
        slot.koiBait.crumbs[i].x = cx;
        slot.koiBait.crumbs[i].z = cz;
        slot.koiBait.crumbs[i].alive = true;
        slot.koiBait.crumbs[i].phase = Math.random() * Math.PI * 2;
        slot.koiBait.pos[i * 3] = cx;
        slot.koiBait.pos[i * 3 + 1] = 0.026;
        slot.koiBait.pos[i * 3 + 2] = cz;
      }

      /* Attract nearby reachable koi right to player's spot; if player is at a new shoreline/pier/boat spot,
         gracefully emerge a shimmering school from deeper water 2.3-4.2m away to glide right up to the player! */
      let attractedCount = 0;
      if (slot.koiSchool) {
        const fish = slot.koiSchool.fish;
        const nearby = [];
        const distant = [];
        fish.forEach((kf) => {
          const d = Math.hypot((kf.x ?? kf.cx) - bx, (kf.z ?? kf.cz) - bz);
          if (d < 8.5 && hasClearWaterPath(slot, kf.x ?? kf.cx, kf.z ?? kf.cz, bx, bz)) {
            nearby.push({ kf, d });
          } else {
            distant.push({ kf, d });
          }
        });
        nearby.sort((a, b) => a.d - b.d);
        nearby.forEach(({ kf }, idx) => {
          kf.baitTag = seq;
          kf.targetCrumb = -1;
          kf.reactDelay = 0.08 + idx * 0.10;
          kf.cx = lerp(kf.cx, bx, 0.55);
          kf.cz = lerp(kf.cz, bz, 0.55);
          attractedCount++;
        });
        const needMore = Math.max(0, 7 - attractedCount);
        if (needMore > 0 && distant.length) {
          distant.sort((a, b) => b.d - a.d);
          const outDir = Math.atan2(bx - camEye.x, bz - camEye.z);
          for (let k = 0; k < Math.min(needMore, distant.length); k++) {
            const kf = distant[k].kf;
            let sx = bx, sz = bz, placed = false;
            for (let tries = 0; tries < 14; tries++) {
              const spread = (tries < 8)
                ? outDir + ((k % 2 ? 1 : -1) * (0.25 + (tries * 0.24)))
                : (tries * 0.78 + k * 0.9);
              const rad = 2.2 + (k % 3) * 0.62 + (tries % 3) * 0.35;
              const tx = bx + Math.sin(spread) * rad;
              const tz = bz + Math.cos(spread) * rad;
              if (isOpenKoiWater(slot, tx, tz, -0.26) && hasClearWaterPath(slot, tx, tz, bx, bz)) {
                sx = tx; sz = tz; placed = true; break;
              }
            }
            if (placed) {
              kf.x = sx;
              kf.z = sz;
              kf.y = -0.14; /* Smoothly rises from deeper water as it swims toward the player! */
              kf.yaw = Math.atan2(bx - sx, bz - sz);
              kf.wanderYaw = kf.yaw;
              kf.speed = 0.42;
              kf.cx = bx;
              kf.cz = bz;
              kf.baitTag = seq;
              kf.targetCrumb = -1;
              kf.reactDelay = 0.14 + k * 0.16;
              attractedCount++;
            }
          }
        }
      }
      slot.koiBait.geo.attributes.position.needsUpdate = true;
      slot.koiBait.pts.visible = true;
      spawnRipple(bx, bz, 0.58);
      spawnRipple(bx + 0.24, bz - 0.18, 0.32);
      emitBurst(new THREE.Vector3(bx, 0.05, bz), 'splash', 7);
      return { ok: true, x: bx, z: bz, spotName: spot.spotName, count: attractedCount };
    },
    setCinemaMode(on) {
      if (on) {
        cleanupActiveRig(true);
        mode = 'cinema';
        activeSite = -1;
        guideRunning = false;
        fly = null;
        cinemaTimer = 0;
        cinemaLastShot = -1;
        if (active) startCamBlend(0.95);
        return true;
      }
      if (mode === 'cinema') {
        mode = 'free';
        cinemaLastShot = -1;
        if (active) startCamBlend(0.6);
      }
      return false;
    },
    isCinemaMode() { return mode === 'cinema'; },
    setTimeOfDay(t01) {
      if (t01 === null || t01 === undefined) {
        manualTimeOfDay = null;
        return null;
      }
      dayCycleOn = false;
      manualTimeOfDay = clamp(Number(t01), 0, 0.999);
      dayCycleT = manualTimeOfDay;
      return manualTimeOfDay;
    },
    getTimeOfDay() { return dayCycleT; },
    setComfortMode(on) {
      comfortMode = Boolean(on);
      return comfortMode;
    },
    isComfortMode() { return comfortMode; },
    triggerPrimaryInteract() {
      const slot = themeSlots[currentTheme];
      const tb = slot?.tourBoat;
      if (mode === 'walk' && walk.seated) { walk.seated = false; walk.seatName = ''; return true; }
      if (mode === 'boat') { exitBoatMode(true); return true; }
      if (activePromptAction?.kind === 'boat') { enterBoatMode(); return true; }
      if (activePromptAction?.kind === 'figure') { triggerFigureGreet(slot, activePromptAction.figureIndex); return true; }
      if (activePromptAction?.kind === 'sit') { enterSeatSpot(activePromptAction.seatIndex); return true; }
      if (tb && Math.hypot(tb.obj.position.x - camEye.x, tb.obj.position.z - camEye.z) <= 3.1) { enterBoatMode(); return true; }
      return false;
    },
    getCameraPose() {
      return {
        eye: [Number(camEye.x.toFixed(2)), Number(camEye.y.toFixed(2)), Number(camEye.z.toFixed(2))],
        target: [Number(camTarget.x.toFixed(2)), Number(camTarget.y.toFixed(2)), Number(camTarget.z.toFixed(2))],
        fov: Math.round(camFov)
      };
    },
    flyToPose(eye, target, fov = 44) {
      if (!Array.isArray(eye) || !Array.isArray(target)) return false;
      cleanupActiveRig(true);
      mode = 'free'; activeSite = -1; guideRunning = false;
      startFlyTo(eye, target, fov, 1.15);
      return true;
    },
    sitAtPavilion(idx = 0) { return enterSeatSpot(idx); },
    standUp() { walk.seated = false; walk.seatName = ''; },
    setDayCycle(on) {
      dayCycleOn = Boolean(on);
      if (dayCycleOn) {
        const order = ['dawn', 'day', 'dusk', 'night'];
        const idx = Math.max(0, order.indexOf(atmo.mood));
        dayCycleT = idx * 0.25;
        dayCycleLastMood = order[idx];
      }
      return dayCycleOn;
    },
    isDayCycle() { return dayCycleOn; },
    setPlanarReflection(on) {
      planarReflEnabled = Boolean(on);
      if (!planarReflEnabled) waterUniforms.uHasPlanarRefl.value = 0.0;
      return planarReflEnabled;
    },
    setQuality(modeStr) {
      if (!['high', 'standard', 'eco'].includes(modeStr)) return qualityMode;
      qualityMode = modeStr;
      const dprCap = modeStr === 'high' ? 2.0 : modeStr === 'standard' ? 1.5 : 1.0;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, dprCap));
      resize();
      if (modeStr === 'eco') {
        planarReflEnabled = false;
        waterUniforms.uHasPlanarRefl.value = 0.0;
      } else {
        planarReflEnabled = true;
        rebuildReflectRT(modeStr === 'high' ? 512 : 320);
      }
      return qualityMode;
    },
    getQuality() { return qualityMode; },
    setLookSensitivity(val) {
      if (Number.isFinite(val)) lookSens = clamp(val, 0.35, 2.4);
      return lookSens;
    },
    getTreasuresInfo(theme = currentTheme) {
      return treasures[theme].map((tr, idx) => ({ idx, ...tr }));
    },
    inspectTreasure(idx) {
      const tr = treasures[currentTheme][idx];
      if (!tr) return false;
      cleanupActiveRig(true);
      mode = 'free'; activeSite = -1; guideRunning = false;
      startFlyTo(tr.eye, tr.target ?? tr.xyz, 42, 1.15);
      return true;
    },
    enterCompareView(pan = 0.5) {
      shared.uCompare.value = comparing = true;
      const { eRef, zRef, wRef, hRef, yBase } = THEME_CONFIGS[currentTheme].proj;
      const aspect = canvas.clientWidth / canvas.clientHeight;
      const height = Math.min(hRef, wRef / aspect);
      const width = aspect * height;
      // Pan the projection window, not the eye: the terrain UVs depend on eRef.
      const x = (wRef - width) * (pan - 0.5);
      const y = eRef[1] - yBase - hRef / 2 + (hRef - height) * (pan - 0.5);
      camera.position.set(...eRef);
      camera.rotation.set(0, 0, 0);
      camera.fov = 2 * Math.atan(height / (2 * (eRef[2] - zRef))) * 180 / Math.PI;
      camera.setViewOffset(width, height, x, y, width, height);
      return wRef / hRef > aspect;
    },
    exitCompareView() {
      if (!comparing) return;
      shared.uCompare.value = comparing = false;
      camera.fov = camFov;
      camera.clearViewOffset();
    },
    focusFigure(fIdx = 0) {
      const slot = themeSlots[currentTheme];
      const fg = slot?.figures?.[fIdx];
      if (!fg) return;
      if (mode === 'walk') {
        const dx = fg.obj.position.x - walk.x;
        const dz = fg.obj.position.z - walk.z;
        const dist = Math.hypot(dx, dz);
        if (dist > 0.25 && dist < 4.8) {
          const targetYaw = Math.atan2(dx, dz);
          let dY = targetYaw - walk.curYaw;
          while (dY > Math.PI) dY -= Math.PI * 2;
          while (dY < -Math.PI) dY += Math.PI * 2;
          walk.yaw = walk.curYaw + dY;
          const targetY = fg.obj.position.y + (fg.baseScale || 0.60) * 0.72;
          walk.pitch = clamp(Math.atan2(targetY - (walk.y + WALK_EYE_H), dist), -0.32, 0.28);
          figFocusTimer = 2.6;
        }
      }
    },
    getCanvas() { return canvas; },
    toggleBoatCamera() {
      if (mode !== 'boat') return 'first';
      boatCtrl.camMode = boatCtrl.camMode === 'first' ? 'chase' : 'first';
      boatCtrl.lookYaw = 0;
      boatCtrl.lookPitch = boatCtrl.camMode === 'chase' ? 0.14 : 0.06;
      if (active) startCamBlend(0.48);
      return boatCtrl.camMode;
    },
    resetBoatLook() {
      boatCtrl.lookYaw = 0;
      boatCtrl.lookPitch = boatCtrl.camMode === 'chase' ? 0.14 : 0.06;
    },
    jumpBoatStop(idx) {
      const slot = themeSlots[currentTheme];
      const tb = slot?.tourBoat;
      if (!tb?.stops?.[idx]) return false;
      boatCtrl.freeHelm = false;
      boatCtrl.helmVel = 0;
      boatCtrl.helmTurn = 0;
      tb.t = clamp(tb.stops[idx].t + 0.002, 0, 0.999);
      tb.lastStopIdx = -1;
      boatCtrl.running = true;
      return true;
    },
    getBoatStops(theme = currentTheme) {
      return (THEME_CONFIGS[theme]?.tourBoat?.stops || []).map((s, idx) => ({ idx, name: s.name, t: s.t }));
    },
    getFiguresInfo() {
      const slot = themeSlots[currentTheme];
      const liveFigs = slot?.figures || [];
      if (liveFigs.length) {
        return liveFigs.map((fg, idx) => {
          const p = fg.obj.position;
          const uv = worldToUV(p.x, p.z, Math.max(0.4, p.y || 0.6));
          return { idx, label: fg.label, x: p.x, y: p.y, z: p.z, u: uv[0], v: uv[1] };
        });
      }
      const figs = THEME_CONFIGS[currentTheme]?.gongbiFigures || [];
      return figs.map((fc, idx) => {
        const uv = worldToUV(fc.pos[0], fc.pos[2], Math.max(0.4, fc.pos[1] || 0.6));
        return { idx, label: fc.label, x: fc.pos[0], y: fc.pos[1], z: fc.pos[2], u: uv[0], v: uv[1] };
      });
    },
    getBoatMapState() {
      const slot = themeSlots[currentTheme];
      const tb = slot?.tourBoat;
      if (!tb || !tb.curve) return null;
      const p = tb.obj.position;
      const uv = worldToUV(p.x, p.z, 0.3);
      if (!tb._mapRoute) {
        tb._mapRoute = [];
        for (let i = 0; i <= 36; i++) {
          const pt = tb.curve.getPointAt(i / 36);
          const puv = worldToUV(pt.x, pt.z, 0.3);
          tb._mapRoute.push({ x: pt.x, z: pt.z, u: puv[0], v: puv[1] });
        }
      }
      return { x: p.x, z: p.z, u: uv[0], v: uv[1], heading: tb.heading, moored: tb.moored, route: tb._mapRoute };
    },
    setLiveFilter(name) {
      const map = { orig: 0, ink: 1, gold: 2, moon: 3 };
      liveFilterMode = map[name] ?? 0;
      return liveFilterMode;
    },
    setDofBlur(amt) {
      liveDofAmt = clamp(Number(amt) || 0, 0, 1);
      return liveDofAmt;
    },
    setCameraFov(fov) {
      if (Number.isFinite(fov)) {
        camFov = clamp(fov, 26, 72);
        camera.fov = camFov;
        camera.updateProjectionMatrix();
      }
      return camFov;
    },
    setSeason(s) {
      atmo.season = s === 'autumn' ? 'autumn' : 'spring';
      return atmo.season;
    },
    seekBoat(p) {
      const slot = themeSlots[currentTheme];
      const tb = slot.tourBoat;
      if (!tb || !tb.curve) return;
      tb.t = clamp(p, 0, 0.999);
      const pt = tb.curve.getPointAt(tb.t);
      const tan = tb.curve.getTangentAt(tb.t);
      tb.heading = Math.atan2(tan.x, tan.z);
      tb.obj.position.set(pt.x, -0.02, pt.z);
      tb.obj.rotation.set(0, tb.heading, 0);
      const { idx, stop } = getTourStopForT(tb, tb.t);
      if (idx !== tb.lastStopIdx && stop) {
        tb.lastStopIdx = idx;
        callbacks.onBoatEvent?.('stop', { boatName: tb.name, stopIdx: idx, stopCount: tb.stops.length, stopName: stop.name, poem: stop.poem, note: stop.note });
      }
    },
    isBoating() { return mode === 'boat'; },
    setEnvironment(patch = {}) {
      if (Number.isFinite(patch.flowSpeed)) envState.flowSpeed = clamp(patch.flowSpeed, 0.2, 2.5);
      if (Number.isFinite(patch.windStrength)) envState.windStrength = clamp(patch.windStrength, 0.3, 2.5);
      if (patch.lanternOverride !== undefined) envState.lanternOverride = patch.lanternOverride;
    },
    getEnvironment() { return { ...envState, lanternsOn: curMoodColors.lantern > 0.9 }; },
    spawnWaterRipple(x = null, z = null, strength = 1.2) {
      const fwd = camTarget.clone().sub(camEye).setY(0).normalize();
      const rx = Number.isFinite(x) ? x : (camEye.x + fwd.x * 5.5);
      const rz = Number.isFinite(z) ? z : (camEye.z + fwd.z * 5.5);
      spawnRipple(rx, rz, strength);
      emitBurst(new THREE.Vector3(rx, 0.06, rz), 'splash', 16);
      return [rx, rz];
    },
    triggerJump() { return triggerWalkJump(); },
    setWalkPose(x, z, yaw, pitch = -0.02) {
      const slot = themeSlots[currentTheme];
      const fl = sampleWalkFloor(slot, x, z, 1.5, true);
      enterWalkMode([x, fl.y, z], yaw, true);
      fly = null; camBlend.active = false;
      walk.yaw = yaw; walk.curYaw = yaw; walk.pitch = pitch; walk.curPitch = pitch;
      walk.x = x; walk.z = z; walk.y = fl.y; walk.grounded = true; walk.vy = 0; walk.surface = fl.surface;
    },
    getCranePos(idx = 0) {
      const b = craneFleet.birds[idx % craneFleet.birds.length];
      return b ? [b.mesh.position.x, b.mesh.position.y, b.mesh.position.z] : [0, 8, -18];
    },
    greetFigure(fIdx = 0) {
      triggerFigureGreet(themeSlots[currentTheme], fIdx);
    },
    travelTo(x, z) {
      cleanupActiveRig(true);
      mode = 'free'; activeSite = -1; guideRunning = false;
      startFlyTo([clamp(x, -38, 38), Math.max(2.4, camEye.y * 0.65 + 1.2), clamp(z + 8.5, -34, 34)], [x, 2.2, z], 44, 1.15);
    },
    isExploded() { return exploded; },
    setExploded(val) {
      exploded = Boolean(val);
      const cfg = THEME_CONFIGS[currentTheme];
      if (exploded) { cleanupActiveRig(true); mode = 'free'; guideRunning = false; startFlyTo(cfg.overviewEye, cfg.overviewTarget, 48, 1.25); }
      else startFlyTo(cfg.defaultEye, cfg.defaultTarget, cfg.defaultFov || 44, 1.15);
    },
    joystick(x, y) { stickX = x; stickY = y; if ((x || y) && mode !== 'walk' && mode !== 'boat') { mode = 'free'; guideRunning = false; fly = null; } },
    climb(dir) { climbDir = dir; if (dir) { mode = 'free'; guideRunning = false; fly = null; } },
    terrainMap() { return buildTerrainMapCanvas(currentTheme); },
    worldToUV,
    capture(cb) { renderSunShadow(true); renderPlanarReflection(true); renderSceneToScreen(); if (typeof cb === 'function') cb(canvas); },
    setCameraDirect(eye, target, fov = 44) {
      camBlend.active = false;
      fly = null; mode = 'free'; guideRunning = false;
      camEye.set(eye[0], eye[1], eye[2]); camTarget.set(target[0], target[1], target[2]);
      camFov = fov; camera.fov = fov; camera.updateProjectionMatrix();
      camera.position.copy(camEye); camera.lookAt(camTarget);
      renderSunShadow(true);
      renderPlanarReflection(true);
      renderSceneToScreen();
    },
    isLoaded(idx = currentTheme) { return Boolean(themeSlots[idx]?.loaded); },
    getDiagnostics() {
      const slot = themeSlots[currentTheme];
      return {
        theme: currentTheme,
        mode,
        glowCount: slot?.glowGroup?.children?.length || 0,
        walkArchCount: slot?.walkArchMeshes?.length || 0,
        pickCount: slot?.pickMeshes?.length || 0,
        lanternCount: slot?.riverLanterns?.list?.length || 0
      };
    }
  };
}

window.buildLandscapeEngine = buildLandscapeEngine;
