import * as THREE from './vendor/three.module.min.js';

/*
 * 《山河游观》 v22
 * Linear-light mineral pigments, scanned Cunfa and fixed painting projection.
 *
 * All RGB literals used for material shading are linear RGB.
 * The renderer owns tone mapping and the final output color conversion.
 *
 * No generated curl maps, canvas rasterization or synchronous texture baking.
 */

export function makeCunTexture13() {
  return null;
}

/* -------------------------------------------------------------------------- */
/* Compare-only scroll background                                              */
/* -------------------------------------------------------------------------- */

/*
 * The enclosing background shader supplies uCompare and uCanvasMap.
 * Normal rendering never replaces the environment with the original scroll.
 */

export const SCROLL_BACKGROUND_13 = /* glsl */ `
uniform bool uCompare;
uniform sampler2D uQianliMap;
uniform vec3 uProjEye;
uniform vec2 uProjWH;
uniform float uProjZRef, uProjYBase;

vec3 scrollBackground(vec3 color, vec3 dir, float strength) {
  float alignment = 1.0 - smoothstep(0.0, 6.0, distance(cameraPosition, uProjEye));
  if (alignment <= 0.0 || dir.z >= -0.05) return color;
  vec2 ref = uProjEye.xy + dir.xy * ((uProjZRef - uProjEye.z) / dir.z);
  vec2 uv = (ref - vec2(0.0, uProjYBase)) / max(uProjWH, vec2(0.001)) + vec2(0.5, 0.0);
  vec2 edge = min(uv, vec2(1.0) - uv);
  float inside = smoothstep(0.0, uThemeId > 1.5 ? 0.19 : 0.055, edge.x) * smoothstep(0.0, 0.13, edge.y);
  vec3 painting = texture2D(uQianliMap, clamp(uv, vec2(0.0005), vec2(0.9995))).rgb;
  float daylight = 1.0 - smoothstep(0.06, 0.28, length(uPaintGrade - vec3(1.0)));
  return mix(color, painting * uPaintGrade, inside * alignment * daylight * strength);
}
`;

/* -------------------------------------------------------------------------- */
/* Common linear-light shader library                                           */
/* -------------------------------------------------------------------------- */

const COMMON_13 = /* glsl */ `
uniform float uThemeId;
uniform float uClipBelowWater;
uniform bool uCompare;

uniform sampler2D uCanvasMap;
uniform sampler2D uInkTrace;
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

const vec3 LUMA13 = vec3(0.2126, 0.7152, 0.0722);

// 《千里江山图》 — mineral pigments on antique silk.
const vec3 Q_OCHRE13     = vec3(0.240, 0.132, 0.044);
const vec3 Q_MALACHITE13 = vec3(0.032, 0.155, 0.088);
const vec3 Q_AZURITE13   = vec3(0.015, 0.088, 0.175);
const vec3 Q_INK13       = vec3(0.008, 0.014, 0.012);

// 《富春山居图》 — aged Xuan paper and charcoal ink.
const vec3 F_PAPER13     = vec3(0.560, 0.465, 0.310);
const vec3 F_MIDINK13    = vec3(0.145, 0.120, 0.082);
const vec3 F_SOOT13      = vec3(0.009, 0.008, 0.006);

// 《早春图》 — Northern Song silk and umber ink.
const vec3 Z_SILK13      = vec3(0.275, 0.200, 0.095);
const vec3 Z_MIDTONE13   = vec3(0.125, 0.088, 0.044);
const vec3 Z_UMBER13     = vec3(0.018, 0.014, 0.009);

bool q13() {
  return uThemeId < 0.5;
}

bool z13() {
  return uThemeId > 1.5;
}

float sat13(float x) {
  return clamp(x, 0.0, 1.0);
}

float lum13(vec3 c) {
  return dot(c, LUMA13);
}

vec3 safeNormal13(vec3 v) {
  return v * inversesqrt(max(dot(v, v), 0.00000001));
}

float hash13(vec3 p) {
  p = fract(p * vec3(0.1031, 0.1030, 0.0973));
  p += dot(p, p.yzx + 33.33);
  return fract((p.x + p.y) * p.z);
}

float noise13(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);

  float n000 = hash13(i);
  float n100 = hash13(i + vec3(1.0, 0.0, 0.0));
  float n010 = hash13(i + vec3(0.0, 1.0, 0.0));
  float n110 = hash13(i + vec3(1.0, 1.0, 0.0));

  float n001 = hash13(i + vec3(0.0, 0.0, 1.0));
  float n101 = hash13(i + vec3(1.0, 0.0, 1.0));
  float n011 = hash13(i + vec3(0.0, 1.0, 1.0));
  float n111 = hash13(i + vec3(1.0, 1.0, 1.0));

  float a = mix(mix(n000, n100, f.x),
                mix(n010, n110, f.x), f.y);

  float b = mix(mix(n001, n101, f.x),
                mix(n011, n111, f.x), f.y);

  return mix(a, b, f.z);
}

vec3 ink13() {
  if (q13()) return Q_INK13;
  if (z13()) return Z_UMBER13;
  return F_SOOT13;
}

vec3 support13() {
  if (q13()) return Q_OCHRE13;
  if (z13()) return Z_SILK13;
  return F_PAPER13;
}

vec3 middle13() {
  if (q13()) return Q_MALACHITE13;
  if (z13()) return Z_MIDTONE13;
  return F_MIDINK13;
}

float proximity13(vec3 P) {
  float d = length(cameraPosition - P);
  return 1.0 - smoothstep(2.0, 32.0, d);
}

// Triangle-wave mirroring works with clamp-to-edge scan textures.
vec2 mirror13(vec2 uv) {
  return 1.0 - abs(fract(uv * 0.5) * 2.0 - 1.0);
}

vec2 mirrorSign13(vec2 uv) {
  return 1.0 - 2.0 * step(vec2(0.5), fract(uv * 0.5));
}

vec3 weights13(vec3 N) {
  vec3 w = abs(N);
  w *= w;
  w *= w;
  return w / max(w.x + w.y + w.z, 0.00001);
}

// Fixed world-space coordinates: no view-space swimming.
vec3 rockSpace13(vec3 P) {
  if (q13()) {
    return P * vec3(0.170, 0.138, 0.170);
  }

  if (z13()) {
    return P * vec3(0.145, 0.125, 0.145);
  }

  return P * vec3(0.195, 0.115, 0.195);
}

// Fixed projection. No current-camera alignment or orbit-dependent weight.
vec2 canvasUV13(vec3 P, out float coverage) {
  float sRef = (uProjEye.z - uProjZRef) / max(1.5, uProjEye.z - P.z);
  vec2 ref = uProjEye.xy + (P.xy - uProjEye.xy) * sRef;
  vec2 uv = vec2(
    ref.x / max(uProjWH.x, 0.001) + 0.5,
    (ref.y - uProjYBase) / max(uProjWH.y, 0.001)
  );
  vec2 edge = min(uv, vec2(1.0) - uv);
  coverage = smoothstep(1.5, 4.0, uProjEye.z - P.z);
  coverage *= smoothstep(0.0, z13() ? 0.14 : 0.04, edge.x) * smoothstep(0.0, 0.075, edge.y);
  return clamp(uv, vec2(0.001), vec2(0.999));
}

// Compress excessively bright scan pixels without changing pigment hue.
vec3 shoulder13(vec3 c, float knee, float limit) {
  float y = max(lum13(c), 0.00001);
  float excess = max(y - knee, 0.0);
  float span = max(limit - knee, 0.0001);
  float mapped = min(y, knee) + span * excess / (span + excess);
  return c * (mapped / y);
}

vec3 scanPigment13(vec3 scan) {
  // uCanvasMap is already decoded into linear working space.
  // Never apply an additional sRGB-to-linear conversion here.
  scan = max(scan, vec3(0.0));

  if (q13()) {
    return shoulder13(scan, 0.255, 0.355);
  }

  if (z13()) {
    return shoulder13(scan, 0.218, 0.288);
  }

  return shoulder13(scan, 0.488, 0.605);
}

vec3 projectPigment13(
  vec3 base,
  vec3 P,
  vec3 N,
  float strength
) {
  float coverage;
  vec2 uv = canvasUV13(P, coverage);

  vec4 canvas = texture2D(uCanvasMap, uv);
  vec3 pigment = scanPigment13(canvas.rgb);

  vec3 projDir = safeNormal13(uProjEye - P);
  float facing = smoothstep(0.14, 0.62, dot(N, projDir));

  coverage *= smoothstep(0.025, 0.90, canvas.a);

  float weight = strength * facing * coverage;

  // A gradual luminance bridge keeps grazing surfaces in the same family
  // while retaining the dark ink structure of the original scanned painting.
  float baseY = max(lum13(base), 0.0001);
  float scanY = max(lum13(pigment), 0.0001);

  float ratio = clamp(baseY / scanY, 0.72, 1.32);
  float bridge = 0.22 * (1.0 - facing);

  pigment *= mix(1.0, ratio, bridge);

  return mix(base, pigment, sat13(weight));
}
`;

