// GLSL for the scene engines. Every engine is a scalar field t in 0..1 (calm to bright) that the
// finish maps onto the scene's colour ramp, so any engine composes with any finish. One program is
// compiled per engine + finish pair, on first use, with only that engine's code in it.
//
// GLSL ES 1.00 (WebGL 1) so it runs on every GPU Electron supports, including software fallbacks.

import { CLICK_LIFE } from './pointer.js'

export const ENGINES = [
  'radiance', 'temple', 'summit', 'aurora', 'clouds', 'moonsea', 'dunes', 'blackhole', 'planet', 'skyline', 'sakura',
  'gradient', 'nebula', 'tides', 'starfield', 'embers', 'streaks', 'wings', 'horizon', 'rain', 'constellation',
  'marble', 'plasma', 'svg', 'hearth', 'drift', 'pines', 'lanterns', 'fireworks', 'cabin', 'yule'
]
export const FINISHES = ['none', 'dither', 'halftone', 'ascii', 'braille', 'grain', 'scanlines', 'crt', 'glitch', 'pixel']

export const VERTEX = `
attribute vec2 a_pos;
void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }
`

const COMMON = `
precision highp float;
uniform vec2 u_res;
uniform float u_time;
uniform vec3 u_c0, u_c1, u_c2, u_c3, u_c4;
uniform float u_n;
uniform float u_scale, u_intensity, u_density, u_seed;
uniform vec2 u_dir;
uniform float u_cell, u_levels, u_pattern;
uniform sampler2D u_glyphs;
uniform float u_glyphCount;
uniform sampler2D u_tex;
uniform float u_invert;
uniform vec3 u_pointer;
uniform float u_pmode;
uniform vec2 u_pvel;
uniform vec3 u_click0, u_click1, u_click2, u_click3;
uniform vec4 u_life;
uniform vec4 u_life2;
uniform vec4 u_clock;
uniform vec4 u_weather;
uniform vec4 u_react;
uniform float u_spin;
uniform vec2 u_drift;
#define L_SEND u_life.x
#define L_THINK u_life.y
#define L_TOOL u_life.z
#define L_DONE u_life.w
#define L_STREAM u_life2.x
#define L_GUST u_life2.y
#define L_FLASH u_life2.z
#define L_TOOLX u_life2.w
#define C_HOUR u_clock.x
#define C_DECL u_clock.y
#define C_OFFSET u_clock.z
#define C_LIVING u_clock.w
#define W_DRIFT u_drift.x
#define G_DRIFT u_drift.y
#define N_SEND (u_react.x < 0.5 ? L_SEND : 0.0)
#define N_THINK (u_react.y < 0.5 ? L_THINK : 0.0)
#define N_TOOL (u_react.z < 0.5 ? L_TOOL : 0.0)
#define N_DONE (u_react.w < 0.5 ? L_DONE : 0.0)

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 r = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p = r * p * 2.02 + vec2(1.7, 9.2);
    a *= 0.5;
  }
  return v;
}

// Twinkling point stars in a cell grid; shared by every sky.
float stars(vec2 p, float cells, float t, float seed, float density) {
  vec2 g = p * cells;
  vec2 id = floor(g);
  vec2 f = fract(g) - 0.5;
  float h = hash(id + seed);
  float alive = step(h, density);
  vec2 o = (vec2(hash(id + seed + 3.1), hash(id + seed + 7.7)) - 0.5) * 0.7;
  float d = length(f - o);
  float tw = 0.55 + 0.45 * sin(t * (0.8 + 2.4 * h) + h * 40.0);
  float size = 0.05 + 0.09 * hash(id + seed + 1.3);
  return alive * tw * (smoothstep(size, 0.0, d) + 0.3 * smoothstep(size * 3.5, 0.0, d));
}

// A 1D ridgeline (mountain silhouettes): ridged fbm, sharp peaks and soft valleys.
float ridge(float x, float seed) {
  float h = 0.0;
  float a = 0.5;
  float f = 1.0;
  for (int i = 0; i < 6; i++) {
    float n = 1.0 - abs(noise(vec2(x * f, seed + float(i) * 7.3)) * 2.0 - 1.0);
    h += a * n * n;
    f *= 2.07;
    a *= 0.48;
  }
  return h;
}

float segDist(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a;
  vec2 ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h);
}

vec3 ramp(float t) {
  t = clamp(t, 0.0, 1.0) * (u_n - 1.0);
  vec3 c = mix(u_c0, u_c1, clamp(t, 0.0, 1.0));
  c = mix(c, u_c2, clamp(t - 1.0, 0.0, 1.0));
  c = mix(c, u_c3, clamp(t - 2.0, 0.0, 1.0));
  c = mix(c, u_c4, clamp(t - 3.0, 0.0, 1.0));
  return c;
}

float bayer2(vec2 a) { a = floor(a); return fract(dot(a, vec2(0.5, a.y * 0.75))); }
float bayer4(vec2 a) { return bayer2(0.5 * a) * 0.25 + bayer2(a); }
float bayer8(vec2 a) { return bayer4(0.5 * a) * 0.25 + bayer2(a); }
float bayer2s(vec2 a) { return bayer2(a); }
float ign(vec2 a) { return fract(52.9829189 * fract(dot(a, vec2(0.06711056, 0.00583715)))); }

float flakeLayer(vec2 p, float t, float cells, float speed, float shift, float dens, float seed, float rad) {
  float yy = p.y + t * speed;
  float xx = p.x - shift * speed + sin(yy * 4.0 + seed) * 0.03;
  vec2 g = vec2(xx, yy) * cells;
  vec2 id = floor(g);
  if (hash(id + seed) > dens) return 0.0;
  vec2 c = vec2(0.2) + 0.6 * vec2(hash(id + seed + 3.1), hash(id + seed + 7.7));
  float r = (0.08 + 0.1 * hash(id + seed + 1.3)) * rad;
  return smoothstep(r, r * 0.55, length(fract(g) - c));
}
`

