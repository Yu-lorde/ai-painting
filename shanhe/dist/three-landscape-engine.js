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
    heroModels: ['models/hero_qianli.glb', 'models/arch_qianli.glb', 'models/props_qianli.glb'],
    walkSpawn: { pos: [-8.8, 0.34, -15.0], yaw: 1.54, pitch: 0.04 },
    /* Exact Northern Song 三远法 perspective matching Wang Ximeng's high-horizon bird's-eye scroll! */
    proj: { eRef: [0.0, 10.6, 20.0], zRef: -10.0, wRef: 52.8, hRef: 13.5, yBase: -0.35 },
    /* Open 360° antique-silk 3D sky dome — ZERO rectangular sky-wall poster! */
    skyVeil: null,
    heroPlacements: [
      /* 1. Authentic Wang Ximeng Open-Arm Trestle Bridge + Central Cruciform Double-Eave Daiwa Pavilion (u=0.335..0.495) */
      { match: /SongBridge/i, pos: [-5.50, -0.12, -15.0], scale: 0.45, rotY: 0.03, kind: 'arch', ground: 'water' },
      /* 2. Authentic Bottom-Left Riverside Stilt Pavilion (Crop 01 bottom-left, u=0.024, v=0.885) */
      { match: /WaterPavilion/i, pos: [-26.2, -0.04, -11.6], scale: 0.26, rotY: 0.14, kind: 'arch', ground: 'water' },
      /* 3. Authentic Moored & Gliding Northern Song River Cargo & Arched-Canopy Boats (Crop 03 + open bay) */
      { match: /Boat_Lugsail/i, pos: [-2.70, -0.04, -12.6], scale: 0.28, rotY: 0.18, kind: 'boat', ground: 'water',
        clones: [
          { pos: [-7.4, -0.04, -22.5], scale: 0.30, rotY: 0.14 },
          { pos: [-11.5, -0.04, -31.5], scale: 0.32, rotY: -0.20 },
          { pos: [-3.5, -0.04, -39.5], scale: 0.31, rotY: 0.22 }
        ] },
      { match: /Boat_Canopy/i, pos: [-1.15, -0.04, -11.9], scale: 0.26, rotY: -0.22, kind: 'boat', ground: 'water',
        clones: [
          { pos: [-8.8, -0.04, -7.8], scale: 0.27, rotY: 0.30 },
          { pos: [4.2, -0.04, -8.8], scale: 0.26, rotY: -0.42 },
          { pos: [-9.2, -0.04, -26.0], scale: 0.28, rotY: 0.18 }
        ] },
      /* 4. Authentic 2-Tier Left Foot Village with Bamboo Fences (Crop 02, u=0.292, v=0.785) */
      { match: /Arch_LeftVillage/i, pos: [-12.60, 0.0, -14.20], scale: 0.21, rotY: 0.12, kind: 'arch', ground: 'terrain', sink: 0.52 },
      /* 5. Authentic Iconic 2-Story Double-Eave Right Valley Manor (Crop 06, u=0.654, v=0.655) */
      { match: /Arch_ValleyManor/i, pos: [10.89, 0.0, -20.17], scale: 0.27, rotY: -0.14, kind: 'arch', ground: 'terrain', sink: 0.48 },
      /* 6. Authentic Grand Far-Right Mountain-Valley Enclosed Compound snugly inside solid valley basin (Crop 07) */
      { match: /Arch_MountainCompound/i, pos: [30.80, 0.0, -22.20], scale: 0.25, rotY: -0.18, kind: 'arch', ground: 'terrain', sink: 0.62 },
      /* 7. Authentic Low-Slung Dark-Slate & Thatch Riverside/Cliff Hamlets (Crops 01, 04, 05 — 4 real painted clusters!) */
      { match: /Arch_MeadowHamlet/i, pos: [2.00, 0.0, -34.20], scale: 0.27, rotY: -0.16, kind: 'arch', ground: 'terrain', sink: 0.44,
        clones: [
          { pos: [-29.78, 0.0, -23.16], scale: 0.24, rotY: 0.22 },
          { pos: [-33.04, 0.0, -21.90], scale: 0.22, rotY: 0.14 },
          { pos: [-7.52, 0.0, -46.79], scale: 0.27, rotY: 0.08 }
        ] },
      /* 8. Authentic Delicate Open Timber/Daiwa Resting Pavilions & Shore Huts (Crops 04, 05, 06, 08 — 4 real spots!) */
      { match: /Arch_WatersideKiosk/i, pos: [5.64, 0.0, -14.85], scale: 0.23, rotY: -0.25, kind: 'arch', ground: 'terrain', sink: 0.46,
        clones: [
          { pos: [-8.40, 0.0, -44.20], scale: 0.26, rotY: 0.20 },
          { pos: [12.94, 0.0, -20.38], scale: 0.22, rotY: -0.18 },
          { pos: [28.70, 0.0, -14.99], scale: 0.22, rotY: -0.32 }
        ] },
      /* 9. Airy Gongbi Weeping Willows framing BOTH bridgeheads & the lush right willow spit */
      { match: /SongWillow/i, pos: [-10.9, 0.0, -14.4], scale: 0.32, rotY: 0.12, kind: 'tree', ground: 'terrain', sink: 0.22,
        clones: [
          { pos: [-12.2, 0.0, -15.2], scale: 0.30, rotY: 1.4 },
          { pos: [-10.3, 0.0, -16.1], scale: 0.28, rotY: -0.9 },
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
      { match: /SongGrove/i, pos: [-13.4, 0.0, -14.6], scale: 0.34, rotY: 0.4, kind: 'tree', ground: 'terrain', sink: 0.18,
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
    defaultEye: [0.0, 10.6, 20.0],
    defaultTarget: [0.0, 6.0, -10.0],
    defaultFov: 42,
    overviewEye: [-24.0, 17.5, 22.0],
    overviewTarget: [4.0, 6.2, -30.0],
    inkColor: new THREE.Color(0x162225),
    paperGain: 0.16,
    inkOutline: 0.22,
    fogDensity: 0.0042,
    waterTint: {
      dawn: [0x6e7348, 0x9c9262],
      day: [0x60653c, 0x828052],
      dusk: [0x4c493a, 0xa8784f],
      night: [0x15202a, 0x2d404e]
    },
    moods: {
      dawn: {
        skyTop: 0x827346, skyMid: 0x9e8b57, skyBot: 0xb6a470,
        fog: 0xa2905d, sunCol: 0xffe8be, ambCol: 0xb6a882,
        paintGrade: [1.04, 1.01, 0.94],
        sunDir: [0.58, 0.44, 0.68], sunDisc: 0xfff0c8, exposure: 1.02, lantern: 0.45
      },
      day: {
        /* Exact sampled Palace Museum aged silk palette (#726338 -> #8b743f) — seamless with mountain crests! */
        skyTop: 0x726338, skyMid: 0x85713e, skyBot: 0x917d49,
        fog: 0x8a7745, sunCol: 0xfff6e0, ambCol: 0xc2b695,
        paintGrade: [1.0, 1.0, 1.0],
        sunDir: [0.46, 0.62, 0.64], sunDisc: 0xfff4d4, exposure: 1.02, lantern: 0.12
      },
      dusk: {
        skyTop: 0x453f43, skyMid: 0x8c5e44, skyBot: 0xc28354,
        fog: 0x8f664b, sunCol: 0xffa865, ambCol: 0x826c62,
        paintGrade: [1.08, 0.82, 0.66],
        sunDir: [-0.62, 0.28, 0.72], sunDisc: 0xffb36c, exposure: 0.96, lantern: 1.55
      },
      night: {
        skyTop: 0x111a25, skyMid: 0x1e2e3d, skyBot: 0x314554,
        fog: 0x20313f, sunCol: 0x98bedd, ambCol: 0x435b70,
        paintGrade: [0.42, 0.56, 0.76],
        sunDir: [-0.32, 0.58, 0.74], sunDisc: 0xe9f3fa, exposure: 0.94, lantern: 2.7
      }
    },
    /* Volumetric clouds weaving physically through the REAL deep canyons between the 4 peak bands! */
    cloudBands: [
      { pos: [-22, 4.6, -21.5], scale: [20, 3.2, 1], op: 0.18, speed: 0.18 },
      { pos: [18, 5.2, -22.5], scale: [22, 3.4, 1], op: 0.17, speed: -0.15 },
      { pos: [26, 7.6, -42.5], scale: [34, 4.6, 1], op: 0.26, speed: 0.12 },
      { pos: [44, 8.8, -43.0], scale: [30, 4.4, 1], op: 0.24, speed: -0.14 },
      { pos: [-8, 5.4, -56.0], scale: [40, 4.2, 1], op: 0.22, speed: 0.10 },
      { pos: [-18, 6.2, -78.0], scale: [46, 5.0, 1], op: 0.28, speed: 0.08 }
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
  c.width = 256; c.height = 128;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 256, 128);
  const puffs = [
    [68, 68, 56, 0.36], [116, 56, 68, 0.48], [168, 62, 62, 0.42],
    [198, 72, 46, 0.30], [92, 76, 52, 0.38], [142, 74, 58, 0.42]
  ];
  for (const [x, y, r, a] of puffs) {
    const g = ctx.createRadialGradient(x, y, r * 0.08, x, y, r);
    g.addColorStop(0, `rgba(255,252,244,${a})`);
    g.addColorStop(0.55, `rgba(246,240,226,${a * 0.45})`);
    g.addColorStop(1, 'rgba(240,234,218,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * 0.56, 0, 0, Math.PI * 2);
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

    /* Extract subtle authentic ink brushwork edges (墨痕提神) so close-ups look crisp, never blurry! */
    vec2 dPx = vec2(0.00075, 0.0024);
    float c0 = luma(paintRgb);
    float cBlur = 0.25 * (
      luma(texture2D(uCanvasMap, paintUv + vec2(dPx.x, 0.0)).rgb) +
      luma(texture2D(uCanvasMap, paintUv - vec2(dPx.x, 0.0)).rgb) +
      luma(texture2D(uCanvasMap, paintUv + vec2(0.0, dPx.y)).rgb) +
      luma(texture2D(uCanvasMap, paintUv - vec2(0.0, dPx.y)).rgb)
    );
    float inkCrease = clamp((cBlur - c0) * 6.5, 0.0, 0.42);
    paintRgb *= mix(0.88, 1.07, smoothstep(0.10, 0.86, c0));
    paintRgb = mix(paintRgb, uInkColor * 0.95, inkCrease * 0.62);

    /* 2. Seamless Triplanar Traditional Cunfa (斧劈皴/披麻皴/卷云皴) Rock Brushwork + Chisel Normals! */
    vec3 bw = abs(geoN);
    bw = pow(bw, vec3(2.4));
    bw /= max(bw.x + bw.y + bw.z, 0.001);
    float sFreq = abs(uThemeId - 2.0) < 0.2 ? 0.11 : 0.095;
    vec3 cunfaCol = texture2D(uRockCunfaMap, vWorldPos.zy * sFreq).rgb * bw.x
                  + texture2D(uRockCunfaMap, vWorldPos.xz * sFreq).rgb * bw.y
                  + texture2D(uRockCunfaMap, vWorldPos.xy * sFreq).rgb * bw.z;
    vec3 cunfaNrm = (texture2D(uRockCunfaNormal, vWorldPos.zy * sFreq).rgb * 2.0 - 1.0) * bw.x
                  + (texture2D(uRockCunfaNormal, vWorldPos.xz * sFreq).rgb * 2.0 - 1.0) * bw.y
                  + (texture2D(uRockCunfaNormal, vWorldPos.xy * sFreq).rgb * 2.0 - 1.0) * bw.z;

    /* High-frequency mineral pigment & silk granulation (石青石绿颗粒质感!) */
    float microGran = texture2D(uBrushTex, vWorldPos.xy * 0.42 + vWorldPos.zy * 0.38).r;
    float cLuma = max(0.16, luma(cunfaCol));

    /* For hidden gorge walls & back slopes (vFrontVis -> 0), NEVER ghost front-peak projection!
       Synthesize authentic Northern Song 三矾九染 mineral layering (ochre base -> malachite mid -> azurite summit)! */
    vec3 sideCol;
    if (abs(uThemeId - 0.0) < 0.2) {
      vec3 ochreBase = vec3(0.56, 0.45, 0.25);
      vec3 malachite = vec3(0.32, 0.50, 0.35);
      vec3 azurite   = vec3(0.22, 0.40, 0.55);
      vec3 strat = mix(ochreBase, malachite, smoothstep(0.08, 0.46, vElevNorm));
      strat = mix(strat, azurite, smoothstep(0.42, 0.88, vElevNorm));
      /* Modulate mineral stratification with crisp dark-ink 斧劈皴 strokes from rock_cunfa.webp! */
      vec3 pureCunfa = strat * (0.52 + 0.82 * cLuma);
      pureCunfa = mix(pureCunfa, uInkColor, smoothstep(0.42, 0.16, cLuma) * 0.48);
      /* On exposed side slopes (vFrontVis high), harmonize gently with local painting color */
      float pLuma = max(0.16, c0);
      vec3 harmSide = mix(pureCunfa, cunfaCol * (paintRgb / pLuma) * 0.72, 0.42 * vFrontVis);
      sideCol = harmSide;
    } else {
      float pLuma = max(0.16, c0);
      sideCol = mix(cunfaCol, cunfaCol * (paintRgb / pLuma) * 0.74, 0.46);
      sideCol = mix(sideCol, paintRgb * (0.64 + 0.56 * cLuma), 0.36);
    }

    /* Smooth front-painting vs oblique/occluded-Cunfa transition (ZERO stretched pixels & ZERO ghosted back peaks!) */
    float inBounds = smoothstep(0.0, 0.025, projUv.x) * smoothstep(1.0, 0.975, projUv.x)
                   * smoothstep(0.0, 0.03, projUv.y) * smoothstep(1.0, 0.97, projUv.y);
    float frontW = smoothstep(0.06, 0.44, geoN.z) * inBounds * smoothstep(0.15, 0.82, vFrontVis);
    vec3 albedo = mix(sideCol, paintRgb, frontW);

    /* Tactile ink-rock brushwork & distance-adaptive RAZOR-SHARP close-up detail (ZERO blur up close!) */
    float nearAmt = smoothstep(28.0, 2.2, vViewDist);
    vec3 cMed = texture2D(uRockCunfaMap, vWorldPos.zy * 0.24).rgb * bw.x
              + texture2D(uRockCunfaMap, vWorldPos.xz * 0.24).rgb * bw.y
              + texture2D(uRockCunfaMap, vWorldPos.xy * 0.24).rgb * bw.z;
    vec3 cFine = texture2D(uRockCunfaMap, vWorldPos.zy * 0.74).rgb * bw.x
               + texture2D(uRockCunfaMap, vWorldPos.xz * 0.74).rgb * bw.y
               + texture2D(uRockCunfaMap, vWorldPos.xy * 0.74).rgb * bw.z;
    vec3 cFineNrm = (texture2D(uRockCunfaNormal, vWorldPos.zy * 0.48).rgb * 2.0 - 1.0) * bw.x
                  + (texture2D(uRockCunfaNormal, vWorldPos.xz * 0.48).rgb * 2.0 - 1.0) * bw.y
                  + (texture2D(uRockCunfaNormal, vWorldPos.xy * 0.48).rgb * 2.0 - 1.0) * bw.z;
    float nearHi = (luma(cMed) - 0.50) * 0.65 + (luma(cFine) - 0.50) * 0.48;
    /* Crisp zero-mean Wang Ximeng brushwork micro-relief + ink fracture sharpening when walking close! */
    albedo *= mix(1.0, 0.84 + 0.30 * cLuma, (1.0 - frontW) * 0.45 + 0.18);
    albedo *= (1.0 + nearHi * 0.52 * nearAmt);
    float fineInk = smoothstep(-0.06, -0.26, nearHi) * nearAmt;
    albedo = mix(albedo, uInkColor * 0.92, fineInk * 0.44);
    albedo *= mix(0.94, 1.06, microGran);

    /* Perturb 3D terrain normal with painting brushwork relief + dual-scale chiseled 斧劈皴 rock normals! */
    vec3 detailN = mix(cunfaNrm * 0.95, paintNrm * 0.68 + cunfaNrm * 0.36, frontW) + cFineNrm * (0.58 * nearAmt);
    vec3 N = normalize(geoN + vec3(detailN.x, detailN.y * 0.48, detailN.z * 0.38));

    /* Sculptural lighting + authentic valley/gully ink Ambient Occlusion (vCavityAO) */
    float ndotl = dot(N, L);
    float lightFront = mix(0.80, 1.15, clamp(ndotl * 0.5 + 0.5, 0.0, 1.0));
    float lightSide = mix(0.58, 1.14, clamp(ndotl * 0.5 + 0.5, 0.0, 1.0));
    float shade = mix(lightSide, lightFront, frontW) * mix(0.76, 1.04, vCavityAO);
    vec3 lit = albedo * uPaintGrade * shade;

    /* Subtle shoreline capillary moisture darkening where grounded mountain slopes meet water */
    float shoreWet = smoothstep(0.55, -0.08, vWorldPos.y);
    lit *= mix(1.0, 0.80, shoreWet * 0.58);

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

    /* SanYuan Atmospheric Depth Perspective (近浓 -> 中润 -> 远淡) */
    float depthMist = pow(vDepthNorm, 1.85) * 0.34 * clamp(uMistStrength, 0.4, 2.2);
    float distFog = clamp(1.0 - exp(-max(vViewDist - 22.0, 0.0) * uFogDensity * (0.65 + 0.65 * uMistStrength)), 0.0, 0.72);
    float valleyMist = exp(-max(vWorldPos.y, 0.0) * 0.34) * 0.16 * clamp(uMistStrength - 0.4, 0.0, 1.6) * smoothstep(0.15, 0.65, vDepthNorm);
    float edgeFade = (1.0 - inBounds) * 0.38;
    vec3 col = mix(lit, uFogColor, clamp(depthMist + distFog * 0.48 + valleyMist + edgeFade, 0.0, 0.78));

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
  uniform vec3 uSunDir;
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
    vec3 cunfa = texture2D(uRockCunfaMap, vWorldPos.zy * 0.075).rgb * bw.x
               + texture2D(uRockCunfaMap, vWorldPos.xz * 0.075).rgb * bw.y
               + texture2D(uRockCunfaMap, vWorldPos.xy * 0.075).rgb * bw.z;
    vec3 cNrm = (texture2D(uRockCunfaNormal, vWorldPos.zy * 0.075).rgb * 2.0 - 1.0) * bw.x
              + (texture2D(uRockCunfaNormal, vWorldPos.xz * 0.075).rgb * 2.0 - 1.0) * bw.y
              + (texture2D(uRockCunfaNormal, vWorldPos.xy * 0.075).rgb * 2.0 - 1.0) * bw.z;
    vec3 pano = texture2D(uSurroundMap, vUv).rgb;

    /* Authentic Northern Song 三矾九染 mineral layering harmonized with real flanking scroll brushwork */
    vec3 ochre = vec3(0.56, 0.45, 0.24);
    vec3 malachite = vec3(0.27, 0.48, 0.34);
    vec3 azurite = vec3(0.20, 0.39, 0.56);
    vec3 strat = mix(ochre, malachite, smoothstep(0.06, 0.44, vElevNorm));
    strat = mix(strat, azurite, smoothstep(0.38, 0.84, vElevNorm));
    float cL = luma(cunfa);
    vec3 albedo = mix(strat * (0.56 + 0.80 * cL), pano * (0.64 + 0.58 * cL), 0.42);

    vec3 N = normalize(geoN + vec3(cNrm.x * 0.78, cNrm.y * 0.40, cNrm.z * 0.34));
    float shade = mix(0.66, 1.14, clamp(dot(N, L) * 0.5 + 0.5, 0.0, 1.0)) * mix(0.78, 1.04, vCavityAO);
    vec3 lit = albedo * uPaintGrade * shade;

    if (uSnow > 0.01) {
      float sM = smoothstep(0.46 - uSnow * 0.22, 0.85, N.y) * smoothstep(0.3, 2.0, vWorldPos.y);
      lit = mix(lit, vec3(0.90, 0.91, 0.92), sM * uSnow * 0.78);
    }

    /* Poetic distant silk-mist atmospheric perspective (平远烟岚) keeping rich blue-green silhouettes! */
    float distFog = clamp(1.0 - exp(-max(vViewDist - 42.0, 0.0) * uFogDensity * (0.72 + 0.48 * uMistStrength)), 0.0, 0.78);
    float baseMist = exp(-max(vWorldPos.y, 0.0) * 0.26) * 0.22;
    vec3 col = mix(lit, uFogColor, clamp(vDepthNorm * 0.32 + distFog * 0.48 + baseMist, 0.12, 0.78));

    if (uBlueprint > 0.01) {
      float ndotv = clamp(abs(dot(geoN, V)), 0.0, 1.0);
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
    if (uIsFoliage > 0.5) {
      float sway = sin(uTime * 1.55 + wp.x * 0.7 + wp.y * 0.5) * 0.036 * uWind;
      float swayZ = cos(uTime * 1.25 + wp.z * 0.6 + wp.x * 0.4) * 0.024 * uWind;
      wp.x += sway;
      wp.z += swayZ;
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
      if (uAlphaCutout > 0.5 && alpha < 0.24) discard;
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

    if (uIsLantern < 0.5 && vWorldPos.y < 0.32 && vWorldPos.y > -0.6) {
      float wetBase = smoothstep(0.32, -0.05, vWorldPos.y);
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
    vec3 lit = albedo * (uAmbientColor * skyFill * 0.54 + uSunColor * halfLam * 0.66) * uPaintGrade;
    lit *= grainMod;

    if (uAlphaCutout > 0.5) {
      lit = albedo * uPaintGrade * mix(0.86, 1.08, clamp(halfLam, 0.0, 1.0));
    }

    lit = mix(lit, lit * (0.76 + 0.36 * lit), uWet * 0.42);

    if (uAlphaCutout < 0.5 && uIsLantern < 0.5) {
      float ndotv = clamp(abs(dot(geoN, V)), 0.0, 1.0);
      float rim = pow(1.0 - ndotv, 2.8);
      float inkEdge = smoothstep(0.38, 0.90, rim) * uInkOutline;
      lit = mix(lit, uInkColor, clamp(inkEdge, 0.0, 0.55));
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

    if (uBlueprint > 0.01 && uAlphaCutout < 0.5) {
      float ndotv = clamp(abs(dot(geoN, V)), 0.0, 1.0);
      float rim = pow(1.0 - ndotv, 2.2);
      vec3 bp = mix(vec3(0.93, 0.89, 0.82), vec3(0.70, 0.30, 0.20), 0.24);
      bp = mix(bp, vec3(0.13, 0.16, 0.15), smoothstep(0.28, 0.76, rim) * 0.88);
      col = mix(col, bp, uBlueprint * 0.88);
    }

    gl_FragColor = vec4(col, alpha);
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
  uniform vec3 uSunDir; uniform vec3 uSunDisc; uniform float uTime; uniform sampler2D uBrushTex;
  void main() {
    vec3 d = normalize(vDir);
    float h = clamp(d.y, -0.15, 1.0);
    vec3 col = mix(uSkyBot, uSkyMid, smoothstep(-0.04, 0.22, h));
    col = mix(col, uSkyTop, smoothstep(0.20, 0.76, h));
    /* Authentic woven silk scroll grain (vertical warp + fine horizontal weft) */
    float az = atan(d.z, d.x);
    float warp = texture2D(uBrushTex, vec2(az * 3.8, d.y * 0.8)).r;
    float weft = texture2D(uBrushTex, vec2(az * 0.85, d.y * 3.4)).r;
    float silk = warp * 0.58 + weft * 0.42;
    col *= mix(0.94, 1.06, silk);
    float sDot = max(dot(d, normalize(uSunDir)), 0.0);
    col += uSunDisc * (pow(sDot, 16.0) * 0.12 + smoothstep(0.9965, 0.9988, sDot) * 0.42);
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
  uniform float uTime; uniform vec3 uWaterDeep; uniform vec3 uWaterShallow;
  uniform vec3 uFogColor; uniform vec3 uSunDir; uniform vec3 uSunDisc;
  uniform vec3 uPaintGrade;
  uniform float uFogDensity; uniform float uMistStrength; uniform float uThemeId;
  uniform float uLanternBoost; uniform float uBlueprint;
  uniform sampler2D uBrushTex;
  uniform sampler2D uQianliMap;
  void main() {
    vec2 p = vWorldPos.xz;
    vec3 V = normalize(cameraPosition - vWorldPos);
    vec2 uv1 = p * 0.055 + vec2(uTime * 0.011, uTime * 0.007);
    vec2 uv2 = p * 0.12 - vec2(uTime * 0.008, -uTime * 0.012);
    float r1 = texture2D(uBrushTex, uv1).r;
    float r2 = texture2D(uBrushTex, uv2).r;
    float ripple = (r1 + r2) * 0.5;
    float silkGrain = texture2D(uBrushTex, p * 0.34).r;

    /* Delicate Northern Song hand-drawn horizontal 水波纹 ink-wash wavelets */
    float wave1 = sin(p.y * 2.6 + p.x * 0.18 + ripple * 4.5 + uTime * 0.65) * 0.5 + 0.5;
    float wave2 = sin(p.y * 5.2 - p.x * 0.31 + r2 * 3.2 - uTime * 0.48) * 0.5 + 0.5;
    float strokeThin = smoothstep(0.76, 0.95, wave1) * 0.12 + smoothstep(0.84, 0.97, wave2) * 0.07;
    float inkWave = smoothstep(0.86, 0.98, 1.0 - wave1) * 0.09;

    float fresnel = pow(1.0 - clamp(V.y, 0.0, 1.0), 2.2);
    vec3 baseCol = mix(uWaterDeep, uWaterShallow, clamp(fresnel * 0.52 + ripple * 0.28, 0.0, 1.0));
    baseCol *= mix(0.92, 1.07, silkGrain);

    if (abs(uThemeId - 1.0) < 0.2) {
      baseCol = mix(uWaterShallow, uWaterDeep, 0.22 + strokeThin * 1.25) * mix(0.96, 1.04, silkGrain);
    } else if (abs(uThemeId - 2.0) < 0.2) {
      float creekMask = exp(-pow(p.x / 10.5, 2.0)) * smoothstep(-25.0, -8.0, p.y) * smoothstep(3.0, -8.0, p.y);
      baseCol = mix(uFogColor, baseCol + vec3(0.04, 0.04, 0.02) * strokeThin, creekMask * 0.55);
    } else {
      /* 《千里江山图》 Shimmering Mirrored Mountain & Sky Reflections (青绿倒影水晕!) */
      float zShift = max(8.0, -p.y + 8.0);
      float rawU = (p.x / (52.8 * (20.0 + zShift) / 30.0)) + 0.5;
      float uEdgeFade = smoothstep(0.02, 0.12, rawU) * smoothstep(0.98, 0.88, rawU);
      float uRefl = clamp(rawU + (r1 - 0.5) * 0.018, 0.03, 0.97);
      float vRefl = clamp(0.46 + (p.y * 0.008) + (r2 - 0.5) * 0.04, 0.14, 0.72);
      float dayVis = clamp(dot(uPaintGrade, vec3(0.33)), 0.35, 1.0);
      vec3 reflCol = texture2D(uQianliMap, vec2(uRefl, vRefl)).rgb * uPaintGrade * mix(0.55, 1.0, dayVis);
      /* Softly tint water with mirrored mineral blue-green & ochre mountain shadows (fade cleanly near scroll borders!) */
      float reflAmt = clamp(0.22 + fresnel * 0.24, 0.16, 0.42) * smoothstep(14.0, -16.0, p.y) * uEdgeFade * dayVis;
      baseCol = mix(baseCol, reflCol * 0.86, reflAmt);
      /* Subtle silk-gold sunlit ripples & delicate dark-ink wavelet lines */
      baseCol += vec3(0.06, 0.055, 0.032) * strokeThin * dayVis;
      baseCol *= (1.0 - inkWave * 0.72);
    }

    float contactDark = 0.0;
    if (abs(uThemeId - 0.0) < 0.2) {
      vec2 db = (p - vec2(-5.5, -13.3)) / vec2(4.7, 1.15);
      vec2 dp = (p - vec2(0.55, -11.3)) / vec2(1.3, 1.1);
      vec2 d1 = (p - vec2(-8.6, -7.6)) / vec2(1.1, 0.45);
      vec2 d2 = (p - vec2(-2.4, -6.4)) / vec2(0.95, 0.40);
      contactDark = max(max(exp(-dot(db, db) * 1.5), exp(-dot(dp, dp) * 1.7)),
                        max(exp(-dot(d1, d1) * 1.8), exp(-dot(d2, d2) * 1.8))) * 0.28;
    } else if (abs(uThemeId - 1.0) < 0.2) {
      vec2 dc = (p - vec2(6.6, -12.4)) / vec2(2.4, 1.3);
      vec2 df = (p - vec2(-9.8, -9.8)) / vec2(1.0, 0.40);
      vec2 dw = (p - vec2(1.2, -9.2)) / vec2(1.2, 0.46);
      contactDark = max(exp(-dot(dc, dc) * 1.6), max(exp(-dot(df, df) * 2.0), exp(-dot(dw, dw) * 1.8))) * 0.16;
    }
    baseCol *= (1.0 - contactDark);

    vec3 nPerturb = normalize(vec3((r1 - 0.5) * 0.18, 1.0, (r2 - 0.5) * 0.18));
    vec3 R = reflect(-normalize(uSunDir), nPerturb);
    float spec = pow(max(dot(R, V), 0.0), 28.0) * (0.18 + 0.22 * wave1);
    baseCol += uSunDisc * spec * (abs(uThemeId - 1.0) < 0.2 ? 0.22 : abs(uThemeId - 2.0) < 0.2 ? 0.18 : 0.42);

    if (uLanternBoost > 0.45) {
      vec2 glowCenter = abs(uThemeId - 0.0) < 0.2 ? vec2(-5.5, -15.0) :
                        abs(uThemeId - 1.0) < 0.2 ? vec2(6.6, -12.4) : vec2(-1.4, -9.8);
      vec2 dL = (p - glowCenter) / vec2(3.6, 2.2);
      float sh = pow(wave1, 1.9) * 0.72 + 0.28;
      float lanGlow = exp(-dot(dL, dL) * 0.85) * sh * clamp(uLanternBoost, 0.0, 2.5) * 0.15;
      if (abs(uThemeId - 0.0) < 0.2) {
        vec2 dP = (p - vec2(-26.5, -12.2)) / vec2(1.8, 1.5);
        lanGlow += exp(-dot(dP, dP) * 1.1) * sh * clamp(uLanternBoost, 0.0, 2.5) * 0.13;
      }
      baseCol += vec3(1.0, 0.66, 0.26) * lanGlow;
    }

    float fogF = clamp(1.0 - exp(-vViewDist * uFogDensity * (0.72 + 0.58 * uMistStrength)), 0.0, 0.90);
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
  uniform float uTime; uniform vec3 uSunColor; uniform vec3 uPaintGrade; uniform sampler2D uBrushTex;
  void main() {
    float s1 = texture2D(uBrushTex, vec2(vUv.x * 2.2, vUv.y * 1.4 + uTime * 0.72)).r;
    float s2 = texture2D(uBrushTex, vec2(vUv.x * 4.5 + 0.31, vUv.y * 2.8 + uTime * 1.15)).r;
    float edgeX = smoothstep(0.0, 0.25, vUv.x) * smoothstep(1.0, 0.75, vUv.x);
    float edgeY = smoothstep(0.0, 0.14, vUv.y) * smoothstep(1.0, 0.82, vUv.y);
    float foam = smoothstep(0.24, 0.76, s1 * 0.58 + s2 * 0.48);
    vec3 col = mix(vec3(0.68, 0.62, 0.46), vec3(0.92, 0.87, 0.74), foam) * uPaintGrade * (0.8 + 0.22 * uSunColor);
    float a = edgeX * edgeY * (0.16 + 0.42 * foam);
    if (a < 0.02) discard;
    gl_FragColor = vec4(col, a);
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
    group.add(fb.bird);
    birds.push({
      mesh: fb.bird, leftWing: fb.leftWing, rightWing: fb.rightWing,
      isDetailed: false, ...fp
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

      const stylizeCrane = (rootObj) => {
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
          /* Preserve ALL multi-material slots (Ivory Plumage, Ink Flight Tips, Cinnabar Red Crown, Horn Beak, Slate Legs!) */
          obj.material = Array.isArray(obj.material)
            ? obj.material.map((m) => makeMat(m, hasVC))
            : makeMat(obj.material, hasVC);
        });
      };

      for (let i = 0; i < birds.length; i++) {
        const b = birds[i];
        group.remove(b.mesh);
        const holder = new THREE.Group();
        const inst = template.clone(true);
        inst.rotation.y = Math.PI;
        inst.scale.setScalar(scaleNorm);
        stylizeCrane(inst);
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

  return { group, birds };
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
  const gltfLoader = new GLTFLoader();

  const shared = {
    uTime: { value: 0 },
    uWind: { value: 1.0 },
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
    uSkyTop: { value: new THREE.Color(0x766439) },
    uSkyMid: { value: new THREE.Color(0x887443) },
    uSkyBot: { value: new THREE.Color(0x99844e) },
    uSunDir: shared.uSunDir,
    uSunDisc: { value: new THREE.Color(0xfff4d4) },
    uTime: shared.uTime,
    uBrushTex: shared.uBrushTex
  };
  const skyMesh = new THREE.Mesh(
    new THREE.SphereGeometry(360, 32, 20),
    new THREE.ShaderMaterial({ vertexShader: SKY_VERT, fragmentShader: SKY_FRAG, uniforms: skyUniforms, side: THREE.BackSide, depthWrite: false })
  );
  scene.add(skyMesh);

  const waterUniforms = {
    uTime: shared.uTime,
    uWaterDeep: { value: new THREE.Color(0x60653c) },
    uWaterShallow: { value: new THREE.Color(0x828052) },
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
    uQianliMap: { value: brushTex }
  };
  const waterMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(540, 540, 1, 1),
    new THREE.ShaderMaterial({ vertexShader: WATER_VERT, fragmentShader: WATER_FRAG, uniforms: waterUniforms })
  );
  waterMesh.rotation.x = -Math.PI / 2;
  waterMesh.position.y = 0.0;
  scene.add(waterMesh);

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

    /* Load ultra-HD painting textures with max GPU anisotropic filtering for razor-sharp close-up clarity! */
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
        uniforms: { uTime: shared.uTime, uSunColor: shared.uSunColor, uPaintGrade: shared.uPaintGrade, uBrushTex: shared.uBrushTex },
        transparent: true, depthWrite: false, side: THREE.DoubleSide
      });
      const wfMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 4.4), wfMat);
      wfMesh.position.set(...cfg.waterfallPos);
      wfMesh.rotation.y = -0.14;
      root.add(wfMesh);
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

    const glowGroup = new THREE.Group();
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
      cfg, root, terrainGroup, heroGroup, cloudGroup, clouds, glowGroup, glowSprites: [],
      blueprintGroup, wireGroup, terrainMat, surroundMat, terrainMeta: null, groundedHolders: [],
      boats: [], pickMeshes: [], walkArchMeshes: [],
      loaded: false, loading: false, terrainCanvas: null
    };
  });

  function stylizeHeroSubtree(subtree, slot, kind) {
    const wireMat = new THREE.MeshBasicMaterial({ color: 0x263834, wireframe: true, transparent: true, opacity: 0.28 });
    subtree.updateMatrixWorld(true);
    subtree.traverse((obj) => {
      if (!obj.isMesh) return;
      const name = obj.name || '';
      const isLantern = /lantern/i.test(name);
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

        const isMatLantern = isLantern || /lantern/i.test(mn);
        const isAlphaCutout = Boolean(
          (oldMat && (oldMat.alphaTest > 0.01 || oldMat.transparent)) ||
          /needle|foliage|leaf|canopy_card|pine_card|willow_foliage|frond|cards/i.test(name) ||
          /needle|foliage|leaf|canopy/i.test(mn)
        );
        if (isAlphaCutout) anyAlphaCutout = true;
        const isFoliage = isAlphaCutout || ((kind === 'pine' || kind === 'tree') && /needle|foliage|branch|twig|cards/i.test(name));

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
            uIsFoliage: { value: isFoliage ? 1.0 : 0.0 },
            uIsLantern: { value: isMatLantern ? 1.0 : 0.0 }
          },
          transparent: false,
          side: THREE.DoubleSide
        });
      };

      /* Preserve ALL multi-material slots (Daiwa dark-slate tiles, reed thatch, antique cedar, silk plaster, woven bamboo fence!) */
      obj.material = Array.isArray(obj.material)
        ? obj.material.map((m) => makeHeroMat(m))
        : makeHeroMat(obj.material);

      slot.pickMeshes.push(obj);
      if (kind === 'arch' && !anyAlphaCutout && !isLantern) {
        slot.walkArchMeshes.push(obj);
      }

      if (isLantern) {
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
      }

      if (!anyAlphaCutout && !isLantern && obj.geometry.attributes.position.count < 24000) {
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

  function snapGroundedProps(slot) {
    if (!slot.terrainMeta) return;
    for (const gh of slot.groundedHolders) {
      const th = sampleTerrainH(slot, gh.x, gh.z);
      const targetY = Math.max(-0.08, th - (gh.sink || 0.22));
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
        const px = cfgItem.pos[0], pz = cfgItem.pos[2];
        let py = cfgItem.pos[1];
        if (rule.ground === 'terrain' && slot.terrainMeta) {
          py = Math.max(-0.08, sampleTerrainH(slot, px, pz) - (rule.sink || 0.22));
        }
        holder.position.set(px, py, pz);
        holder.scale.setScalar(cfgItem.scale);
        holder.rotation.y = cfgItem.rotY || 0;
        inst.position.set(0, 0, 0);
        if (/^(Prop_|Arch_)/i.test(inst.name || '')) {
          inst.updateMatrixWorld(true);
          const box = new THREE.Box3().setFromObject(inst);
          if (!box.isEmpty()) {
            inst.position.set(-(box.min.x + box.max.x) * 0.5, 0, -(box.min.z + box.max.z) * 0.5);
          }
        }
        holder.add(inst);
        slot.heroGroup.add(holder);
        holder.updateMatrixWorld(true);
        const beforeLan = slot.glowSprites.length;
        stylizeHeroSubtree(holder, slot, rule.kind);
        const addedLanterns = slot.glowSprites.slice(beforeLan).map((g) => g.sprite);

        if (rule.ground === 'terrain') {
          slot.groundedHolders.push({ holder, x: px, z: pz, sink: rule.sink || 0.22, lanternSprites: addedLanterns });
        }

        if (rule.kind === 'boat') {
          slot.boats.push({
            obj: holder,
            basePos: holder.position.clone(),
            baseRotZ: holder.rotation.z,
            baseRotX: holder.rotation.x,
            phase: slot.boats.length * 1.8 + holder.position.x * 0.25
          });
        }
      };

      placeInstance(targetObj, rule);
      for (const ec of extraClones) placeInstance(ec.obj, ec.cfgItem);
    }
  }

  function ensureThemeLoaded(themeId) {
    const slot = themeSlots[themeId];
    if (!slot || slot.loaded || slot.loading) return;
    slot.loading = true;
    const allUrls = [slot.cfg.terrainModel, ...(slot.cfg.surroundModel ? [slot.cfg.surroundModel] : []), ...(slot.cfg.heroModels || [])];
    let remaining = allUrls.length + 1;
    const finishOne = () => {
      remaining--;
      if (remaining <= 0) {
        snapGroundedProps(slot);
        slot.loaded = true;
        slot.loading = false;
        slot.terrainCanvas = null;
      }
    };

    /* 0. Load terrain_meta.json height grid for exact millimeter prop grounding! */
    fetch(`${slot.cfg.hybridDir}/terrain_meta.json`)
      .then((r) => (r.ok ? r.json() : null))
      .then((meta) => {
        if (meta) {
          slot.terrainMeta = meta;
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
            slot.pickMeshes.push(obj);
          }
        });
        slot.terrainGroup.add(gltf.scene);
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

  /* ================= FIRST-PERSON WALKING & JUMPING ENGINE (身临其境 · 步行与跳跃) ================= */
  const walkRay = new THREE.Raycaster();
  const walkDown = new THREE.Vector3(0, -1, 0);
  const WALK_EYE_H = 0.56;      /* Matches Northern Song scholar height inside the covered gallery bridge! */
  const WALK_GRAVITY = -16.5;
  const WALK_JUMP_V1 = 6.1;     /* Natural leap over bridge steps, rocks & mountain trails */
  const WALK_JUMP_V2 = 6.6;     /* Poetic Chinese double-jump (轻功跃峰) to scale cliffs & islets! */
  const walk = {
    x: -9.2, y: 0.72, z: -13.1,
    vx: 0, vy: 0, vz: 0,
    yaw: 1.54, pitch: -0.02,
    grounded: true,
    jumpsLeft: 2,
    coyote: 0,
    jumpBuf: 0,
    bobPhase: 0,
    bobAmp: 0,
    landDip: 0,
    surface: 'bridge',
    pointerLocked: false
  };

  function sampleWalkFloor(slot, x, z, curFeetY) {
    let floorY = 0.08; /* Shallow river wading floor so you never sink into void! */
    let surface = 'water';
    const th = sampleTerrainH(slot, x, z);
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

  function enterWalkMode(customPos = null) {
    const cfg = THEME_CONFIGS[currentTheme];
    const slot = themeSlots[currentTheme];
    const sp = cfg.walkSpawn || { pos: [-5.5, 0.72, -13.0], yaw: 0.4, pitch: -0.02 };
    const px = customPos ? customPos[0] : sp.pos[0];
    const pz = customPos ? customPos[2] : sp.pos[2];
    const hintY = customPos ? customPos[1] : sp.pos[1];
    const fl = sampleWalkFloor(slot, px, pz, hintY);
    walk.x = px;
    walk.z = pz;
    walk.y = Math.max(fl.y, customPos ? hintY : sp.pos[1]);
    walk.vx = walk.vy = walk.vz = 0;
    walk.yaw = customPos ? Math.atan2(camTarget.x - camEye.x, camTarget.z - camEye.z) : sp.yaw;
    walk.pitch = customPos ? -0.02 : sp.pitch;
    walk.grounded = true;
    walk.jumpsLeft = 2;
    walk.coyote = 0.12;
    walk.jumpBuf = 0;
    walk.bobPhase = 0;
    walk.bobAmp = 0;
    walk.landDip = 0;
    walk.surface = fl.surface;

    mode = 'walk';
    activeSite = -1;
    guideRunning = false;
    fly = null;
    camFov = 54;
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
    dragging = true; lastPtr = [e.clientX, e.clientY];
    canvas.setPointerCapture(e.pointerId); canvas.focus({ preventScroll: true });
    fly = null;
    if (mode === 'guide') { guideRunning = false; mode = 'free'; }
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!active) return;
    const locked = document.pointerLockElement === canvas;
    if (!dragging && !locked) return;
    const dx = locked ? (e.movementX || 0) : (e.clientX - lastPtr[0]);
    const dy = locked ? (e.movementY || 0) : (e.clientY - lastPtr[1]);
    if (!locked) lastPtr = [e.clientX, e.clientY];

    if (mode === 'walk') {
      const sens = locked ? 0.0024 : 0.0044;
      walk.yaw -= dx * sens;
      walk.pitch = clamp(walk.pitch - dy * sens * 0.88, -1.15, 1.22);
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

  canvas.addEventListener('pointerup', () => { dragging = false; });
  canvas.addEventListener('pointercancel', () => { dragging = false; });

  canvas.addEventListener('wheel', (e) => {
    if (!active) return;
    e.preventDefault(); fly = null;
    if (mode === 'walk') {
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
      if (mode === 'walk') {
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
    if (e.code === 'KeyF' && mode === 'walk' && !e.repeat) {
      if (document.pointerLockElement === canvas) {
        try { document.exitPointerLock(); } catch {}
      } else if (canvas.requestPointerLock) {
        try { canvas.requestPointerLock(); } catch {}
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
    curMoodColors.lantern = lerp(curMoodColors.lantern, m.lantern, k);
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
    shared.uWind.value = atmo.weather === 'rain' ? 1.85 : atmo.weather === 'snow' ? 1.35 : 1.0;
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
      const fwdX = Math.sin(walk.yaw), fwdZ = Math.cos(walk.yaw);
      const rightX = -fwdZ, rightZ = fwdX;
      let mx = stickX, mz = -stickY;
      if (keys.has('KeyW') || keys.has('ArrowUp')) mz += 1;
      if (keys.has('KeyS') || keys.has('ArrowDown')) mz -= 1;
      if (keys.has('KeyD') || keys.has('ArrowRight')) mx += 1;
      if (keys.has('KeyA') || keys.has('ArrowLeft')) mx -= 1;
      const mLen = Math.hypot(mx, mz);
      if (mLen > 1) { mx /= mLen; mz /= mLen; }

      const sprinting = keys.has('ShiftLeft') || keys.has('ShiftRight');
      const maxSpd = sprinting ? 6.4 : 3.5;
      const targVx = (fwdX * mz + rightX * mx) * maxSpd;
      const targVz = (fwdZ * mz + rightZ * mx) * maxSpd;
      const accel = walk.grounded ? 14.0 : 5.5;
      walk.vx = lerp(walk.vx, targVx, Math.min(1, dt * accel));
      walk.vz = lerp(walk.vz, targVz, Math.min(1, dt * accel));

      const nextX = clamp(walk.x + walk.vx * dt, -86, 86);
      const nextZ = clamp(walk.z + walk.vz * dt, -96, 44);
      const fl = sampleWalkFloor(slot, nextX, nextZ, walk.y);
      /* Gentle slope climb limit: allow climbing normal hills/steps/bridges while preventing instant wall-teleport */
      if (fl.y - walk.y <= 0.78 || !walk.grounded) {
        walk.x = nextX;
        walk.z = nextZ;
      } else {
        walk.vx *= 0.25; walk.vz *= 0.25;
      }

      /* Vertical jump gravity + buffered jump + coyote time + soft landing cushion! */
      const flCur = sampleWalkFloor(slot, walk.x, walk.z, walk.y);
      walk.surface = flCur.surface;
      if (walk.grounded) {
        walk.coyote = 0.12;
        if (walk.y > flCur.y + 0.34) {
          walk.grounded = false;
        } else {
          walk.y = lerp(walk.y, flCur.y, Math.min(1, dt * 22.0));
          walk.vy = 0;
          walk.jumpsLeft = 2;
        }
      } else {
        walk.coyote = Math.max(0, walk.coyote - dt);
        walk.vy += WALK_GRAVITY * dt;
        walk.y += walk.vy * dt;
        if (walk.y <= flCur.y && walk.vy <= 0) {
          const impact = clamp(-walk.vy / 11.0, 0.04, 0.22);
          walk.y = flCur.y;
          walk.vy = 0;
          walk.grounded = true;
          walk.jumpsLeft = 2;
          walk.landDip = impact;
          callbacks.onWalkEvent?.('land', { surface: flCur.surface, impact });
        }
      }
      if (walk.jumpBuf > 0) {
        walk.jumpBuf = Math.max(0, walk.jumpBuf - dt);
        if (walk.grounded) triggerWalkJump();
      }

      /* Natural walking head-bob & landing dip */
      const hSpd = Math.hypot(walk.vx, walk.vz);
      const moving = walk.grounded && hSpd > 0.35;
      if (moving) {
        const prevPhase = walk.bobPhase;
        walk.bobPhase += dt * (sprinting ? 11.5 : 7.8);
        if (Math.floor(prevPhase / Math.PI) !== Math.floor(walk.bobPhase / Math.PI)) {
          callbacks.onWalkEvent?.('step', { surface: walk.surface, sprinting });
        }
      }
      walk.bobAmp = lerp(walk.bobAmp, moving ? (sprinting ? 0.046 : 0.028) : 0.0, Math.min(1, dt * 10.0));
      walk.landDip = lerp(walk.landDip, 0.0, Math.min(1, dt * 11.0));
      const bobY = Math.sin(walk.bobPhase * 2.0) * walk.bobAmp - walk.landDip * 0.45;
      const bobSway = Math.cos(walk.bobPhase) * walk.bobAmp * 0.55;

      const eyeY = walk.y + WALK_EYE_H + bobY;
      camEye.set(walk.x + rightX * bobSway, eyeY, walk.z + rightZ * bobSway);
      camTarget.set(
        camEye.x + Math.sin(walk.yaw) * Math.cos(walk.pitch) * 8.0,
        camEye.y + Math.sin(walk.pitch) * 8.0,
        camEye.z + Math.cos(walk.yaw) * Math.cos(walk.pitch) * 8.0
      );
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
      if (mx || mz || my) {
        const spd = 11.5 * dt;
        const delta = new THREE.Vector3().addScaledVector(fwd, mz * spd).addScaledVector(right, mx * spd);
        delta.y = my * spd * 0.72;
        camEye.add(delta);
        camEye.x = clamp(camEye.x, -86, 86);
        camEye.y = clamp(camEye.y, 0.75, 44);
        camEye.z = clamp(camEye.z, -92, 44);
        camTarget.add(delta);
      }
    }

    if (Math.abs(camera.fov - camFov) > 0.05) { camera.fov = camFov; camera.updateProjectionMatrix(); }
    camera.position.copy(camEye);
    camera.lookAt(camTarget);
    skyMesh.position.copy(camEye);
    particleUniforms.uCamPos.value.copy(camEye);
  }

  function stepLivingActors(t) {
    const slot = themeSlots[currentTheme];
    for (const cl of slot.clouds) {
      cl.mesh.position.x = cl.baseX + Math.sin(t * 0.10 * Math.sign(cl.speed) + cl.baseX) * 3.8;
      cl.mesh.lookAt(camEye.x, cl.mesh.position.y, camEye.z);
      cl.mat.color.copy(curMoodColors.fog).lerp(new THREE.Color(0xffffff), 0.28);
      cl.mat.opacity = clamp(cl.baseOp * curMoodColors.mist, 0.04, 0.72);
    }
    for (const gl of slot.glowSprites) {
      const pulse = 0.90 + 0.10 * Math.sin(t * 3.1 + gl.phase);
      const vis = clamp((curMoodColors.lantern - 0.35) * 0.42, 0.0, 0.72);
      gl.mat.opacity = vis * pulse * 0.54;
      const sc = 0.42 + vis * 0.50;
      gl.sprite.scale.set(sc, sc, 1);
    }
    for (const b of slot.boats) {
      b.obj.position.y = b.basePos.y + Math.sin(t * 1.38 + b.phase) * 0.032;
      b.obj.position.x = b.basePos.x + Math.sin(t * 0.18 + b.phase) * 0.45;
      b.obj.rotation.z = b.baseRotZ + Math.sin(t * 1.12 + b.phase) * 0.025;
      b.obj.rotation.x = b.baseRotX + Math.cos(t * 1.28 + b.phase) * 0.020;
    }
    for (const brd of craneFleet.birds) {
      const ang = t * brd.speed + brd.phase;
      const nx = brd.cx + Math.cos(ang) * brd.rx;
      const nz = brd.cz + Math.sin(ang * 2.0) * brd.rz * 0.55;
      /* Realistic alternating graceful wingbeat & outstretched soaring glide (仙鹤凌空舒翅!) */
      const glideCycle = Math.sin(t * 0.55 + brd.phase * 1.7);
      const flapGain = smoothstep((glideCycle + 0.35) / 0.85);
      const beat = Math.sin(t * 4.4 + brd.phase * 3.1);
      const flap = beat * (0.10 + 0.44 * flapGain) + (1.0 - flapGain) * 0.10;
      const lift = -beat * 0.08 * flapGain;
      const ny = brd.cy + Math.sin(ang * 1.3) * 0.75 + lift + (currentTheme === 2 ? 12.0 : 0);
      const dx = -Math.sin(ang) * brd.rx * brd.speed;
      const dz = Math.cos(ang * 2.0) * 2.0 * brd.rz * 0.55 * brd.speed;
      const ddx = -Math.cos(ang) * brd.rx * brd.speed * brd.speed;
      const bank = clamp(ddx * 0.65, -0.32, 0.32);
      brd.mesh.position.set(nx, ny, nz);
      brd.mesh.rotation.y = Math.atan2(dx, dz);
      brd.mesh.rotation.z = bank;
      if (brd.leftWing) brd.leftWing.rotation.z = flap;
      if (brd.rightWing) brd.rightWing.rotation.z = -flap;
    }
  }

  function emitCameraState() {
    const cfg = THEME_CONFIGS[currentTheme];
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
    callbacks.onCamera?.({
      mode, site: activeSite, running: guideRunning, exploded,
      eye: [camEye.x, camEye.y, camEye.z], heading, uv: worldToUV(camEye.x, camEye.z), pins,
      walkState: mode === 'walk' ? { grounded: walk.grounded, surface: walk.surface, vy: walk.vy, jumpsLeft: walk.jumpsLeft, locked: walk.pointerLocked } : null,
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
    stepLivingActors(shared.uTime.value);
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
      if (typeof WORKS !== 'undefined' && WORKS[currentTheme]?.defaultAtmosphere) atmo = { ...WORKS[currentTheme].defaultAtmosphere };
      snapAtmosphereImmediate();
    },
    enter() {
      resize(); ensureThemeLoaded(currentTheme);
      const cfg = THEME_CONFIGS[currentTheme];
      camEye.set(...cfg.defaultEye); camTarget.set(...cfg.defaultTarget); camFov = cfg.defaultFov || 44;
      mode = 'free'; activeSite = -1; guideRunning = false; exploded = false; fly = null;
      snapAtmosphereImmediate();
      if (!active) { active = true; lastNow = 0; rafId = requestAnimationFrame(frame); }
    },
    exit() { active = false; guideRunning = false; cancelAnimationFrame(rafId); },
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
    free() { exitWalkMode(); activeSite = -1; guideRunning = false; fly = null; },
    enterWalk(pos = null) { enterWalkMode(pos); },
    exitWalk() { exitWalkMode(); },
    toggleWalk() { if (mode === 'walk') exitWalkMode(); else enterWalkMode(); },
    isWalking() { return mode === 'walk'; },
    triggerJump() { return triggerWalkJump(); },
    setWalkPose(x, z, yaw, pitch = -0.02) {
      const slot = themeSlots[currentTheme];
      const fl = sampleWalkFloor(slot, x, z, 1.5);
      enterWalkMode([x, fl.y, z]);
      fly = null;
      walk.yaw = yaw; walk.pitch = pitch;
      walk.x = x; walk.z = z; walk.y = fl.y; walk.grounded = true; walk.vy = 0; walk.surface = fl.surface;
    },
    getCranePos(idx = 0) {
      const b = craneFleet.birds[idx % craneFleet.birds.length];
      return b ? [b.mesh.position.x, b.mesh.position.y, b.mesh.position.z] : [0, 8, -18];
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
    joystick(x, y) { stickX = x; stickY = y; if (x || y) { mode = 'free'; guideRunning = false; fly = null; } },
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