/* -------------------------------------------------------------------------- */
/* Museum-scanned Cunfa                                                        */
/* -------------------------------------------------------------------------- */

const CUNFA_13 = /* glsl */ `
struct Scan13 {
  float tone;
  vec3 relief;
  float energy;
};

struct Cunfa13 {
  float wash;
  float grain;
  float stroke;
  float fissure;
  float ridge;
  float cavity;
  float fine;
  vec3 relief;
};

void scanPlane13(
  vec2 coord,
  out float tone,
  out vec2 slope,
  out float energy
) {
  vec2 uv = mirror13(coord);

  vec3 pigment = texture2D(uRockCunfaMap, uv).rgb;
  vec3 normalSample = texture2D(uRockCunfaNormal, uv).xyz;

  vec3 localN = normalSample * 2.0 - 1.0;

  // Normal-map X/Y must also reverse at mirrored texture boundaries.
  vec2 edge = min(uv, vec2(1.0) - uv);
  vec2 fade = smoothstep(vec2(0.0), vec2(0.012), edge);

  slope = localN.xy * mirrorSign13(coord) * fade;
  slope = clamp(slope, vec2(-0.95), vec2(0.95));

  tone = lum13(pigment);
  energy = sat13(length(slope) * 1.65);
}

Scan13 triScan13(vec3 p, vec3 N, vec3 w) {
  float tx;
  float ty;
  float tz;

  float ex;
  float ey;
  float ez;

  vec2 nx;
  vec2 ny;
  vec2 nz;

  scanPlane13(p.zy + vec2(0.137, 0.417), tx, nx, ex);
  scanPlane13(p.xz + vec2(0.513, 0.093), ty, ny, ey);
  scanPlane13(p.xy + vec2(0.287, 0.731), tz, nz, ez);

  vec3 gx = vec3(0.0, nx.y, nx.x);
  vec3 gy = vec3(ny.x, 0.0, ny.y);
  vec3 gz = vec3(nz.x, nz.y, 0.0);

  vec3 g = gx * w.x + gy * w.y + gz * w.z;
  g -= N * dot(g, N);

  Scan13 s;
  s.tone = dot(vec3(tx, ty, tz), w);
  s.energy = dot(vec3(ex, ey, ez), w);
  s.relief = g;

  return s;
}

float brushPlane13(vec2 uv) {
  return texture2D(uBrushTex, mirror13(uv)).r;
}

float triBrush13(vec3 p, vec3 w, vec2 stretch, float lean) {
  vec2 a = vec2(p.z + lean * p.y, p.y);
  vec2 b = vec2(p.x + lean * p.z, p.z);
  vec2 c = vec2(p.x - lean * p.y, p.y);

  float bx = brushPlane13(a * stretch + vec2(0.13, 0.71));
  float by = brushPlane13(b * stretch + vec2(0.56, 0.24));
  float bz = brushPlane13(c * stretch + vec2(0.81, 0.38));

  return dot(vec3(bx, by, bz), w);
}

Cunfa13 cunfa13(vec3 P, vec3 N, float nearAmt) {
  vec3 w = weights13(N);
  vec3 p = rockSpace13(P);

  // Independent offsets suppress repetition without drawing artificial marks.
  Scan13 a = triScan13(p, N, w);

  Scan13 b = triScan13(
    p * 1.87 + vec3(0.373, 0.817, 0.193),
    N, w
  );

  Scan13 c = triScan13(
    p * 3.31 + vec3(0.719, 0.239, 0.581),
    N, w
  );

  Scan13 d = triScan13(
    p * 5.8 + vec3(0.151, 0.683, 0.947),
    N, w
  );

  float fineWeight = mix(0.045, 0.245, nearAmt);

  float broadTone = a.tone * 0.65 + b.tone * 0.35;
  float localTone = b.tone * 0.56 + c.tone * 0.44;

  float mediumDetail = b.tone - a.tone;
  float smallDetail = c.tone - broadTone;
  float fineDetail = d.tone - localTone;

  float grain = mediumDetail * 0.40;
  grain += smallDetail * 0.53;
  grain += fineDetail * (0.20 + 0.56 * nearAmt);

  vec3 relief = a.relief * 0.38;
  relief += b.relief * 0.33;
  relief += c.relief * 0.24;
  relief += d.relief * fineWeight;

  float energy = a.energy * 0.32 + b.energy * 0.32;
  energy += c.energy * 0.25 + d.energy * fineWeight;

  float broadBrush;
  float fineBrush;

  if (q13()) {
    // Faceted mineral ridges and angular fissures.
    broadBrush = triBrush13(p, w, vec2(2.65, 1.04), 0.39);
    fineBrush = triBrush13(p, w, vec2(5.35, 1.76), -0.31);
  } else if (z13()) {
    // Broad sculptural masses, broken shade and short crevice marks.
    broadBrush = triBrush13(p, w, vec2(1.38, 0.94), 0.24);
    fineBrush = triBrush13(p, w, vec2(3.65, 2.13), -0.18);
  } else {
    // Long, descending hemp-fiber strokes, interrupted by dry ink.
    broadBrush = triBrush13(p, w, vec2(3.85, 0.49), 0.19);
    fineBrush = triBrush13(p, w, vec2(7.35, 0.82), 0.25);
  }

  float brushContrast = broadBrush - fineBrush;
  float stroke = smoothstep(0.065, 0.43, brushContrast + 0.09);

  float darkDetail = max(-grain, 0.0);
  float engraved = smoothstep(0.035, 0.29, darkDetail);

  float fracture = smoothstep(
    0.15, 0.67,
    energy * 0.77 + abs(brushContrast) * 0.54 + darkDetail
  );

  float crest = smoothstep(
    0.08, 0.48,
    energy * 0.68 + abs(smallDetail) * 0.84
  );

  float hollow = smoothstep(
    0.08, 0.58,
    darkDetail * 1.35 + energy * 0.49 + stroke * 0.18
  );

  Cunfa13 r;

  r.wash = sat13(broadTone * 0.76 + localTone * 0.24);
  r.grain = clamp(grain, -0.55, 0.55);
  r.stroke = sat13(stroke * 0.72 + engraved * 0.45);
  r.fissure = sat13(fracture * 0.66 + engraved * 0.48);
  r.ridge = sat13(crest);
  r.cavity = sat13(hollow);
  r.fine = clamp(fineDetail, -0.50, 0.50);
  r.relief = relief;

  return r;
}
`;