// Each engine: float engine(vec2 p, float t). p is centred, y spans -0.5..0.5, already divided by scale.
const ENGINE_SRC = {
  radiance: `
float engine(vec2 p, float t) {
  vec2 c = vec2(0.3, 0.03);
  vec2 d = p - c;
  float r = length(d);
  float a = atan(d.y, d.x) + t * 0.012;
  float r0 = 0.165;
  float n = 200.0;
  float k = a / 6.28318 * n;
  float id = floor(k);
  float f = abs(fract(k) - 0.5);
  float h = hash(vec2(id, 3.7));
  float len = 0.18 + 0.62 * pow(hash(vec2(id, 9.1)), 1.4);
  float line = 1.0 - smoothstep(0.06 + 0.06 * h, 0.16 + 0.06 * h, f);
  float reach = smoothstep(r0 + 0.004, r0 + 0.02, r) * (1.0 - smoothstep(r0 + len * 0.75, r0 + len, r));
  float sheaf = 0.45 + 0.9 * smoothstep(0.5, 0.95, noise(vec2(a * 2.6, 1.7)));
  float shimmer = 0.65 + 0.35 * sin(t * (0.5 + h) + h * 30.0);
  float rays = line * reach * sheaf * shimmer * (0.5 + 0.5 * h);
  float disc = 1.0 - smoothstep(r0 - 0.003, r0, r);
  float hatch = smoothstep(0.35, 0.85, 0.5 + 0.5 * sin((p.y + 0.02 * fbm(d * 9.0)) * 540.0));
  float engraving = disc * (0.18 + 0.42 * hatch * smoothstep(0.25, 0.75, fbm(d * 10.0 + t * 0.03)));
  float ring = exp(-abs(r - r0) * 300.0);
  float dots = exp(-abs(r - r0 - 0.03) * 420.0) * step(0.55, fract(a * 72.0 / 6.28318));
  float field = 0.07 * fbm(p * 2.5 + t * 0.015) + 0.14 * exp(-r * 4.5);
  return clamp(field + rays + engraving + ring * 0.85 + dots * 0.5, 0.0, 1.0);
}`,
  temple: `
float tBox(vec2 p, vec2 c, vec2 b) {
  vec2 d = abs(p - c) - b;
  return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0);
}

// One cell of a Greek key: c runs 0..1 along the band and 0..1 across it; distance to the stroke.
float tKey(vec2 c) {
  float d = segDist(c, vec2(0.0, 0.0), vec2(1.0, 0.0));
  d = min(d, segDist(c, vec2(0.0, 0.0), vec2(0.0, 1.0)));
  d = min(d, segDist(c, vec2(0.0, 1.0), vec2(0.75, 1.0)));
  d = min(d, segDist(c, vec2(0.75, 1.0), vec2(0.75, 0.25)));
  d = min(d, segDist(c, vec2(0.75, 0.25), vec2(0.25, 0.25)));
  d = min(d, segDist(c, vec2(0.25, 0.25), vec2(0.25, 0.75)));
  return min(d, segDist(c, vec2(0.25, 0.75), vec2(0.5, 0.75)));
}

// Backlit marble, engraved: dark stone in fine diagonal hatching, flutes, and a bright rim where the
// light wraps the edge. x runs -1..1 across the drum.
float tFluted(float x, vec2 p) {
  float f = fract((x * 0.5 + 0.5) * 5.0);
  float flute = 1.0 - smoothstep(0.0, 0.16, min(f, 1.0 - f));
  float hatch = smoothstep(0.7, 1.0, 0.5 + 0.5 * sin((p.x + p.y) * 640.0));
  return 0.07 + 0.16 * flute + 0.1 * hatch + 0.62 * smoothstep(0.66, 0.97, abs(x));
}

// A column drum adrift: centre c, half size b, tilted by ang. Returns (distance, value).
vec2 tDrum(vec2 p, vec2 c, vec2 b, float ang) {
  vec2 q = p - c;
  float s = sin(ang);
  float k = cos(ang);
  q = vec2(k * q.x + s * q.y, -s * q.x + k * q.y);
  vec2 dd = abs(q) - b;
  float sd = length(max(dd, 0.0)) + min(max(dd.x, dd.y), 0.0);
  float val = tFluted(q.x / b.x, q) + 0.5 * exp(-abs(abs(q.y) - b.y) * 600.0);
  return vec2(sd, val);
}

// A white feather adrift: shaft, a vane in fine engraved barbs, a curved tip. Returns (coverage, value).
vec2 tFeather(vec2 p, vec2 c, float ang, float L, float px) {
  vec2 q = p - c;
  float s = sin(ang);
  float k = cos(ang);
  q = vec2(k * q.x + s * q.y, -s * q.x + k * q.y);
  float y = q.y / L;
  float x = q.x + 0.1 * L * (4.0 * y * y - 1.0);
  float w = 0.17 * L * sqrt(max(1.0 - 4.0 * y * y, 0.0)) * (0.75 + 0.35 * (y + 0.5));
  float vane = (1.0 - smoothstep(-px, px, abs(x) - w)) * step(-0.42, y);
  float shaft = (1.0 - smoothstep(0.0012, 0.0012 + px, abs(x))) * step(-0.62, y) * step(y, 0.48);
  float barbs = smoothstep(0.35, 0.8, 0.5 + 0.5 * sin((abs(x) * 0.7 - q.y) * 900.0));
  float edge = exp(-abs(abs(x) - w) * 900.0) * vane;
  float cov = max(vane, shaft);
  return vec2(cov, min(0.42 + 0.3 * barbs * vane + 0.3 * edge + 0.35 * shaft, 0.74));
}

// The top of a bank of cumulus: the highest of a row of round puffs.
float tPuffs(float x, float base, float w, float seed) {
  float top = base - 1.0;
  float cell = floor(x / w);
  for (int i = -2; i <= 2; i++) {
    float ci = cell + float(i);
    float cx = (ci + 0.5 + 0.35 * (hash(vec2(ci, seed)) - 0.5)) * w;
    float rr = w * (0.6 + 0.9 * hash(vec2(ci, seed + 1.7)));
    float dx = x - cx;
    top = max(top, base + 0.25 * rr * hash(vec2(ci, seed + 4.1)) + 0.62 * sqrt(max(rr * rr - dx * dx, 0.0)));
  }
  return top;
}

// Inside a cloud: a silver lining at its top edge where the sun is behind, engraved lines below it.
float tCloud(vec2 p, float top, float lit, float t) {
  float dIn = max(top - p.y, 0.0);
  float body = (0.45 + 0.55 * fbm(vec2(p.x * 5.0 + t * 0.01, p.y * 9.0))) * exp(-dIn * 7.0) * lit;
  float lines = smoothstep(1.0 - body, 1.12 - body, 0.5 + 0.5 * sin(p.y * 560.0 + 2.0 * body));
  return 0.1 + 0.42 * lines * body + 0.12 * body + 0.65 * lit * exp(-dIn * 240.0);
}

float engine(vec2 p, float t) {
  float px = 1.2 / u_res.y;
  vec2 T = vec2(0.3, -0.02);
  vec2 S = T + vec2(0.0, 0.1);
  float R = 0.2;
  vec2 d = p - S;
  float r = length(d);
  float a = atan(d.y, d.x);
  float lit = 0.3 + 0.7 * exp(-abs(p.x - S.x) * 2.5);

  // Sky: Nous blue deepening upward, a soft glow around the sun, engraved horizontal hatching, a few stars.
  float v = 0.1 + 0.1 * smoothstep(0.5, -0.25, p.y) + 0.22 * exp(-r * 3.2) + 0.05 * fbm(p * 2.0 + vec2(t * 0.01, 0.0));
  v += 0.035 * smoothstep(0.6, 1.0, 0.5 + 0.5 * sin(p.y * 420.0 + 2.0 * fbm(p * 3.0)));
  v += 0.5 * stars(p + vec2(t * 0.002, 0.0), 26.0, t, 11.0, 0.12) * smoothstep(0.05, 0.4, p.y);

  // Engraved rays fanning out behind everything; they stay white, the gold is the sun's alone.
  float k = (a + t * 0.01) / 6.28318 * 180.0;
  float id = floor(k);
  float h = hash(vec2(id, 3.7));
  float len = (0.15 + 0.75 * pow(hash(vec2(id, 9.1)), 1.3)) * (1.0 + 0.45 * N_THINK);
  float line = 1.0 - smoothstep(0.05 + 0.05 * h, 0.14 + 0.06 * h, abs(fract(k) - 0.5));
  float r0 = R + 0.06;
  float reach = smoothstep(r0, r0 + 0.02, r) * (1.0 - smoothstep(r0 + len * 0.7, r0 + len, r));
  float sheaf = 0.4 + 0.9 * smoothstep(0.45, 0.95, noise(vec2(a * 2.6, 1.7 + t * 0.02)));
  float shimmer = 0.6 + 0.4 * sin(t * (0.4 + h) + h * 30.0);
  v = min(v + 0.75 * line * reach * sheaf * shimmer * (0.45 + 0.55 * h) * (1.0 + 0.8 * N_THINK), 0.74 + 0.14 * N_THINK);

  // An astrolabe circle with fine ticks, two small bodies on slow orbits.
  float rO = R + 0.19;
  float ticks = (1.0 - smoothstep(0.04, 0.08, abs(fract(a / 6.28318 * 72.0) - 0.5) * 2.0 - 0.9)) * step(rO, r) * step(r, rO + 0.01);
  v = max(v, 0.38 * exp(-abs(r - rO) * 1400.0) + 0.3 * ticks);
  for (int m = 0; m < 2; m++) {
    float am = t * (0.03 + 0.015 * float(m)) + float(m) * 2.6;
    vec2 body = S + vec2(cos(am), sin(am)) * (rO + 0.005);
    v = max(v, 0.75 * (1.0 - smoothstep(0.004, 0.006, length(p - body))));
  }

  // A Greek key ring turning slowly around the sun, between two fine circles.
  float r1 = R + 0.016;
  float r2 = R + 0.05;
  float band = step(r1, r) * step(r, r2);
  float u = (a / 6.28318 + 0.5) * 44.0 + t * 0.03;
  float key = 1.0 - smoothstep(0.06, 0.1, tKey(vec2(fract(u), (r - r1) / (r2 - r1) * 1.3 - 0.15)));
  v = mix(v, 0.2 + 0.55 * key, band);
  v += 0.5 * (exp(-abs(r - r1 + 0.004) * 900.0) + exp(-abs(r - r2 - 0.004) * 900.0));

  // The sun: an engraved disc with a hot gold core and a bright rim.
  float hatch = smoothstep(0.3, 0.8, 0.5 + 0.5 * sin((d.y + 0.015 * fbm(d * 8.0 + t * 0.02)) * 380.0));
  float sun = 0.5 + 0.25 * hatch + 0.45 * exp(-r / R * 2.2);
  v = mix(v, sun, 1.0 - smoothstep(R - px, R, r));
  v += 0.6 * exp(-abs(r - R) * 400.0);

  // The far bank of cloud, behind the temple.
  float topB = tPuffs(p.x + t * 0.004, -0.19, 0.045, 3.0);
  v = mix(v, tCloud(p, topB, lit, t), smoothstep(topB + px, topB - px, p.y));

  // The temple, backlit: three steps, six columns (one broken), its roof floating free above them.
  vec2 q = p - T;
  float cov = 0.0;
  float stone = 0.0;
  for (int s = 0; s < 3; s++) {
    float fs = float(s);
    float top = -0.13 - 0.016 * fs;
    float c = 1.0 - smoothstep(-px, px, tBox(q, vec2(0.0, top - 0.008), vec2(0.235 + 0.016 * fs, 0.008)));
    stone = mix(stone, 0.08 + 0.1 * smoothstep(0.7, 1.0, 0.5 + 0.5 * sin((q.x + q.y) * 640.0)) + 0.55 * exp(-abs(q.y - top) * 900.0), c);
    cov = max(cov, c);
  }
  for (int i = 0; i < 6; i++) {
    float fi = float(i);
    float cx = -0.19 + fi * 0.076;
    float broken = step(3.5, fi) * step(fi, 4.5);
    float top = mix(0.06, -0.02 + 0.016 * noise(vec2(q.x * 90.0, fi)), broken);
    float hw = 0.0165 - 0.0025 * clamp((q.y + 0.13) / 0.19, 0.0, 1.0);
    float c = 1.0 - smoothstep(-px, px, max(abs(q.x - cx) - hw, max(-0.13 - q.y, q.y - top)));
    stone = mix(stone, tFluted((q.x - cx) / hw, q), c);
    cov = max(cov, c);
    float cap = min(tBox(q, vec2(cx, 0.065), vec2(0.021, 0.005)), tBox(q, vec2(cx, 0.074), vec2(0.026, 0.004)));
    c = (1.0 - smoothstep(-px, px, cap)) * (1.0 - broken);
    stone = mix(stone, 0.08 + 0.5 * exp(-abs(q.y - 0.078) * 900.0) + 0.35 * exp(-abs(q.y - 0.07) * 900.0), c);
    cov = max(cov, c);
  }
  // The broken column's upper drums drift up into the light.
  for (int j = 0; j < 3; j++) {
    float fj = float(j);
    vec2 dr = tDrum(q, vec2(0.114 + 0.006 * sin(t * 0.2 + fj * 2.4), 0.014 + 0.042 * fj + 0.006 * sin(t * 0.5 + fj * 2.0)),
                    vec2(0.0145, 0.016), 0.14 * sin(t * 0.3 + fj * 1.7) + 0.1 * (fj - 1.0));
    float c = 1.0 - smoothstep(-px, px, dr.x);
    stone = mix(stone, dr.y, c);
    cov = max(cov, c);
  }
  // Entablature and pediment, lifted on the light.
  float L = 0.034 + 0.006 * sin(t * 0.4) + 0.016 * N_SEND;
  float yA = 0.078 + L;
  float c = 1.0 - smoothstep(-px, px, tBox(q, vec2(0.0, yA + 0.011), vec2(0.225, 0.011)));
  stone = mix(stone, 0.08 + 0.5 * exp(-abs(q.y - yA) * 900.0) + 0.4 * exp(-abs(q.y - yA - 0.022) * 900.0) + 0.2 * exp(-abs(q.y - yA - 0.011) * 900.0), c);
  cov = max(cov, c);
  float yF = yA + 0.022;
  c = 1.0 - smoothstep(-px, px, tBox(q, vec2(0.0, yF + 0.013), vec2(0.225, 0.013)));
  float fkey = 1.0 - smoothstep(0.07, 0.11, tKey(vec2(fract(q.x / 0.026 + 0.5), (q.y - yF) / 0.026 * 1.3 - 0.15)));
  stone = mix(stone, 0.09 + 0.5 * fkey, c);
  cov = max(cov, c);
  float yC = yF + 0.026;
  c = 1.0 - smoothstep(-px, px, tBox(q, vec2(0.0, yC + 0.005), vec2(0.24, 0.005)));
  float dentils = step(0.5, fract(q.x * 110.0)) * step(q.y, yC + 0.004);
  stone = mix(stone, 0.1 + 0.2 * dentils + 0.55 * exp(-abs(q.y - yC - 0.01) * 900.0), c);
  cov = max(cov, c);
  float yP = yC + 0.01;
  float ped = min(q.y - yP, yP + 0.07 * (1.0 - abs(q.x) / 0.24) - q.y);
  c = smoothstep(-px, px, ped);
  float inner = min(q.y - yP - 0.007, yP + 0.07 * (1.0 - abs(q.x) / 0.24) - 0.011 - q.y);
  float emblem = length(q - vec2(0.0, yP + 0.024));
  float pedVal = 0.08 + 0.1 * smoothstep(0.7, 1.0, 0.5 + 0.5 * sin((q.x + q.y) * 640.0)) + 0.5 * exp(-abs(inner) * 800.0)
    + 0.6 * (1.0 - smoothstep(0.007, 0.0085, emblem)) + 0.4 * exp(-abs(emblem - 0.012) * 1600.0);
  pedVal += N_TOOL * 0.7 * exp(-abs(q.x + 0.26 - 0.52 * fract(t * 0.45)) * 70.0) * exp(-abs(inner) * 300.0);
  stone = mix(stone, pedVal, c);
  cov = max(cov, c);
  v = mix(v, stone, cov);
  v += 0.1 * exp(-r * 4.0) + 0.32 * N_DONE * exp(-r * 5.0);

  // Feathers drifting down past the temple, swaying as they fall.
  for (int f = 0; f < 5; f++) {
    float ff = float(f);
    float hx = hash(vec2(ff, 21.0));
    float fall = fract(hash(vec2(ff, 5.0)) - t * (0.004 + 0.003 * hx));
    vec2 fc = vec2(mix(-0.7, 0.85, fract(hx + ff * 0.37)) + 0.03 * sin(t * 0.45 + ff * 2.3), 0.52 - fall * 1.0);
    vec2 fe = tFeather(p, fc, 0.9 * sin(t * 0.35 + ff * 1.7) + 0.6 * (hx - 0.5), 0.06 + 0.035 * hash(vec2(ff, 9.0)), px);
    v = mix(v, fe.y, fe.x);
  }

  // The near bank of cloud, over the temple's lowest step, in stacked puffs.
  float drift = p.x - t * 0.007;
  float topF = tPuffs(drift, -0.255, 0.07, 9.0);
  float e1 = tPuffs(drift + 0.031, -0.32, 0.065, 13.0);
  float e2 = tPuffs(drift + 0.017, -0.39, 0.085, 17.0);
  float cf = tCloud(p, topF, lit * 0.95, t);
  cf = mix(cf, tCloud(p, e1, lit * 0.85, t), step(p.y, e1));
  cf = mix(cf, tCloud(p, e2, lit * 0.75, t), step(p.y, e2));
  v = mix(v, cf, smoothstep(topF + px, topF - px, p.y));

  // Motes rising in the glow.
  v += 0.6 * stars(p + vec2(0.0, -t * 0.015), 55.0, t * 2.0, 5.0, 0.08) * exp(-r * 3.0);
  return clamp(v, 0.0, 1.0);
}`,
  summit: `
float engine(vec2 p, float t) {
  float drift = t * 0.005;
  float v = 0.16 + 0.44 * smoothstep(0.55, -0.1, p.y);
  vec2 sp = vec2(0.42, 0.13);
  float sd = length(p - sp);
  v += 0.5 * exp(-sd * 8.0);
  v = max(v, smoothstep(0.065, 0.059, sd));
  float wisps = fbm(vec2(p.x * 1.2 + t * 0.007, p.y * 7.5 - 1.3));
  v += 0.16 * smoothstep(0.55, 0.85, wisps) * smoothstep(-0.02, 0.22, p.y);
  v += 0.55 * stars(p + vec2(drift * 0.2, 0.0), 24.0, t, 3.0, 0.3) * smoothstep(0.12, 0.45, p.y);
  for (int i = 0; i < 4; i++) {
    float fi = float(i);
    float base = 0.04 - fi * 0.12;
    float amp = 0.17 + fi * 0.07;
    float x = (p.x + drift * (fi + 1.0)) * (1.1 + fi * 0.45) + fi * 13.0;
    float h = base + amp * ridge(x, fi * 4.0);
    float fog = 0.12 * smoothstep(0.07, 0.0, abs(p.y - (base - 0.015))) * (0.6 + 0.4 * fbm(vec2(p.x * 3.0 - t * 0.02, fi)));
    if (p.y < h) {
      float tone = 0.44 - fi * 0.13;
      float rim = smoothstep(0.01, 0.0, h - p.y) * (0.24 - fi * 0.05) * smoothstep(-0.6, 0.5, p.x);
      v = tone + rim;
    }
    v += fog * (1.0 - fi * 0.2);
  }
  return clamp(v, 0.0, 1.0);
}`,
  clouds: `
float engine(vec2 p, float t) {
  float hz = 0.03;
  float v = 0.34 + 0.38 * smoothstep(0.55, hz, p.y);
  vec2 sp = vec2(-0.4, hz + 0.07);
  float sd = length(p - sp);
  v += 0.5 * exp(-sd * 6.0);
  v = max(v, smoothstep(0.05, 0.045, sd));
  float ang = atan(p.y - sp.y, p.x - sp.x);
  v += 0.1 * smoothstep(0.55, 1.0, noise(vec2(ang * 9.0, t * 0.04))) * exp(-sd * 1.8) * step(sp.y, p.y);
  v += 0.12 * smoothstep(0.55, 0.8, fbm(vec2(p.x * 1.4 + t * 0.008, p.y * 8.0))) * step(hz + 0.12, p.y);
  if (p.y < hz) {
    float z = 0.36 / (hz - p.y + 0.035);
    vec2 c = vec2(p.x * z * 0.9 + t * 0.025, z * 0.55 + t * 0.018);
    float dens = fbm(c * 0.85);
    float puff = smoothstep(0.38, 0.72, dens);
    float lit = clamp(dens - fbm(c * 0.85 + vec2(0.22, -0.1)), -0.3, 0.3);
    float cloud = 0.4 + 0.42 * puff + 1.5 * lit;
    float near = smoothstep(16.0, 2.0, z);
    v = mix(v, cloud, near * (0.55 + 0.45 * puff));
    v = mix(v, 0.7, smoothstep(5.0, 13.0, z) * 0.55);
  }
  return clamp(v, 0.0, 1.0);
}`,
  moonsea: `
float engine(vec2 p, float t) {
  float hz = -0.06;
  vec2 mp = vec2(0.34, 0.23);
  float md = length(p - mp);
  if (p.y > hz) {
    float v = 0.05 + 0.16 * smoothstep(0.5, hz, p.y);
    v += 0.7 * stars(p, 32.0, t, 2.0, 0.4) * (1.0 - exp(-md * 5.0));
    v += 0.32 * exp(-md * 7.0);
    float disc = smoothstep(0.07, 0.066, md);
    float maria = fbm((p - mp) * 26.0);
    v = mix(v, 0.86 + 0.14 * smoothstep(0.35, 0.65, maria) - 0.14 * smoothstep(0.58, 0.78, maria), disc);
    v += 0.1 * smoothstep(0.55, 0.8, fbm(vec2(p.x * 2.0 - t * 0.01, p.y * 9.0))) * exp(-md * 3.0);
    return clamp(v, 0.0, 1.0);
  }
  float depth = hz - p.y;
  float z = 0.22 / (depth + 0.01);
  vec2 w = vec2(p.x * z * 7.0, z * 2.6 + t * 0.32);
  float waves = noise(w) * 0.6 + noise(w * 2.3 + t * 0.2) * 0.4;
  float spread = 0.025 + depth * 0.85;
  float path = exp(-pow((p.x - mp.x) / spread, 2.0));
  float glint = smoothstep(0.64, 0.86, waves) * path;
  float sea = 0.05 + 0.1 * waves * clamp(1.0 - depth * 1.3, 0.0, 1.0) + 0.14 * exp(-depth * 28.0);
  return clamp(sea + glint + path * 0.07, 0.0, 1.0);
}`,
  dunes: `
float dune(float x, float fi) {
  float k = x * (1.4 + fi * 0.6) + fi * 3.7;
  float w = 0.5 + 0.5 * sin(k + 0.6 * sin(k * 0.5 + fi));
  return pow(w, 1.8) + 0.18 * fbm(vec2(x * 1.5, fi * 3.1));
}
float engine(vec2 p, float t) {
  float hz = -0.02;
  float v = 0.3 + 0.4 * smoothstep(0.55, hz, p.y);
  vec2 sp = vec2(0.3, hz + 0.11);
  float sd = length(p - sp);
  v += 0.45 * exp(-sd * 5.0);
  v = max(v, smoothstep(0.11, 0.104, sd));
  v += 0.08 * smoothstep(0.6, 0.85, fbm(vec2(p.x * 1.2 + t * 0.006, p.y * 9.0))) * step(hz + 0.05, p.y);
  float x = p.x + sin(p.y * 240.0 + t * 3.0) * 0.003 * smoothstep(0.07, 0.0, abs(p.y - hz));
  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    float xs = x + t * 0.004 * (fi + 1.0);
    float base = hz - 0.04 - fi * 0.15;
    float amp = 0.07 + fi * 0.06;
    float crest = base + amp * dune(xs, fi);
    if (p.y < crest) {
      float e = 0.004;
      float slope = (dune(xs + e, fi) - dune(xs - e, fi)) / (2.0 * e) * amp;
      float lit = smoothstep(0.25, -0.25, slope);
      float depth = clamp((crest - p.y) / (amp + 0.1), 0.0, 1.0);
      float tone = mix(0.12, 0.5, lit) - fi * 0.05 - depth * 0.08;
      float ripples = 0.035 * lit * smoothstep(0.2, 1.0, sin((p.y - crest) * 380.0 + xs * 22.0 + fbm(p * 6.0) * 4.0));
      float edge = smoothstep(0.005, 0.0, crest - p.y) * 0.22;
      float blow = smoothstep(0.03, 0.0, crest - p.y) * smoothstep(0.6, 0.9, noise(vec2(p.x * 30.0 - t * 2.0, p.y * 60.0))) * 0.2;
      v = tone + ripples + edge + blow;
    }
  }
  return clamp(v, 0.0, 1.0);
}`,
  blackhole: `
float disk(vec2 q, float t) {
  float rd = length(q);
  float a = atan(q.y, q.x);
  float inner = 0.15;
  float outer = 0.78;
  float band = smoothstep(inner, inner + 0.02, rd) * (1.0 - smoothstep(outer * 0.45, outer, rd));
  float swirl = fbm(vec2(rd * 10.0, a * 2.0 + t * 0.9 / (rd + 0.15)));
  float lanes = 0.5 + 0.5 * sin(rd * 120.0 + swirl * 7.0);
  float heat = pow(1.0 - clamp((rd - inner) / (outer - inner), 0.0, 1.0), 1.7);
  float arms = pow(0.5 + 0.5 * sin(a * 2.0 - log(rd + 0.02) * 7.0 - t * 2.4), 6.0);
  float hot = exp(-length(q - vec2(cos(t * 1.9), sin(t * 1.9)) * (inner + 0.07)) * 16.0);
  return band * (0.18 + 0.82 * heat) * (0.5 + 0.5 * swirl) * (0.7 + 0.3 * lanes) * (1.0 + 0.85 * N_THINK * arms) + band * 1.8 * N_TOOL * hot;
}
float engine(vec2 p, float t) {
  vec2 c = vec2(0.3, 0.04);
  vec2 q = p - c;
  float r = length(q);
  float la = atan(q.y, q.x);
  float rs = 0.12;
  vec2 bent = q * (1.0 + rs * rs * 1.8 / max(r * r, 0.0004));
  float v = mix(0.03, 0.0, step(0.5, C_LIVING)) + 0.6 * stars(bent + c, 36.0, t, 6.0, mix(0.3, 0.2, step(0.5, C_LIVING)));
  // The far side of the disk, bent by gravity into a thin ring over and under the shadow.
  float ringR = 0.15 + max(r - rs * 1.12, 0.0) * 3.2;
  float ring = disk(vec2(cos(la), sin(la)) * ringR, t);
  float ringMask = smoothstep(rs * 1.07, rs * 1.13, r) * (1.0 - smoothstep(rs * 1.5, rs * 1.95, r));
  v = max(v, ring * ringMask * (0.55 + 0.45 * abs(sin(la))) * 1.3);
  v = max(v, exp(-abs(r - rs * 1.09) * 220.0));
  v *= smoothstep(rs * 0.98, rs * 1.02, r);
  // The near side of the disk crossing in front, nearly edge-on; the approaching side is brighter.
  vec2 dq = vec2(q.x, q.y / 0.15) / 1.25;
  float front = disk(dq, t) * (0.78 + 0.32 * (-dq.x / (length(dq) + 0.001)));
  float visible = q.y < 0.0 ? 1.0 : step(rs * 1.02, r);
  v = max(v, front * visible * 1.15);
  v += 0.1 * exp(-r * 5.0) * (1.0 - smoothstep(rs * 0.98, rs * 1.02, r) * 0.0);
  float wave = rs * 1.1 + (1.0 - N_DONE) * 0.9;
  v += 0.4 * N_DONE * exp(-abs(r - wave) * 38.0) * smoothstep(rs, rs * 1.2, r);
  if (N_SEND > 0.001) {
    vec2 head = c + vec2(-0.9, 0.35) * pow(N_SEND, 1.6);
    v += smoothstep(0.0, 0.2, N_SEND) * (exp(-length(p - head) * 160.0) + 0.3 * exp(-length(p - head) * 40.0));
  }
  return clamp(v, 0.0, 1.0);
}`,
  planet: `
#define NO_WEATHER_LAYER
vec2 earthAt(vec2 ll) {
  vec2 uv = vec2(fract(ll.x / 6.2831853 + 0.5), clamp(0.5 - ll.y / 3.1415927, 0.002, 0.998));
  return texture2D(u_tex, uv).rg;
}

float engine(vec2 p, float t) {
  vec2 c = vec2(-0.12, -1.06);
  float R = 0.93;
  vec2 q = (p - c) / R;
  float d = length(q);
  float tilt = -0.32;
  float cA = cos(tilt);
  float sA = sin(tilt);
  float living = step(0.5, C_LIVING);
  float k = u_weather.x;
  float lon0 = mix(0.26, radians(C_OFFSET * 15.0), living) + (u_spin + u_seed * 7.31) * 0.012;
  vec3 L = normalize(vec3(0.72, 0.58, 0.32));
  if (living > 0.5) {
    float ls = radians((12.0 - (C_HOUR - C_OFFSET)) * 15.0) - lon0;
    vec3 sw = vec3(cos(C_DECL) * sin(ls), sin(C_DECL), cos(C_DECL) * cos(ls));
    L = vec3(sw.x, sw.y * cA - sw.z * sA, sw.y * sA + sw.z * cA);
    float lz = max(L.z, -0.42);
    vec2 lxy = L.xy / max(length(L.xy), 0.0001);
    if (length(L.xy) < 0.0001) lxy = vec2(0.6, 0.8);
    L = vec3(lxy * sqrt(1.0 - lz * lz), lz);
  }
  float v = 0.02 + 0.5 * stars(p, 30.0, t, 9.0, 0.32) * smoothstep(1.0, 1.18, d);
  float side = dot(normalize(vec3(q, 0.0001)), L);
  v += exp(-(d - 1.0) * 24.0) * step(1.0, d) * (0.3 + 0.7 * smoothstep(-0.35, 0.55, side)) * 0.92 * (1.0 + 0.3 * N_THINK + 1.1 * N_DONE);
  if (d < 1.0) {
    float nz = sqrt(1.0 - d * d);
    vec3 n = vec3(q, nz);
    float wy = q.y * cA + nz * sA;
    float wz = -q.y * sA + nz * cA;
    float lat = asin(clamp(wy, -1.0, 1.0));
    float lon = atan(q.x, wz) + lon0;
    vec3 w3 = vec3(cos(lat) * sin(lon), sin(lat), cos(lat) * cos(lon));
    vec2 jitter = (vec2(noise(w3.xz * 60.0 + w3.y * 9.0), noise(w3.zx * 60.0 - w3.y * 7.0)) - 0.5) * 0.003;
    vec2 e = earthAt(vec2(lon, lat) + jitter);
    float land = smoothstep(0.42, 0.58, e.x);
    float light = dot(n, L);
    float day = smoothstep(-0.08, 0.22, light);
    float relief = 0.55 * fbm(w3.xz * 7.0 + w3.y * 4.0) + 0.45 * fbm(w3.zx * 23.0 - w3.y * 11.0);
    float ice = smoothstep(1.12, 1.22, abs(lat));
    if (k > 0.5 && k < 1.5) ice = max(ice, smoothstep(0.88, 1.02, abs(lat)) * mix(0.55, 1.0, land));
    float arid = smoothstep(0.2, 0.32, abs(lat)) * smoothstep(0.66, 0.52, abs(lat));
    float shelf = smoothstep(0.02, 0.4, e.x) * (1.0 - land);
    float coast = (1.0 - abs(land * 2.0 - 1.0)) * 0.12;
    float ground = mix(0.05 + 0.02 * noise(w3.xz * 14.0) + 0.05 * shelf, 0.24 + 0.34 * relief * relief + 0.14 * arid, land) + coast;
    ground = mix(ground, 0.72, ice);
    float cov = k > 2.5 ? 0.16 : (k > 1.5 ? 0.1 : -0.06);
    float cn = fbm(vec2(w3.x * 2.6 + w3.y * 1.3 + t * 0.008, w3.z * 2.6 - w3.y * 2.1)) + 0.04;
    if (k > 1.5) {
      vec2 cy = vec2(w3.x - 0.25, w3.y - 0.52);
      float r = length(cy);
      float an = atan(cy.y, cy.x);
      cn = max(cn, (0.4 + 0.3 * sin(an * 2.0 - r * 16.0 + t * 0.4)) * exp(-r * (k > 2.5 ? 5.0 : 7.0)) + 0.35 * exp(-r * 9.0));
    }
    float cloud = smoothstep(0.52 - cov, 0.8 - cov, cn);
    vec3 h = normalize(L + vec3(0.0, 0.0, 1.0));
    float glint = (1.0 - land) * (1.0 - ice) * (1.0 - cloud) * pow(max(dot(n, h), 0.0), 70.0) * 0.45;
    float surface = max(ground * (1.0 - 0.3 * cloud), 0.84 * cloud) + glint;
    float lit = surface * ((0.32 + 0.68 * max(light, 0.0)) * day + 0.2 * (1.0 - day));
    float dusk = exp(-light * light * 140.0) * (1.0 - 0.6 * cloud) * 0.07;
    float night = smoothstep(0.08, -0.14, light);
    float wave = N_TOOL * exp(-pow((lon - lon0 + 1.3 - fract(t * 0.32) * 2.6) * 2.6, 2.0));
    float twinkle = 0.78 + 0.22 * sin(t * 1.3 + hash(floor(w3.xz * 90.0)) * 40.0);
    float cities = e.y * night * (1.0 - 0.75 * cloud) * twinkle * (1.25 + 0.35 * N_THINK + 0.9 * wave) + 0.18 * smoothstep(0.2, 0.9, e.y) * night * exp(-d * d * 1.5);
    float bolt = k > 2.5 ? L_FLASH * smoothstep(0.66, 0.8, cn) * smoothstep(0.78, 0.92, noise(w3.xz * 46.0 + floor(t * 7.0) * 3.1)) : 0.0;
    float rim = pow(1.0 - nz, 3.0) * (0.45 + 0.55 * smoothstep(-0.2, 0.5, light)) * (1.0 + 1.6 * N_DONE);
    float sweep = wave * (0.24 + 0.36 * land + 0.8 * smoothstep(0.15, 0.8, e.y)) * (1.0 - 0.45 * cloud);
    v = lit + dusk + cities + sweep + bolt * 0.6 + rim * 0.55 + 0.02;
  }
  vec2 dir = normalize(L.xy + vec2(0.0001));
  vec2 fp = c + dir * R;
  float fd = length(p - fp);
  float graze = mix(1.0, exp(-abs(L.z) * 3.0) * smoothstep(-0.2, 0.1, dir.y + 0.3), living);
  float flare = graze + (1.5 + graze) * N_DONE;
  v += flare * (0.9 * exp(-fd * 26.0) + 0.22 * exp(-fd * 5.0) + 0.12 * exp(-abs(p.y - fp.y) * 60.0) * exp(-abs(p.x - fp.x) * 2.0));
  if (N_SEND > 0.001) {
    float a = 1.0 - N_SEND;
    vec2 head = vec2(-1.1 + a * 2.6, 0.44 - a * 0.22);
    vec2 back = normalize(vec2(-2.6, 0.22));
    vec2 rel = p - head;
    float along = dot(rel, back);
    float across = abs(rel.x * back.y - rel.y * back.x);
    float tail = step(0.0, along) * exp(-along * 7.0) * exp(-across * 260.0 / (1.0 + max(along, 0.0) * 6.0));
    v += (exp(-length(rel) * 180.0) + 0.55 * tail) * smoothstep(0.0, 0.15, N_SEND);
  }
  return clamp(v, 0.0, 1.0);
}`,
  skyline: `
#define SNOW_V 0.42
float engine(vec2 p, float t) {
  float street = -0.3;
  float y = p.y;
  bool mirror = y < street;
  if (mirror) y = 2.0 * street - y;
  float x = p.x + (mirror ? 0.007 * sin(p.y * 140.0 + t * 2.0) : 0.0);
  float v = 0.08 + 0.34 * smoothstep(0.5, street, y);
  vec2 mp = vec2(0.36, 0.18);
  float md = length(vec2(x, y) - mp);
  v = max(v, 0.5 * smoothstep(0.13, 0.125, md) * (0.85 + 0.15 * step(0.5, fract(y * 38.0))));
  v += 0.12 * exp(-md * 4.0);
  float strike = smoothstep(0.35, 0.75, N_SEND) * (0.6 + 0.4 * step(0.3, fract(t * 9.0 + N_SEND * 4.0)));
  if (strike > 0.001) {
    float seed = floor(u_spin * 0.05);
    float bx = -0.45 + 0.5 * hash(vec2(seed, 4.0));
    float path = bx + 0.06 * (noise(vec2(y * 8.0, seed)) - 0.5) + 0.022 * (noise(vec2(y * 37.0, seed + 2.0)) - 0.5);
    float sky = smoothstep(street + 0.12, street + 0.22, y) * step(y, 0.62);
    float fy = 0.12 + 0.18 * hash(vec2(seed, 7.0));
    float arm = bx + (fy - y) * (0.45 * hash(vec2(seed, 8.0)) - 0.22) + 0.015 * (noise(vec2(y * 41.0, seed + 5.0)) - 0.5);
    float branch = step(y, fy) * smoothstep(fy - 0.2, fy - 0.05, y);
    float d = abs(x - path);
    float db = abs(x - arm - (path - bx));
    float core = exp(-d * 380.0) + 0.75 * branch * exp(-db * 520.0);
    v = max(v, strike * sky * min(1.0, 1.1 * core + 0.42 * exp(-d * 28.0)));
    v += strike * 0.3 * smoothstep(street, 0.55, y);
  }
  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    float w = 0.07 + 0.035 * fi;
    float bx = (x + fi * 3.7 + t * 0.002 * (fi + 1.0)) / w;
    float bid = floor(bx);
    float fx = fract(bx);
    float h = street + 0.07 + 0.05 * (2.0 - fi) + (0.42 - fi * 0.09) * pow(hash(vec2(bid, fi)), 1.2);
    float spire = step(0.8, hash(vec2(bid, fi + 9.0))) * step(abs(fx - 0.5), 0.06) * 0.08;
    float tipY = h + 0.08 * step(0.8, hash(vec2(bid, fi + 9.0)));
    float beacon = (N_TOOL * step(0.5, fract(t * 1.6 + hash(vec2(bid, fi)) * 0.5)) + N_DONE) * step(1.5, fi + step(0.8, hash(vec2(bid, fi + 9.0))) * 2.0);
    v = max(v, beacon * 0.95 * exp(-length(vec2((fx - 0.5) * w * 1.2, y - tipY - 0.006)) * 260.0));
    if (y < h + spire) {
      float tone = 0.2 - fi * 0.075;
      vec2 wc = vec2(fx * 4.0, (y - street) * (60.0 + fi * 18.0));
      vec2 wid = floor(wc);
      vec2 wf = fract(wc);
      float win = step(0.22, wf.x) * step(wf.x, 0.78) * step(0.28, wf.y) * step(wf.y, 0.78) * step(y, h - 0.01);
      float on = step(0.66, hash(wid + bid * 13.0 + fi));
      on = max(on, N_THINK * step(wid.y, mod(t * 7.0 + hash(vec2(bid, fi)) * 8.0, 34.0)) * step(0.45, hash(wid + bid * 5.0 + fi)));
      float warm = step(0.5, hash(wid + bid * 7.0));
      float flick = 0.9 + 0.1 * sin(t * 0.4 + hash(wid) * 40.0);
      float lit = win * on * flick * mix(0.62, 0.72, warm) * (0.75 + 0.12 * fi);
      float sign = step(0.7, hash(vec2(bid, 7.0 + fi))) * step(1.5, fi);
      float sy = street + 0.04 + 0.12 * hash(vec2(bid, 3.0));
      float tube = (1.0 - smoothstep(0.02, 0.05, abs(fx - 0.82))) * step(abs(y - sy - 0.07), 0.07);
      float pulse = 0.75 + 0.25 * step(0.25, fract(t * 0.25 + hash(vec2(bid, 1.0))));
      float sweep = N_DONE * exp(-abs(y - street - (1.0 - N_DONE) * 0.75) * 22.0) * win * 0.85;
      v = max(tone + lit + sweep, sign * tube * max(pulse, N_SEND) * 0.95);
      v *= 0.55 + 0.45 * step(0.04, fx) * step(fx, 0.96);
    }
  }
  vec2 rc = vec2((p.x + p.y * 0.2) * 150.0, p.y * 5.0 + t * 7.0);
  float col = floor(rc.x);
  float drop = step(0.93, hash(vec2(col, floor(rc.y + hash(vec2(col, 2.0)) * 10.0))));
  v += drop * smoothstep(0.0, 0.7, fract(rc.y)) * step(abs(fract(rc.x) - 0.5), 0.1) * 0.14;
  if (mirror) v *= 0.55 + 0.12 * sin(p.y * 360.0 + t);
  return clamp(v, 0.0, 1.0);
}`,
  sakura: `
float petal(vec2 q, float ang) {
  float c = cos(ang);
  float s = sin(ang);
  q = mat2(c, -s, s, c) * q;
  q.x *= 1.6;
  float body = smoothstep(0.52, 0.4, length(q));
  float notch = smoothstep(0.16, 0.05, length(q - vec2(0.0, 0.5)));
  return body * (1.0 - notch);
}
float blossoms(vec2 p) {
  vec2 g = p * 52.0;
  vec2 id = floor(g);
  vec2 f = fract(g) - 0.5 - (vec2(hash(id), hash(id + 1.7)) - 0.5) * 0.5;
  return smoothstep(0.44, 0.2, length(f)) * (0.55 + 0.45 * hash(id + 5.0));
}
float cluster(vec2 p, float t) {
  vec2 g = p * vec2(9.0, 7.5);
  vec2 id = floor(g);
  float best = 0.0;
  for (int j = -1; j <= 1; j++) {
    for (int i = -1; i <= 1; i++) {
      vec2 n = id + vec2(float(i), float(j));
      vec2 o = vec2(hash(n), hash(n + 3.7)) + 0.06 * sin(t * 0.5 + hash(n) * 9.0);
      float r = 0.35 + 0.3 * hash(n + 8.0);
      float d = length(g - n - o) / r;
      best = max(best, smoothstep(1.0, 0.75, d) * (0.6 + 0.4 * (1.0 - d)));
    }
  }
  return best;
}
float engine(vec2 p, float t) {
  float v = 0.04 + 0.09 * smoothstep(-0.5, 0.5, p.y);
  float edge = 0.19 + 0.12 * fbm(vec2(p.x * 2.0, 1.0)) + 0.06 * sin(p.x * 2.4 + 0.7);
  float reach = smoothstep(edge - 0.06, edge + 0.08, p.y);
  float blooms = cluster(p + vec2(t * 0.003, 0.0), t) * reach;
  float flowers = blossoms(p + vec2(t * 0.003, 0.0));
  float bough = edge + 0.05 + 0.035 * sin(p.x * 5.0 + 1.3) + 0.02 * fbm(vec2(p.x * 6.0, 7.0));
  float branch = smoothstep(0.009, 0.0, abs(p.y - bough)) * smoothstep(-0.9, -0.2, -abs(p.x - 0.1));
  v = mix(v, 0.95, branch * 0.9);
  v = max(v, blooms * (0.3 + 0.55 * flowers));
  for (int L = 0; L < 3; L++) {
    float fl = float(L);
    float cells = 2.6 + fl * 2.0;
    vec2 q = p * cells + vec2(t * (0.16 + fl * 0.06), t * (0.3 + fl * 0.12));
    vec2 id = floor(q);
    vec2 f = fract(q) - 0.5;
    float h = hash(id + fl * 5.0);
    float alive = step(h, 0.22 + 0.4 * u_density);
    vec2 o = (vec2(hash(id + 1.3), hash(id + 4.1)) - 0.5) * 0.4 + vec2(0.1 * sin(t * 1.1 + h * 20.0), 0.0);
    float ang = t * (0.6 + h) + h * 6.28;
    float size = 0.15 + 0.08 * hash(id + 9.0);
    float pe = petal((f - o) / size, ang) * (0.6 + 0.4 * abs(sin(ang * 1.3)));
    v = max(v, alive * pe * (0.48 + fl * 0.18));
  }
  return clamp(v, 0.0, 1.0);
}`,
  gradient: `
float engine(vec2 p, float t) {
  float a = dot(p, u_dir);
  float w = fbm(p * 0.8 + vec2(t * 0.03, -t * 0.02));
  float v = 0.5 + 0.5 * sin(a * 2.4 + w * 3.2 + t * 0.12);
  return smoothstep(0.0, 1.0, v) * 0.92 + 0.08 * w;
}`,
  nebula: `
float engine(vec2 p, float t) {
  p *= 1.7;
  vec2 q = vec2(fbm(p + vec2(0.0, t * 0.035)), fbm(p + vec2(5.2, 1.3) - t * 0.03));
  vec2 r = vec2(fbm(p + 3.4 * q + vec2(1.7, 9.2) + t * 0.045), fbm(p + 3.4 * q + vec2(8.3, 2.8) - t * 0.04));
  float f = fbm(p + 3.0 * r);
  float v = f * f * 1.6 + 0.3 * length(q) * f;
  return smoothstep(0.1, 1.15, v);
}`,
  aurora: `
float darkness() {
  if (C_LIVING < 0.5) return 1.0;
  float h = C_HOUR;
  return clamp(max(smoothstep(15.5, 18.5, h), smoothstep(9.0, 6.5, h)), 0.0, 1.0);
}
float ribbonY(float x, float t, float fi) {
  float rise = 0.3 * smoothstep(1.0, -0.9, x - 0.25 * fi);
  float sway = 0.045 * N_SEND * sin(x * 5.0 - t * 4.0);
  return -0.03 + 0.12 * fi + rise + 0.055 * sin(x * 2.2 + t * 0.11 + fi * 2.1) + 0.035 * sin(x * 5.3 - t * 0.17 + fi) + 0.05 * (fbm(vec2(x * 0.9 + fi * 6.0, t * 0.03)) - 0.5) + sway;
}
float curtain(vec2 p, float t, float fi) {
  float xw = p.x + 0.05 * sin(p.y * 6.0 + t * 0.2 + fi);
  float d = p.y - ribbonY(xw, t, fi);
  float strength = 0.35 + 0.65 * smoothstep(0.28, 0.7, fbm(vec2(xw * 1.4 + fi * 9.0, t * 0.05 + fi)));
  float speed = 0.2 * (1.0 + 2.0 * N_THINK);
  float rays = 0.25 + 0.75 * pow(noise(vec2(xw * 38.0 + fi * 13.0, t * speed)), 1.6);
  float fine = 0.8 + 0.2 * noise(vec2(xw * 120.0, t * speed * 1.7));
  float reach = 0.22 + 0.22 * noise(vec2(xw * 5.0 + fi * 3.0, t * 0.08));
  float edge = exp(-abs(d) * 60.0) * (0.34 + 0.16 * fine);
  float halo = exp(-abs(d) * 11.0) * 0.16;
  float tail = step(0.0, d) * exp(-d / reach * 1.8) * (0.35 + 0.65 * rays) * fine;
  float under = step(d, 0.0) * exp(d * 70.0) * 0.35;
  float fold = N_TOOL * exp(-pow((p.x + 1.0 - 2.0 * fract(t * 0.28 + fi * 0.37)) * 6.0, 2.0));
  float spread = fi > 0.5 ? 0.6 * smoothstep(0.5, -0.2, p.x) : 1.0;
  return strength * (edge + 0.72 * tail + under + halo) * (1.0 + 1.1 * fold) * spread;
}
float aurora(vec2 p, float t) {
  float a = curtain(p, t, 0.0) + curtain(p, t, 1.0);
  return 0.82 * a * (1.0 + 0.35 * N_THINK) * (1.0 + 0.6 * N_DONE);
}
float sky(vec2 p, float t) {
  float dark = darkness();
  float v = mix(0.2 + 0.1 * smoothstep(-0.2, 0.5, p.y), 0.03 + 0.07 * smoothstep(0.55, -0.2, p.y), dark);
  float band = exp(-pow((p.y + 0.35 * p.x - 0.22) * 3.0, 2.0));
  v += dark * 0.045 * band * (0.5 + 0.5 * fbm(p * 8.0));
  v += 0.85 * stars(p, 34.0, t, 5.0, 0.26 + 0.24 * band) * smoothstep(-0.12, 0.2, p.y) * dark;
  return v + aurora(p, t) * mix(0.4, 1.0, dark);
}
float massif(float x, float c, float h, float w) { return h * pow(max(0.0, 1.0 - abs(x - c) / w), 1.15); }
float farRange(float x) { return -0.3 + 0.06 * ridge(x * 1.3 + 5.0, 4.0) + massif(x, 0.1, 0.08, 0.45); }
float nearRange(float x) {
  float m = max(max(massif(x, 0.42, 0.27, 0.4), massif(x, 0.9, 0.21, 0.34)), max(massif(x, -0.6, 0.22, 0.46), massif(x, 0.64, 0.15, 0.2)));
  return -0.36 + m + 0.04 * ridge(x * 3.4 + 2.0, 11.0) * (0.3 + m * 2.4) + 0.016 * ridge(x * 9.0 + 1.3, 5.0) * (0.2 + m * 3.0) - 0.01 * ridge(x * 23.0, 3.0);
}
float land(vec2 p, float t, float glow) {
  float n = nearRange(p.x);
  if (p.y < n) {
    float slope = nearRange(p.x + 0.003) - nearRange(p.x - 0.003);
    float gully = smoothstep(0.45, 0.75, noise(vec2(p.x * 52.0 + (n - p.y) * 30.0 * sign(slope), (n - p.y) * 5.0)));
    float line = 0.035 + 0.07 * fbm(vec2(p.x * 9.0, 4.0)) * smoothstep(-0.25, -0.1, n) + 0.025 * noise(vec2(p.x * 70.0, p.y * 30.0)) + 0.07 * gully * smoothstep(-0.27, -0.15, n);
    float lit = mix(0.35, 1.0, smoothstep(-0.002, 0.002, slope));
    float rock = smoothstep(0.62, 0.7, fbm(vec2(p.x * 28.0 + p.y * 10.0, p.y * 22.0)));
    float snow = smoothstep(-0.28, -0.21, n) * smoothstep(n - line - 0.012, n - line + 0.012, p.y) * (1.0 - 0.75 * rock);
    float rim = smoothstep(n - 0.12, n, p.y) * 0.05 * (0.5 + glow);
    float tree = -0.335 + 0.01 * noise(vec2(p.x * 30.0, 2.0));
    float tx = p.x * 110.0;
    float th = 0.02 * (0.5 + 0.5 * hash(vec2(floor(tx), 7.0)));
    if (p.y < tree + th * (1.0 - 2.0 * abs(fract(tx) - 0.5)) * step(0.25, hash(vec2(floor(tx), 8.0)))) return 0.03 + 0.03 * glow;
    return 0.075 + 0.025 * fbm(p * 12.0) + rim + snow * (0.12 + lit * 0.36 + 0.22 * glow);
  }
  float f = farRange(p.x);
  if (p.y < f) {
    float cap = smoothstep(f - 0.05, f - 0.003, p.y) * smoothstep(-0.27, -0.23, f);
    return 0.13 + 0.025 * fbm(p * 7.0) + cap * (0.12 + 0.14 * glow) + 0.05 * glow * smoothstep(f - 0.1, f, p.y);
  }
  return -1.0;
}
float engine(vec2 p, float t) {
  float lake = -0.37;
  float glow = smoothstep(0.0, 0.7, aurora(vec2(p.x, ribbonY(p.x, t, 0.0) + 0.03), t)) * darkness();
  if (p.y >= lake) {
    float l = land(p, t, glow);
    if (l >= 0.0) return clamp(l, 0.0, 1.0);
    return clamp(sky(p, t), 0.0, 1.0);
  }
  float depth = (lake - p.y) * 1.6;
  float wob = 0.0025 * sin(p.y * 170.0 + t * 1.2) * (0.3 + depth * 5.0);
  vec2 q = vec2(p.x + wob, 2.0 * lake - p.y);
  float l = land(q, t, glow);
  float r = l >= 0.0 ? l * 0.75 : sky(q, t);
  float streak = 0.85 + 0.15 * sin(p.y * 320.0 + noise(vec2(p.x * 5.0, p.y * 30.0)) * 5.0 + t * 1.4);
  float rings = N_SEND * 0.3 * exp(-abs(length((p - vec2(0.2, lake - 0.05)) * vec2(1.0, 3.2)) - (1.0 - N_SEND) * 0.8) * 45.0);
  return clamp(r * 0.7 * streak * (1.0 - depth * 0.7) + 0.025 + rings, 0.0, 1.0);
}`,
  tides: `
float engine(vec2 p, float t) {
  float n = mix(9.0, 30.0, u_density);
  float h = p.y + 0.09 * sin(p.x * 2.1 + t * 0.32) + 0.18 * (fbm(p * 1.2 + vec2(t * 0.035, 0.0)) - 0.5)
          + 0.04 * sin(p.x * 5.3 - t * 0.45);
  float k = h * n;
  float d = abs(fract(k) - 0.5);
  float line = 1.0 - smoothstep(0.05, 0.15, d);
  float band = 0.55 + 0.45 * sin(floor(k) * 0.8 + t * 0.18);
  float deep = 0.35 + 0.65 * smoothstep(0.55, -0.45, p.y);
  return clamp(line * band * deep + 0.1 * fbm(p * 2.0), 0.0, 1.0);
}`,
  starfield: `
float engine(vec2 p, float t) {
  float v = 0.2 * smoothstep(0.25, 0.8, fbm(p * 1.1 + t * 0.008));
  vec2 drift = u_dir * t * 0.015;
  float d = 0.18 + 0.6 * u_density;
  v += stars(p + drift, 7.0, t, 1.0, d);
  v += 0.8 * stars(p + drift * 2.0, 13.0, t, 11.0, d);
  v += 0.6 * stars(p + drift * 3.5, 22.0, t, 23.0, d);
  return clamp(v, 0.0, 1.0);
}`,
  embers: `
float engine(vec2 p, float t) {
  float glow = smoothstep(0.2, -0.62, p.y);
  float v = glow * (0.22 + 0.4 * fbm(vec2(p.x * 1.6, p.y * 1.1 - t * 0.22)));
  for (int L = 0; L < 3; L++) {
    float fl = float(L);
    float cells = 6.0 + fl * 5.0;
    vec2 q = p * cells;
    q.y -= t * (0.7 + fl * 0.45);
    q.x += sin(q.y * 0.55 + fl * 2.0 + t * 0.3) * 0.35;
    vec2 id = floor(q);
    vec2 f = fract(q) - 0.5;
    float h = hash(id + fl * 17.0);
    float alive = step(h, 0.2 + u_density * 0.5);
    vec2 o = (vec2(hash(id + 3.1 + fl), hash(id + 5.3 + fl)) - 0.5) * 0.6;
    float d = length(f - o);
    float flick = 0.6 + 0.4 * sin(t * 5.0 * (h + 0.3) + h * 30.0);
    float fade = smoothstep(0.6, -0.3, p.y);
    v += alive * flick * fade * (smoothstep(0.17, 0.0, d) + 0.35 * smoothstep(0.45, 0.0, d)) * (1.0 - fl * 0.22);
  }
  return clamp(v, 0.0, 1.0);
}`,
  streaks: `
float engine(vec2 p, float t) {
  vec2 dir = u_dir;
  vec2 nrm = vec2(-dir.y, dir.x);
  vec2 q = vec2(dot(p, dir), dot(p, nrm));
  float v = 0.2 * fbm(vec2(q.x * 0.7 - t * 0.12, q.y * 3.0));
  for (int L = 0; L < 3; L++) {
    float fl = float(L);
    float rows = 12.0 + fl * 14.0;
    float row = floor(q.y * rows);
    float fy = fract(q.y * rows);
    float h = hash(vec2(row, fl * 7.0));
    float speed = (0.6 + 1.4 * h) * (1.0 + fl * 0.5);
    float x = q.x * (1.1 + fl * 0.35) - t * speed * 0.4 + h * 20.0;
    float seg = fract(x * 0.45);
    float len = 0.12 + 0.3 * hash(vec2(row, 3.0 + fl));
    float streak = smoothstep(1.0 - len, 1.0, seg) * step(seg, 0.995);
    float thick = 1.0 - smoothstep(0.08, 0.3, abs(fy - 0.5));
    float gate = step(hash(vec2(row, 9.0 + fl)), 0.25 + 0.55 * u_density);
    v += gate * streak * thick * (1.0 - fl * 0.25);
  }
  return clamp(v, 0.0, 1.0);
}`,
  wings: `
// One feather rooted at b, pointing along ang: length L, half width W. The trailing vane is wider, the
// barbs are engraved lines, the tip catches more light. Returns (coverage, value).
vec2 wFeather(vec2 p, vec2 b, float ang, float L, float W, float px) {
  vec2 dir = vec2(cos(ang), sin(ang));
  vec2 q = p - b;
  float u = dot(q, dir);
  float v = dot(q, vec2(-dir.y, dir.x)) + 0.06 * L * (u / L) * (u / L);
  float x = clamp(u / L, 0.0, 1.0);
  float w = W * sqrt(max(1.0 - x * x * x, 0.0)) * smoothstep(0.0, 0.2, x) * (v < 0.0 ? 1.0 : 0.6);
  float sd = max(abs(v) - w, max(-u, u - L));
  float cov = 1.0 - smoothstep(-px, px, sd);
  float barbs = smoothstep(0.35, 0.85, 0.5 + 0.5 * sin((abs(v) * 1.5 - u) * 560.0));
  float edge = exp(-abs(abs(v) - w) * 700.0);
  float shaft = exp(-abs(v) * 1500.0) * step(u, L * 0.96);
  return vec2(cov, (0.52 + 0.24 * barbs + 0.34 * edge + 0.25 * shaft) * (0.74 + 0.26 * x));
}

// A whole wing in its own frame (shoulder at the origin): four rows of feathers rooted along a curved
// leading edge, from the long flight feathers at the back to small coverts along the edge.
vec2 wWing(vec2 pa, float beat, float px) {
  vec2 W = vec2(0.24, 0.25);
  vec2 nrm = normalize(vec2(-W.y, W.x));
  float cov = 0.0;
  float wv = 0.0;
  for (int r = 0; r < 4; r++) {
    float fr = float(r);
    float n = r == 3 ? 14.0 : 11.0 - 1.5 * fr;
    for (int i = 0; i < 14; i++) {
      float fi = float(i);
      if (fi >= n) break;
      float k = fi / (n - 1.0);
      vec2 root = W * k * (1.0 - 0.04 * fr) + nrm * (0.05 * sin(3.14159 * k) - 0.006 * fr);
      float ang = mix(-0.95, 0.38, k) + 0.07 * beat * k;
      float len = r == 3 ? 0.07 + 0.012 * sin(fi * 2.7) : (mix(0.16, 0.46, pow(k, 0.85)) * (1.0 - 0.31 * fr) + 0.015 * sin(fi * 4.1));
      if (length(pa - root) > len + 0.04) continue;
      vec2 fe = wFeather(pa, root, ang, len, r == 3 ? 0.022 : 0.034 - 0.004 * fr, px);
      wv = mix(wv, fe.y * (0.84 + 0.05 * fr), fe.x);
      cov = max(cov, fe.x);
    }
  }
  return vec2(cov, wv);
}

float engine(vec2 p, float t) {
  float px = 1.2 / u_res.y;

  // Night sky lightening toward a horizon far below, faint stars smeared by speed.
  float v = 0.06 + 0.16 * smoothstep(0.55, -0.4, p.y) + 0.04 * fbm(p * 1.5 + vec2(t * 0.06, 0.0));
  v += 0.4 * stars(vec2(p.x * 0.35 + t * 0.02, p.y), 30.0, t, 4.0, 0.1) * smoothstep(-0.1, 0.3, p.y);

  // A floor of cloud far below, torn into long drifts by the speed, lit along its crests.
  float floorY = -0.3 + 0.025 * sin(p.x * 2.0 + t * 0.3);
  vec2 cq = vec2(p.x * 0.5 + t * 0.4, p.y * 9.0);
  float drift = fbm(cq) + 0.5 * fbm(cq * 2.3 + 4.0);
  float body = smoothstep(0.55, 0.95, drift + (floorY - p.y) * 4.0);
  float lines = smoothstep(0.5, 0.95, 0.5 + 0.5 * sin(p.y * 330.0 + drift * 7.0));
  v = mix(v, 0.12 + 0.3 * body * (0.5 + 0.5 * lines) + 0.25 * exp(-abs(drift - 0.7) * 30.0) * body, smoothstep(floorY + 0.03, floorY - 0.03, p.y));
  v += 0.22 * exp(-abs(p.y - floorY) * 50.0);

  // Wind rushing past.
  for (int l = 0; l < 2; l++) {
    float fl = float(l);
    float rows = 22.0 + fl * 18.0;
    float row = floor(p.y * rows);
    float h = hash(vec2(row, fl * 7.0 + 1.0));
    float seg = fract((p.x + t * (0.5 + 0.6 * h) * (1.0 + fl)) * (0.5 + 0.4 * h) + h * 13.0);
    float streak = smoothstep(0.0, 0.03, seg) * (1.0 - smoothstep(0.03, 0.35 + 0.3 * h, seg));
    float thick = 1.0 - smoothstep(0.05, 0.22, abs(fract(p.y * rows) - 0.5));
    v += (0.2 - 0.07 * fl) * streak * thick * step(h, 0.35 + 0.4 * u_density);
  }

  // A pair of wings beating slowly: the far one higher, smaller and dimmer, the near one in front.
  float beat = sin(t * 0.9);
  float rot = 0.09 * beat;
  mat2 R = mat2(cos(rot), -sin(rot), sin(rot), cos(rot));
  vec2 far = wWing(R * ((p - vec2(-0.06, 0.1)) / 0.8), beat, px / 0.8);
  v = mix(v, far.y * 0.5, far.x);
  vec2 near = wWing(R * (p - vec2(0.1, -0.06)), beat, px);
  v = mix(v, near.y, near.x);

  // Feathers torn loose by the wind, tumbling away behind.
  for (int f = 0; f < 6; f++) {
    float ff = float(f);
    float h = hash(vec2(ff, 3.3));
    float x = 0.75 - fract(h * 3.7 + t * (0.05 + 0.04 * h)) * 1.9;
    vec2 c = vec2(x, -0.2 + 0.55 * hash(vec2(ff, 8.1)) + 0.04 * sin(t * 0.8 + ff * 1.3));
    float ang = t * (0.6 + 0.8 * h) * (h > 0.5 ? 1.0 : -1.0) + ff;
    float len = 0.06 + 0.05 * hash(vec2(ff, 1.9));
    vec2 b = c - vec2(cos(ang), sin(ang)) * len * 0.5;
    vec2 fe = wFeather(p, b, ang, len, 0.009 + 0.006 * h, px);
    v = mix(v, fe.y, fe.x);
  }
  return clamp(v, 0.0, 1.0);
}`,
  horizon: `
float engine(vec2 p, float t) {
  float hz = -0.06;
  if (p.y < hz) {
    float z = 0.32 / (hz - p.y + 0.015);
    float x = p.x * z;
    float lx = 1.0 - smoothstep(0.0, 0.05, abs(fract(x * 1.3 + 0.5) - 0.5));
    float lz = 1.0 - smoothstep(0.0, 0.05, abs(fract(z * 0.8 - t * 0.3 + 0.5) - 0.5));
    float fog = smoothstep(19.0, 2.5, z);
    float glow = 0.4 * exp(-(hz - p.y) * 9.0);
    return clamp(max(lx, lz) * fog * 0.85 + glow + 0.05, 0.0, 1.0);
  }
  float sky = 0.08 + 0.3 * smoothstep(0.5, hz, p.y);
  vec2 sc = vec2(0.0, hz + 0.19);
  float r = length(p - sc);
  float sun = smoothstep(0.2, 0.193, r);
  float rise = clamp((p.y - hz) / 0.38, 0.0, 1.0);
  float stripe = step(0.5, fract(p.y * 26.0 + t * 0.25));
  float cut = mix(stripe, 1.0, smoothstep(0.32, 0.62, rise));
  float sunV = sun * cut * mix(0.62, 1.0, rise);
  float halo = 0.25 * exp(-r * 4.0);
  return clamp(max(sky + halo, sunV), 0.0, 1.0);
}`,
  rain: `
float engine(vec2 p, float t) {
  float cols = mix(26.0, 64.0, u_density);
  float cx = floor(p.x * cols);
  float h = hash(vec2(cx, 1.0));
  float h2 = hash(vec2(cx, 2.0));
  float speed = 0.25 + 0.6 * h;
  float y = p.y + 0.5;
  float head = fract(-t * speed * 0.22 + h2);
  float d = fract(y - head);
  float len = 0.2 + 0.45 * hash(vec2(cx, 3.0));
  float trail = 1.0 - smoothstep(0.0, len, d);
  float flick = 0.7 + 0.3 * hash(vec2(cx, floor(y * 38.0) + floor(t * 7.0)));
  float headGlow = smoothstep(0.025, 0.0, d);
  float on = step(0.12, hash(vec2(cx, 5.0)));
  return clamp((trail * 0.85 * flick + headGlow * 0.6) * on + 0.04, 0.0, 1.0);
}`,
  constellation: `
vec2 nodePos(vec2 id, float t) {
  float a = hash(id);
  float b = hash(id + 13.7);
  return id + 0.5 + 0.36 * vec2(sin(t * (0.25 + 0.35 * a) + b * 6.283), cos(t * (0.2 + 0.35 * b) + a * 6.283));
}
float engine(vec2 p, float t) {
  float cells = mix(3.5, 8.0, u_density);
  vec2 g = p * cells;
  vec2 id = floor(g);
  float v = 0.12 * smoothstep(0.3, 0.8, fbm(p * 1.4 + t * 0.015));
  vec2 pts[9];
  for (int j = 0; j < 3; j++) {
    for (int i = 0; i < 3; i++) {
      pts[j * 3 + i] = nodePos(id + vec2(float(i - 1), float(j - 1)), t);
    }
  }
  vec2 c = pts[4];
  for (int i = 0; i < 9; i++) {
    float d = length(g - pts[i]);
    float pulse = 0.75 + 0.25 * sin(t * 1.3 + hash(floor(pts[i])) * 20.0);
    v += (smoothstep(0.075, 0.0, d) * 0.95 + smoothstep(0.3, 0.0, d) * 0.12) * pulse;
    if (i != 4) {
      float L = length(pts[i] - c);
      v += (1.0 - smoothstep(0.012, 0.03, segDist(g, c, pts[i]))) * smoothstep(1.55, 0.55, L) * 0.55;
    }
  }
  float l1 = 1.0 - smoothstep(0.012, 0.03, segDist(g, pts[1], pts[3]));
  float l2 = 1.0 - smoothstep(0.012, 0.03, segDist(g, pts[1], pts[5]));
  float l3 = 1.0 - smoothstep(0.012, 0.03, segDist(g, pts[7], pts[3]));
  float l4 = 1.0 - smoothstep(0.012, 0.03, segDist(g, pts[7], pts[5]));
  v += (l1 * smoothstep(1.55, 0.55, length(pts[1] - pts[3])) + l2 * smoothstep(1.55, 0.55, length(pts[1] - pts[5]))
      + l3 * smoothstep(1.55, 0.55, length(pts[7] - pts[3])) + l4 * smoothstep(1.55, 0.55, length(pts[7] - pts[5]))) * 0.55;
  return clamp(v, 0.0, 1.0);
}`,
  marble: `
float engine(vec2 p, float t) {
  vec2 q = p * 1.35;
  float w = fbm(q * 1.2 + vec2(t * 0.02, -t * 0.015));
  float w2 = fbm(q * 2.6 - vec2(t * 0.012, 0.0) + w);
  float veins = abs(sin((q.x * 1.1 + q.y * 0.8) * 3.0 + w * 7.0 + w2 * 3.0));
  float fine = pow(1.0 - veins, 9.0);
  float thread = pow(1.0 - abs(sin((q.y - q.x * 0.4) * 5.0 + w2 * 6.0)), 16.0);
  return clamp(0.32 * w2 + fine * 0.85 + thread * 0.35, 0.0, 1.0);
}`,
  plasma: `
float engine(vec2 p, float t) {
  vec2 q = p * 2.4;
  float v = sin(q.x * 1.3 + t * 0.45) + sin(q.y * 1.7 - t * 0.38) + sin((q.x + q.y) * 1.1 + t * 0.3)
          + sin(length(q + vec2(sin(t * 0.21), cos(t * 0.27))) * 2.4 - t * 0.55);
  return 0.5 + 0.125 * v;
}`,
  hearth: `
#define SNOW_V 0.82
float engine(vec2 p, float t) {
  float X = (p.x - 0.42) / 0.85;
  float fy = (p.y + 0.5) / 0.85;
  float ax = abs(X);
  float heat = 1.0 + 0.55 * N_THINK + 0.45 * N_DONE + 0.15 * L_STREAM;
  float fl = 0.75 + 0.25 * noise(vec2(t * 3.0, 1.3));
  float gd = length(vec2(X, (fy - 0.18) * 1.2));
  float glow = exp(-gd * 2.6) * fl * heat;
  float row = floor(fy / 0.05);
  float bx = X / 0.13 + mod(row, 2.0) * 0.5;
  float my = fy / 0.05 - row;
  float v = (fract(bx) < 0.05 || my < 0.12) ? 0.05 : 0.11 + 0.04 * hash(vec2(floor(bx), row));
  v += 0.4 * glow;
  if (fy < 0.05) v = 0.12 + 0.36 * glow * (1.0 - fy * 6.0);
  if (fy > 0.58 && fy < 0.63 && ax < 0.52) v = fy > 0.62 ? 0.32 + 0.2 * glow : 0.2 + 0.25 * glow;
  float arch = 0.48 - pow(X / 0.34, 2.0) * 0.09;
  if (ax < 0.43 && fy < arch + 0.07 && fy > 0.05 && fy < 0.58) {
    if (ax >= 0.34 || fy >= arch) {
      float ang = (atan(fy - 0.2, X) + 3.2) * 5.0;
      v = 0.18 + 0.06 * hash(vec2(floor(ang), 2.0)) + 0.28 * glow;
      if (abs(fract(ang) - 0.5) > 0.46) v -= 0.06;
    } else {
      v = 0.05 + 0.14 * exp(-gd * 3.0) * fl * heat;
      float lean = L_GUST * 0.22 * (fy - 0.12) + 0.02 * sin(t * 1.7);
      float bx2 = X - lean - 0.03 * (noise(vec2(X * 5.0, fy * 3.0 - t * 2.2)) - 0.5);
      if (fy > 0.09 && fy < 0.13 && ax < 0.2) v = max(v, 0.55 + 0.2 * noise(vec2(X * 20.0, t * 3.0)));
      float fire = -1.0;
      for (int k = 0; k < 5; k++) {
        float fk = float(k);
        float cx = (fk - 2.0) * 0.07 + 0.012 * sin(t * (1.3 + fk * 0.37) + fk * 2.0);
        float hk = (0.14 + 0.15 * (1.0 - abs(fk - 2.0) * 0.5) + 0.07 * noise(vec2(fk * 7.0, t * 1.6))) * heat;
        float yy = (fy - 0.1) / hk;
        if (yy < 0.0 || yy > 1.0) continue;
        float wob = 0.05 * (noise(vec2(fk * 3.0 + yy * 2.0, yy * 3.0 - t * 2.8)) - 0.5) * (0.2 + yy);
        float w = 0.075 * pow(1.0 - yy, 0.55) + 0.004;
        fire = max(fire, (1.0 - abs(bx2 - cx - wob) / w) * (1.0 - 0.55 * yy));
      }
      fire += 0.3 * (fbm(vec2(X * 9.0, fy * 6.0 - t * 3.6)) - 0.5) * smoothstep(0.1, 0.3, fy);
      if (fire > 0.0) v = max(v, clamp(0.42 + 0.9 * fire, 0.0, 1.0));
      float l1 = abs(fy - 0.1 - 0.12 * X);
      float l2 = abs(fy - 0.1 + 0.12 * X);
      if ((l1 < 0.019 && ax < 0.19) || (l2 < 0.017 && ax < 0.17)) {
        float up = l1 < 0.019 && ax < 0.19 ? fy - 0.1 - 0.12 * X : fy - 0.1 + 0.12 * X;
        v = up > 0.011 ? 0.5 + 0.25 * noise(vec2(X * 30.0, t * 2.0)) * fl : 0.08;
      }
    }
  }
  float ember = flakeLayer(vec2(X, -fy), t, 24.0, 0.09, -0.15 * t - 0.4 * G_DRIFT, 0.03 + 0.3 * N_DONE + 0.22 * N_TOOL, 3.0, 0.8);
  if (ember > 0.5 && fy > 0.12 && fy < 0.75 && ax < 0.38) v = max(v, 0.82 + 0.15 * hash(floor(vec2(X, fy) * 24.0)));
  return clamp(v, 0.0, 1.0);
}`,
  drift: `
#define NO_WEATHER_LAYER
float range(float x, float scale, float shift, float seed) { return ridge(x * scale + shift, seed); }
float engine(vec2 p, float t) {
  float v = 0.05 + 0.07 * noise(vec2(p.x * 3.0 + t * 0.1, p.y * 4.0)) - 0.04 * N_DONE;
  float h0 = 0.12 + 0.2 * range(p.x, 0.65, 2.0, 2.0);
  float h1 = 0.0 + 0.2 * range(p.x, 1.05, 5.0, 5.0);
  float h2 = -0.14 + 0.2 * range(p.x, 1.6, 9.0, 9.0);
  if (p.y < h0) v = 0.3 - 0.45 * smoothstep(h0 - 0.05, h0 - 0.012, p.y) * 0.4 * (1.0 + 0.5 * N_DONE) + 0.04 * noise(p * 20.0);
  if (p.y < h1) v = 0.55 - 0.45 * smoothstep(h1 - 0.05, h1 - 0.012, p.y) * (1.0 + 0.5 * N_DONE) + 0.04 * noise(p * 20.0);
  else if (p.y < h1 + 0.07 && N_THINK > 0.05 && noise(vec2(p.x * 10.0 - t * 1.8, p.y * 22.0)) > 0.62) v = max(v, 0.24 * N_THINK * (1.0 - (p.y - h1) / 0.07));
  if (p.y < h2) v = 0.82 - 0.45 * smoothstep(h2 - 0.05, h2 - 0.012, p.y) * (1.0 + 0.5 * N_DONE) + 0.04 * noise(p * 20.0);
  float w = 1.2 * t + 1.6 * G_DRIFT + W_DRIFT;
  float squall = 1.0 + 1.4 * N_TOOL * exp(-pow((p.x - (1.0 - N_TOOL) * 2.0 + 1.0) * 3.0, 2.0));
  float sn = max(flakeLayer(p, t, 60.0, 0.1, w, 0.16 * squall, 0.0, 1.0), flakeLayer(p, t, 34.0, 0.16, w * 1.2, 0.1 * squall, 4.0, 1.0));
  if (sn > 0.5) v = v > 0.4 ? 0.02 : 0.28;
  return clamp(v, 0.0, 1.0);
}`,
  pines: `
#define SNOW_V 0.85
float curtainLine(float x, float t, float i) {
  float X = x * (0.9 + 0.25 * i) + i * 1.7;
  return 0.17 - 0.06 * i + 0.09 * sin(X * 1.3 + t * 0.2 + i) + 0.12 * (fbm(vec2(X * 0.8, t * 0.05 + i * 3.0)) - 0.5);
}
float curtains(vec2 p, float t, float amp) {
  float v = 0.0;
  for (int k = 0; k < 3; k++) {
    float i = float(k);
    float d = p.y - curtainLine(p.x, t, i);
    if (d < -0.012) {
      v += exp(d * 40.0) * 0.55 * (0.85 - 0.2 * i);
      continue;
    }
    float X = p.x * (0.9 + 0.25 * i) + i * 1.7;
    float cur = smoothstep(-0.012, 0.0, d) * exp(-max(d, 0.0) * (3.4 + i * 1.2) / (0.8 + 0.25 * amp));
    float rays = 0.45 + 0.55 * noise(vec2(X * 18.0 + i * 7.0, t * 0.3));
    v += (cur * rays + exp(-abs(d) * 40.0) * 0.42) * (0.85 - 0.2 * i);
  }
  return v * amp * 0.58;
}
float pinesGround(float x, float aurora) {
  return -0.2 + (1.0 - aurora) * (0.03 + 0.05 * sin(x * 2.4));
}
float steadyHash(vec2 p) {
  vec2 q = fract(p * vec2(0.6180339, 0.7548776) + vec2(0.31, 0.17));
  q += dot(q, q.yx + 3.71);
  return fract(q.x * q.y * 2.3);
}
float firWidth(float y, float ht) {
  float u = clamp(y / ht, 0.0, 1.0);
  return ht * 0.4 * (1.0 - u) * (0.5 + 0.5 * (1.0 - fract(u * 3.0))) + 0.003;
}
float fir(vec2 p, float n, float seed, float aurora) {
  float c0 = floor(p.x * n);
  float res = -1.0;
  for (int k = -1; k <= 1; k++) {
    float cell = c0 + float(k);
    float cx = (cell + 0.5) / n + (steadyHash(vec2(cell, seed)) - 0.5) * 0.45 / n;
    float ht = 0.08 + 0.1 * steadyHash(vec2(cell, seed + 2.0));
    float y = p.y - pinesGround(cx, aurora);
    float dx = abs(p.x - cx);
    if (y < -0.012 || y > ht) continue;
    if (y < 0.012) {
      if (dx < max(0.005, ht * 0.045)) res = max(res, 0.0);
      continue;
    }
    float yy = y - 0.012;
    float hh = ht - 0.012;
    if (dx > firWidth(yy, hh)) continue;
    float band = max(0.011, hh * 0.07);
    res = max(res, yy + band > hh || dx > firWidth(yy + band, hh) ? 1.0 : 0.0);
  }
  return res;
}
float engine(vec2 p, float t) {
  float aurora = step(0.35, u_density);
  float v = 0.05 + 0.08 * smoothstep(0.5, -0.2, p.y) + 0.7 * stars(p, 30.0, t, 3.0, 0.3) * smoothstep(-0.1, 0.35, p.y);
  float ribbon = 1.0 + N_TOOL * 0.75 * exp(-pow((p.x - L_TOOLX * 0.6) * 5.0, 2.0));
  float sweep = 1.0 + 0.8 * N_SEND * (0.5 + 0.5 * sin(p.x * 7.0 - t * 5.0));
  float amp = (1.0 + 0.7 * N_THINK + 0.3 * L_STREAM + 0.6 * N_DONE) * ribbon * sweep;
  float ground = pinesGround(p.x, aurora);
  if (aurora > 0.5) {
    vec2 m = vec2(p.x, 2.0 * ground - p.y);
    float sky = smoothstep(ground + 0.2, ground + 0.34, p.y > ground ? p.y : m.y);
    if (p.y > ground) {
      if (sky > 0.0) v += curtains(p, t, amp) * sky;
    } else {
      v = 0.32 + 0.06 * noise(p * 16.0);
      if (sky > 0.0) v += 0.3 * curtains(m, t, amp) * sky * (0.5 + 0.9 * N_DONE);
    }
  } else {
    v = 0.33;
    float md = length(p - vec2(0.42, 0.24));
    if (md < 0.07) v = 1.0;
    else if (md < 0.1 + 0.04 * N_THINK + 0.05 * N_SEND) v = 0.6;
    if (N_TOOL > 0.1 && length(p - vec2(-0.3, 0.3)) < 0.02 * N_TOOL) v = 1.0;
    if (p.y < ground) {
      v = 0.7;
      if (N_DONE > 0.05 && p.y < ground - 0.04 && hash(floor(p * 40.0) + floor(t * 6.0)) > 1.0 - 0.12 * N_DONE) v = 1.0;
    }
  }
  float tree = fir(p, 9.0 - 2.0 * (1.0 - aurora), 1.0 + 3.0 * (1.0 - aurora), aurora);
  if (tree >= 0.0) v = tree > 0.5 ? mix(0.62, 0.7, 1.0 - aurora) : mix(0.03, 0.0, 1.0 - aurora);
  return clamp(v, 0.0, 1.0);
}`,
  lanterns: `
#define SNOW_V 0.6
float engine(vec2 p, float t) {
  float v = 0.1 + 0.12 * exp(-(p.y + 0.5) * 2.0) + 0.05 * noise(vec2(p.x * 6.0, p.y * 6.0 + t * 0.04));
  float hill = -0.27 + 0.04 * sin(p.x * 3.0) + 0.02 * sin(p.x * 9.0);
  if (p.y < hill) {
    v = 0.04;
    vec2 cell = floor(p * 110.0);
    float h = hash(cell);
    if (h > 0.965 || (N_TOOL > 0.1 && h > 0.9 && hash(vec2(cell.x, 3.0)) < N_TOOL)) v = 0.72;
  }
  float gy = p.y - t * 0.03 * (1.0 + 0.8 * N_THINK);
  float cx = p.x + (0.015 + 0.03 * N_SEND) * sin(t * 0.7 + p.y * 8.0);
  vec2 g = vec2(cx, gy) * 7.0;
  if (hash(floor(g)) < 0.13 + 0.25 * N_DONE && p.y > hill + 0.03) {
    vec2 d = fract(g) - 0.5;
    if (abs(d.x) < 0.09 && abs(d.y) < 0.13) v = 0.96;
    else v = max(v, 0.5 * exp(-dot(d, d) * 24.0));
  }
  float yg = 0.36 - 0.09 * (1.0 - pow(p.x / 0.9, 2.0));
  if (abs(p.y - yg) < 0.004) v = 0.3;
  float bx = p.x / 0.07;
  float i = floor(bx);
  if (length(vec2((fract(bx) - 0.5) * 0.07, p.y - (yg - 0.012))) < 0.011) {
    float chase = mod(i + floor(t * 8.0), 4.0) < 0.5 ? 1.0 : 0.0;
    float idle = hash(vec2(i, floor(t * 1.5))) > 0.3 ? 1.0 : 0.0;
    v = mix(idle, chase, step(0.25, N_THINK)) > 0.5 ? 0.98 : 0.5;
  }
  return clamp(v, 0.0, 1.0);
}`,
  yule: `
#define SNOW_V 0.97
float yuleFront(float x) { return -0.29 + 0.03 * sin(x * 2.2 + 0.4) + 0.012 * sin(x * 6.1); }
float yuleBack(float x) { return -0.17 + 0.04 * sin(x * 1.9 + 1.0) + 0.015 * sin(x * 5.3); }
float yuleTree(vec2 p, vec2 base, float h, float w, float t, float seed) {
  vec2 q = p - base;
  if (q.y < -0.03 || q.y > h) return -1.0;
  if (q.y < 0.0) return abs(q.x) < w * 0.1 ? 0.05 : -1.0;
  float u = q.y / h;
  float f = fract(u * 3.0);
  float hw = w * (1.0 - u) * (0.6 + 0.4 * (1.0 - f)) + 0.003 * sin(q.y * 170.0 + seed);
  if (abs(q.x) > hw) return -1.0;
  float side = q.x / max(hw, 0.001);
  float v = 0.25 - 0.07 * smoothstep(0.1, 0.9, side) + 0.03 * (noise(q * 90.0 + seed) - 0.5);
  if (f < 0.08 && abs(side) > 0.5) v = 0.97;
  if (abs(f - (0.58 - 0.3 * side * side)) < 0.035 && f > 0.12) v = 0.75;
  vec2 bs = vec2(w * 0.3, h * 0.12);
  vec2 bc = q / bs;
  vec2 bi = floor(bc);
  float bh = hash(bi + seed);
  vec2 bd = (fract(bc) - 0.5 - (vec2(hash(bi + seed + 1.7), hash(bi + seed + 3.3)) - 0.5) * 0.4) * bs;
  if (bh > 0.42 && abs(side) < 0.82 && length(bd) < max(0.007, w * 0.071)) {
    float flash = N_TOOL * step(fract(bh * 7.0 + N_TOOL * 2.5), 0.45);
    v = length(bd - vec2(-0.0035, 0.0035)) < 0.0035 || flash > 0.3 ? 1.0 : (bh > 0.8 ? 0.75 : 0.5);
  }
  vec2 ls = vec2(w * 0.17, h * 0.075);
  vec2 li = floor(q / ls);
  float lh = hash(li + seed + 9.0);
  if (lh > 0.45 && abs(side) < 0.94 && length((fract(q / ls) - 0.5) * ls) < 0.0062) {
    float on = step(0.3, fract(lh * 13.0 + t * (0.25 + 0.5 * lh)));
    on = mix(on, step(mod(li.y - floor(t * 7.0), 4.0), 0.5), step(0.2, N_THINK));
    on = max(on, step(0.05, N_DONE));
    float tint = mod(floor(lh * 31.0), 3.0);
    v = on > 0.5 ? (tint < 0.5 ? 0.5 : tint < 1.5 ? 0.75 : 1.0) : 0.16;
  }
  return v;
}
float yuleStar(vec2 p, vec2 at, float t) {
  vec2 q = p - at;
  float r = length(q);
  float a = atan(q.x, q.y);
  float glow = 0.85 + 0.15 * sin(t * 2.0) + 0.5 * N_DONE + 0.3 * N_SEND;
  if (r < 0.024 * glow * (0.45 + 0.55 * pow(0.5 + 0.5 * cos(a * 5.0), 3.0))) return 1.0;
  float v = -1.0;
  if ((abs(q.x) < 0.0016 || abs(q.y) < 0.0016) && r < 0.045 * glow + 0.12 * N_DONE) v = 0.75;
  if (r < 0.05 + 0.3 * N_DONE && hash(floor(q * 260.0) + floor(t * 8.0)) > 0.992 - 0.04 * N_DONE) v = 0.97;
  return v;
}
float yuleHouse(vec2 p, float t) {
  float cell = floor(p.x * 5.0);
  if (hash(vec2(cell, 21.0)) < 0.4) return -1.0;
  float cx = (cell + 0.5) / 5.0 + (hash(vec2(cell, 22.0)) - 0.5) * 0.08;
  float w = 0.032 + 0.018 * hash(vec2(cell, 23.0));
  float h = 0.032 + 0.014 * hash(vec2(cell, 24.0));
  vec2 q = vec2(p.x - cx, p.y - yuleBack(cx) + 0.006);
  if (q.y < 0.0) return -1.0;
  if (q.y < h && abs(q.x) < w) {
    if (abs(q.x) < w * 0.16 && q.y < h * 0.6) return 0.5;
    vec2 wq = vec2(abs(abs(q.x) - w * 0.55), q.y - h * 0.55);
    float lit = step(0.25, hash(vec2(cell, floor(t * 0.15)))) + step(0.2, N_TOOL);
    if (wq.x < w * 0.17 && abs(wq.y) < h * 0.17) return lit > 0.5 ? 0.75 : 0.08;
    return 0.04;
  }
  if (q.y >= h && q.y - h < (w * 1.15 - abs(q.x)) * 0.75) return 0.97;
  return -1.0;
}
float yuleSleigh(vec2 p, float t) {
  float a = 1.0 - N_SEND;
  float hx = mix(-1.1, 1.1, a);
  float path = 0.283 + 0.025 * sin(p.x * 3.0);
  float v = -1.0;
  float behind = hx - p.x;
  if (behind > 0.0 && behind < 0.7 && abs(p.y - path - 0.004) < 0.006 + 0.02 * behind) {
    if (hash(floor(p * 220.0) + floor(t * 12.0)) > 0.9 + 0.12 * behind) v = behind < 0.25 ? 0.97 : 0.75;
  }
  vec2 s = (p - vec2(hx, 0.283 + 0.025 * sin(hx * 3.0))) / 0.019;
  if (s.x > -2.4 && s.x < 0.6 && s.y > 0.0 && s.y < 1.3 - 0.4 * smoothstep(-0.4, 0.6, s.x)) v = s.y > 1.05 - 0.4 * smoothstep(-0.4, 0.6, s.x) ? 0.75 : 0.5;
  if (s.y > -0.5 && s.y < -0.2 && s.x > -2.6 && s.x < 0.9) v = 0.75;
  for (int k = 0; k < 2; k++) {
    vec2 d = s - vec2(2.2 + 2.2 * float(k), 0.9);
    if (length(d * vec2(0.6, 1.4)) < 0.6) v = 0.75;
    if (length(d - vec2(0.95, 0.5)) < 0.3) v = 0.75;
    if (abs(d.x + 0.3) < 0.12 && d.y < -0.2 && d.y > -1.4) v = 0.75;
    if (abs(d.x - 0.3) < 0.12 && d.y < -0.2 && d.y > -1.4) v = 0.75;
    if (abs(d.x - 1.0 - 0.3 * (d.y - 0.7)) < 0.1 && d.y > 0.7 && d.y < 1.6) v = 0.75;
    if (k == 1 && length(d - vec2(1.28, 0.45)) < 0.2) v = 0.5;
  }
  if (abs(s.y - 0.6 - 0.1 * s.x) < 0.06 && s.x > 0.5 && s.x < 4.6) v = 0.75;
  return v;
}
float engine(vec2 p, float t) {
  float v = 0.03 + 0.1 * exp(-(p.y + 0.18) * 3.0);
  if (stars(p, 38.0, t, 4.0, 0.22) > 0.6) v = 0.97;
  vec2 m = p - vec2(-0.5, 0.27);
  if (length(m) < 0.05 && length(m - vec2(0.022, 0.012)) > 0.045) v = 1.0;
  if (N_SEND > 0.0) {
    float s = yuleSleigh(p, t);
    if (s >= 0.0) v = s;
  }
  if (p.y < yuleBack(p.x)) {
    v = 0.12 + 0.05 * noise(p * vec2(10.0, 30.0));
    float cell = floor(p.x * 16.0);
    float cx = (cell + 0.5) / 16.0;
    float ph = 0.03 + 0.03 * hash(vec2(cell, 31.0));
    float py = p.y - yuleBack(cx) + 0.02;
    if (hash(vec2(cell, 32.0)) > 0.35 && py > 0.0 && py < ph && abs(p.x - cx) < (ph - py) * 0.35) v = py > ph * 0.7 ? 0.97 : 0.22;
  }
  float house = yuleHouse(p, t);
  if (house >= 0.0) v = house;
  float g = yuleFront(p.x);
  if (p.y < g) {
    v = 0.955 + 0.045 * noise(p * vec2(8.0, 30.0));
    if (p.y > g - 0.012) v = 1.0;
  }
  vec2 tb = vec2(0.42, yuleFront(0.42) - 0.012);
  for (int k = 0; k < 5; k++) {
    float fk = float(k);
    float bx = tb.x + (fk - 2.0) * 0.062 + (hash(vec2(fk, 41.0)) - 0.5) * 0.015;
    float bw = 0.017 + 0.009 * hash(vec2(fk, 42.0));
    vec2 q = vec2(p.x - bx, p.y - (yuleFront(bx) - 0.006));
    if (k != 2 && abs(q.x) < bw && q.y > 0.0 && q.y < bw * 1.4) {
      float red = step(0.45, hash(vec2(fk, 43.0)));
      v = abs(q.x) < 0.003 || abs(q.y - bw * 0.7) < 0.003 ? mix(0.5, 0.75, red) : mix(0.75, 0.5, red);
    }
  }
  float tree = yuleTree(p, tb, 0.46, 0.155, t, 0.0);
  if (tree >= 0.0) v = tree;
  float small = yuleTree(p, vec2(-0.6, yuleFront(-0.6) - 0.01), 0.24, 0.08, t, 5.0);
  if (small >= 0.0) v = small;
  float star = yuleStar(p, tb + vec2(0.0, 0.475), t);
  if (star >= 0.0) v = max(v, star);
  return clamp(v, 0.0, 1.0);
}`,
  fireworks: `
#define SNOW_V 0.55
float shell(vec2 p, vec2 at, float age, float size, float n, float kind, float tint, float seed) {
  if (age < 0.0 || age > 3.0) return 0.0;
  float life = age / 3.0;
  float r = size * 0.3 * (1.0 - exp(-age * 2.4));
  vec2 d = p - at;
  d.y += (kind > 0.5 && kind < 1.5 ? 0.075 : 0.045) * age * age;
  float k = floor(atan(d.y, d.x) / 6.2831853 * n + 0.5);
  float j = hash(vec2(k, seed));
  float sa = (k + (j - 0.5) * (kind > 1.5 ? 0.0 : 0.35)) * 6.2831853 / n;
  vec2 dir = vec2(cos(sa), sin(sa));
  float reach = r * (kind > 1.5 ? 1.0 : 0.8 + 0.2 * j);
  float along = dot(d, dir);
  float perp = abs(d.x * dir.y - d.y * dir.x);
  float v = 0.0;
  if (length(d - dir * reach) < 0.0075 * (1.0 - 0.6 * life)) v = age < 0.25 ? 1.0 : tint;
  bool willow = kind > 0.5 && kind < 1.5;
  if (perp < 0.0028 && along > reach * (willow ? 0.15 : 0.62) && along < reach) {
    if (hash(vec2(floor(along * 300.0), k + floor(age * 14.0))) > 0.3 + 0.5 * life) v = max(v, willow ? 0.75 : tint * (0.75 + 0.25 * along / reach));
  }
  if (life > 0.5) {
    vec2 g = (d - dir * reach) * 140.0;
    if (length(g) < 4.0 && hash(floor(g) + vec2(k, floor(age * 18.0))) > 0.9) v = max(v, 1.0);
  }
  return v;
}
float rocket(vec2 p, vec2 at, float a, float t, float seed) {
  vec2 rk = vec2(at.x + 0.01 * sin(a * 12.0 + seed), -0.36 + (at.y + 0.36) * a);
  if (length(p - rk) < 0.004) return 0.9;
  if (abs(p.x - rk.x) < 0.0025 && p.y < rk.y && p.y > rk.y - 0.08 && hash(floor(p * 260.0) + floor(t * 20.0)) > 0.4) return 0.75 * (1.0 - (rk.y - p.y) / 0.08);
  return 0.0;
}
float engine(vec2 p, float t) {
  float v = 0.07 + 0.2 * exp(-(p.y + 0.5) * 2.2) + 0.04 * noise(p * 4.0);
  float flash = 0.0;
  float fx = 0.0;
  for (int k = 0; k < 2; k++) {
    float fk = float(k);
    float per = 15.0 + 8.0 * fk;
    float ph = t / per + fk * 0.43;
    float cyc = floor(ph);
    float age = fract(ph) * per - 0.8;
    if (hash(vec2(cyc, fk + 23.0)) < 0.3) continue;
    vec2 at = vec2((hash(vec2(cyc, fk)) - 0.5) * 1.3, 0.08 + 0.22 * hash(vec2(cyc, fk + 5.0)));
    float kind = floor(hash(vec2(cyc, fk + 11.0)) * 3.0);
    float tint = hash(vec2(cyc, fk + 13.0)) < 0.5 ? 0.75 : (hash(vec2(cyc, fk + 17.0)) < 0.5 ? 0.5 : 1.0);
    if (age < 0.0) fx = max(fx, rocket(p, at, (age + 0.8) / 0.8, t, fk));
    else {
      fx = max(fx, shell(p, at, age, 0.6 + 0.5 * hash(vec2(cyc, 9.0 + fk)), kind > 1.5 ? 36.0 : 22.0, kind, tint, cyc + fk));
      flash = max(flash, 1.0 - age / 0.35);
    }
  }
  if (N_SEND > 0.0) {
    float a = (1.0 - N_SEND) * 1.5;
    vec2 at = vec2(L_TOOLX * 0.2, 0.22);
    if (a < 0.6) fx = max(fx, rocket(p, at, a / 0.6, t, 3.0));
    else {
      fx = max(fx, shell(p, at, a - 0.6, 1.05, 30.0, 0.0, 1.0, 51.0));
      flash = max(flash, 1.0 - (a - 0.6) / 0.35);
    }
    vec2 at2 = vec2(at.x + 0.32, 0.12);
    float a2 = a - 0.35;
    if (a2 > 0.0 && a2 < 0.6) fx = max(fx, rocket(p, at2, a2 / 0.6, t, 4.0));
    if (a2 >= 0.6) fx = max(fx, shell(p, at2, a2 - 0.6, 0.6, 22.0, 1.0, 0.75, 53.0));
  }
  if (N_TOOL > 0.0) fx = max(fx, shell(p, vec2(L_TOOLX * 0.5, 0.2), (1.0 - N_TOOL) * 1.3, 0.4, 28.0, 2.0, 0.5, 61.0));
  if (N_DONE > 0.0) {
    float a = (1.0 - N_DONE) * 2.6;
    for (int k = 0; k < 3; k++) {
      float fk = float(k);
      fx = max(fx, shell(p, vec2(-L_TOOLX * 0.3 + (fk - 1.0) * 0.42, 0.16 + 0.06 * fk), a - 0.18 * fk, 1.1 - 0.15 * fk, 32.0, fk == 1.0 ? 2.0 : 1.0, 0.75, 71.0 + fk));
    }
    flash = max(flash, 1.0 - a / 0.4);
  }
  v += 0.08 * clamp(flash, 0.0, 1.0);
  v = max(v + 0.6 * stars(p, 34.0, t, 2.0, 0.25) * (1.0 - step(0.01, fx)), fx);
  float col = floor(p.x * 14.0 + 40.0);
  float roof = -0.36 + 0.09 * hash(vec2(col, 4.0)) + (hash(vec2(col, 9.0)) > 0.7 ? 0.06 : 0.0);
  if (p.y < roof) {
    v = 0.03 + 0.05 * clamp(flash, 0.0, 1.0);
    if (hash(floor(p * 70.0)) > 0.92) v = 0.6;
    if (p.y > roof - 0.004) v = max(v, 0.25 + 0.5 * clamp(flash, 0.0, 1.0));
  }
  if (p.y < -0.36) v = 0.02;
  return clamp(v, 0.0, 1.0);
}`,
  cabin: `
#define SNOW_V 0.3
float pine(vec2 p, float base, float n, float seed) {
  float cell = floor(p.x * n);
  float cx = (cell + 0.5) / n + (hash(vec2(cell, seed)) - 0.5) * 0.4 / n;
  float ht = 0.07 + 0.1 * hash(vec2(cell, seed + 2.0));
  if (p.y < base || p.y > base + ht) return -1.0;
  float w = (base + ht - p.y) * 0.36;
  float dx = abs(p.x - cx);
  if (dx > w) return -1.0;
  return fract((p.y - base) / ht * 5.0) < 0.14 && dx > w * 0.35 ? 1.0 : 0.0;
}
float engine(vec2 p, float t) {
  float v = 0.04 + 0.05 * noise(vec2(p.x * 3.0, p.y * 4.0)) + 0.06 * smoothstep(0.1, 0.5, p.y);
  float ridgeLine = -0.03 + 0.12 * ridge(p.x * 1.2 + 3.0, 3.0);
  if (p.y < ridgeLine) v = 0.22 + 0.04 * noise(p * 20.0);
  float ground = -0.2 + 0.025 * sin(p.x * 3.0);
  if (p.y < ground) v = 0.06 + 0.04 * noise(p * 12.0);
  for (int k = 0; k < 2; k++) {
    float fk = float(k);
    float tree = pine(p, mix(-0.08, -0.21, fk), mix(6.0, 9.0, fk), mix(2.0, 7.0, fk));
    if (tree >= 0.0) {
      v = tree > 0.5 ? 0.08 : mix(0.55, 0.85, fk);
      if (N_SEND > 0.05 && noise(vec2(p.x * 45.0, p.y * 45.0 - t * 5.0)) > 1.0 - 0.3 * N_SEND) v = 0.04;
    }
  }
  float cx = 0.38;
  float cb = -0.205;
  float hw = 0.1;
  float ax = abs(p.x - cx);
  if (ax < hw && p.y > cb && p.y < cb + 0.085) {
    v = 0.86;
    if (abs(p.x - cx + 0.035) < 0.02 && p.y > cb + 0.03 && p.y < cb + 0.06) {
      float lit = clamp(N_THINK * 1.2 + 0.1, 0.0, 1.0) * (N_TOOL > 0.2 ? 0.55 + 0.45 * sin(t * 40.0) : 1.0);
      v = lit > 0.4 ? 0.02 : 0.55;
    }
    if (abs(p.x - cx - 0.045) < 0.016 && p.y < cb + 0.055) v = 0.7;
  }
  float roof = cb + 0.085 + (hw + 0.02 - ax) * 0.55;
  if (ax < hw + 0.02 && p.y >= cb + 0.085 && p.y < roof) v = p.y > roof - 0.013 ? 0.03 : 0.72;
  if (p.x > cx + 0.04 && p.x < cx + 0.065 && p.y > cb + 0.1 && p.y < cb + 0.17) v = 0.85;
  if (N_DONE > 0.03 && p.y > cb + 0.17) {
    float sy = p.y - (cb + 0.17);
    float sx = p.x - (cx + 0.052) - 0.035 * sin(sy * 16.0 - t * 2.0) * min(1.0, sy * 6.0);
    if (abs(sx) < 0.01 + sy * 0.08 && sy < 0.32 * N_DONE + 0.04 && noise(vec2(p.x * 26.0, p.y * 26.0 - t * 2.5)) > 0.35) v = max(v, 0.5 * N_DONE);
  }
  return clamp(v, 0.0, 1.0);
}`,
  svg: `
float engine(vec2 p, float t) {
  vec2 uv = gl_FragCoord.xy / u_res;
  vec3 c = texture2D(u_tex, uv).rgb;
  return dot(c, vec3(0.2126, 0.7152, 0.0722));
}`
}

