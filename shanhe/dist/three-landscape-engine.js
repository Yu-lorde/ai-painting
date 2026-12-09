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

const THEME_CONFIGS = [
  {
    id: 0,
    name: '千里江山图',
    hybridDir: 'hybrid/qianli',
    terrainModel: 'models/terrain_qianli.glb',
    surroundModel: 'models/terrain_qianli_surround.glb',
    surroundMap: 'hybrid/qianli/canvas_surround.webp',
    heroModels: [
      'models/hero_qianli.glb',
      'models/arch_qianli.glb',
      'models/props_qianli.glb'
    ],
    walkSpawn: { pos: [-11.15, 0.92, -15.85], yaw: 2.48, pitch: -0.06 },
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
      /* 2. Authentic Bottom-Left Riverside Stilt Pavilion shifted clear of western hillside onto shallow water! */
      { match: /WaterPavilion/i, pos: [-26.80, -0.04, -10.80], scale: 0.26, rotY: 0.14, kind: 'arch', ground: 'water' },
      /* 3. Authentic Moored & Gliding Northern Song River Cargo & Arched-Canopy Boats (verified zero shore/route clipping!) */
      { match: /Boat_Lugsail/i, pos: [-2.50, -0.04, -10.50], scale: 0.28, rotY: 0.18, kind: 'boat', ground: 'water',
        clones: [
          { pos: [-7.4, -0.04, -22.5], scale: 0.30, rotY: 0.14 },
          { pos: [-11.5, -0.04, -31.5], scale: 0.32, rotY: -0.20 },
          { pos: [-3.5, -0.04, -39.5], scale: 0.31, rotY: 0.22 }
        ] },
      { match: /Boat_Canopy/i, pos: [-1.40, -0.04, -9.60], scale: 0.26, rotY: -0.22, kind: 'boat', ground: 'water',
        clones: [
          { pos: [-12.8, -0.04, -9.2], scale: 0.27, rotY: 0.30 },
          { pos: [4.2, -0.04, -8.8], scale: 0.26, rotY: -0.42 },
          { pos: [-9.2, -0.04, -26.0], scale: 0.28, rotY: 0.18 }
        ] },
      /* 4. Authentic 2-Tier Left Foot Village with Bamboo Fences (1:1 painted pos + smooth terrain terrace grading!) */
      { match: /Arch_LeftVillage/i, pos: [-13.15, 0.0, -13.95], scale: 0.21, rotY: 0.12, kind: 'arch', ground: 'terrain', sink: 0.04, terracePad: 1.30 },
      /* 5. Authentic Iconic 2-Story Double-Eave Right Valley Manor (1:1 painted pos + smooth terrain terrace grading!) */
      { match: /Arch_ValleyManor/i, pos: [10.65, 0.0, -20.00], scale: 0.27, rotY: -0.14, kind: 'arch', ground: 'terrain', sink: 0.04 },
      /* 6. Authentic Grand Far-Right Mountain-Valley Enclosed Compound (1:1 painted pos + smooth terrain terrace!) */
      { match: /Arch_MountainCompound/i, pos: [30.80, 0.0, -22.20], scale: 0.25, rotY: -0.18, kind: 'arch', ground: 'terrain', sink: 0.04 },
      /* 7. Authentic Low-Slung Dark-Slate & Thatch Riverside/Cliff Hamlets (1:1 painted pos + smooth terrain terraces!) */
      { match: /Arch_MeadowHamlet/i, pos: [2.00, 0.0, -34.20], scale: 0.27, rotY: -0.16, kind: 'arch', ground: 'terrain', sink: 0.04,
        clones: [
          { pos: [-29.78, 0.0, -23.16], scale: 0.24, rotY: 0.22 },
          { pos: [-33.04, 0.0, -21.90], scale: 0.22, rotY: 0.14 },
          { pos: [-7.52, 0.0, -46.85], scale: 0.27, rotY: 0.08 }
        ] },
      /* 8. Authentic Delicate Open Timber/Daiwa Resting Pavilions & Shore Huts (1:1 painted pos + smooth terrain terraces!) */
      { match: /Arch_WatersideKiosk/i, pos: [5.64, 0.0, -14.85], scale: 0.23, rotY: -0.25, kind: 'arch', ground: 'terrain', sink: 0.04,
        clones: [
          { pos: [-8.75, 0.0, -43.85], scale: 0.26, rotY: 0.20 },
          { pos: [13.55, 0.0, -20.45], scale: 0.22, rotY: -0.18 },
          { pos: [28.70, 0.0, -14.99], scale: 0.22, rotY: -0.32 }
        ] },
      /* 9. Airy Gongbi Weeping Willows framing BOTH bridgeheads & willow shore (zero bridge/village/water overlap!) */
      { match: /SongWillow/i, pos: [-11.35, 0.0, -13.10], scale: 0.32, rotY: 0.12, kind: 'tree', ground: 'terrain', sink: 0.22,
        clones: [
          { pos: [-12.60, 0.0, -12.25], scale: 0.30, rotY: 1.4 },
          { pos: [-12.15, 0.0, -16.65], scale: 0.29, rotY: -0.9 },
          { pos: [0.35, 0.0, -14.6], scale: 0.33, rotY: -0.6 },
          { pos: [1.65, 0.0, -14.2], scale: 0.31, rotY: 2.1 },
          { pos: [2.85, 0.0, -14.8], scale: 0.32, rotY: 0.8 },
          { pos: [4.25, 0.0, -15.4], scale: 0.30, rotY: -1.2 },
          { pos: [0.95, 0.0, -16.0], scale: 0.28, rotY: 2.7 }
        ] },
      /* 10. Gnarled Calligraphic Song Mountain Pines (车轮松针) perched on crags, ridges & central island */
      { match: /SongPine/i, pos: [-14.8, 0.0, -15.6], scale: 0.35, rotY: 0.3, kind: 'tree', ground: 'terrain', sink: 0.32,
        clones: [
          { pos: [-16.5, 0.0, -14.0], scale: 0.33, rotY: 1.8 },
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
        ] }
    ],
    /* 12. 6 COMPLETELY UNIQUE 2.5D Northern Song Gongbi Literati Figures (zero duplicates, zero floating, zero stone blocks!) */
    gongbiFigures: [
      { pos: [-7.60, 0.695, -14.94], scale: 0.44, ground: 'arch', rayStartY: 1.25, label: '桥上携杖高士', spriteKey: 'scholar_staff' },
      { pos: [-11.85, 0.0, -12.45], scale: 0.44, ground: 'terrain', sink: 0.018, label: '桥头临风高士', spriteKey: 'scholar_elder' },
      { pos: [-5.50, 0.722, -15.62], scale: 0.44, ground: 'arch', rayStartY: 1.25, label: '桥亭执扇雅士', spriteKey: 'scholar_fan' },
      { pos: [-3.55, 0.710, -15.10], scale: 0.44, ground: 'arch', rayStartY: 1.25, label: '桥东展卷雅士', spriteKey: 'scholar_scroll' },
      { pos: [-11.80, 0.0, -17.30], scale: 0.44, ground: 'terrain', sink: 0.020, terraceRad: 0.85, label: '柳汀候舟雅士', spriteKey: 'scholar_willow' },
      { pos: [-26.60, 0.210, -10.82], scale: 0.34, ground: 'arch', rayStartY: 0.52, label: '水榭凭栏雅士', spriteKey: 'scholar_tea' }
    ],
    defaultEye: [0.0, 10.6, 20.0],
    defaultTarget: [0.0, 6.0, -10.0],
    defaultFov: 42,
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
      { pos: [-24, 4.4, -21.5], scale: [22, 3.2, 1], op: 0.17, speed: 0.18 },
      { pos: [-12, 3.3, -29.0], scale: [24, 2.8, 1], op: 0.15, speed: 0.14 },
      { pos: [17, 5.0, -22.5], scale: [24, 3.4, 1], op: 0.17, speed: -0.15 },
      { pos: [28, 4.2, -31.0], scale: [26, 3.2, 1], op: 0.19, speed: 0.11 },
      { pos: [26, 7.6, -42.5], scale: [36, 4.8, 1], op: 0.25, speed: 0.12 },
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
    terrainModel: 'models/terrain_fuchun.glb',
    heroModels: ['models/hero_fuchun.glb', 'models/props_fuchun.glb'],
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
        { t: 0.68, name: '平远归汀', slow: 0.82, poem: '淡墨推远岫\n清波送归舟', note: '沿平远江面东行，尽览无用师卷疏密相生的水墨气度。' }
      ]
    },
    proj: { eRef: [0.0, 7.2, 24.0], zRef: -24.0, wRef: 86.0, hRef: 18.0, yBase: -0.30 },
    skyVeil: { W: 124.0, H: 26.0, yCenter: 10.2, zPos: -49.5, op: 0.56 },
    heroPlacements: [
      /* Waterside Thatched Scholar's Retreat + Solitary Fisherman & Wupeng Boats */
      { match: /FuchunCottage/i, pos: [6.6, -0.14, -12.2], scale: 0.48, rotY: -0.24, kind: 'arch', ground: 'water' },
      { match: /Boat_Fisherman/i, pos: [-9.8, -0.05, -9.8], scale: 0.46, rotY: 0.24, kind: 'boat', ground: 'water',
        clones: [{ pos: [-3.2, -0.05, -16.8], scale: 0.34, rotY: 0.08 }] },
      { match: /Boat_Wupeng/i, pos: [1.2, -0.05, -9.2], scale: 0.45, rotY: -0.36, kind: 'boat', ground: 'water',
        clones: [{ pos: [-16.4, -0.05, -11.2], scale: 0.36, rotY: 0.32 }] },
      /* Expanded Deep-Valley Scholar Manor, Hillside Pavilions & Dry-Brush Yuan Pines/Trees (auto-grounded!) */
      { match: /ValleyManor/i, pos: [-4.8, 0.0, -21.5], scale: 0.40, rotY: 0.14, kind: 'arch', ground: 'terrain', sink: 0.25 },
      { match: /HillPavilion/i, pos: [14.5, 0.0, -14.2], scale: 0.44, rotY: -0.28, kind: 'arch', ground: 'terrain', sink: 0.22,
        clones: [{ pos: [-22.6, 0.0, -14.8], scale: 0.40, rotY: 0.30 }] },
      { match: /YuanPine/i, pos: [-26.2, 0.0, -13.2], scale: 0.60, rotY: 0.15, kind: 'tree', ground: 'terrain', sink: 0.25,
        clones: [
          { pos: [-23.6, 0.0, -14.2], scale: 0.52, rotY: 1.5 },
          { pos: [-20.4, 0.0, -13.2], scale: 0.46, rotY: -0.8 },
          { pos: [9.4, 0.0, -14.2], scale: 0.52, rotY: 0.6 },
          { pos: [12.4, 0.0, -13.8], scale: 0.48, rotY: 2.2 },
          { pos: [-7.4, 0.0, -21.0], scale: 0.44, rotY: -0.5 }
        ] },
      { match: /YuanBankTree/i, pos: [-17.8, 0.0, -12.8], scale: 0.48, rotY: 0.3, kind: 'tree', ground: 'terrain', sink: 0.22,
        clones: [
          { pos: [4.2, 0.0, -13.2], scale: 0.42, rotY: -0.4 },
          { pos: [16.8, 0.0, -13.2], scale: 0.46, rotY: 1.2 },
          { pos: [21.4, 0.0, -13.8], scale: 0.50, rotY: -1.1 },
          { pos: [-1.5, 0.0, -20.5], scale: 0.42, rotY: 0.8 }
        ] }
    ],
    defaultEye: [0.0, 7.2, 24.0],
    defaultTarget: [0.0, 7.2, -24.0],
    defaultFov: 42,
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
      { pos: [-20, 5.4, -17.0], scale: [20, 3.2, 1], op: 0.24, speed: 0.14 },
      { pos: [6, 8.2, -26.5], scale: [26, 3.8, 1], op: 0.26, speed: -0.11 },
      { pos: [22, 6.6, -26.8], scale: [22, 3.6, 1], op: 0.24, speed: 0.13 },
      { pos: [-4, 10.6, -37.0], scale: [30, 4.4, 1], op: 0.28, speed: 0.10 }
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
    terrainModel: 'models/terrain_zaochun.glb',
    heroModels: ['models/hero_zaochun.glb', 'models/props_zaochun.glb'],
    walkSpawn: { pos: [-1.4, 0.36, -7.8], yaw: 0.14, pitch: 0.24 },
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
        { t: 0.35, name: '仰望主峰', slow: 0.72, poem: '危峰破春雾\n飞瀑落幽潭', note: '行至溪潭南岸开阔处，仰览高远主峰与曲涧飞瀑。' }
      ]
    },
    proj: { eRef: [0.0, 16.5, 28.0], zRef: -24.0, wRef: 26.8, hRef: 39.0, yBase: -0.25 },
    /* Distant antique-silk scroll veil preserving Qianlong top-right calligraphy & imperial seals! */
    skyVeil: { W: 39.2, H: 57.0, yCenter: 20.4, zPos: -46.5, op: 0.72 },
    heroPlacements: [
      { match: /CliffTemple/i, pos: [6.8, 0.0, -21.5], scale: 0.40, rotY: -0.22, kind: 'arch', ground: 'terrain', sink: 0.35 },
      { match: /CrabClawPines/i, pos: [0.4, 0.0, -13.2], scale: 0.68, rotY: 0.08, kind: 'pine', ground: 'terrain', sink: 0.35 },
      { match: /CreekBridgeBoat/i, pos: [-1.4, -0.02, -8.8], scale: 0.54, rotY: 0.05, kind: 'arch', ground: 'water' },
      /* Expanded Left-Valley Misty Pavilion, Crab-Claw Winter Trees & Cliff Pines (auto-grounded onto 3D cliffs!) */
      { match: /ValleyPavilion/i, pos: [-8.4, 0.0, -22.8], scale: 0.38, rotY: 0.36, kind: 'arch', ground: 'terrain', sink: 0.25 },
      { match: /CrabClawBareTree/i, pos: [-6.6, 0.0, -13.6], scale: 0.48, rotY: 0.4, kind: 'pine', ground: 'terrain', sink: 0.25,
        clones: [
          { pos: [6.0, 0.0, -13.4], scale: 0.44, rotY: -0.5 },
          { pos: [0.6, 0.0, -20.5], scale: 0.46, rotY: -0.2 },
          { pos: [-7.0, 0.0, -26.5], scale: 0.44, rotY: 0.35 },
          { pos: [9.4, 0.0, -21.0], scale: 0.42, rotY: -0.6 }
        ] },
      { match: /CliffPine/i, pos: [-5.0, 0.0, -19.5], scale: 0.46, rotY: 0.55, kind: 'pine', ground: 'terrain', sink: 0.25,
        clones: [
          { pos: [8.2, 0.0, -19.2], scale: 0.42, rotY: -0.8 },
          { pos: [3.2, 0.0, -33.5], scale: 0.44, rotY: -0.3 },
          { pos: [-4.2, 0.0, -28.0], scale: 0.42, rotY: 0.7 }
        ] }
    ],
    defaultEye: [0.0, 16.5, 28.0],
    defaultTarget: [0.0, 16.5, -24.0],
    defaultFov: 48,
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
      { pos: [-4.5, 22.0, -24.5], scale: [18, 3.8, 1], op: 0.38, speed: 0.18 },
      { pos: [5.5, 20.4, -24.8], scale: [16, 3.4, 1], op: 0.34, speed: -0.14 },
      { pos: [-7.5, 11.8, -15.5], scale: [14, 3.0, 1], op: 0.26, speed: 0.16 },
      { pos: [7.0, 9.2, -15.8], scale: [9.0, 2.4, 1], op: 0.30, speed: 0.10 },
      { pos: [0.0, 25.0, -32.2], scale: [22, 4.2, 1], op: 0.32, speed: 0.12 }
    ],
    route: [
      { eye: [-2.6, 4.4, 4.5], target: [-1.4, 1.8, -9.8] },
      { eye: [-4.0, 8.6, -2.0], target: [0.4, 7.6, -11.6] },
      { eye: [1.5, 16.0, -4.0], target: [6.8, 17.4, -18.2] },
      { eye: [-8.5, 21.5, 8.0], target: [0.8, 30.5, -34.0] },
      { eye: [0.0, 16.5, 28.0], target: [0.0, 16.5, -24.0] }
    ],
    uvBounds: { minX: -18.0, maxX: 18.0, minZ: -38.0, maxZ: 28.0 },
    waterfallPos: [6.8, 11.8, -17.6],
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
  uniform float uBlueprint;
  uniform float uThemeId;

  float luma(vec3 c) { return dot(c, vec3(0.299, 0.587, 0.114)); }

  void main() {
    vec3 geoN = normalize(vWorldNormal) * (gl_FrontFacing ? 1.0 : -1.0);
    vec3 V = normalize(cameraPosition - vWorldPos);
    vec3 L = normalize(uSunDir);

    /* 0. EXACT Closed-Form Per-Pixel Camera Projection from Front Reference Camera C_proj! */
    float sRef = (uProjEye.z - uProjZRef) / max(1.5, uProjEye.z - vWorldPos.z);
    vec2 pRef = uProjEye.xy + (vWorldPos.xy - uProjEye.xy) * sRef;
    vec2 projUv = vec2(pRef.x / uProjWH.x + 0.5, (pRef.y - uProjYBase) / uProjWH.y);
    /* Clamp away from bottom dark museum frame border on qianli (v >= 0.058)! */
    float vBotClamp = abs(uThemeId - 0.0) < 0.2 ? 0.058 : 0.004;
    vec2 paintUv = clamp(projUv, vec2(0.003, vBotClamp), vec2(0.997, 0.996));

    /* 1. Authentic Ultra-HD Original Painting Sample + Crisp Local Ink-Trace (墨痕) Micro-Contrast! */
    vec3 paintRgb = texture2D(uCanvasMap, paintUv).rgb;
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
    vec3 cunfaNrm = (texture2D(uRockCunfaNormal, vWorldPos.zy * sFreq).rgb * 2.0 - 1.0) * bw.x
                  + (texture2D(uRockCunfaNormal, vWorldPos.xz * sFreq).rgb * 2.0 - 1.0) * bw.y
                  + (texture2D(uRockCunfaNormal, vWorldPos.xy * sFreq).rgb * 2.0 - 1.0) * bw.z;

    /* Fine silk-paper weave + subtle mineral crystal sparkle grain */
    float microGran = texture2D(uBrushTex, vWorldPos.xy * 0.42 + vWorldPos.zy * 0.38).r;
    float fineMineral = texture2D(uBrushTex, vWorldPos.xy * 1.65 - vWorldPos.zy * 1.48).r;
    float cLuma = max(0.18, luma(cunfaCol));

    /* For hidden gorge walls & back slopes (vFrontVis -> 0), synthesize luminous Northern Song 三矾九染 mineral strata */
    vec3 sideCol;
    if (abs(uThemeId - 0.0) < 0.2) {
      vec3 ochreBase = vec3(0.58, 0.46, 0.26);
      vec3 malachite = vec3(0.28, 0.51, 0.36);
      vec3 azurite   = vec3(0.19, 0.39, 0.57);
      vec3 strat = mix(ochreBase, malachite, smoothstep(0.06, 0.44, vElevNorm));
      strat = mix(strat, azurite, smoothstep(0.40, 0.86, vElevNorm));
      vec3 pureCunfa = strat * (0.62 + 0.72 * cLuma);
      pureCunfa = mix(pureCunfa, uInkColor * 1.05, smoothstep(0.38, 0.18, cLuma) * (0.28 + 0.20 * slopeSteep));
      float pLuma = max(0.18, c0);
      vec3 harmSide = mix(pureCunfa, cunfaCol * (paintRgb / pLuma) * 0.78, 0.48 * vFrontVis);
      sideCol = harmSide;
    } else {
      float pLuma = max(0.16, c0);
      sideCol = mix(cunfaCol, cunfaCol * (paintRgb / pLuma) * 0.74, 0.46);
      sideCol = mix(sideCol, paintRgb * (0.64 + 0.56 * cLuma), 0.36);
    }

    /* Smooth front-painting vs oblique/occluded-Cunfa transition (authentic brushwork, zero zebra banding!) */
    float inBounds = smoothstep(0.0, 0.025, projUv.x) * smoothstep(1.0, 0.975, projUv.x)
                   * smoothstep(0.0, 0.03, projUv.y) * smoothstep(1.0, 0.97, projUv.y);
    float frontW = smoothstep(0.08, 0.44, geoN.z) * inBounds * smoothstep(0.16, 0.82, vFrontVis);
    vec3 albedo = mix(sideCol, paintRgb, frontW);

    /* Dual-scale authentic Song 斧劈皴 rock brushwork micro-relief up close (crisp & organic, zero synthetic stripes) */
    vec3 cMed = texture2D(uRockCunfaMap, vWorldPos.zy * 0.24).rgb * bw.x
              + texture2D(uRockCunfaMap, vWorldPos.xz * 0.24).rgb * bw.y
              + texture2D(uRockCunfaMap, vWorldPos.xy * 0.24).rgb * bw.z;
    vec3 cFine = texture2D(uRockCunfaMap, vWorldPos.zy * 0.72).rgb * bw.x
               + texture2D(uRockCunfaMap, vWorldPos.xz * 0.72).rgb * bw.y
               + texture2D(uRockCunfaMap, vWorldPos.xy * 0.72).rgb * bw.z;
    vec3 cMedNrm = (texture2D(uRockCunfaNormal, vWorldPos.zy * 0.24).rgb * 2.0 - 1.0) * bw.x
                 + (texture2D(uRockCunfaNormal, vWorldPos.xz * 0.24).rgb * 2.0 - 1.0) * bw.y
                 + (texture2D(uRockCunfaNormal, vWorldPos.xy * 0.24).rgb * 2.0 - 1.0) * bw.z;
    vec3 cFineNrm = (texture2D(uRockCunfaNormal, vWorldPos.zy * 0.52).rgb * 2.0 - 1.0) * bw.x
                  + (texture2D(uRockCunfaNormal, vWorldPos.xz * 0.52).rgb * 2.0 - 1.0) * bw.y
                  + (texture2D(uRockCunfaNormal, vWorldPos.xy * 0.52).rgb * 2.0 - 1.0) * bw.z;

    float strataMod = (luma(cMed) - 0.50) * 0.58 + (luma(cFine) - 0.50) * 0.42;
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
    vec3 lit = albedo * uPaintGrade * shade * warmCoolTint;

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

    /* SanYuan Atmospheric Depth Perspective (近浓 -> 中润 -> 远淡) with warm sun-kissed valley haze */
    float depthMist = pow(vDepthNorm, 1.80) * 0.33 * clamp(uMistStrength, 0.4, 2.2);
    float distFog = clamp(1.0 - exp(-max(vViewDist - 22.0, 0.0) * uFogDensity * (0.65 + 0.65 * uMistStrength)), 0.0, 0.72);
    float valleyWave = 0.78 + 0.22 * sin(vWorldPos.x * 0.09 + vWorldPos.z * 0.06);
    float valleyMist = exp(-max(vWorldPos.y, 0.0) * 0.32) * 0.20 * valleyWave * clamp(uMistStrength - 0.3, 0.0, 1.6) * smoothstep(0.12, 0.65, vDepthNorm);
    float edgeFade = (1.0 - inBounds) * 0.38;
    float sunGlowHaze = pow(max(dot(-V, L), 0.0), 4.0) * 0.16;
    vec3 mistTint = mix(uFogColor, uSunColor * 0.92, sunGlowHaze * clamp(dot(uPaintGrade, vec3(0.33)), 0.25, 1.0));
    vec3 col = mix(lit, mistTint, clamp(depthMist + distFog * 0.48 + valleyMist + edgeFade, 0.0, 0.78));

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
  uniform float uBlueprint;

  float luma(vec3 c) { return dot(c, vec3(0.299, 0.587, 0.114)); }

  void main() {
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
    vec3 mistCol = mix(uFogColor, mix(uFogColor, uSunColor * 0.94, 0.22), cloudBelt);
    vec3 col = mix(lit, mistCol, clamp(vDepthNorm * 0.30 + distFog * 0.46 + baseMist + cloudBelt, 0.12, 0.82));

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

  void main() {
    vUv = uv;
    #if defined(USE_COLOR_ALPHA)
      vVColor = color.rgb;
    #elif defined(USE_COLOR)
      vVColor = color.rgb;
    #else
      vVColor = vec3(1.0);
    #endif

    vec4 wp = modelMatrix * vec4(position, 1.0);
    if (uIsFoliage > 2.5) {
      /* 2.5D Song Gongbi figure stays poised & distortion-free (zero jelly wobble) */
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
  uniform float uLanternBoost;
  uniform float uBlueprint;
  uniform float uThemeId;
  uniform float uIsLantern;
  uniform float uRoughness;
  uniform float uIsFigure;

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

  void main() {
    vec3 geoN = normalize(vWorldNormal) * (gl_FrontFacing ? 1.0 : -1.0);
    vec3 V = normalize(cameraPosition - vWorldPos);
    vec3 L = normalize(uSunDir);

    vec3 albedo = uBaseColor;
    float alpha = 1.0;
    if (uHasMap > 0.5) {
      vec4 tex = texture2D(uMap, vUv);
      albedo *= tex.rgb;
      alpha = tex.a;
      float cut = uIsFigure > 0.5 ? 0.10 : 0.24;
      if (uAlphaCutout > 0.5 && alpha < cut) discard;
    }

    albedo *= mix(vec3(1.0), clamp(vVColor, 0.35, 1.0), 0.72);

    /* Painting Substrate Color-Temperature Unification */
    if (abs(uThemeId - 2.0) < 0.2 && uIsLantern < 0.5) {
      float l = dot(albedo, vec3(0.36, 0.46, 0.18));
      vec3 sepiaInk = vec3(l * 1.12, l * 0.98, l * 0.68);
      albedo = mix(albedo, sepiaInk, 0.62);
    } else if (abs(uThemeId - 0.0) < 0.2 && uIsLantern < 0.5) {
      albedo = mix(albedo, albedo * vec3(0.88, 0.94, 0.84) + vec3(0.032, 0.030, 0.015), 0.24);
    } else if (abs(uThemeId - 1.0) < 0.2 && uIsLantern < 0.5) {
      float l = dot(albedo, vec3(0.34, 0.48, 0.18));
      vec3 xuanInk = vec3(l * 1.06, l * 1.00, l * 0.87);
      albedo = mix(albedo, xuanInk, 0.65);
    }

    if (uIsLantern < 0.5 && uIsFigure < 0.5 && vWorldPos.y < 0.16 && vWorldPos.y > -0.6) {
      float wetBase = smoothstep(0.16, -0.05, vWorldPos.y);
      albedo *= mix(1.0, 0.74, wetBase * 0.65);
    }

    vec3 N = geoN;
    if (uHasNormalMap > 0.5 && uAlphaCutout < 0.5) {
      vec3 mapN = texture2D(uNormalMap, vUv).xyz * 2.0 - 1.0;
      N = perturbNormal(vWorldPos, geoN, vUv, mapN, 0.95);
    }

    float weave = texture2D(uBrushTex, vWorldPos.xy * 0.45 + vWorldPos.zy * 0.35).r;
    float grainMod = mix(1.0 - uPaperGain * 0.52, 1.0 + uPaperGain * 0.32, weave);

    float ndotl = dot(N, L);
    float halfLam = clamp(ndotl * 0.45 + 0.62, 0.0, 1.0);
    float skyFill = clamp(N.y * 0.28 + 0.76, 0.45, 1.0);
    vec3 lit = albedo * (uAmbientColor * skyFill * 0.54 + uSunColor * halfLam * 0.68) * uPaintGrade;
    lit *= grainMod;

    /* PBR roughness-driven specular sheen (glazed celadon/brass vs. matte cedar/stone/silk) + river bounce light */
    if (uAlphaCutout < 0.5 && uIsLantern < 0.5) {
      vec3 H = normalize(L + V);
      float rClamped = clamp(uRoughness, 0.18, 1.0);
      float shininess = mix(64.0, 14.0, rClamped);
      float specAmt = mix(0.36, 0.05, rClamped) + 0.16 * uWet;
      float specTile = pow(max(dot(N, H), 0.0), shininess) * smoothstep(-0.05, 0.65, ndotl);
      float rimLight = pow(1.0 - clamp(abs(dot(N, V)), 0.0, 1.0), 3.0) * max(N.y * 0.6 + 0.4, 0.0);
      float dayVis = clamp(dot(uPaintGrade, vec3(0.33)), 0.25, 1.0);
      float riverBounce = clamp(-N.y, 0.0, 1.0) * exp(-max(vWorldPos.y, 0.0) * 0.35);
      lit += uSunColor * specTile * specAmt * dayVis;
      lit += uAmbientColor * rimLight * (uIsFigure > 0.5 ? 0.14 : 0.10) * dayVis;
      if (abs(uThemeId - 0.0) < 0.2) {
        lit += albedo * vec3(0.24, 0.44, 0.36) * riverBounce * 0.22 * dayVis;
      }
    }

    if (uAlphaCutout > 0.5) {
      if (uIsFigure > 0.5) {
        /* Authentic 2.5D Northern Song Gongbi figure: gentle cylindrical volume shading + warm silk response */
        float cylShd = mix(0.84, 1.08, clamp(halfLam, 0.0, 1.0));
        float volCurve = mix(0.90, 1.04, clamp(abs(dot(geoN, V)), 0.0, 1.0));
        lit = albedo * uPaintGrade * cylShd * volCurve;
        float nightLan = smoothstep(0.45, 2.2, uLanternBoost);
        lit += albedo * vec3(1.0, 0.74, 0.38) * nightLan * 0.24;
      } else {
        /* Warm backlit leaf translucency for willows & Song mountain pines */
        float backLight = pow(clamp(dot(-V, L), 0.0, 1.0), 3.0) * 0.26;
        lit = albedo * uPaintGrade * mix(0.84, 1.10, clamp(halfLam, 0.0, 1.0));
        lit += albedo * uSunColor * backLight * 0.85;
      }
    }

    lit = mix(lit, lit * (0.76 + 0.36 * lit), uWet * 0.42);

    if (uAlphaCutout < 0.5 && uIsLantern < 0.5) {
      float ndotv = clamp(abs(dot(geoN, V)), 0.0, 1.0);
      float rim = pow(1.0 - ndotv, 2.8);
      /* Distance-adaptive calligraphic ink rim (Tie-Xian-Miao 铁线描) so figures & carvings stay painterly */
      float closeSoft = uIsFigure > 0.5 ? 0.72 : mix(0.56, 1.0, smoothstep(1.5, 6.5, vViewDist));
      float inkEdge = smoothstep(0.42, 0.90, rim) * uInkOutline * closeSoft;
      lit = mix(lit, uInkColor, clamp(inkEdge, 0.0, 0.48));
    }

    if (uSnow > 0.01 && uIsLantern < 0.5) {
      float sMask = smoothstep(0.54 - uSnow * 0.24, 0.86, N.y + weave * 0.24 * uSnow);
      if (uAlphaCutout > 0.5) sMask *= 0.48;
      vec3 snowCol = mix(vec3(0.88, 0.89, 0.91), uSunColor * 0.95, 0.25);
      lit = mix(lit, snowCol, sMask * uSnow * 0.86);
    }

    if (uIsLantern > 0.5) {
      float flicker = 0.92 + 0.08 * sin(uTime * 3.1 + vWorldPos.x * 2.0 + vWorldPos.z);
      float nightW = smoothstep(0.22, 1.15, uLanternBoost);
      vec3 daySilk = vec3(0.22, 0.14, 0.07) * uPaintGrade;
      vec3 nightGlow = max(uEmissive, vec3(1.0, 0.68, 0.24)) * (0.95 + uLanternBoost * 1.05) * flicker;
      lit = mix(daySilk, nightGlow, nightW);
    }

    float distFog = 1.0 - exp(-max(vViewDist - 12.0, 0.0) * uFogDensity * (0.65 + 0.55 * uMistStrength));
    float totalFog = clamp(distFog, 0.0, 0.75);
    if (uIsLantern > 0.5) totalFog *= 0.28;
    vec3 col = mix(lit, uFogColor, totalFog);

    if (uBlueprint > 0.01 && (uAlphaCutout < 0.5 || uIsFigure > 0.5)) {
      float ndotv = clamp(abs(dot(geoN, V)), 0.0, 1.0);
      float rim = pow(1.0 - ndotv, 2.2);
      vec3 bp = mix(vec3(0.93, 0.89, 0.82), vec3(0.70, 0.30, 0.20), 0.24);
      bp = mix(bp, vec3(0.13, 0.16, 0.15), smoothstep(0.28, 0.76, rim) * 0.88);
      col = mix(col, bp, uBlueprint * 0.88);
    }

    /* Opaque / alpha-cutout foliage must output alpha=1.0 so Canvas2D postcard capture never bleeds cream paper through leaves! */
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

const SKY_FRAG = /* glsl */`
  varying vec3 vDir;
  uniform vec3 uSkyTop; uniform vec3 uSkyMid; uniform vec3 uSkyBot;
  uniform vec3 uFogColor; uniform vec3 uSunDir; uniform vec3 uSunDisc;
  uniform vec3 uPaintGrade; uniform float uTime; uniform float uThemeId;
  uniform float uMistStrength; uniform float uLanternBoost;
  uniform sampler2D uBrushTex;

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  void main() {
    vec3 d = normalize(vDir);
    vec3 L = normalize(uSunDir);
    float h = clamp(d.y, -0.18, 1.0);
    float az = atan(d.z, d.x);

    /* Base sky vertical dome gradient + warm horizon scattering band */
    vec3 col = mix(uSkyBot, uSkyMid, smoothstep(-0.04, 0.22, h));
    col = mix(col, uSkyTop, smoothstep(0.18, 0.78, h));

    /* Horizon atmospheric glow (warmer toward sun azimuth, airy silk mist all around) */
    float sDot = max(dot(d, L), 0.0);
    float horizonBand = exp(-abs(max(h, 0.0)) * 7.5);
    float sunAzGlow = pow(sDot, 5.0) * (0.20 + 0.22 * horizonBand);
    col = mix(col, mix(uFogColor, uSunDisc, 0.34), horizonBand * 0.42);
    col += uSunDisc * (sunAzGlow * 0.34 + pow(sDot, 22.0) * 0.14 + smoothstep(0.9962, 0.9990, sDot) * 0.52);

    /* Multi-layered drifting Song silk-wash high & mid cloud veils */
    if (h > 0.005) {
      vec2 skyPlane = d.xz / (h + 0.22);
      float drift = uTime * 0.0065;
      float c1 = texture2D(uBrushTex, skyPlane * 0.13 + vec2(drift, drift * 0.35)).r;
      float c2 = texture2D(uBrushTex, skyPlane * 0.28 + vec2(-drift * 1.4, drift * 0.55) + vec2(0.37, 0.19)).r;
      float c3 = texture2D(uBrushTex, vec2(az * 0.95 + drift * 0.6, h * 3.8)).r;
      float cloudField = c1 * 0.50 + c2 * 0.32 + c3 * 0.18;
      float cloudMask = smoothstep(0.46, 0.78, cloudField) * smoothstep(0.01, 0.16, h) * smoothstep(0.92, 0.32, h);
      float wispyStreak = smoothstep(0.54, 0.84, c3 * 0.62 + c1 * 0.38) * smoothstep(0.02, 0.12, h) * smoothstep(0.55, 0.14, h);
      vec3 cloudLit = mix(mix(uSkyBot, uSunDisc, 0.44), uSunDisc * 1.04, pow(sDot, 3.0) * 0.65);
      vec3 cloudShd = mix(uSkyMid, uFogColor, 0.48);
      vec3 cloudCol = mix(cloudShd, cloudLit, smoothstep(0.48, 0.76, c1 * 0.65 + c2 * 0.35));
      float cloudAmt = clamp((cloudMask * 0.44 + wispyStreak * 0.24) * clamp(0.65 + 0.35 * uMistStrength, 0.45, 1.35), 0.0, 0.65);
      col = mix(col, cloudCol, cloudAmt);
    }

    /* Subtle night stars & moonlit sheen when in night mood */
    float nightW = smoothstep(1.35, 2.35, uLanternBoost);
    if (nightW > 0.02 && h > 0.08) {
      vec2 starUv = vec2(az * 24.0, h * 42.0);
      vec2 cell = floor(starUv);
      vec2 f = fract(starUv) - 0.5;
      float rnd = hash21(cell);
      if (rnd > 0.968) {
        float dist = length(f - (vec2(hash21(cell + 13.1), hash21(cell + 29.7)) - 0.5) * 0.55);
        float twinkle = 0.68 + 0.32 * sin(uTime * (1.8 + rnd * 3.0) + rnd * 40.0);
        float star = smoothstep(0.11, 0.015, dist) * twinkle * smoothstep(0.08, 0.34, h);
        col += vec3(0.88, 0.94, 1.0) * star * nightW * 0.65;
      }
    }

    /* Ultra-distant Pingyuan (平远) layered azurite-malachite mountain silhouettes along horizon for Qianli! */
    if (abs(uThemeId - 0.0) < 0.2) {
      float dayVis = clamp(dot(uPaintGrade, vec3(0.33)), 0.32, 1.0);
      /* Far faint azurite range (重岫远山) */
      float ridgeFar = 0.048
        + sin(az * 4.0 + 0.6) * 0.022
        + sin(az * 9.0 - 1.3) * 0.013
        + sin(az * 17.0 + 2.4) * 0.007
        + cos(az * 29.0 - 0.7) * 0.0035;
      float maskFar = smoothstep(ridgeFar + 0.006, ridgeFar - 0.004, h) * smoothstep(-0.08, 0.002, h);
      vec3 farPeakCol = mix(vec3(0.24, 0.42, 0.52), vec3(0.38, 0.50, 0.46), smoothstep(0.0, ridgeFar, h)) * uPaintGrade;
      farPeakCol = mix(uFogColor, farPeakCol, 0.42 * dayVis);
      float farBaseMist = smoothstep(0.0, 0.036, h);
      col = mix(col, mix(uFogColor, farPeakCol, 0.45 + 0.55 * farBaseMist), maskFar * 0.62);

      /* Closer soft malachite foothills veiled in horizon haze */
      float ridgeNear = 0.028
        + sin(az * 6.0 + 2.2) * 0.014
        + cos(az * 13.0 + 0.4) * 0.009
        + sin(az * 23.0 - 1.8) * 0.0045;
      float maskNear = smoothstep(ridgeNear + 0.004, ridgeNear - 0.003, h) * smoothstep(-0.08, 0.001, h);
      vec3 nearPeakCol = mix(vec3(0.34, 0.47, 0.38), vec3(0.22, 0.43, 0.44), smoothstep(0.0, ridgeNear, h)) * uPaintGrade;
      nearPeakCol = mix(uFogColor, nearPeakCol, 0.56 * dayVis);
      float nearBaseMist = smoothstep(-0.005, 0.022, h);
      col = mix(col, mix(uFogColor, nearPeakCol, 0.38 + 0.62 * nearBaseMist), maskNear * 0.72);
    }

    /* Authentic woven antique-silk scroll grain (fine vertical warp + subtle horizontal weft) */
    float warp = texture2D(uBrushTex, vec2(az * 4.2, d.y * 0.85)).r;
    float weft = texture2D(uBrushTex, vec2(az * 0.90, d.y * 3.8)).r;
    float silk = warp * 0.56 + weft * 0.44;
    col *= mix(0.955, 1.045, silk);

    gl_FragColor = vec4(col, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

const WATER_VERT = /* glsl */`
  varying vec3 vWorldPos; varying float vViewDist;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    vec4 mvPos = viewMatrix * wp;
    vViewDist = -mvPos.z;
    gl_Position = projectionMatrix * mvPos;
  }
`;

const WATER_FRAG = /* glsl */`
  varying vec3 vWorldPos; varying float vViewDist;
  uniform float uTime; uniform float uFlowPhase; uniform vec2 uFlowDir; uniform float uFlowSpeed;
  uniform vec4 uRipples[12]; uniform vec4 uBoatWake;
  uniform vec3 uWaterDeep; uniform vec3 uWaterShallow;
  uniform vec3 uSkyTop; uniform vec3 uSkyMid; uniform vec3 uSkyBot;
  uniform vec3 uFogColor; uniform vec3 uSunDir; uniform vec3 uSunDisc;
  uniform vec3 uPaintGrade;
  uniform float uFogDensity; uniform float uMistStrength; uniform float uThemeId;
  uniform float uLanternBoost; uniform float uBlueprint;
  uniform sampler2D uBrushTex;
  uniform sampler2D uQianliMap;
  uniform sampler2D uHeightMap;
  uniform vec4 uHeightBounds;
  uniform float uHasHeightMap;

  /* Sample realistic multi-directional wave height & analytical gradient for crisp water normals */
  vec3 evalWave(vec2 p, vec2 fDir, vec2 fPerp, float phase) {
    float along = dot(p, fDir);
    float across = dot(p, fPerp);

    /* 4 cross-propagating capillary & swell waves */
    float a1 = along * 1.45 + across * 0.42 - phase * 1.35;
    float a2 = along * 2.65 - across * 1.15 - phase * 1.85;
    float a3 = along * 4.80 + across * 2.40 - phase * 2.45;
    float a4 = across * 3.50 - along * 1.10 + phase * 0.95;

    float h = sin(a1) * 0.34 + sin(a2) * 0.24 + sin(a3) * 0.14 + sin(a4) * 0.18;
    float dAlong = cos(a1) * 1.45 * 0.34 + cos(a2) * 2.65 * 0.24 + cos(a3) * 4.80 * 0.14 - cos(a4) * 1.10 * 0.18;
    float dAcross = cos(a1) * 0.42 * 0.34 - cos(a2) * 1.15 * 0.24 + cos(a3) * 2.40 * 0.14 + cos(a4) * 3.50 * 0.18;

    vec2 gradXZ = fDir * dAlong + fPerp * dAcross;
    return vec3(gradXZ, h);
  }

  vec3 sampleSkyEnv(vec3 dir, vec3 sunDir) {
    float h = clamp(dir.y, 0.0, 1.0);
    vec3 sky = mix(uSkyBot, uSkyMid, smoothstep(0.0, 0.24, h));
    sky = mix(sky, uSkyTop, smoothstep(0.20, 0.78, h));
    float sDot = max(dot(dir, sunDir), 0.0);
    sky += uSunDisc * pow(sDot, 10.0) * 0.26;
    return sky;
  }

  void main() {
    vec2 p = vWorldPos.xz;
    vec3 V = normalize(cameraPosition - vWorldPos);
    vec3 L = normalize(uSunDir);
    vec2 fDir = normalize(uFlowDir + vec2(0.0001, 0.0));
    vec2 fPerp = vec2(-fDir.y, fDir.x);
    float along = dot(p, fDir);
    float across = dot(p, fPerp);

    /* Distance-adaptive anti-aliasing fade (crisp near, silky far without shimmer) */
    float nearDetail = exp(-vViewDist * 0.020);
    float microDetail = exp(-vViewDist * 0.045);

    /* Dual-scale advected brushwork water noise (zero phase jumps when adjusting water speed) */
    vec2 uv1 = p * 0.062 - fDir * (uFlowPhase * 0.044) + fPerp * sin(uTime * 0.22 + along * 0.10) * 0.016;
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

    /* Physical multi-wave surface gradient */
    vec3 wv = evalWave(p, fDir, fPerp, uFlowPhase);
    vec2 waveGrad = wv.xy * (0.048 * nearDetail + 0.014) + vec2(r1x + r2x * 0.7, r1z + r2z * 0.7) * (1.85 * nearDetail + 0.45);

    /* Flowing ink-wash current streaks + delicate Song 水波纹 / 网巾纹 wavelets */
    float flowWave = sin(across * 2.8 + sin(along * 0.38 - uFlowPhase * 1.40) * 1.6 + r1 * 3.4) * 0.5 + 0.5;
    float flowTex = texture2D(uBrushTex, vec2(along * 0.068 - uFlowPhase * 0.095, across * 0.20)).r;
    float flowStreak = smoothstep(0.74, 0.96, flowWave) * smoothstep(0.36, 0.78, flowTex) * (0.10 + 0.10 * min(uFlowSpeed, 2.2));
    float songNet1 = sin(across * 4.4 + sin(along * 1.15 - uFlowPhase * 1.15) * 1.85 + r2 * 2.6) * 0.5 + 0.5;
    float songNet2 = sin(across * 4.4 - sin(along * 1.15 - uFlowPhase * 0.95) * 1.65 + r1 * 2.4 + 1.57) * 0.5 + 0.5;
    float songScalePattern = smoothstep(0.82, 0.97, max(songNet1, songNet2)) * microDetail;
    float wave1 = sin(p.y * 2.5 + p.x * 0.18 + ripple * 4.2 - uFlowPhase * 0.95) * 0.5 + 0.5;
    float wave2 = sin(p.y * 5.0 - p.x * 0.31 + r2 * 3.0 - uFlowPhase * 0.72) * 0.5 + 0.5;
    float strokeThin = smoothstep(0.78, 0.96, wave1) * 0.10 + smoothstep(0.85, 0.98, wave2) * 0.06 + flowStreak + songScalePattern * 0.08;
    float inkWave = smoothstep(0.86, 0.98, 1.0 - wave1) * 0.08 * nearDetail;

    /* Real-time terrain height & shoreline depth map (from terrain_meta.json!) */
    float shoreProx = 0.0;
    float shallowW = 0.0;
    float hillAO = 0.0;
    float shoreFoam = 0.0;
    if (uHasHeightMap > 0.5) {
      vec2 hUv = vec2(
        (p.x - uHeightBounds.x) / max(0.01, uHeightBounds.y - uHeightBounds.x),
        (p.y - uHeightBounds.z) / max(0.01, uHeightBounds.w - uHeightBounds.z)
      );
      float inH = smoothstep(0.0, 0.03, hUv.x) * smoothstep(1.0, 0.97, hUv.x)
                * smoothstep(0.0, 0.03, hUv.y) * smoothstep(1.0, 0.97, hUv.y);
      if (inH > 0.001) {
        vec4 hs = texture2D(uHeightMap, clamp(hUv, 0.002, 0.998));
        float terrH = hs.r * 5.0 - 1.0;
        /* Soft shoreline band where terrain slopes beneath y=0 (-0.92..0.05) */
        shallowW = smoothstep(-0.92, 0.04, terrH) * inH;
        shoreProx = smoothstep(-0.46, 0.04, terrH) * inH;
        hillAO = hs.g * inH;
        /* Gentle breathing lapping ripples along every mountain & island shoreline */
        float lapPhase = shoreProx * 14.0 - uTime * 2.2 + r1 * 4.5;
        float lapLine = smoothstep(0.62, 0.96, sin(lapPhase) * 0.5 + 0.5) * shoreProx * (1.0 - smoothstep(0.92, 1.0, shoreProx));
        float edgeKiss = smoothstep(0.64, 0.98, shoreProx) * (0.55 + 0.45 * r2);
        shoreFoam = clamp((lapLine * 0.52 + edgeKiss * 0.48) * (0.45 + 0.55 * nearDetail), 0.0, 0.85);
        waveGrad += vec2(r1x, r1z) * shoreProx * 1.4;
      }
    }

    /* Universal Interactive Concentric Water Ripples (clicks, oars, wading, rain, waterfall!) */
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
          float ring = sin((dist - rad) * 8.6);
          intRipple += ring * env;
          vec2 dir = diff / max(dist, 0.001);
          intGrad += dir * cos((dist - rad) * 8.6) * env * 0.42;
        }
      }
    }

    /* Live Kelvin V-Wake trailing behind the active sailing boat */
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
        intGrad += bRight * (dot(rel, bRight) >= 0.0 ? 1.0 : -1.0) * wakeFoam * 0.48;
      }
    }

    /* Combined perturbed water surface normal */
    vec3 N = normalize(vec3(waveGrad.x + intGrad.x * 0.72, 1.0, waveGrad.y + intGrad.y * 0.72));
    float ndotv = clamp(dot(N, V), 0.02, 1.0);
    /* Physically motivated Schlick Fresnel for clear reflective river water */
    float fresnel = 0.05 + 0.95 * pow(1.0 - ndotv, 3.6);
    float dayVis = clamp(dot(uPaintGrade, vec3(0.33)), 0.30, 1.0);

    /* Water body depth absorption: deep jade-celadon core -> warm mineral shallows near banks */
    vec3 shallowTint = mix(uWaterShallow, vec3(0.68, 0.66, 0.45) * uPaintGrade, 0.32 * shoreProx);
    vec3 waterBody = mix(uWaterDeep, shallowTint, clamp(shallowW * 0.68 + ripple * 0.20, 0.0, 1.0));
    /* Subtle subsurface emerald-jade water translucency when sunlight penetrates waves */
    float sss = pow(clamp(dot(V, -L + N * 0.45), 0.0, 1.0), 3.0) * (0.35 + 0.65 * max(0.0, wv.z));
    waterBody += vec3(0.045, 0.115, 0.085) * sss * dayVis * (abs(uThemeId - 0.0) < 0.2 ? 1.0 : 0.25);

    vec3 R_env = reflect(-V, N);
    vec3 skyRefl = sampleSkyEnv(vec3(R_env.x, max(0.01, R_env.y), R_env.z), L);
    /* Gentle drifting cloud shimmer inside the sky reflection */
    float skyCloud = texture2D(uBrushTex, p * 0.016 + R_env.xz * 0.42 + vec2(uTime * 0.005, 0.0)).r;
    skyRefl = mix(skyRefl, mix(skyRefl, uSunDisc, 0.30), smoothstep(0.50, 0.80, skyCloud) * 0.32 * dayVis);

    vec3 baseCol = mix(waterBody, skyRefl, clamp(fresnel * 0.68, 0.08, 0.72));
    baseCol *= mix(0.95, 1.05, silkGrain);

    if (abs(uThemeId - 1.0) < 0.2) {
      baseCol = mix(uWaterShallow, uWaterDeep, 0.20 + strokeThin * 1.20) * mix(0.96, 1.04, silkGrain);
      baseCol = mix(baseCol, skyRefl, clamp(fresnel * 0.28, 0.04, 0.34));
    } else if (abs(uThemeId - 2.0) < 0.2) {
      float creekMask = exp(-pow(p.x / 10.5, 2.0)) * smoothstep(-25.0, -8.0, p.y) * smoothstep(3.0, -8.0, p.y);
      baseCol = mix(uFogColor, baseCol + vec3(0.04, 0.04, 0.02) * strokeThin, creekMask * 0.58);
    } else {
      /* 《千里江山图》 Liquid Mirrored Azurite-Malachite Mountain Reflections perturbed by real wave normals! */
      float zShift = max(8.0, -p.y + 8.0);
      float rawU = (p.x / (52.8 * (20.0 + zShift) / 30.0)) + 0.5;
      float uEdgeFade = smoothstep(0.01, 0.10, rawU) * smoothstep(0.99, 0.90, rawU);
      vec2 reflWarp = N.xz * vec2(0.095, 0.19) + intGrad * 0.018;
      float uRefl = clamp(rawU + reflWarp.x, 0.03, 0.97);
      float vRefl = clamp(0.45 + (p.y * 0.0085) + reflWarp.y + (r2 - 0.5) * 0.024, 0.14, 0.74);
      vec3 reflCol = texture2D(uQianliMap, vec2(uRefl, vRefl)).rgb * uPaintGrade * mix(0.56, 1.02, dayVis);
      /* Deepen mirrored pigments slightly as real water absorbs reflected light */
      reflCol *= vec3(0.84, 0.92, 0.90);
      float hillReflBoost = 0.20 + hillAO * 0.24 + fresnel * 0.28;
      float reflAmt = clamp(hillReflBoost, 0.14, 0.54) * smoothstep(16.0, -14.0, p.y) * uEdgeFade * dayVis;
      baseCol = mix(baseCol, reflCol, reflAmt);

      /* Delicate Song brushwork water-crest highlights, sunlit shallow caustics & ink wave troughs */
      float caustic = smoothstep(0.56, 0.90, r1 * r2 * 2.15) * shoreProx * nearDetail * dayVis;
      baseCol += vec3(0.11, 0.14, 0.09) * caustic * 0.55;
      baseCol += vec3(0.055, 0.062, 0.044) * strokeThin * dayVis;
      baseCol += vec3(0.065, 0.072, 0.058) * songScalePattern * (0.35 + 0.65 * fresnel) * dayVis;
      baseCol *= (1.0 - inkWave * 0.62);
    }

    /* Ambient occlusion along mountain coastlines (soft water shadow under cliffs & banks) */
    baseCol *= (1.0 - clamp(hillAO * 0.24 + shoreProx * 0.14, 0.0, 0.34));

    /* Apply interactive concentric ink-gold ripple highlights, boat wake foam & shoreline lapping foam */
    float rippleVis = clamp(dot(uPaintGrade, vec3(0.33)), 0.45, 1.0);
    baseCol += (vec3(0.16, 0.15, 0.11) * max(0.0, intRipple) - vec3(0.06, 0.06, 0.05) * max(0.0, -intRipple)) * rippleVis;
    vec3 foamCol = mix(uWaterShallow, vec3(0.95, 0.92, 0.84), 0.65) * uPaintGrade;
    baseCol = mix(baseCol, foamCol, clamp(wakeFoam * 0.68 + flowStreak * 0.34 + shoreFoam * 0.42, 0.0, 0.72));

    /* Bridge, waterside pavilion & moored/live boat soft contact shadows */
    float contactDark = 0.0;
    if (abs(uThemeId - 0.0) < 0.2) {
      vec2 db = (p - vec2(-5.5, -15.0)) / vec2(5.1, 1.25);
      vec2 dp = (p - vec2(-26.8, -10.8)) / vec2(1.4, 1.15);
      vec2 d1 = (p - vec2(-2.5, -10.5)) / vec2(1.15, 0.48);
      vec2 d2 = (p - vec2(-1.4, -9.6)) / vec2(1.0, 0.44);
      vec2 d3 = (p - vec2(-12.8, -9.2)) / vec2(1.05, 0.45);
      contactDark = max(max(exp(-dot(db, db) * 1.45), exp(-dot(dp, dp) * 1.65)),
                        max(max(exp(-dot(d1, d1) * 1.8), exp(-dot(d2, d2) * 1.8)), exp(-dot(d3, d3) * 1.8))) * 0.34;
    } else if (abs(uThemeId - 1.0) < 0.2) {
      vec2 dc = (p - vec2(6.6, -12.4)) / vec2(2.4, 1.3);
      vec2 df = (p - vec2(-9.8, -9.8)) / vec2(1.0, 0.40);
      vec2 dw = (p - vec2(1.2, -9.2)) / vec2(1.2, 0.46);
      contactDark = max(exp(-dot(dc, dc) * 1.6), max(exp(-dot(df, df) * 2.0), exp(-dot(dw, dw) * 1.8))) * 0.16;
    }
    /* Real-time rotated shadow beneath the sightseeing barge whether moored at bank or cruising! */
    if (length(uBoatWake.xy) > 0.1) {
      vec2 bFwd = vec2(sin(uBoatWake.z), cos(uBoatWake.z));
      vec2 bRight = vec2(-bFwd.y, bFwd.x);
      vec2 relB = p - uBoatWake.xy;
      vec2 dBarge = vec2(dot(relB, bRight) / 0.42, dot(relB, bFwd) / 1.05);
      contactDark = max(contactDark, exp(-dot(dBarge, dBarge) * 1.75) * 0.34);
    }
    baseCol *= (1.0 - contactDark);

    /* Dual-lobe solar/lunar water specular ("浮光跃金": soft broad sheen + crisp sparkling wave glints!) */
    vec3 H = normalize(L + V);
    float specBroad = pow(max(dot(N, H), 0.0), 26.0) * 0.22;
    float specGlint = pow(max(dot(N, H), 0.0), 170.0) * (0.75 + 0.55 * wave1 + abs(intRipple) * 0.85) * (0.35 + 0.65 * nearDetail);
    float specScale = abs(uThemeId - 1.0) < 0.2 ? 0.26 : abs(uThemeId - 2.0) < 0.2 ? 0.22 : 0.62;
    baseCol += uSunDisc * (specBroad + specGlint) * specScale;

    /* Warm shimmering lantern reflection columns at dusk & moonlit night (bridge, pavilion & tour boat!) */
    if (uLanternBoost > 0.38) {
      float waveShimmer = 0.45 + 0.55 * pow(clamp(0.5 + N.z * 3.8 + N.x * 2.2, 0.0, 1.0), 1.6);
      float boost = clamp(uLanternBoost, 0.0, 2.7);
      vec2 glowCenter = abs(uThemeId - 0.0) < 0.2 ? vec2(-5.5, -15.0) :
                        abs(uThemeId - 1.0) < 0.2 ? vec2(6.6, -12.4) : vec2(-1.4, -9.8);
      vec2 dL = (p - glowCenter) / vec2(3.8, 3.2);
      float lanGlow = exp(-dot(dL, dL) * 0.78) * waveShimmer * boost * 0.20;
      if (abs(uThemeId - 0.0) < 0.2) {
        vec2 dP = (p - vec2(-26.8, -10.8)) / vec2(1.9, 2.0);
        vec2 dV = (p - vec2(-12.6, -14.2)) / vec2(2.4, 2.2);
        lanGlow += (exp(-dot(dP, dP) * 0.95) * 0.16 + exp(-dot(dV, dV) * 1.1) * 0.11) * waveShimmer * boost;
      }
      if (length(uBoatWake.xy) > 0.1) {
        vec2 dB = (p - uBoatWake.xy) / vec2(1.3, 1.9);
        lanGlow += exp(-dot(dB, dB) * 1.25) * waveShimmer * boost * 0.18;
      }
      baseCol += vec3(1.0, 0.68, 0.28) * lanGlow;
    }

    float fogF = clamp(1.0 - exp(-vViewDist * uFogDensity * (0.68 + 0.56 * uMistStrength)), 0.0, 0.92);
    if (abs(uThemeId - 2.0) < 0.2) fogF = clamp(fogF + smoothstep(26.0, 62.0, vViewDist) * 0.85, 0.0, 1.0);
    vec3 col = mix(baseCol, uFogColor, fogF);

    /* Clean Song Xuan-paper tone for water in Baimiao Deconstruction mode! */
    if (uBlueprint > 0.01) {
      vec3 bpWat = mix(vec3(0.90, 0.86, 0.78), vec3(0.76, 0.80, 0.77), strokeThin * 3.5);
      col = mix(col, bpWat, uBlueprint * 0.88);
    }

    gl_FragColor = vec4(col, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

const WATERFALL_FRAG = /* glsl */`
  varying vec2 vUv;
  uniform float uFlowPhase; uniform vec3 uSunColor; uniform vec3 uPaintGrade; uniform sampler2D uBrushTex;
  void main() {
    float s1 = texture2D(uBrushTex, vec2(vUv.x * 2.4, vUv.y * 1.3 + uFlowPhase * 0.82)).r;
    float s2 = texture2D(uBrushTex, vec2(vUv.x * 5.2 + 0.31, vUv.y * 2.6 + uFlowPhase * 1.35)).r;
    float s3 = texture2D(uBrushTex, vec2(vUv.x * 9.0 + 0.17, vUv.y * 4.2 + uFlowPhase * 1.95)).r;
    float edgeX = smoothstep(0.0, 0.26, vUv.x) * smoothstep(1.0, 0.74, vUv.x);
    float edgeY = smoothstep(0.0, 0.14, vUv.y) * smoothstep(1.0, 0.80, vUv.y);
    float foam = smoothstep(0.22, 0.78, s1 * 0.45 + s2 * 0.38 + s3 * 0.25);
    float splashMist = smoothstep(0.32, 0.0, vUv.y) * (0.45 + 0.55 * s1);
    vec3 col = mix(vec3(0.66, 0.72, 0.68), vec3(0.96, 0.94, 0.88), clamp(foam + splashMist * 0.55, 0.0, 1.0)) * uPaintGrade * (0.82 + 0.22 * uSunColor);
    float a = edgeX * (edgeY * (0.20 + 0.50 * foam) + splashMist * 0.32);
    if (a < 0.02) discard;
    gl_FragColor = vec4(col, clamp(a, 0.0, 0.88));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

const PARTICLE_VERT = /* glsl */`
  attribute float aSeed;
  uniform float uTime; uniform float uMode; uniform vec3 uCamPos;
  varying float vAlpha; varying float vSeed;
  void main() {
    vSeed = aSeed;
    vec3 p = position;
    float fallSpeed = uMode > 3.5 ? 0.95 : uMode > 2.5 ? 1.35 : uMode > 1.5 ? 11.0 : 0.25;
    float drift = uMode > 3.5 ? 1.6 : uMode > 2.5 ? 0.9 : uMode > 1.5 ? 0.35 : 0.6;
    vec3 box = vec3(48.0, 28.0, 48.0);
    p.y -= uTime * fallSpeed * (0.75 + 0.5 * fract(aSeed * 13.7));
    p.x += sin(uTime * 0.85 + aSeed * 19.0) * drift;
    p.z += cos(uTime * 0.72 + aSeed * 23.0) * drift;
    vec3 rel = mod(p - uCamPos + box * 0.5, box) - box * 0.5;
    vec3 wp = uCamPos + rel;
    wp.y = max(0.25, wp.y);
    vec4 mvPos = viewMatrix * vec4(wp, 1.0);
    float dist = max(1.0, -mvPos.z);
    float baseSize = uMode > 3.5 ? 15.0 : uMode > 2.5 ? 12.0 : uMode > 1.5 ? 8.5 : 10.0;
    gl_PointSize = clamp(baseSize * (16.0 / dist), 2.0, 22.0);
    vAlpha = smoothstep(28.0, 4.0, dist) * smoothstep(0.6, 2.2, dist);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const PARTICLE_FRAG = /* glsl */`
  uniform float uMode; uniform float uOpacity;
  varying float vAlpha; varying float vSeed;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float mask = 0.0; vec3 col = vec3(0.95);
    if (uMode > 3.5) {
      mask = smoothstep(0.5, 0.14, length(vec2(c.x * 1.15, c.y * 1.75)));
      col = mix(vec3(0.96, 0.78, 0.78), vec3(0.99, 0.91, 0.86), fract(vSeed * 7.3));
    } else if (uMode > 2.5) {
      mask = smoothstep(0.5, 0.10, length(c)); col = vec3(0.96, 0.97, 0.98);
    } else if (uMode > 1.5) {
      mask = smoothstep(0.11, 0.02, abs(c.x + c.y * 0.25)) * smoothstep(0.5, 0.1, abs(c.y));
      col = vec3(0.84, 0.88, 0.89);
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
    /* Graceful low-gliding showcase cranes passing visibly over 江上长桥 & 烟波卧岛! */
    { cx: -6.0, cy: 6.0, cz: -17.0, rx: 11.5, rz: 6.5, speed: 0.16, scale: 0.65, phase: 0.3 },
    { cx: -3.2, cy: 6.8, cz: -20.5, rx: 12.5, rz: 7.0, speed: 0.15, scale: 0.58, phase: 1.1 },
    { cx:  4.5, cy: 6.4, cz: -15.5, rx: 10.0, rz: 5.8, speed: 0.17, scale: 0.60, phase: 2.4 },
    { cx: -8.5, cy: 8.2, cz: -30.5, rx: 14.0, rz: 8.0, speed: 0.14, scale: 0.66, phase: 3.7 },
    { cx:  8.0, cy: 9.4, cz: -28.0, rx: 15.0, rz: 7.5, speed: 0.13, scale: 0.62, phase: 4.5 },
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
      isDetailed: false, swoop: 0, ...fp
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
              uIsLantern: { value: 0.0 }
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
        const inst = template.clone(true);
        inst.rotation.y = Math.PI;
        inst.scale.setScalar(scaleNorm);
        stylizeCrane(inst, i);
        holder.add(inst);
        holder.scale.setScalar(b.scale);
        group.add(holder);

        let wL = null, wR = null;
        inst.traverse((o) => {
          if (/wing_l|left_wing/i.test(o.name || '')) wL = o;
          if (/wing_r|right_wing/i.test(o.name || '')) wR = o;
        });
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
      uAlphaCutout: { value: 0.0 }, uIsFoliage: { value: 0.0 }, uIsLantern: { value: isLantern ? 1.0 : 0.0 }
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
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.02;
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

  const shared = {
    uTime: { value: 0 },
    uFlowPhase: { value: 0 },
    uWind: { value: 1.0 },
    uGustPos: { value: new THREE.Vector3(0, 0, -20) },
    uGustAmt: { value: 0.0 },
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
    uLanternBoost: { value: 0.12 },
    uBlueprint: { value: 0.0 },
    uThemeId: { value: 0.0 },
    uBrushTex: { value: brushTex }
  };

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

  const waterUniforms = {
    uTime: shared.uTime,
    uFlowPhase: shared.uFlowPhase,
    uFlowDir: { value: new THREE.Vector2(0.88, 0.47).normalize() },
    uFlowSpeed: { value: 1.0 },
    uRipples: { value: rippleArray },
    uBoatWake: { value: new THREE.Vector4(0, 0, 0, 0) },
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
    uHasHeightMap: { value: 0.0 }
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
        const palette = currentTheme === 0 ? [0.24, 0.48, 0.34] : currentTheme === 1 ? [0.46, 0.42, 0.28] : [0.58, 0.44, 0.26];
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
  const particleUniforms = { uTime: shared.uTime, uMode: { value: 0 }, uOpacity: { value: 0 }, uCamPos: { value: new THREE.Vector3() } };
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
    const canvasTex = texLoader.load(`${cfg.hybridDir}/canvas_full.webp`);
    canvasTex.colorSpace = THREE.SRGBColorSpace;
    canvasTex.anisotropy = maxAniso;
    if (cfg.id === 0) waterUniforms.uQianliMap.value = canvasTex;

    const reliefNrmTex = texLoader.load(`${cfg.hybridDir}/relief_normal.png`);
    reliefNrmTex.colorSpace = THREE.NoColorSpace;
    reliefNrmTex.anisotropy = maxAniso;

    const rockCunfaTex = texLoader.load(`${cfg.hybridDir}/rock_cunfa.webp`);
    rockCunfaTex.colorSpace = THREE.SRGBColorSpace;
    rockCunfaTex.wrapS = rockCunfaTex.wrapT = THREE.RepeatWrapping;
    rockCunfaTex.anisotropy = maxAniso;

    const rockCunfaNrm = texLoader.load(`${cfg.hybridDir}/rock_cunfa_normal.png`);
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

    if (cfg.waterfallPos) {
      const wfMat = new THREE.ShaderMaterial({
        vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
        fragmentShader: WATERFALL_FRAG,
        uniforms: { uFlowPhase: shared.uFlowPhase, uSunColor: shared.uSunColor, uPaintGrade: shared.uPaintGrade, uBrushTex: shared.uBrushTex },
        transparent: true, depthWrite: false, side: THREE.DoubleSide
      });
      const wfMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 4.4), wfMat);
      wfMesh.position.set(...cfg.waterfallPos);
      wfMesh.rotation.y = -0.14;
      root.add(wfMesh);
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
      new THREE.PointsMaterial({ map: softParticleTex, size: 0.20, vertexColors: true, transparent: true, opacity: 0.66, alphaTest: 0.02, depthWrite: false })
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
        lastStopIdx: -1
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
    const terrainMat = new THREE.ShaderMaterial({
      vertexShader: VOL_MOUNTAIN_VERT,
      fragmentShader: VOL_MOUNTAIN_FRAG,
      vertexColors: true,
      uniforms: {
        ...shared,
        uCanvasMap: { value: canvasTex },
        uReliefNormalMap: { value: reliefNrmTex },
        uRockCunfaMap: { value: rockCunfaTex },
        uRockCunfaNormal: { value: rockCunfaNrm },
        uProjEye: { value: new THREE.Vector3(...pr.eRef) },
        uProjZRef: { value: pr.zRef },
        uProjWH: { value: new THREE.Vector2(pr.wRef, pr.hRef) },
        uProjYBase: { value: pr.yBase }
      },
      side: THREE.DoubleSide
    });

    return {
      cfg, root, terrainGroup, terrainMeshes: [], heroGroup, cloudGroup, clouds, glowGroup, glowSprites, figures, fireflies,
      blueprintGroup, wireGroup, terrainMat, surroundMat, rockCunfaTex, rockCunfaNrm, terrainMeta: null, heightTex: null, groundedHolders: [],
      boats, tourBoat, pickMeshes, walkArchMeshes: [],
      drifters: { geo: driftGeo, pos: driftPos, seeds: driftSeeds, zone: rz },
      loaded: false, loading: false, terrainCanvas: null
    };
  });

  function stylizeHeroSubtree(subtree, slot, kind, meta = {}) {
    const wireMat = new THREE.MeshBasicMaterial({ color: 0x263834, wireframe: true, transparent: true, opacity: 0.28 });
    const interactKind = kind === 'boat' ? 'boat'
      : kind === 'figure' ? 'figure'
      : kind === 'pier' ? 'pier'
      : (kind === 'tree' || kind === 'pine') ? 'tree' : 'arch';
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
      /* Hide legacy crude wooden boatman meshes stripped from hero_qianli.glb */
      if (/Hero_Boat_(Lugsail|Canopy)_plaster_Merged/i.test(name)) {
        obj.visible = false;
        return;
      }
      const isLanternTrim = /(post|pole|bracket|roof|cap|tassel|frame|grp)/i.test(name);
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
        const isWillowFoliage = isAlphaCutout && (/willow/i.test(name) || /willow/i.test(mn));
        const isFoliage = isAlphaCutout || ((kind === 'pine' || kind === 'tree') && /needle|foliage|branch|twig|cards/i.test(name));
        const foliageMode = isWillowFoliage ? 2.0 : isFoliage ? 1.0 : 0.0;
        const isFigureMesh = kind === 'figure' || Boolean(obj.userData?.isFigure) || /Boatman|Scholar/i.test(name);
        const matRoughness = (oldMat && Number.isFinite(oldMat.roughness)) ? oldMat.roughness : 0.80;

        return new THREE.ShaderMaterial({
          vertexShader: HERO_VERT,
          fragmentShader: HERO_FRAG,
          vertexColors: hasVColor,
          uniforms: {
            ...shared,
            uBaseColor: { value: baseColor },
            uEmissive: { value: emissive },
            uHasMap: { value: mapTex ? 1.0 : 0.0 },
            uMap: { value: mapTex || brushTex },
            uHasNormalMap: { value: normalTex ? 1.0 : 0.0 },
            uNormalMap: { value: normalTex || brushTex },
            uAlphaCutout: { value: isAlphaCutout ? 1.0 : 0.0 },
            uIsFoliage: { value: foliageMode },
            uIsLantern: { value: isMatLantern ? 1.0 : 0.0 },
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
      if (meta.isTourBoat) obj.userData.isTourBoat = true;
      slot.pickMeshes.push(obj);
      if ((kind === 'arch' || kind === 'pier') && !anyAlphaCutout && !isLantern) {
        slot.walkArchMeshes.push(obj);
      }

      if (isLantern && !meta.attachLanternTo) {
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
      if (gh.kind === 'arch' && gh.ground === 'terrain' && gh.hx > 0.05 && gh.hz > 0.05) {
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
    if (!sites.length) return;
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
        targetY = Math.max(-0.08, th - (gh.sink ?? 0.22));
      }
      const dy = targetY - gh.holder.position.y;
      if (Math.abs(dy) > 0.001) {
        gh.holder.position.y = targetY;
        gh.holder.updateMatrixWorld(true);
        for (const sp of gh.lanternSprites) sp.position.y += dy;
      }
    }
  }

  function placeHeroesFromGLB(gltfScene, slot) {
    const placements = slot.cfg.heroPlacements || [];
    const topChildren = [...gltfScene.children];
    for (const rule of placements) {
      let targetObj = topChildren.find((ch) => rule.match.test(ch.name || ''));
      if (!targetObj) {
        gltfScene.traverse((o) => {
          if (!targetObj && o !== gltfScene && rule.match.test(o.name || '')) targetObj = o;
        });
      }
      if (!targetObj) continue;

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
          py = Math.max(-0.08, sampleTerrainH(slot, px, pz) - itemSink);
        }
        holder.position.set(px, py, pz);
        holder.scale.setScalar(cfgItem.scale);
        holder.rotation.y = cfgItem.rotY || 0;
        inst.position.set(0, 0, 0);
        inst.updateMatrixWorld(true);
        const localBox = new THREE.Box3().setFromObject(inst);
        const localSize = new THREE.Vector3();
        if (!localBox.isEmpty()) localBox.getSize(localSize);
        if (/^(Prop_|Arch_)/i.test(inst.name || '') && !localBox.isEmpty()) {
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
          slot.groundedHolders.push({
            holder, kind: rule.kind, ground: itemGround, x: px, z: pz,
            scale: cfgItem.scale, rotY: cfgItem.rotY || 0, hx, hz,
            sink: itemSink, terracePad: cfgItem.terracePad ?? rule.terracePad,
            lanternSprites: addedLanterns, plinthMesh: null
          });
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
            phase: slot.boats.length * 1.8 + holder.position.x * 0.25
          });
        }
      };

      placeInstance(targetObj, rule);
      for (const ec of extraClones) placeInstance(ec.obj, ec.cfgItem);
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
    const geo = new THREE.PlaneGeometry(w, height, 10, 12);
    const pos = geo.attributes.position;
    const uv = geo.attributes.uv;
    for (let i = 0; i < pos.count; i++) {
      const px = pos.getX(i), py = pos.getY(i);
      const nx = w > 0.001 ? (px / (w * 0.5)) : 0;
      /* Gentle cylindrical relief curvature gives natural rounded lighting instead of flat sticker look */
      const bulge = (1.0 - nx * nx) * height * 0.085;
      pos.setXYZ(i, px, py + height * 0.5, bulge);
      if (flipX) uv.setX(i, 1.0 - uv.getX(i));
    }
    geo.computeVertexNormals();
    const mat = new THREE.ShaderMaterial({
      vertexShader: HERO_VERT,
      fragmentShader: HERO_FRAG,
      uniforms: {
        ...shared,
        uBaseColor: { value: new THREE.Color(0xffffff) },
        uEmissive: { value: new THREE.Color(0x000000) },
        uHasMap: { value: 1.0 },
        uMap: { value: tex },
        uHasNormalMap: { value: 0.0 },
        uNormalMap: { value: brushTex },
        uAlphaCutout: { value: 1.0 },
        uIsFoliage: { value: 3.0 },
        uIsLantern: { value: 0.0 },
        uRoughness: { value: 0.85 },
        uIsFigure: { value: 1.0 }
      },
      transparent: true,
      depthWrite: true,
      side: THREE.DoubleSide
    });
    const group = new THREE.Group();
    const card = new THREE.Mesh(geo, mat);
    card.name = 'GongbiFigure_Card';
    group.add(card);

    /* Natural low weathered Song shoreline stepping-stone ledge (blends into warm ochre-moss riverbank, zero tall block!) */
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
          uIsLantern: { value: 0.0 }, uRoughness: { value: 0.90 }, uIsFigure: { value: 0.0 }
        },
        side: THREE.DoubleSide
      });
      const padMesh = new THREE.Mesh(padGeo, padMat);
      padMesh.name = 'Scholar_MossyStonePad';
      group.add(padMesh);
    }

    /* Soft ink contact shadow disc tightly hugging boot soles */
    const shdMat = new THREE.MeshBasicMaterial({
      map: softParticleTex, color: 0x16221e, transparent: true, opacity: 0.45, depthWrite: false
    });
    const shd = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.76, w * 0.46), shdMat);
    shd.rotation.x = -Math.PI / 2;
    shd.position.y = 0.004;
    group.add(shd);

    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xd9b36c, transparent: true, opacity: 0.0, side: THREE.DoubleSide, depthWrite: false
    });
    const greetRing = new THREE.Mesh(new THREE.RingGeometry(0.14, 0.19, 32), ringMat);
    greetRing.rotation.x = -Math.PI / 2;
    greetRing.position.y = 0.015;
    group.add(greetRing);
    return { group, card, mat, greetRing, ringMat };
  }

  function triggerFigureGreet(slot, fIdx) {
    const fg = Number.isInteger(fIdx) ? slot.figures[fIdx] : null;
    if (!fg) return;
    fg.greetTimer = fg.greetDur || 2.4;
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

        /* 1. Spawn configured 2.5D Song Gongbi scholar cutouts directly (zero hidden GLB bloat, millimeter deck/ground lock!) */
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
            phase: fIdx * 1.9 + px * 0.35,
            greetTimer: 0,
            greetDur: 2.4,
            greetTargetYaw: 0
          };
          slot.figures.push(fg);

          const url = fg.spriteKey ? resolveUrl(fg.spriteKey) : null;
          if (!url) return;
          loadGongbiFigureSprite(url).then(({ tex, aspect }) => {
            const { group, card, mat, greetRing, ringMat } = buildGongbiFigureMesh(
              tex, aspect, 1.00, fg.flipX, fg.stonePad, slot.rockCunfaTex, slot.rockCunfaNrm
            );
            card.userData.interactKind = 'figure';
            card.userData.figureIndex = fIdx;
            card.userData.interactLabel = fg.label || '画中高士';
            card.userData.isFigure = true;
            slot.pickMeshes.push(card);
            fg.obj.add(group);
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
            const { group, card } = buildGongbiFigureMesh(tex, aspect, 0.66, false, false);
            group.position.set(0, 0.015, -0.14);
            card.userData.interactKind = 'boat';
            card.userData.boatIndex = 0;
            card.userData.isTourBoat = true;
            card.userData.interactLabel = (slot.tourBoat?.name || '青绿观览画舫') + '（摇橹舟子）';
            slot.pickMeshes.push(card);
            bmPivot.add(group);
            slot.tourBoat.boatmanSprite = group;
          }).catch(() => {});
        }
      })
      .catch(() => {});
  }

  function ensureThemeLoaded(themeId) {
    const slot = themeSlots[themeId];
    if (!slot || slot.loaded || slot.loading) return;
    slot.loading = true;
    const allUrls = [
      slot.cfg.terrainModel,
      ...(slot.cfg.surroundModel ? [slot.cfg.surroundModel] : []),
      ...(slot.tourBoat?.modelUrl ? [slot.tourBoat.modelUrl] : []),
      ...(slot.cfg.heroModels || [])
    ];
    let remaining = allUrls.length + 1;
    const finishOne = () => {
      remaining--;
      if (remaining <= 0) {
        gradeTerrainTerraces(slot);
        snapGroundedProps(slot);
        applyGongbiFigureSprites(slot);
        slot.loaded = true;
        slot.loading = false;
        slot.terrainCanvas = null;
      }
    };

    /* 0. Load terrain_meta.json height grid for exact millimeter prop grounding & real-time water shoreline depth! */
    fetch(`${slot.cfg.hybridDir}/terrain_meta.json`)
      .then((r) => (r.ok ? r.json() : null))
      .then((meta) => {
        if (meta) {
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
    for (const url of (slot.cfg.heroModels || [])) {
      gltfLoader.load(
        url,
        (gltf) => { placeHeroesFromGLB(gltf.scene, slot); finishOne(); },
        undefined,
        (err) => { console.warn('Hero/Prop GLB load warning:', url, err); finishOne(); }
      );
    }
  }

  /* ================= STATE & CAMERA CONTROLLER ================= */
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
  let rainRippleTimer = 0;
  let waterfallRippleTimer = 0;
  let lastHoverCheck = 0;
  let hoverPrompt = null;
  let activePromptAction = null;
  let pointerMoved = 0;

  /* ================= DEDICATED TOUR BOAT CRUISE CONTROLLER (专属画舫定线巡游) ================= */
  const boatCtrl = {
    running: true,
    speedMul: 1.0,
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

    /* Moored calmly alongside the shore ferry pier awaiting boarding! */
    if (!isBoarded && tb.moored) {
      const p = tb.dockPos || tb.curve.getPointAt(0);
      tb.heading = tb.dockHeading;
      tb.speedWorld = lerp(tb.speedWorld, 0, Math.min(1, dt * 5.0));
      const heave = Math.sin(tNow * (1.28 + 0.16 * envState.flowSpeed)) * (0.016 + 0.008 * envState.windStrength);
      const roll = Math.sin(tNow * 0.96) * (0.015 + 0.008 * envState.windStrength);
      const pitch = Math.cos(tNow * 1.08) * 0.010;
      tb.obj.position.set(p.x, -0.02 + heave, p.z);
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
    if (glideFactor > 0.002) {
      tb.t = (tb.t + dt * tb.baseSpeed * effMul * stopSlow * flowFactor * glideFactor) % 1.0;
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

    const heave = Math.sin(tNow * (1.42 + 0.22 * envState.flowSpeed)) * (0.022 + 0.010 * envState.windStrength);
    const roll = Math.sin(tNow * 1.05) * (0.020 + 0.012 * envState.windStrength) - clamp(dH * 0.45, -0.075, 0.075);
    const pitch = Math.cos(tNow * 1.18) * 0.014 - clamp(tb.speedWorld * 0.008, 0, 0.03);

    tb.obj.position.set(p.x, -0.02 + heave, p.z);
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
        callbacks.onBoatEvent?.('stop', { boatName: tb.name, stopName: stop.name, poem: stop.poem, note: stop.note });
      }
      boatCtrl.progressEmitAccum += dt;
      if (boatCtrl.progressEmitAccum > 0.12) {
        boatCtrl.progressEmitAccum = 0;
        callbacks.onBoatEvent?.('progress', { progress: tb.t });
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
    boatCtrl.speedMul = 1.0;
    boatCtrl.lookYaw = 0;
    boatCtrl.lookPitch = 0.07;
    boatCtrl.curLookYaw = 0;
    boatCtrl.curLookPitch = 0.07;

    if (tb.moored) {
      tb.moored = false;
      tb.t = 0.0;
      tb.launchEase = 0.0;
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
    hoverPrompt = null;
    envState.lanternOverride = null;
    ensureThemeLoaded(currentTheme);
    setTimeout(() => {
      THEME_CONFIGS.forEach((_, idx) => { if (idx !== currentTheme) ensureThemeLoaded(idx); });
    }, 900);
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

  function worldToUV(x, z) {
    const b = THEME_CONFIGS[currentTheme].uvBounds;
    return [clamp((x - b.minX) / (b.maxX - b.minX), 0.03, 0.97), clamp((z - b.minZ) / (b.maxZ - b.minZ), 0.05, 0.95)];
  }

  function buildTerrainMapCanvas(themeId) {
    const slot = themeSlots[themeId];
    if (slot.terrainCanvas) return slot.terrainCanvas;
    const c = document.createElement('canvas');
    c.width = 320; c.height = 260;
    const ctx = c.getContext('2d');
    ctx.fillStyle = themeId === 1 ? '#e4decb' : themeId === 2 ? '#c5baa0' : '#d8cfa9';
    ctx.fillRect(0, 0, 320, 260);
    ctx.fillStyle = themeId === 1 ? 'rgba(245,240,228,0.68)' : 'rgba(110,145,130,0.34)';
    ctx.beginPath(); ctx.ellipse(158, 175, 130, 62, -0.1, 0, Math.PI * 2); ctx.fill();
    const sites = (typeof FIELD_GUIDES !== 'undefined' && FIELD_GUIDES[themeId]?.sites) || [];
    const xy = (x, z) => [((x + 41) / 82) * 320, ((z + 46) / 76) * 260];
    for (const s of sites) {
      const [px, py] = xy(s.xyz[0], s.xyz[2]);
      const rings = Math.max(2, Math.min(5, Math.round((s.relative || 2) * 0.4)));
      for (let r = rings; r >= 1; r--) {
        ctx.strokeStyle = themeId === 0 ? 'rgba(38,94,83,0.36)' : 'rgba(62,56,46,0.34)';
        ctx.lineWidth = 1.1; ctx.beginPath(); ctx.ellipse(px, py, r * 10, r * 7, 0.25, 0, Math.PI * 2); ctx.stroke();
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

  function sampleGuideSpline(t) {
    const rt = THEME_CONFIGS[currentTheme].route;
    const cEye = new THREE.CatmullRomCurve3(rt.map((p) => new THREE.Vector3(...p.eye)));
    const cTgt = new THREE.CatmullRomCurve3(rt.map((p) => new THREE.Vector3(...p.target)));
    const ct = clamp(t, 0, 1);
    return { eye: cEye.getPoint(ct), target: cTgt.getPoint(ct) };
  }

  /* ================= ORGANIC FIRST-PERSON WALKING & JUMPING ENGINE (身临其境 · 自然漫步) ================= */
  const walkRay = new THREE.Raycaster();
  const walkDown = new THREE.Vector3(0, -1, 0);
  const WALK_EYE_H = 0.56;      /* Matches Northern Song scholar height inside the covered gallery bridge! */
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
    pointerLocked: false
  };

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
      const px = x + 26.2, pz = z + 11.6;
      if (Math.abs(px) <= 1.00 && Math.abs(pz) <= 0.70 && curFeetY <= 0.88) {
        return { y: Math.max(floorY, 0.18), surface: 'bridge' };
      }
    }
    /* Downward raycast against ALL walkable architectural decks, stone bridges & courtyard stone terraces! */
    if (slot.walkArchMeshes && slot.walkArchMeshes.length > 0) {
      const castTop = Math.max(curFeetY + 0.85, floorY + 0.85, 2.2);
      walkRay.set(new THREE.Vector3(x, castTop, z), walkDown);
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
    walk.surface = fl.surface;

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
      const sens = locked ? 0.0024 : 0.0044;
      walk.yaw -= dx * sens;
      walk.pitch = clamp(walk.pitch - dy * sens * 0.88, -1.15, 1.22);
    } else if (mode === 'boat') {
      boatCtrl.lookYaw -= dx * 0.0046;
      boatCtrl.lookPitch = clamp(boatCtrl.lookPitch - dy * 0.0038, -0.55, 1.05);
    } else if (mode === 'site') {
      orbitYaw -= dx * 0.0065;
      orbitPitch = clamp(orbitPitch + dy * 0.005, -0.25, 1.12);
      camEye.set(
        orbitCenter.x + Math.sin(orbitYaw) * Math.cos(orbitPitch) * orbitDist,
        Math.max(0.7, orbitCenter.y + Math.sin(orbitPitch) * orbitDist),
        orbitCenter.z + Math.cos(orbitYaw) * Math.cos(orbitPitch) * orbitDist
      );
      camTarget.copy(orbitCenter);
    } else {
      const look = camTarget.clone().sub(camEye);
      const len = Math.max(1.0, look.length());
      let yaw = Math.atan2(look.x, look.z) - dx * 0.0044;
      let pitch = clamp(Math.asin(clamp(look.y / len, -0.99, 0.99)) - dy * 0.0038, -0.95, 1.05);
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
    if (mode === 'walk' || mode === 'boat') {
      camFov = clamp(camFov + (e.deltaY > 0 ? 2.5 : -2.5), 38, 68);
    } else if (mode === 'site') {
      orbitDist = clamp(orbitDist * (e.deltaY > 0 ? 1.09 : 0.91), 2.8, 38.0);
      camEye.set(
        orbitCenter.x + Math.sin(orbitYaw) * Math.cos(orbitPitch) * orbitDist,
        Math.max(0.7, orbitCenter.y + Math.sin(orbitPitch) * orbitDist),
        orbitCenter.z + Math.cos(orbitYaw) * Math.cos(orbitPitch) * orbitDist
      );
    } else {
      const dir = camTarget.clone().sub(camEye).normalize();
      const step = e.deltaY > 0 ? -2.0 : 2.0;
      camEye.addScaledVector(dir, step);
      camEye.y = clamp(camEye.y, 0.75, 42.0);
      camEye.z = clamp(camEye.z, -82.0, 44.0);
      camTarget.addScaledVector(dir, step);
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
      if (mode === 'boat') {
        spawnRipple(pt.x, pt.z, 1.35);
        emitBurst(pt, 'splash', 16);
      } else if (mode === 'walk') {
        enterWalkMode([clamp(pt.x, -76, 76), Math.max(0.08, pt.y), clamp(pt.z, -88, 36)]);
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
  function stepAtmosphere(dt) {
    const cfg = THEME_CONFIGS[currentTheme];
    const m = cfg.moods[atmo.mood] || cfg.moods.day;
    const wt = cfg.waterTint[atmo.mood] || cfg.waterTint.day;
    const k = Math.min(1, dt * 3.5);

    curMoodColors.skyTop.lerp(new THREE.Color(m.skyTop), k);
    curMoodColors.skyMid.lerp(new THREE.Color(m.skyMid), k);
    curMoodColors.skyBot.lerp(new THREE.Color(m.skyBot), k);
    curMoodColors.fog.lerp(new THREE.Color(m.fog), k);
    curMoodColors.sunCol.lerp(new THREE.Color(m.sunCol), k);
    curMoodColors.ambCol.lerp(new THREE.Color(m.ambCol), k);
    curMoodColors.sunDisc.lerp(new THREE.Color(m.sunDisc), k);
    curMoodColors.sunDir.lerp(new THREE.Vector3(...m.sunDir).normalize(), k).normalize();
    curMoodColors.paintGrade.lerp(new THREE.Vector3(...m.paintGrade), k);
    curMoodColors.waterDeep.lerp(new THREE.Color(wt[0]), k);
    curMoodColors.waterShallow.lerp(new THREE.Color(wt[1]), k);

    curMoodColors.exposure = lerp(curMoodColors.exposure, m.exposure, k);
    const lanternTarget = envState.lanternOverride === true ? Math.max(m.lantern, 2.35)
      : envState.lanternOverride === false ? 0.08 : m.lantern;
    curMoodColors.lantern = lerp(curMoodColors.lantern, lanternTarget, k);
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
        rainRippleTimer = 0.24 + Math.random() * 0.22;
        spawnRipple(camEye.x + (Math.random() - 0.5) * 26, camEye.z + (Math.random() - 0.5) * 26, 0.36);
      }
    }
    if (cfg.waterfallPos) {
      waterfallRippleTimer -= dt;
      if (waterfallRippleTimer <= 0) {
        waterfallRippleTimer = 0.58 / Math.max(0.5, envState.flowSpeed);
        spawnRipple(cfg.waterfallPos[0] + (Math.random() - 0.5) * 1.4, cfg.waterfallPos[2] + 1.2 + (Math.random() - 0.5) * 1.2, 0.72);
      }
    }
  }

  function stepCamera(dt) {
    if (fly) {
      fly.t += dt / fly.dur;
      const s = smoothstep(fly.t);
      camEye.lerpVectors(fly.e0, fly.e1, s);
      camTarget.lerpVectors(fly.t0, fly.t1, s);
      camFov = lerp(fly.f0, fly.f1, s);
      if (fly.t >= 1) fly = null;
    } else if (mode === 'guide' && guideRunning) {
      guideProgress = (guideProgress + dt * 0.024) % 1.0;
      const sample = sampleGuideSpline(guideProgress);
      camEye.lerp(sample.eye, Math.min(1, dt * 4.0));
      camTarget.lerp(sample.target, Math.min(1, dt * 4.0));
      callbacks.onTravel?.(guideProgress, true);
    } else if (mode === 'walk') {
      const slot = themeSlots[currentTheme];
      /* Smooth damped head orientation (eliminates robotic pixel-stepping while staying responsive!) */
      const lookAlpha = 1.0 - Math.exp(-20.0 * dt);
      let dYaw = walk.yaw - walk.curYaw;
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

      /* Smooth wall-sliding against steep cliffs & deep river drop-offs (shallow wading allowed, deep water gently blocked) */
      const nextX = clamp(walk.x + walk.vx * dt, -86, 86);
      const nextZ = clamp(walk.z + walk.vz * dt, -96, 44);
      const maxStepUp = 0.56;
      const canStep = (tx, tz) => {
        const fl = sampleWalkFloor(slot, tx, tz, walk.y, true);
        if (fl.y - walk.y > maxStepUp && walk.grounded) return false;
        if (fl.surface === 'water' && sampleRealTerrainH(slot, tx, tz) < -0.42) return false;
        return true;
      };
      if (canStep(nextX, nextZ)) {
        walk.x = nextX;
        walk.z = nextZ;
      } else if (canStep(nextX, walk.z)) {
        walk.x = nextX;
        walk.vz *= 0.25;
      } else if (canStep(walk.x, nextZ)) {
        walk.z = nextZ;
        walk.vx *= 0.25;
      } else {
        walk.vx *= 0.15; walk.vz *= 0.15;
      }

      /* Vertical gravity + buffered jump + coyote time + spring-damper landing weight (exact real-mesh footing!) */
      const flCur = sampleWalkFloor(slot, walk.x, walk.z, walk.y, true);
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

      /* Subtle FOV breath during sprint */
      const targetFov = (sprinting && moving) ? 54.5 : 50.0;
      camFov = lerp(camFov, targetFov, 1.0 - Math.exp(-6.0 * dt));

      const eyeY = walk.y + WALK_EYE_H + gaitY + idleBreath + walk.landDip;
      const effPitch = clamp(walk.curPitch + walk.pitchDip, -1.15, 1.22);
      camEye.set(walk.x + rightX * bobSway, eyeY, walk.z + rightZ * bobSway);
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
        /* Gentle speed trim via W/S while cruising along the dedicated route */
        if (keys.has('KeyW') || keys.has('ArrowUp')) boatCtrl.speedMul = clamp(boatCtrl.speedMul + dt * 0.7, 0.45, 2.0);
        if (keys.has('KeyS') || keys.has('ArrowDown')) boatCtrl.speedMul = clamp(boatCtrl.speedMul - dt * 0.7, 0.45, 2.0);
        if (keys.has('KeyA') || keys.has('ArrowLeft')) boatCtrl.lookYaw += dt * 1.1;
        if (keys.has('KeyD') || keys.has('ArrowRight')) boatCtrl.lookYaw -= dt * 1.1;

        stepTourBoatEntity(slot, dt, true);

        const lookAlpha = 1.0 - Math.exp(-14.0 * dt);
        boatCtrl.curLookYaw += (boatCtrl.lookYaw - boatCtrl.curLookYaw) * lookAlpha;
        boatCtrl.curLookPitch += (boatCtrl.lookPitch - boatCtrl.curLookPitch) * lookAlpha;

        /* Seated passenger vantage inside the open foredeck: clear of canopy & passes smoothly under the bridge! */
        const fwdX = Math.sin(tb.heading), fwdZ = Math.cos(tb.heading);
        const seatFwd = 0.42 * tb.scale;
        const eyeY = Math.max(0.36, tb.obj.position.y + 0.84 * tb.scale);
        camEye.set(tb.obj.position.x + fwdX * seatFwd, eyeY, tb.obj.position.z + fwdZ * seatFwd);
        const viewYaw = tb.heading + boatCtrl.curLookYaw;
        camTarget.set(
          camEye.x + Math.sin(viewYaw) * Math.cos(boatCtrl.curLookPitch) * 12.0,
          camEye.y + Math.sin(boatCtrl.curLookPitch) * 12.0,
          camEye.z + Math.cos(viewYaw) * Math.cos(boatCtrl.curLookPitch) * 12.0
        );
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
        const prevX = camEye.x, prevY = camEye.y, prevZ = camEye.z;
        camEye.x = clamp(camEye.x + freeVel.x * dt, -86, 86);
        camEye.y = clamp(camEye.y + freeVel.y * dt, 0.75, 44);
        camEye.z = clamp(camEye.z + freeVel.z * dt, -92, 44);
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
      if (mode === 'walk') {
        const rX = -Math.cos(walk.curYaw), rZ = Math.sin(walk.curYaw);
        camera.up.set(rX * Math.sin(walk.roll), Math.cos(walk.roll), rZ * Math.sin(walk.roll));
      } else if (mode === 'boat' && themeSlots[currentTheme].tourBoat) {
        const tbRoll = themeSlots[currentTheme].tourBoat.obj.rotation.z * 0.45;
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
      cl.mat.color.copy(curMoodColors.fog).lerp(new THREE.Color(0xffffff), 0.28);
      cl.mat.opacity = clamp(cl.baseOp * curMoodColors.mist, 0.04, 0.72);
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
      const swayScale = 0.7 + 0.35 * envState.windStrength;
      b.obj.position.y = b.basePos.y + Math.sin(t * 1.38 + b.phase) * 0.032 * swayScale;
      b.obj.position.x = b.basePos.x + Math.sin(t * 0.18 * Math.max(0.5, envState.flowSpeed) + b.phase) * 0.45;
      b.obj.rotation.z = b.baseRotZ + Math.sin(t * 1.12 + b.phase) * 0.025 * swayScale;
      b.obj.rotation.x = b.baseRotX + Math.cos(t * 1.28 + b.phase) * 0.020 * swayScale;
    });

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

    /* Poised 2.5D Song literati: smooth Y-axis cylindrical facing (never flattens edge-on), zero wobble/tilt, serene greet aura */
    if (slot.figures && slot.figures.length) {
      const faceAlpha = 1.0 - Math.exp(-12.0 * dt);
      for (const fg of slot.figures) {
        const targetYaw = fg.isSprite
          ? Math.atan2(camEye.x - fg.obj.position.x, camEye.z - fg.obj.position.z)
          : fg.baseRotY;
        let dY = targetYaw - fg.obj.rotation.y;
        while (dY > Math.PI) dY -= Math.PI * 2;
        while (dY < -Math.PI) dY += Math.PI * 2;
        fg.obj.rotation.y += dY * faceAlpha;
        fg.obj.rotation.x = 0;
        fg.obj.rotation.z = 0;

        if (fg.greetTimer > 0) {
          fg.greetTimer = Math.max(0, fg.greetTimer - dt);
          const p = 1.0 - fg.greetTimer / (fg.greetDur || 2.4);
          const pulse = Math.sin(p * Math.PI);
          if (fg.greetRing && fg.ringMat) {
            const ringScale = 1.0 + p * 2.1;
            fg.greetRing.scale.set(ringScale, ringScale, 1.0);
            fg.ringMat.opacity = pulse * 0.56;
          }
          if (fg.cardMat?.uniforms?.uBaseColor) {
            const boost = 1.0 + pulse * 0.14;
            fg.cardMat.uniforms.uBaseColor.value.setRGB(boost, boost * 0.99, boost * 0.94);
          }
        } else {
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

    stepBurstParticles(dt, windMul);

    for (const brd of craneFleet.birds) {
      if (brd.swoop > 0) brd.swoop = Math.max(0, brd.swoop - dt * 0.45);
      const ang = t * brd.speed * (1.0 + brd.swoop * 0.9) + brd.phase;
      const nx = brd.cx + Math.cos(ang) * brd.rx;
      const nz = brd.cz + Math.sin(ang * 2.0) * brd.rz * 0.55;
      const glideCycle = Math.sin(t * 0.55 + brd.phase * 1.7);
      const flapGain = Math.min(1.0, smoothstep((glideCycle + 0.35) / 0.85) + brd.swoop * 0.85);
      const beat = Math.sin(t * (4.4 + brd.swoop * 3.5) + brd.phase * 3.1);
      const flap = beat * (0.10 + 0.44 * flapGain) + (1.0 - flapGain) * 0.10;
      const lift = -beat * 0.08 * flapGain - Math.sin(brd.swoop * Math.PI) * 1.4;
      const ny = brd.cy + Math.sin(ang * 1.3) * 0.75 + lift + (currentTheme === 2 ? 12.0 : 0);
      const dx = -Math.sin(ang) * brd.rx * brd.speed;
      const dz = Math.cos(ang * 2.0) * 2.0 * brd.rz * 0.55 * brd.speed;
      const ddx = -Math.cos(ang) * brd.rx * brd.speed * brd.speed;
      const bank = clamp(ddx * 0.65 + brd.swoop * 0.25, -0.38, 0.38);
      brd.mesh.position.set(nx, ny, nz);
      brd.mesh.rotation.y = Math.atan2(dx, dz);
      brd.mesh.rotation.z = bank;
      if (brd.leftWing) brd.leftWing.rotation.z = flap;
      if (brd.rightWing) brd.rightWing.rotation.z = -flap;
    }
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

    if (boatPrompt?.state === 'ready') {
      activePromptAction = boatPrompt.kind === 'figure'
        ? { kind: 'figure', figureIndex: boatPrompt.figureIndex }
        : { kind: 'boat' };
    } else if (interactPrompt?.kind === 'boat') {
      activePromptAction = { kind: 'boat' };
    } else {
      activePromptAction = null;
    }

    const curStop = tb ? getTourStopForT(tb, tb.t).stop : null;
    callbacks.onCamera?.({
      mode, site: activeSite, running: guideRunning, exploded,
      eye: [camEye.x, camEye.y, camEye.z], heading, uv: worldToUV(camEye.x, camEye.z), pins,
      walkState: mode === 'walk' ? { grounded: walk.grounded, surface: walk.surface, vy: walk.vy, jumpsLeft: walk.jumpsLeft, locked: walk.pointerLocked } : null,
      boatState: mode === 'boat' && tb ? { name: tb.name, running: boatCtrl.running, stopName: curStop?.name || '水路巡游', speed: tb.speedWorld, speedMul: boatCtrl.speedMul, flowSpeed: envState.flowSpeed, progress: tb.t } : null,
      envState: { flowSpeed: envState.flowSpeed, windStrength: envState.windStrength, lanternsOn: curMoodColors.lantern > 0.9 },
      interactPrompt,
      boatPrompt,
      flowSpeed: envState.flowSpeed,
      windStrength: envState.windStrength,
      boatSpeed: mode === 'boat' && tb ? tb.speedWorld : 0,
      waterfallPos: wf,
      distanceToWater: Math.max(0, camEye.y), distanceToPeak: distPeak, distanceToWaterfall: distWF
    });
  }

  function frame(now) {
    if (!active) return;
    const dt = lastNow ? Math.min(0.14, (now - lastNow) / 1000) : 0.016;
    lastNow = now;
    shared.uTime.value += dt;
    stepAtmosphere(dt);
    stepCamera(dt);
    stepLivingActors(shared.uTime.value, dt);
    renderer.render(scene, camera);
    emitCameraState();
    rafId = requestAnimationFrame(frame);
  }

  applyThemeImmediate(0);
  snapAtmosphereImmediate();
  resize();

  return {
    select(i) {
      applyThemeImmediate(i);
      const cfg = THEME_CONFIGS[currentTheme];
      camEye.set(...cfg.defaultEye); camTarget.set(...cfg.defaultTarget); camFov = cfg.defaultFov || 44;
      mode = 'free'; activeSite = -1; guideRunning = false; exploded = false; blueprintAmt = 0; fly = null;
      camBlend.active = false; freeVel.set(0, 0, 0);
      if (typeof WORKS !== 'undefined' && WORKS[currentTheme]?.defaultAtmosphere) atmo = { ...WORKS[currentTheme].defaultAtmosphere };
      snapAtmosphereImmediate();
    },
    enter() {
      resize(); ensureThemeLoaded(currentTheme);
      const cfg = THEME_CONFIGS[currentTheme];
      camEye.set(...cfg.defaultEye); camTarget.set(...cfg.defaultTarget); camFov = cfg.defaultFov || 44;
      mode = 'free'; activeSite = -1; guideRunning = false; exploded = false; fly = null;
      camBlend.active = false; freeVel.set(0, 0, 0);
      snapAtmosphereImmediate();
      if (!active) { active = true; lastNow = 0; rafId = requestAnimationFrame(frame); }
    },
    exit() {
      if (mode === 'boat') exitBoatMode(false);
      hoverPrompt = null;
      waterUniforms.uBoatWake.value.w = 0;
      active = false; guideRunning = false; cancelAnimationFrame(rafId);
    },
    inspect(siteIdx) {
      const sites = (typeof FIELD_GUIDES !== 'undefined' && FIELD_GUIDES[currentTheme]?.sites) || [];
      const s = sites[siteIdx];
      if (!s) return;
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
      mode = 'free'; activeSite = -1; guideRunning = false;
      startFlyTo(preset.eye, preset.target, preset.fov ? clamp(preset.fov * 84, 38, 58) : 44, 1.3);
    },
    setAtmosphere(patch) { atmo = { ...atmo, ...patch }; },
    guide() { mode = 'guide'; activeSite = -1; guideRunning = true; fly = null; callbacks.onTravel?.(guideProgress, true); },
    toggle() {
      if (mode !== 'guide') { mode = 'guide'; activeSite = -1; guideRunning = true; fly = null; }
      else guideRunning = !guideRunning;
      callbacks.onTravel?.(guideProgress, guideRunning);
    },
    seek(p) {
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
        callbacks.onBoatEvent?.('stop', { boatName: tb.name, stopName: stop.name, poem: stop.poem, note: stop.note });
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
      mode = 'free'; activeSite = -1; guideRunning = false;
      startFlyTo([clamp(x, -38, 38), Math.max(2.4, camEye.y * 0.65 + 1.2), clamp(z + 8.5, -34, 34)], [x, 2.2, z], 44, 1.15);
    },
    isExploded() { return exploded; },
    setExploded(val) {
      exploded = Boolean(val);
      const cfg = THEME_CONFIGS[currentTheme];
      if (exploded) { mode = 'free'; guideRunning = false; startFlyTo(cfg.overviewEye, cfg.overviewTarget, 48, 1.25); }
      else startFlyTo(cfg.defaultEye, cfg.defaultTarget, cfg.defaultFov || 44, 1.15);
    },
    joystick(x, y) { stickX = x; stickY = y; if ((x || y) && mode !== 'walk' && mode !== 'boat') { mode = 'free'; guideRunning = false; fly = null; } },
    climb(dir) { climbDir = dir; if (dir) { mode = 'free'; guideRunning = false; fly = null; } },
    terrainMap() { return buildTerrainMapCanvas(currentTheme); },
    worldToUV,
    capture(cb) { renderer.render(scene, camera); if (typeof cb === 'function') cb(canvas); },
    setCameraDirect(eye, target, fov = 44) {
      fly = null; mode = 'free'; guideRunning = false;
      camEye.set(eye[0], eye[1], eye[2]); camTarget.set(target[0], target[1], target[2]);
      camFov = fov; camera.fov = fov; camera.updateProjectionMatrix();
      camera.position.copy(camEye); camera.lookAt(camTarget);
      renderer.render(scene, camera);
    },
    isLoaded(idx = currentTheme) { return Boolean(themeSlots[idx]?.loaded); }
  };
}

window.buildLandscapeEngine = buildLandscapeEngine;