/* -------------------------------------------------------------------------- */
/* Mountain pigment construction                                               */
/* -------------------------------------------------------------------------- */

const MOUNTAIN_ART_13 = /* glsl */ `
struct RockForm13 {
  float mass;
  float broken;
  float slope;
  float height;
  float light;
  float recess;
  float edge;
};

RockForm13 rockForm13(vec3 P, vec3 N, Cunfa13 f) {
  float mass = noise13(P * vec3(0.072, 0.103, 0.072));
  float broken = noise13(P * vec3(0.225, 0.183, 0.225)
                       + vec3(4.31, 1.27, 7.93));

  float slope = 1.0 - sat13(N.y);
  float height = smoothstep(0.15, 10.8, P.y);

  vec3 key = safeNormal13(vec3(-0.48, 0.79, 0.38));
  float light = sat13(dot(N, key) * 0.49 + 0.51);

  float recess = (1.0 - light) * 0.48;
  recess += (1.0 - mass) * 0.25;
  recess += slope * 0.13 + f.cavity * 0.29;

  float edge = f.ridge * 0.58 + f.fissure * 0.28;
  edge += slope * smoothstep(0.42, 0.78, broken) * 0.22;

  RockForm13 r;
  r.mass = mass;
  r.broken = broken;
  r.slope = slope;
  r.height = height;
  r.light = light;
  r.recess = sat13(recess);
  r.edge = sat13(edge);

  return r;
}

vec3 qianliRock13(RockForm13 r, Cunfa13 f) {
  vec3 ochre = Q_OCHRE13;
  vec3 malachite = Q_MALACHITE13;
  vec3 azurite = Q_AZURITE13;
  vec3 ink = Q_INK13;

  float mineral = r.height * 0.51;
  mineral += r.mass * 0.29 + r.broken * 0.19;
  mineral += r.slope * 0.13 + (f.wash - 0.45) * 0.12;

  float green = smoothstep(0.26, 0.63, mineral);
  float blue = smoothstep(0.53, 0.91, mineral + r.slope * 0.07);

  vec3 C = mix(ochre, malachite, green);
  C = mix(C, azurite, blue * 0.94);

  // Preserve exposed ochre ledges between mineral strata.
  float shelf = smoothstep(0.50, 0.87, r.broken);
  shelf *= (1.0 - r.slope * 0.64) * (1.0 - blue * 0.76);

  C = mix(C, ochre, shelf * 0.34);
  C *= mix(0.78, 1.12, r.light);

  float washInk = smoothstep(0.39, 0.95, r.recess);
  C = mix(C, ink, washInk * 0.39);

  return C;
}

vec3 fuchunRock13(RockForm13 r, Cunfa13 f) {
  vec3 paper = F_PAPER13;
  vec3 midInk = F_MIDINK13;
  vec3 soot = F_SOOT13;

  float wash = r.recess * 0.58 + r.slope * 0.24;
  wash += (1.0 - r.mass) * 0.18;
  wash += (1.0 - f.wash) * 0.22;
  wash += f.stroke * 0.42 + f.fissure * 0.28;

  float pooled = smoothstep(0.38, 0.84, wash);

  vec3 C = mix(paper, midInk, sat13(wash * 1.32));
  C = mix(C, soot, pooled * 0.72);

  float dryPaper = smoothstep(0.58, 0.90, r.broken);
  dryPaper *= r.light * (1.0 - f.cavity);

  C = mix(C, paper, dryPaper * 0.11);

  return C;
}

// Zaochun-only world-space cloud-scroll brush field.
vec3 zRockP13 = vec3(0.0);
float zSkirt13 = 0.0;

float zCloudStroke13(vec3 P, vec3 N) {
  vec3 w = pow(abs(N), vec3(4.0));
  w /= max(dot(w, vec3(1.0)), 0.0001);
  vec3 p = P * vec3(1.17, 1.46, 1.13);
  p += 0.44 * sin(p.yzx * 0.83 + 0.52 * sin(p.zxy * 1.19));
  p += 0.19 * sin(p.zxy * 2.04 + p.yzx * 0.61);
  vec3 scroll = vec3(
    p.y + 0.72 * sin(p.z * 1.28 + 0.62 * sin(p.y * 1.17)),
    p.x + 0.68 * sin(p.z * 1.16 + 0.58 * sin(p.x * 1.31)),
    p.y + 0.74 * sin(p.x * 1.24 + 0.65 * sin(p.y * 1.13))
  );
  vec3 phase = scroll * 4.85 + 0.48 * sin(scroll.zxy * 2.67);
  vec3 aa = clamp(fwidth(phase) * 0.45, vec3(0.025), vec3(0.42));
  vec3 strokes = vec3(1.0) - smoothstep(vec3(0.035), vec3(0.19) + aa, abs(sin(phase)));
  vec3 detail = vec3(1.0) - smoothstep(vec3(0.025), vec3(0.105) + aa, abs(sin(phase * 1.83 + 0.74)));
  float broken = smoothstep(-0.62, 0.46, sin(p.x * 1.89 + p.z * 1.57) + 0.55 * sin(p.y * 2.41));
  return dot(w, strokes * 0.78 + detail * 0.22) * (0.38 + 0.62 * broken);
}

// v26zaochun: derivative-filtered ink bands in continuous world space.
// No UV seams, additional samplers, or dependence on geometric steepness.
float zInkBand26(float phase, float width) {
  float footprint = max(fwidth(phase), 0.0001);
  float aa = clamp(footprint * 0.48, 0.012, 0.54);
  float band = 1.0 - smoothstep(max(0.0, width - aa), width + aa, abs(sin(phase)));
  return band * (1.0 - smoothstep(0.72, 2.65, footprint));
}

float zCoverage26(vec3 P, float sideFace) {
  float land = smoothstep(-0.10, 0.32, P.y);
  float lower = 1.0 - smoothstep(12.0, 16.5, P.y);
  return land * max(lower, sideFace * 0.84);
}

// Horizontal sediment interrupted by curling cloud-head ribs.
vec3 zCunfa26(vec3 P, vec3 N) {
  vec3 w = weights13(N);
  vec3 p = P * vec3(0.91, 1.08, 0.94);
  vec3 curl = sin(p.yzx * 0.69 + 0.83 * sin(p.zxy * 0.87));
  p += 0.57 * curl + 0.16 * sin(p.zxy * 1.81 + curl.yzx);
  float fold = 0.46 * sin(0.73 * p.x + 0.49 * p.z);
  fold += 0.24 * sin(1.21 * p.z - 0.83 * p.x + curl.y);
  fold += 0.115 * sin(2.07 * p.x + 1.39 * p.z + p.y * 0.54);
  float bed = p.y + fold;
  float broad = zInkBand26(bed * 3.42 + 0.43 * curl.x, 0.165);
  float fine = zInkBand26(bed * 7.13 + 0.71 * curl.z + 1.37, 0.115);
  float lip = zInkBand26(bed * 3.42 + 0.43 * curl.x - 0.34, 0.155);
  vec3 q = vec3(
    p.y + 0.87 * sin(p.z * 1.07 + 0.75 * sin(p.y * 1.34)),
    p.x + 0.82 * sin(p.z * 1.12 + 0.70 * sin(p.x * 1.28)),
    p.y + 0.89 * sin(p.x * 1.03 + 0.72 * sin(p.y * 1.21))
  );
  q = q * 3.93 + 0.61 * sin(q.zxy * 2.13 + curl);
  vec3 scroll = vec3(
    zInkBand26(q.x, 0.155),
    zInkBand26(q.y, 0.155),
    zInkBand26(q.z, 0.155)
  );
  vec3 hair = vec3(
    zInkBand26(q.x * 2.17 + curl.x, 0.096),
    zInkBand26(q.y * 2.17 + curl.y, 0.096),
    zInkBand26(q.z * 2.17 + curl.z, 0.096)
  );
  float dry = 0.48 + 0.52 * smoothstep(-0.78, 0.61,
    sin(p.x * 1.39 + p.z * 0.94) + 0.62 * sin(p.y * 1.74 + curl.x));
  float ribs = dot(w, scroll + hair * 0.47) * dry;
  float strata = (broad * 0.78 + fine * 0.42) * (0.58 + 0.42 * dry);
  return vec3(sat13(ribs), sat13(strata), lip * dry);
}

vec3 zaochunRock13(RockForm13 r, Cunfa13 f) {
  vec3 silk = Z_SILK13;
  vec3 midTone = Z_MIDTONE13;
  vec3 umber = Z_UMBER13;

  float massShade = smoothstep(0.18, 0.76, 1.0 - r.mass);

  float shade = r.recess * 0.70;
  shade += massShade * 0.26 + r.slope * 0.22;
  shade += (1.0 - f.wash) * 0.22 + f.stroke * 0.30 + f.fissure * 0.26;
  float zCrease = smoothstep(0.19, 0.72, f.fissure * 0.62 + f.cavity * 0.56 + f.stroke * 0.28);
  shade += zSkirt13 * (0.17 * zCrease + 0.085 * r.edge - 0.055 * f.wash);

  vec3 C = mix(silk, midTone, sat13(shade * 1.30));

  float deep = smoothstep(0.35, 0.84, shade);
  float cleft = smoothstep(0.20, 0.76, f.cavity + r.recess * 0.44 + f.fissure * 0.28);

  C = mix(C, umber, sat13(deep * 0.62 + cleft * 0.32));
  C = mix(C, umber, zSkirt13 * 0.19 * zCrease);
  C = mix(C, silk, zSkirt13 * 0.085 * (1.0 - zCrease) * f.wash);

  if (z13()) {
    // Establish broken silk/umber planes even on shallow, low-curvature aprons.
    float low26 = zCoverage26(zRockP13, 0.0);
    float wash26 = clamp((f.wash - 0.50) * 1.34 + 0.50, 0.0, 1.0);
    float cut26 = smoothstep(0.035, 0.235, -f.grain - 0.36 * f.fine);
    float light26 = smoothstep(0.025, 0.215, f.grain + 0.31 * f.fine);
    float broken26 = sat13(0.44 * cut26 + 0.32 * f.fissure + 0.24 * f.stroke);
    vec3 washColor26 = mix(umber, silk, 0.21 + 0.63 * wash26);
    C = mix(C, washColor26, low26 * 0.19);
    C = mix(C, umber, low26 * 0.24 * broken26);
    C = mix(C, silk, low26 * 0.16 * light26 * (1.0 - broken26));
  }

  // Warm silk remains the upper tonal anchor, never neutral white.
  C *= mix(0.84, 1.04, r.light);
  C = min(C, silk * 1.045);

  return C;
}

vec3 chisel13(
  vec3 C,
  vec3 N,
  RockForm13 r,
  Cunfa13 f,
  float nearAmt
) {
  vec3 ink = ink13();

  // Boost triplanar brush relief & Cunfa strokes on oblique/side/rear faces where front pigment fades out!
  float sideFace = 1.0 - smoothstep(0.16, 0.64, dot(N, normalize(vec3(0.0, 0.22, 1.0))));
  float sideGain = 1.0 + sideFace * (q13() ? 0.18 : 0.48);
  float zBrush = 0.0;
  if (z13()) {
    float land26 = smoothstep(-0.10, 0.32, zRockP13.y);
    zBrush = max(zSkirt13 * land26, zCoverage26(zRockP13, sideFace));
  }
  sideGain += zBrush * 0.24;

  float reliefPower = q13() ? 1.42 : (z13() ? 1.72 : 1.34);
  reliefPower *= (1.0 + nearAmt * 0.68) * sideGain;
  reliefPower *= 1.0 + zBrush * 0.19;

  vec3 carvedN = safeNormal13(N + f.relief * reliefPower);
  vec3 lightDir = safeNormal13(vec3(-0.53, 0.78, 0.36));

  float original = dot(N, lightDir);
  float carved = dot(carvedN, lightDir);
  float micro = clamp(carved - original, -0.72, 0.72);

  float grain = f.grain * (0.52 + nearAmt * 0.48) * mix(1.0, 1.28, sideFace);
  grain += f.fine * nearAmt * 0.31;

  float reliefContrast = q13() ? 0.49 : (z13() ? 0.64 : 0.48);
  reliefContrast += zBrush * 0.24;
  grain *= 1.0 + zBrush * 0.32;
  float modulation = 1.0 + grain + micro * reliefContrast;

  C *= clamp(modulation, 0.50, 1.29);

  float line;
  float ao;

  if (q13()) {
    float crack = smoothstep(0.25, 0.76, f.fissure);
    line = crack * 0.54 + r.edge * 0.18 + f.stroke * 0.11;
    ao = f.cavity * 0.22 + r.recess * 0.045;
  } else if (z13()) {
    float crevice = smoothstep(0.20, 0.78, f.cavity);
    float scroll = zCloudStroke13(zRockP13, N);
    vec3 bands26 = zCunfa26(zRockP13, N);
    float cleftInk = smoothstep(0.24, 0.73, f.fissure * 0.82 + f.cavity * 0.48);
    float dryInk = smoothstep(0.16, 0.68, f.stroke + 0.26 * r.edge);
    float grainInk26 = smoothstep(0.030, 0.205, -f.grain - 0.39 * f.fine);
    float grainSilk26 = smoothstep(0.024, 0.195, f.grain + 0.34 * f.fine);
    float cloud26 = sat13(0.61 * bands26.x + 0.52 * scroll);
    float strata26 = bands26.y;
    float contrast26 = sat13(0.41 * grainInk26 + 0.33 * dryInk + 0.26 * cleftInk);
    line = (f.fissure * 0.34 + crevice * 0.44 + f.stroke * 0.20 + r.edge * 0.14) * sideGain;
    // The contour contribution remains visible when slope, edge and cavity vanish.
    float skirtLine = 0.105 * f.fissure + 0.19 * cleftInk + 0.13 * dryInk;
    skirtLine += 0.13 * grainInk26 + 0.095 * r.edge;
    skirtLine += cloud26 * (0.47 + 0.17 * contrast26);
    skirtLine += strata26 * (0.35 + 0.13 * contrast26);
    line = mix(line, 0.42 * line + skirtLine, zBrush);
    ao = (crevice * 0.34 + f.cavity * 0.18) * mix(1.0, 1.25, sideFace);
    ao += zBrush * (0.085 * cleftInk + 0.045 * cloud26 + 0.035 * strata26);
    float incised26 = sat13(0.68 * cloud26 + 0.54 * strata26 + 0.21 * grainInk26);
    float exposed26 = (1.0 - incised26) * (1.0 - 0.66 * cleftInk);
    C *= 1.0 + zBrush * (0.068 * exposed26 - 0.055 * contrast26);
    C = mix(C, ink, zBrush * 0.18 * incised26);
    C = mix(C, Z_SILK13, zBrush * exposed26 * (0.105 * bands26.z + 0.084 * grainSilk26));
  } else {
    float dryStroke = smoothstep(0.07, 0.68, f.stroke);
    line = (dryStroke * 0.58 + f.fissure * 0.30 + r.edge * 0.13) * sideGain;
    ao = f.cavity * 0.21 * mix(1.0, 1.22, sideFace);
  }

  line *= 0.86 + nearAmt * 0.29;
  line += max(-f.fine, 0.0) * nearAmt * 0.31;

  C *= 1.0 - sat13(ao) * 0.54;
  C = mix(C, ink, clamp(line, 0.0, 0.84 + 0.075 * zBrush));

  if (z13()) {
    C = shoulder13(C, 0.219, 0.281);
    vec3 zPivot = Z_MIDTONE13 * 0.76;
    C = mix(C, max(vec3(0.0), zPivot + (C - zPivot) * 1.16), zBrush);
  } else if (q13()) {
    C = shoulder13(C, 0.249, 0.351);
  } else {
    C = shoulder13(C, 0.478, 0.592);
  }

  return max(C, vec3(0.0));
}

vec3 mountain13(vec3 P, vec3 N) {
  float nearAmt = proximity13(P);
  zRockP13 = P;
  zSkirt13 = 0.0;
  if (z13()) {
    float zSide = 1.0 - smoothstep(0.16, 0.64, dot(N, normalize(vec3(0.0, 0.22, 1.0))));
    float zLower = smoothstep(0.10, 0.85, P.y) * (1.0 - smoothstep(16.5, 21.5, P.y));
    zSkirt13 = smoothstep(0.20, 0.76, zSide) * (0.34 + 0.66 * zLower);
  }

  Cunfa13 f = cunfa13(P, N, nearAmt);
  RockForm13 r = rockForm13(P, N, f);

  vec3 C;

  if (q13()) {
    C = qianliRock13(r, f);
  } else if (z13()) {
    C = zaochunRock13(r, f);
  } else {
    C = fuchunRock13(r, f);
  }

  // Keep enlarged painted silhouettes off close rocks and grazing views.
  float viewMatch = dot(safeNormal13(cameraPosition - P), safeNormal13(uProjEye - P));
  float pigmentWeight = mix(0.91, q13() ? 0.65 : 0.24, nearAmt) * mix(0.42, 1.0, smoothstep(0.42, 0.95, viewMatch));

  C = projectPigment13(C, P, N, pigmentWeight);
  C = chisel13(C, N, r, f, nearAmt);

  return C;
}

vec3 applyAtmo13(vec3 C, vec3 P, vec3 N, float ao, float depth, float viewDist) {
  vec3 V = safeNormal13(cameraPosition - P);
  C *= mix(0.82, 1.04, sat13(ao));

  float autumn = sat13(uSeasonAutumn) * smoothstep(-0.1, 0.85, N.y);
  C = mix(C, C * vec3(1.22, 0.84, 0.56), autumn * (q13() ? 0.55 : 0.30));

  float wet = sat13(uWet);
  C *= 1.0 - wet * (0.12 + 0.08 * (1.0 - sat13(N.y)));

  float snow = sat13(uSnow) * smoothstep(0.16, 0.84, N.y);
  C = mix(C, vec3(0.72, 0.76, 0.78), snow * 0.85);

  C *= uPaintGrade;

  float farGate = smoothstep(26.0, 62.0, viewDist);
  float distFog = (1.0 - exp(-max(viewDist - 26.0, 0.0) * max(uFogDensity, 0.0) * 0.55)) * farGate;
  float depthMist = sat13(depth) * max(uMistStrength, 0.0) * 0.11 * farGate;
  float valleyMist = exp(-0.22 * max(P.y, 0.0)) * max(uMistStrength, 0.0) * farGate * (z13() ? 0.16 : 0.08);
  float fogW = clamp(distFog * 0.62 + depthMist + valleyMist, 0.0, z13() ? 0.44 : 0.36);
  C = mix(C, uFogColor * uPaintGrade, fogW);

  if (uBlueprint > 0.01) {
    float rim = pow(1.0 - sat13(abs(dot(N, V))), 2.3);
    float line = clamp(rim * 0.80 + (1.0 - ao) * 0.28, 0.0, 0.94);
    vec3 bp = mix(vec3(0.76, 0.70, 0.56), vec3(0.025, 0.032, 0.030), line);
    C = mix(C, bp, sat13(uBlueprint) * 0.92);
  }
  return max(C, vec3(0.0));
}
`;