const FIELD = `
#ifndef SNOW_V
#define SNOW_V 0.9
#endif

#ifndef RAIN_V
#define RAIN_V 0.5
#endif

float rainfall(vec2 p, float t, float heavy) {
  float slant = 0.18 + 0.25 * u_weather.z + 0.6 * L_GUST;
  float rx = p.x + p.y * slant;
  float v = 0.0;
  for (int i = 0; i < 2; i++) {
    float fl = float(i);
    float gx = rx * mix(44.0, 72.0, fl);
    float ix = floor(gx);
    float r = hash(vec2(ix, fl * 9.0 + 1.0));
    float yy = fract(p.y * mix(1.7, 2.4, fl) + t * mix(1.4, 2.1, fl) + r * 7.0);
    float len = 0.1 + 0.12 * hash(vec2(ix, 5.0));
    float on = step(r, 0.3 * heavy) * step(abs(fract(gx) - 0.5), mix(0.07, 0.05, fl)) * step(yy, len);
    v = max(v, on * mix(1.0, 0.7, fl) * (1.0 - yy / len * 0.6));
  }
  return v;
}

float snowfall(vec2 p, float t, float dens) {
  float w = W_DRIFT + 1.6 * G_DRIFT;
  float a = flakeLayer(p, t, 26.0, 0.1, w * 1.4, dens * 0.35, 5.0, 1.0);
  float b = flakeLayer(p, t, 44.0, 0.06, w, dens * 0.35, 0.0, 0.9) * 0.85;
  float c = flakeLayer(p, t, 70.0, 0.035, w * 0.6, dens * 0.25, 11.0, 0.75) * 0.6;
  return max(a, max(b, c));
}

float weatherLayer(float v, vec2 p, float t) {
#ifdef NO_WEATHER_LAYER
  return v;
#endif
  float k = u_weather.x;
  if (k < 0.5) return v;
  if (k < 1.5) return max(v, SNOW_V * snowfall(p, t, u_weather.y));
  v = max(v, RAIN_V * rainfall(p, t, k > 2.5 ? 1.7 : 1.0));
  return k > 2.5 ? v + 0.38 * L_FLASH : v;
}

vec2 reactWarp(float id, float s, vec2 p, float t) {
  if (s < 0.001) return p;
  if (abs(id - 1.0) < 0.5) return p - vec2(s * 0.05 * (0.4 + noise(p * 3.0 + t)), 0.0);
  if (abs(id - 3.0) < 0.5) {
    vec2 d = p - vec2(0.0, -0.5);
    float r = length(d) + 0.0001;
    return p + d / r * sin(r * 40.0 - (1.0 - s) * 30.0) * 0.006 * s;
  }
  if (abs(id - 8.0) < 0.5) return p * (1.0 - 0.025 * s * (0.5 + 0.5 * sin(t * 1.6)));
  return p;
}

float reactLight(float id, float s, vec2 p, float v, float t) {
  if (s < 0.001) return v;
  if (abs(id - 2.0) < 0.5) return v * (1.0 + 0.25 * s);
  if (abs(id - 4.0) < 0.5) return v + s * 0.35 * exp(-length(p - vec2(0.0, 0.3)) * 4.0);
  if (abs(id - 5.0) < 0.5) return v + s * 0.35 * exp(-pow((p.x + p.y * 0.4 + 1.2 - (1.0 - s) * 2.6) * 14.0, 2.0));
  if (abs(id - 6.0) < 0.5) return max(v, step(0.985, hash(floor(p * 90.0) + floor(t * 12.0))) * s);
  if (abs(id - 7.0) < 0.5) return v + 0.2 * s * (1.0 - v);
  if (abs(id - 9.0) < 0.5) return v * (1.0 - 0.12 * s * noise(vec2(t * 9.0, 0.0)));
  if (abs(id - 10.0) < 0.5) return v + s * 0.25 * exp(-pow((p.y + 0.5 - (1.0 - s) * 1.2) * 12.0, 2.0));
  return v;
}

// One click ring: x, y and z = age in seconds. Returns the wave at p; dir is the outward direction.
float clickRing(vec2 p, vec3 c, out vec2 dir) {
  vec2 d = p - c.xy;
  float r = length(d) + 0.0001;
  dir = d / r;
  float life = clamp(1.0 - c.z / ${CLICK_LIFE.toFixed(1)}, 0.0, 1.0);
  float x = (r - c.z * 0.3) * 20.0;
  return exp(-x * x) * sin(x * 3.0) * life * life / (1.0 + r * 4.0);
}

// The pointer reaction. Every mode only moves where the scene is sampled (p) and nudges its value
// by a bounded amount; the caller clamps the value to 0..1 before the intensity, so no mode can
// make any pixel brighter than the scene's own brightest colour. Strength z fades to zero when the
// pointer rests, and click rings die on their own clock, so a still cursor changes nothing.
void interact(inout vec2 p, inout float lift) {
  if (u_pmode < -0.5) return;
  vec2 d = p - u_pointer.xy;
  float r2 = dot(d, d);
  float s = u_pointer.z;
  if (u_pmode < 0.5) {
    float pull = exp(-r2 * 16.0) * s;
    p -= d * pull * 0.32;
    lift += pull * 0.05;
  } else if (u_pmode < 1.5) {
    float r = sqrt(r2);
    float wake = sin(r * 46.0 - u_time * 5.0) * exp(-r * 4.5) * s;
    p += d / (r + 0.0001) * wake * 0.02;
    lift += wake * 0.14;
    vec2 k;
    float a = clickRing(p, u_click0, k); p += k * a * 0.03; lift += a * 0.2;
    a = clickRing(p, u_click1, k); p += k * a * 0.03; lift += a * 0.2;
    a = clickRing(p, u_click2, k); p += k * a * 0.03; lift += a * 0.2;
    a = clickRing(p, u_click3, k); p += k * a * 0.03; lift += a * 0.2;
  } else if (u_pmode < 2.5) {
    float g = exp(-r2 * 9.0) * s;
    float ang = g * 1.3;
    float cs = cos(ang);
    float sn = sin(ang);
    p += mat2(cs, sn, -sn, cs) * d * (1.0 + g * 0.6) - d;
    lift -= exp(-r2 * 55.0) * s * 0.3;
  } else if (u_pmode < 3.5) {
    float r = sqrt(r2);
    float push = exp(-r2 * 9.0) * s;
    p -= d / (r + 0.05) * push * 0.17;
    float cell = hash(floor(p * 70.0) + floor(u_time * 6.0));
    lift += (cell - 0.5) * push * 0.2;
    vec2 k;
    float a = clickRing(p, u_click0, k); p -= k * a * 0.08;
    a = clickRing(p, u_click1, k); p -= k * a * 0.08;
    a = clickRing(p, u_click2, k); p -= k * a * 0.08;
    a = clickRing(p, u_click3, k); p -= k * a * 0.08;
  } else {
    float g = exp(-r2 * 3.2) * s;
    float gust = 0.55 + 0.9 * noise(p * 4.0 + u_pvel * 0.3 + u_time * 0.6);
    float swirl = (noise(p * 7.0 - u_time * 0.4) - 0.5) * 2.0;
    p -= (u_pvel + vec2(-u_pvel.y, u_pvel.x) * swirl * 0.5) * g * gust * 0.11;
  }
}

float field(vec2 sp) {
  vec2 p = (sp - 0.5 * u_res) / u_res.y;
  float lift = 0.0;
  interact(p, lift);
  p /= u_scale;
  float t = u_time + u_seed * 7.31;
  vec2 q = reactWarp(u_react.x, L_SEND, p, t);
  q = reactWarp(u_react.y, L_THINK, q, t);
  q = reactWarp(u_react.z, L_TOOL, q, t);
  q = reactWarp(u_react.w, L_DONE, q, t);
  float v = engine(q, t);
  v = reactLight(u_react.x, L_SEND, p, v, t);
  v = reactLight(u_react.y, L_THINK, p, v, t);
  v = reactLight(u_react.z, L_TOOL, p, v, t);
  v = reactLight(u_react.w, L_DONE, p, v, t);
  v = clamp(weatherLayer(v, p, t) + lift, 0.0, 1.0);
  return (u_invert > 0.5 ? 1.0 - v : v) * u_intensity;
}
`