/* -------------------------------------------------------------------------- */
/* Volumetric mountain fragment shader                                         */
/* -------------------------------------------------------------------------- */

export const VOL_MOUNTAIN_FRAG_13 = /* glsl */ `
${COMMON_13}
${CUNFA_13}
${MOUNTAIN_ART_13}

varying vec3 vWorldPos;
varying vec3 vWorldNormal;
varying float vFrontVis;
varying float vElevNorm;
varying float vDepthNorm;
varying float vCavityAO;
varying float vViewDist;

void main() {
  vec3 P = vWorldPos;
  if (uClipBelowWater > 0.5 && P.y < -0.02) discard;

  vec3 N = safeNormal13(vWorldNormal) * (gl_FrontFacing ? 1.0 : -1.0);
  vec3 C = mountain13(P, N);
  C = applyAtmo13(C, P, N, vCavityAO, vDepthNorm, vViewDist);

  float alignment = 1.0 - smoothstep(0.0, 12.0, distance(cameraPosition, uProjEye));
  if (alignment > 0.0) {
    float cov;
    vec2 uv = canvasUV13(P, cov);
    vec3 pigment = texture2D(uCanvasMap, uv).rgb * uPaintGrade;
    float clear = 1.0 - sat13(max(max(uSnow, uWet), max(uBlueprint, uSeasonAutumn)));
    C = mix(C, pigment, 0.88 * cov * alignment * clear);
  }

  gl_FragColor = vec4(max(C, vec3(0.0)), 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

/* -------------------------------------------------------------------------- */
/* Shore geometry                                                              */
/* -------------------------------------------------------------------------- */

export const SHORE13_VERT = /* glsl */ `
attribute vec4 color;
attribute vec3 aBrush;

varying vec3 vWorld;
varying vec3 vN;
varying vec4 vColor13;
varying vec3 vBrush13;

void main() {
  vec4 worldPosition13 = modelMatrix * vec4(position, 1.0);

  // normalMatrix handles nonuniform model scaling.
  // The row-vector multiplication removes the view rotation.
  vec3 viewNormal13 = normalize(normalMatrix * normal);
  vec3 worldNormal13 = normalize(
    (vec4(viewNormal13, 0.0) * viewMatrix).xyz
  );

  vWorld = worldPosition13.xyz;
  vN = worldNormal13;

  vColor13 = color;
  vBrush13 = aBrush;

  gl_Position = projectionMatrix * viewMatrix * worldPosition13;
}
`;

/* -------------------------------------------------------------------------- */
/* Shore materials: ink, bark, foliage, architecture and reeds                 */
/* -------------------------------------------------------------------------- */

const SHORE_ART_13 = /* glsl */ `
vec3 shoreBark13(float grain, float shade, float dry) {
  vec3 light;
  vec3 dark;

  if (q13()) {
    light = vec3(0.125, 0.067, 0.023);
    dark = vec3(0.015, 0.018, 0.011);
  } else if (z13()) {
    light = vec3(0.107, 0.071, 0.033);
    dark = vec3(0.019, 0.014, 0.008);
  } else {
    light = vec3(0.205, 0.159, 0.093);
    dark = vec3(0.014, 0.011, 0.008);
  }

  float t = sat13(0.22 + grain * 0.47 + shade * 0.26);
  vec3 C = mix(dark, light, t);

  return mix(C, ink13(), dry * 0.52);
}