const FINISH_MAIN = {
  none: `
void main() { gl_FragColor = vec4(ramp(field(gl_FragCoord.xy)), 1.0); }`,
  grain: `
void main() {
  vec2 fc = gl_FragCoord.xy;
  float g = hash(fc + floor(u_time * 8.0) * 17.0) - 0.5;
  gl_FragColor = vec4(ramp(field(fc)) + g * 0.07, 1.0);
}`,
  pixel: `
void main() { gl_FragColor = vec4(ramp(field(gl_FragCoord.xy)), 1.0); }`,
  dither: `
void main() {
  vec2 fc = gl_FragCoord.xy;
  float t = field(fc);
  float levels = max(u_levels, 2.0);
  float th = u_pattern < 0.5 ? bayer4(fc) : (u_pattern < 1.5 ? bayer8(fc) : (u_pattern < 2.5 ? ign(fc) : bayer2s(fc)));
  float q = floor(t * (levels - 1.0) + th);
  gl_FragColor = vec4(ramp(q / (levels - 1.0)), 1.0);
}`,
  scanlines: `
void main() {
  vec2 fc = gl_FragCoord.xy;
  float s = sin(fc.y * 3.14159 / u_cell);
  gl_FragColor = vec4(ramp(field(fc)) * (0.8 + 0.2 * s * s), 1.0);
}`,
  halftone: `
void main() {
  vec2 fc = gl_FragCoord.xy;
  mat2 rot = mat2(0.7071, 0.7071, -0.7071, 0.7071);
  mat2 back = mat2(0.7071, -0.7071, 0.7071, 0.7071);
  vec2 rp = rot * fc;
  vec2 cid = floor(rp / u_cell);
  vec2 local = rp - (cid + 0.5) * u_cell;
  float t = field(back * ((cid + 0.5) * u_cell));
  float level = smoothstep(0.12, 0.95, t / max(u_intensity, 0.001));
  float r = sqrt(level) * u_cell * 0.7;
  float m = 1.0 - smoothstep(r - 0.7, r + 0.7, length(local));
  gl_FragColor = vec4(mix(u_c0, ramp(mix(0.35, 1.0, level)), m), 1.0);
}`,
  braille: `
void main() {
  vec2 fc = gl_FragCoord.xy;
  vec2 cs = vec2(u_cell * 0.6, u_cell);
  vec2 cid = floor(fc / cs);
  vec2 local = (fc - cid * cs) / cs;
  vec2 sub = floor(local * vec2(2.0, 4.0));
  vec2 dotPx = (fract(local * vec2(2.0, 4.0)) - 0.5) * vec2(cs.x * 0.5, cs.y * 0.25);
  float t = field(cid * cs + (sub + 0.5) / vec2(2.0, 4.0) * cs);
  float level = t / max(u_intensity, 0.001);
  float on = step(bayer8(vec2(sub.x + cid.x * 2.0, sub.y + cid.y * 4.0)) * 0.92 + 0.04, level);
  float radius = 0.34 * min(cs.x * 0.5, cs.y * 0.25);
  float m = on * (1.0 - smoothstep(radius - 0.6, radius + 0.6, length(dotPx)));
  gl_FragColor = vec4(mix(u_c0, ramp(mix(0.45, 1.0, t)), m), 1.0);
}`,
  crt: `
void main() {
  vec2 fc = gl_FragCoord.xy;
  vec2 cc = fc / u_res - 0.5;
  vec2 bent = (cc * (1.0 + 0.05 * dot(cc, cc)) + 0.5) * u_res;
  float split = 1.4;
  vec3 col = vec3(ramp(field(bent + vec2(split, 0.0))).r, ramp(field(bent)).g, ramp(field(bent - vec2(split, 0.0))).b);
  float s = sin(fc.y * 3.14159 / u_cell);
  float m = mod(fc.x, 3.0);
  vec3 mask = vec3(m < 1.0 ? 1.0 : 0.84, m >= 1.0 && m < 2.0 ? 1.0 : 0.84, m >= 2.0 ? 1.0 : 0.84);
  float vignette = 1.0 - 0.35 * smoothstep(0.35, 0.75, length(cc));
  gl_FragColor = vec4(col * (0.78 + 0.22 * s * s) * mask * vignette, 1.0);
}`,
  glitch: `
void main() {
  vec2 fc = gl_FragCoord.xy;
  float cycle = floor(u_time / 5.0);
  float phase = fract(u_time / 5.0);
  float active = step(0.46, phase) * step(phase, 0.58);
  float band = floor(fc.y / (u_res.y / (7.0 + 9.0 * hash(vec2(cycle, 2.0)))));
  float hit = active * step(0.62, hash(vec2(band, cycle)));
  float shift = (hash(vec2(band, cycle + 4.0)) - 0.5) * u_res.x * 0.06 * hit;
  vec2 at = fc + vec2(shift, 0.0);
  float split = 3.0 * hit;
  vec3 col = hit > 0.5
    ? vec3(ramp(field(at + vec2(split, 0.0))).r, ramp(field(at)).g, ramp(field(at - vec2(split, 0.0))).b)
    : ramp(field(at));
  float blocks = active * step(0.97, hash(floor(fc / 8.0) + cycle));
  gl_FragColor = vec4(mix(col, ramp(1.0 - field(at)), blocks), 1.0);
}`,
  ascii: `
void main() {
  vec2 fc = gl_FragCoord.xy;
  vec2 cs = vec2(u_cell * 0.62, u_cell);
  vec2 cid = floor(fc / cs);
  vec2 local = (fc - cid * cs) / cs;
  float t = field((cid + 0.5) * cs);
  float level = clamp(t / max(u_intensity, 0.001), 0.0, 0.999);
  float g = floor(level * u_glyphCount);
  float m = texture2D(u_glyphs, vec2((g + local.x) / u_glyphCount, 1.0 - local.y)).a;
  gl_FragColor = vec4(mix(u_c0, ramp(mix(0.45, 1.0, t)), m), 1.0);
}`
}

export function fragmentSource(engine, finish) {
  const e = ENGINE_SRC[engine] ? engine : 'nebula'
  const f = FINISH_MAIN[finish] ? finish : 'none'
  return COMMON + ENGINE_SRC[e] + FIELD + FINISH_MAIN[f]
}

// How the canvas is sized for a finish: 'pixel' scales the backing store down by the cell and lets
// the browser upscale it crisply; 'cell' keeps one canvas pixel per CSS pixel because the finish
// draws sub-cell detail; 'smooth' renders below CSS size and upscales softly (the field is soft).
export function finishSizing(finish) {
  if (finish === 'dither' || finish === 'pixel') return 'pixel'
  if (['halftone', 'ascii', 'braille', 'scanlines', 'crt'].includes(finish)) return 'cell'
  return 'smooth'
}