vec3 shorePine13(float grain, float shade, float dry) {
  vec3 fresh;
  vec3 dense;

  if (q13()) {
    fresh = vec3(0.037, 0.111, 0.051);
    dense = vec3(0.006, 0.020, 0.014);
  } else if (z13()) {
    fresh = vec3(0.077, 0.063, 0.027);
    dense = vec3(0.012, 0.013, 0.007);
  } else {
    fresh = vec3(0.107, 0.094, 0.061);
    dense = vec3(0.009, 0.010, 0.007);
  }

  float leaf = sat13(grain * 0.56 + shade * 0.29);
  vec3 C = mix(dense, fresh, leaf);

  return mix(C, ink13(), dry * 0.41);
}

vec3 shoreTimber13(float grain, float shade, float dry) {
  vec3 wood;

  if (q13()) {
    wood = vec3(0.102, 0.050, 0.018);
  } else if (z13()) {
    wood = vec3(0.086, 0.053, 0.023);
  } else {
    wood = vec3(0.134, 0.097, 0.052);
  }

  float t = sat13(0.18 + grain * 0.42 + shade * 0.27);
  vec3 C = mix(ink13(), wood, t);

  return mix(C, ink13(), dry * 0.45);
}

vec3 shoreStone13(float grain, float shade, float dry) {
  vec3 light;
  vec3 dark;

  if (q13()) {
    light = vec3(0.205, 0.159, 0.079);
    dark = vec3(0.046, 0.049, 0.029);
  } else if (z13()) {
    light = vec3(0.217, 0.153, 0.071);
    dark = vec3(0.052, 0.036, 0.017);
  } else {
    light = vec3(0.393, 0.319, 0.202);
    dark = vec3(0.072, 0.058, 0.037);
  }

  float t = sat13(grain * 0.39 + shade * 0.51);
  vec3 C = mix(dark, light, t);

  return mix(C, ink13(), dry * 0.38);
}

vec3 shoreReed13(float grain, float shade, float dry) {
  vec3 straw;
  vec3 root;

  if (q13()) {
    straw = vec3(0.190, 0.147, 0.042);
    root = vec3(0.033, 0.054, 0.020);
  } else if (z13()) {
    straw = vec3(0.182, 0.128, 0.046);
    root = vec3(0.047, 0.036, 0.013);
  } else {
    straw = vec3(0.307, 0.243, 0.131);
    root = vec3(0.048, 0.042, 0.022);
  }

  float t = sat13(0.17 + grain * 0.41 + shade * 0.35);
  vec3 C = mix(root, straw, t);

  return mix(C, ink13(), dry * 0.34);
}

vec3 shoreObject13(
  vec3 P,
  vec3 N,
  vec4 vertexColor,
  vec3 brush
) {
  float kind = floor(brush.x + 0.5);
  float seed = fract(abs(brush.y) * 0.731 + 0.137);
  float accent = sat13(abs(brush.z));

  if (kind < 0.5) {
    vec3 rock = mountain13(P, N);

    float vertexTone = sat13(lum13(vertexColor.rgb));
    rock *= mix(0.91, 1.055, vertexTone);

    return rock;
  }

  vec3 w = weights13(N);

  vec3 p = P * vec3(0.71, 0.55, 0.71);
  p += vec3(seed, seed * 1.37, seed * 2.19);

  vec2 stretch = vec2(2.75, 0.52);

  if (kind > 1.5 && kind < 2.5) {
    stretch = vec2(2.05, 1.56);
  } else if (kind > 2.5 && kind < 3.5) {
    stretch = vec2(0.86, 3.91);
  } else if (kind > 3.5 && kind < 4.5) {
    stretch = vec2(1.81, 1.35);
  } else if (kind > 4.5) {
    stretch = vec2(4.19, 0.43);
  }

  float broad = triBrush13(p, w, stretch, 0.12);
  float fine = triBrush13(p * 2.73, w, stretch, -0.09);

  float grain = sat13(broad * 0.63 + fine * 0.37);
  float nearAmt = proximity13(P);

  float dry = smoothstep(0.13, 0.55, broad - fine + 0.11);
  dry *= 0.81 + nearAmt * 0.19;

  vec3 key = safeNormal13(vec3(-0.46, 0.83, 0.31));
  float shade = sat13(dot(N, key) * 0.43 + 0.52);

  vec3 C;

  if (kind < 1.5) {
    C = shoreBark13(grain, shade, dry);
  } else if (kind < 2.5) {
    C = shorePine13(grain, shade, dry);
  } else if (kind < 3.5) {
    C = shoreTimber13(grain, shade, dry);
  } else if (kind < 4.5) {
    C = shoreStone13(grain, shade, dry);
  } else {
    C = shoreReed13(grain, shade, dry);
  }

  // Vertex colors are modulation data, not a second output encoding.
  vec3 vertexRGB = clamp(vertexColor.rgb, vec3(0.0), vec3(1.0));
  float vertexY = sat13(lum13(vertexRGB));

  vec3 tint = vertexRGB / max(vertexY, 0.025);
  tint = clamp(tint, vec3(0.72), vec3(1.29));

  C *= mix(vec3(1.0), tint, 0.24);
  C *= mix(0.79, 1.10, vertexY);
  C *= mix(0.94, 1.045, seed);

  float accentInk = accent * (0.055 + dry * 0.13);
  C = mix(C, ink13(), accentInk);

  float micro = (fine - broad) * (0.11 + 0.12 * nearAmt);
  C *= clamp(1.0 + micro, 0.81, 1.20);

  return max(C, vec3(0.0));
}
`;

export const SHORE13_FRAG = /* glsl */ `
${COMMON_13}
${CUNFA_13}
${MOUNTAIN_ART_13}
${SHORE_ART_13}

varying vec3 vWorld;
varying vec3 vN;
varying vec4 vColor13;
varying vec3 vBrush13;

void main() {
  vec3 P = vWorld;

  if (uClipBelowWater > 0.5 && P.y < -0.02) discard;

  vec3 N = safeNormal13(vN) * (gl_FrontFacing ? 1.0 : -1.0);

  vec3 C = shoreObject13(P, N, vColor13, vBrush13);
  C = applyAtmo13(C, P, N, sat13(vColor13.a), sat13(vColor13.b), length(cameraPosition - P));

  gl_FragColor = vec4(max(C, vec3(0.0)), 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

/* -------------------------------------------------------------------------- */
/* Shared-uniform shore installation                                           */
/* -------------------------------------------------------------------------- */

export function installShore13(gltf, terrainMat) {
  const root = gltf?.scene || gltf;
  if (!root || !terrainMat?.uniforms) return root;

  const material = new THREE.ShaderMaterial({
    name: 'SHORE13_LinearPaintedWorld_v22',
    uniforms: terrainMat.uniforms,
    vertexShader: SHORE13_VERT,
    fragmentShader: SHORE13_FRAG,
    side: THREE.DoubleSide,
    vertexColors: false
  });

  root.traverse((obj) => {
    if (!obj.isMesh || !obj.geometry) return;
    const geo = obj.geometry;
    const brush =
      geo.getAttribute('aBrush') ||
      geo.getAttribute('_brush') ||
      geo.getAttribute('_BRUSH');
    if (brush && !geo.getAttribute('aBrush')) {
      geo.setAttribute('aBrush', brush);
    }
    obj.material = material;
  });

  return root;
}
