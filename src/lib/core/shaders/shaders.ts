/**
 * The whole orb is one fragment shader drawn on a full-canvas quad:
 * a fake glass sphere, folded "silk" ribbons inside it, and the glow or
 * shadow it casts on the ground. Output is premultiplied alpha so the
 * canvas sits on any background.
 */

export const vertexShader: string = /* glsl */ `
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`

export const fragmentShader: string = /* glsl */ `
precision highp float;

varying vec2 vUv;

uniform float uPad;        // canvas half-extent, in sphere radii
uniform float uPx;         // one device pixel, in sphere radii
uniform float uTime;       // seconds, only for dithering
uniform float uFlow;       // accumulated flow time (speed already applied)
uniform float uSpin;       // accumulated swirl angle
uniform float uTwist;      // how much the swirl spirals toward the centre
uniform float uWarp;       // domain-warp amount
uniform float uIntensity;  // ribbon brightness
uniform float uSpread;     // how much of the sphere the ribbons fill
uniform float uRing;       // 0..1: ink gathered into a tilted ring (thinking)
uniform float uFill;       // 0..1: broad bands filling the whole sphere (speaking)
uniform float uLevel;      // smoothed voice level, 0..1
uniform float uScale;      // sphere scale (breathing / voice pulse)
uniform float uTheme;      // 0 = dark, 1 = light
uniform float uShadow;     // ground glow / shadow strength
uniform vec3 uColorA;      // primary
uniform vec3 uColorB;      // secondary
uniform vec3 uColorC;      // highlight
uniform vec4 uVortex;      // stir under the pointer: xy = centre (sphere coords), z = ink amount 0..1, w = winding in radians
uniform float uWobble;     // how much the glass outline wobbles
uniform vec4 uRipples[3];  // water rings from taps: xy = where (sphere coords), z = seconds since, w = strength 0..1
uniform vec4 uShape;       // silhouette weights: x = blob, y = squircle, z = pill, w = pyramid (all 0 = sphere)
uniform float uWaveLength; // spacing of the water rings: 1 = default, higher = fewer, broader rings
uniform vec3 uSquash;      // the body giving under a tap: xy = stretch axis (unit), z = amount

// ---------------------------------------------------------------------------
// Simplex 3D noise. Ian McEwan, Stefan Gustavson (Ashima Arts), MIT license.
// ---------------------------------------------------------------------------
vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }
vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

float snoise(vec3 v) {
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);

  vec3 i = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);

  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);

  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;

  i = mod289(i);
  vec4 p = permute(permute(permute(
    i.z + vec4(0.0, i1.z, i2.z, 1.0))
    + i.y + vec4(0.0, i1.y, i2.y, 1.0))
    + i.x + vec4(0.0, i1.x, i2.x, 1.0));

  float n_ = 0.142857142857;
  vec3 ns = n_ * D.wyz - D.xzx;

  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);

  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);

  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);

  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);

  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));

  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;

  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);

  vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
  p0 *= norm.x;
  p1 *= norm.y;
  p2 *= norm.z;
  p3 *= norm.w;

  vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}

// ---------------------------------------------------------------------------

vec2 rot(vec2 v, float a) {
  float c = cos(a);
  float s = sin(a);
  return vec2(c * v.x - s * v.y, s * v.x + c * v.y);
}

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float gauss(vec2 d, vec2 sigma) {
  d /= sigma;
  return exp(-dot(d, d));
}

// One sheet of folded silk: a stretched, warped noise field cut by a
// sawtooth, so every band has one crisp crease and one long soft falloff.
float sheet(vec2 s, float seed, float angle, float bands, float soft, float gating) {
  vec2 q = rot(s, angle);
  q.x *= 0.42;

  float w = snoise(vec3(q * 1.1, uFlow * 0.21 + seed));
  float n = w * 0.7 + 0.3 * snoise(vec3(q * 2.1 + w * uWarp * 0.5, uFlow * 0.33 + seed * 1.7));

  float x = n * bands + uFlow * 0.07 + seed * 0.37;
  float f = fract(x);
  float e = clamp(fwidth(x) * 2.0, 0.0, 0.3) + soft;
  float crease = 1.0 - smoothstep(1.0 - e, 1.0, f);
  float body = pow(f, 2.0);

  // Sheets come and go instead of tiling the whole sphere.
  float gate = smoothstep(-0.7, 0.3, snoise(vec3(rot(s, angle * 0.5) * 0.9, uFlow * 0.13 + seed * 2.3)));

  return body * crease * mix(1.0, gate, gating);
}

// A tap drops a stone in the water: a sharp front runs outward and leaves a
// train of fine rings behind it that widens as it ages. u is the distance
// ahead of the front. x = height, y = slope along the travel direction.
// uWaveLength stretches everything together, so longer waves keep the same
// number of rings in the train, just spaced further apart.
const float RIPPLE_SPEED = 1.5;

float rippleFreq() { return 36.0 / uWaveLength; }

vec2 rippleWave(float u, float age) {
  float freq = rippleFreq();
  float w2 = u > 0.0 ? 0.004 * uWaveLength * uWaveLength : (0.2 + 0.25 * age) * uWaveLength;
  float g = exp(-u * u / w2);
  float c = cos(u * freq);
  return vec2(g * c, g * (-2.0 * u / w2 * c - freq * sin(u * freq)));
}

// The shell around the water is jelly: the same tap sends one thick, slow
// swell through it. x = height, y = slope.
const float SWELL_SPEED = 1.7;

vec2 swellWave(float u) {
  float g = exp(-u * u / 0.17);
  float c = cos(u * 5.5);
  return vec2(g * c, g * (-u / 0.085 * c - 5.5 * sin(u * 5.5)));
}

// ---------------------------------------------------------------------------
// Silhouette. shapeR is 0 at the centre and 1 on the outline, for a blend of
// a circle, a living blob, a squircle, a pill and a pyramid, so every glass
// effect that reads the radius follows whatever shape the orb has, and
// shapes can morph.
// ---------------------------------------------------------------------------
const float PILL_HALF = 0.42;     // half-length of the pill's straight part
const float PILL_RADIUS = 0.58;   // its end-cap radius (PILL_HALF + PILL_RADIUS = 1)

// The pyramid is seen corner-on, so its outline is a triangle with softened
// corners: apex on top, base along the bottom. PYR_R is the circumradius, and
// the triangle is shifted down so it sits centred in the frame.
const float PYR_R = 1.2;
const float PYR_SHIFT = 0.3;

float pyramidR(vec2 q) {
  q.y += PYR_SHIFT;
  float d = PYR_R * 0.5;                  // centre to each edge
  float g0 = -q.y / d;                    // base
  float g1 = dot(q, vec2(0.8660254, 0.5)) / d;
  float g2 = dot(q, vec2(-0.8660254, 0.5)) / d;
  // A smooth maximum of the three edges rounds the corners off.
  const float k = 0.07;
  return k * log(exp(g0 / k) + exp(g1 / k) + exp(g2 / k)) - k * log(3.0) * 0.35;
}

float shapeR(vec2 q) {
  float circ = length(q);
  vec2 aq = abs(q);
  float a = atan(q.y, q.x + 1e-6);
  float lobes = 0.065 * sin(3.0 * a + uTime * 0.9)
              + 0.045 * sin(5.0 * a - uTime * 1.3 + 1.7)
              + 0.035 * sin(2.0 * a + uTime * 0.6 + 4.0);
  float blob = circ / (1.0 + lobes * (1.0 + 1.6 * uLevel));
  float squircle = pow(max(pow(aq.x, 4.0) + pow(aq.y, 4.0), 1e-8), 0.25) / 0.9;
  float pill = length(vec2(max(aq.x - PILL_HALF, 0.0), aq.y)) / PILL_RADIUS;
  float sphereW = 1.0 - uShape.x - uShape.y - uShape.z - uShape.w;
  return circ * sphereW + blob * uShape.x + squircle * uShape.y + pill * uShape.z + (uShape.w > 0.001 ? pyramidR(q) * uShape.w : 0.0);
}

// Outward direction of the outline nearest q, and how fast shapeR grows there.
vec3 shapeGrad(vec2 q) {
  const float e = 0.002;
  vec2 g = vec2(shapeR(q + vec2(e, 0.0)) - shapeR(q - vec2(e, 0.0)),
                shapeR(q + vec2(0.0, e)) - shapeR(q - vec2(0.0, e))) / (2.0 * e);
  float gl = length(g);
  return vec3(g / max(gl, 1e-5), gl);
}

// A point inside the shape, carried onto a unit sphere, for effects that
// travel over a curved surface (the water rings).
vec3 toSurface(vec2 q) {
  float rq = min(shapeR(q), 0.999);
  vec2 v = q / max(length(q), 1e-5) * rq;
  return vec3(v, sqrt(max(1.0 - rq * rq, 0.0)));
}

void main() {
  vec2 p = (vUv - 0.5) * 2.0 * uPad;   // sphere is the unit circle
  // The outline is never a perfect circle: it wobbles like a drop of liquid.
  float pa = atan(p.y, p.x);
  float wobble = 1.0 + uWobble * (0.6 * sin(pa * 2.0 + uTime * 1.3) + 0.4 * sin(pa * 3.0 - uTime * 1.9));

  // Jelly bounce: under a tap the body stretches one way and thins the other.
  float along = dot(p, uSquash.xy);
  vec2 pq = uSquash.xy * along / (1.0 + uSquash.z) + (p - uSquash.xy * along) / (1.0 - uSquash.z);

  // The jelly shell bulges where the swell reaches the rim.
  vec2 pdir = pq / max(length(pq), 1e-4);
  float rimBulge = 0.0;
  for (int i = 0; i < 3; i++) {
    vec4 rp = uRipples[i];
    if (rp.w > 0.001) {
      // Distance is measured along the glass, from the tap round to the rim.
      rimBulge += 0.055 * rp.w * swellWave(acos(clamp(dot(pdir, rp.xy), -1.0, 1.0)) - rp.z * SWELL_SPEED).x;
    }
  }

  vec2 ps = pq / (uScale * wobble * (1.0 + rimBulge));   // sphere-local coords
  float r = shapeR(ps);
  vec3 sg = shapeGrad(ps);

  // The rings travel over the surface of the sphere, not across the picture.
  // Every distance is an arc along the glass from where it was tapped, so the
  // rings foreshorten into ellipses toward the limb and wrap out of sight
  // round the back. Each one bends the ink like a lens and tilts the surface
  // it passes, which is what catches the light.
  vec3 sp = toSurface(ps);   // this pixel, on the sphere
  vec2 pin = ps;
  vec3 jTilt = vec3(0.0);
  float jHeight = 0.0;
  for (int i = 0; i < 3; i++) {
    vec4 rp = uRipples[i];
    if (rp.w > 0.001) {
      vec3 tap = toSurface(rp.xy);
      float cd = clamp(dot(sp, tap), -1.0, 1.0);
      float arc = acos(cd);
      vec3 away = sp * cd - tap;            // along the surface, away from the tap
      away /= max(length(away), 1e-4);
      vec2 jw = rippleWave(arc - rp.z * RIPPLE_SPEED, rp.z) * rp.w * smoothstep(0.0, 0.04, arc);
      pin -= away.xy * jw.x * 0.022 * uWaveLength;
      // The swell in the shell carries the water along with it.
      pin -= away.xy * swellWave(arc - rp.z * SWELL_SPEED).x * rp.w * smoothstep(0.0, 0.08, arc) * 0.06;
      jTilt += away * jw.y / rippleFreq();
      jHeight += jw.x;
    }
  }
  vec3 keyLight = normalize(vec3(-0.55, 0.53, 0.65));
  vec3 halfway = normalize(keyLight + vec3(0.0, 0.0, 1.0));
  vec3 rippled = normalize(sp - jTilt * 0.9);
  float jLit = dot(rippled, keyLight) - dot(sp, keyLight);
  float jGlint = pow(max(dot(rippled, halfway), 0.0), 36.0) - pow(max(dot(sp, halfway), 0.0), 36.0);
  float jEdge = 1.0 - smoothstep(0.93, 1.0, r);
  float jSpec = (max(jLit, 0.0) * 0.9 + max(jGlint, 0.0) * 0.9 + pow(max(jHeight, 0.0), 2.0) * 0.3) * jEdge;
  float jShade = (max(-jLit, 0.0) * 0.9 + pow(max(-jHeight, 0.0), 2.0) * 0.3) * jEdge;
  float aa = uPx * 1.5 / uScale * max(sg.z, 1.0);
  float mask = 1.0 - smoothstep(1.0 - aa, 1.0, r);

  vec2 L = normalize(vec2(-0.72, 0.69)); // key light, upper left
  vec2 pn = sg.xy;

  // The pyramid is glass with two faces toward us, split by a ridge running
  // from the apex to the base. Each face bends what is behind it its own way,
  // so the ink breaks at the ridge like it does through a prism.
  float pyr = uShape.w;
  float pyrSide = 0.0;
  float pyrRidge = 0.0;
  if (pyr > 0.001) {
    float ridgeX = ps.x + 0.06 * (ps.y + PYR_SHIFT);  // leans a touch, so it reads as turned
    pyrSide = smoothstep(-0.012, 0.012, ridgeX) * 2.0 - 1.0;   // -1 left face, +1 right face
    float aaR = uPx * 1.5 / uScale;
    pyrRidge = (1.0 - smoothstep(0.0, 0.012 + aaR, abs(ridgeX))) * (1.0 - smoothstep(0.82, 0.98, r)) * pyr;
    pin += vec2(-pyrSide * 0.09, 0.03) * pyr;
  }
  float facing = dot(pn, L);

  // ---- vortex under the pointer --------------------------------------------
  // Pressing the orb stirs it like ink in water. The view is rotated around
  // the press point, more the closer you are, so the ribbons wind into a
  // spiral and are drawn toward the eye of the whirl.
  vec2 vc = uVortex.xy;
  float vAmt = uVortex.z;
  vec2 pv = pin;
  float vInk = 0.0;
  float vSoft = 0.0;
  if (vAmt > 0.001) {
    vec2 dv = pin - vc;
    float vt = uFlow * 0.3;
    // Water never turns as a rigid disc: eddies push the whirl off-round.
    vec2 vn = vec2(snoise(vec3(dv * 1.7, vt)), snoise(vec3(dv * 1.7 + 5.2, vt * 0.9 + 3.1)));
    // The core tightens while you stir and spreads out as it dies down.
    float core = mix(0.62, 0.3, vAmt);
    float d0 = length(dv);
    dv += vAmt * 0.12 * vn * exp(-d0 * d0 / core);
    float vd = length(dv);
    float vFall = exp(-vd * vd / core);
    float turn = uVortex.w * vFall * (1.0 + 0.35 * vn.x);
    pv = vc + rot(dv, -turn) * (1.0 + 0.45 * vAmt * vFall);

    // Pigment gathered by the whirl, all of it soft-edged: a wash winding
    // around the eye, a few fine marbling threads, and a pale halo where
    // the ink is dissolving.
    float va = atan(dv.y, dv.x) + vd * 9.0 - turn - vt * 1.2;
    float wn = snoise(vec3(cos(va) * 0.8, sin(va) * 0.8, vd * 2.4 - vt * 0.8));
    float ph = va + wn * 1.3;
    float wash = pow(0.5 + 0.5 * cos(ph), 1.6) * exp(-pow((vd - 0.44 - 0.06 * vn.y) / 0.24, 2.0));
    float thread = (1.0 - smoothstep(0.0, 0.06, abs(fract(ph / 6.2831853 * 2.0 + 0.25) - 0.5)))
      * exp(-pow((vd - 0.5) / 0.32, 2.0));
    float eye = exp(-vd * vd / (0.045 * (1.0 + 0.5 * vn.y)));
    float halo = exp(-vd * vd / 0.35) * 0.25;
    vInk = vAmt * (wash * 0.75 + thread * 0.22 + eye * 0.8 + halo) * (1.0 - smoothstep(0.7, 1.0, r));
    // Near the whirl the crisp folds of the ribbons blur into washes.
    vSoft = vAmt * vFall * 0.3;
  }

  // ---- inside the glass ---------------------------------------------------
  float z = sqrt(max(1.0 - r * r, 0.0));
  vec2 s0 = pv / (1.0 + 0.45 * z);      // lens: magnify toward the centre
  // Speaking zooms into the silk, so fewer, broader bands cross the sphere.
  vec2 s = rot(s0 * mix(1.0, 0.72, uFill), uSpin + uTwist * (1.0 - smoothstep(0.0, 1.0, r)) * 2.4);

  vec2 wob = 0.10 * vec2(
    snoise(vec3(s * 1.1, uFlow * 0.17)),
    snoise(vec3(s * 1.1 + 7.0, uFlow * 0.15))
  );
  // While stirred, the ink leaves the rest of the sphere and crowds the whirl.
  // A pill is wide, so its ink cloud stretches out to fill it.
  float er = length((s - vc * 0.4 * vAmt) * vec2(mix(1.0, 0.6, uShape.z), 1.08) + wob);
  float spread = uSpread * (1.0 - 0.08 * vAmt);
  float env = 1.0 - smoothstep(spread * 0.35, spread, er);

  // Thinking gathers the ink into a ring lying flat, seen from a little
  // above: an ellipse, thicker toward the viewer, with lumps that travel
  // round it as it turns.
  float ringInk = 0.0;
  if (uRing > 0.001) {
    vec2 rq = rot(s0 + wob * 0.5, 0.10 * sin(uFlow * 0.23)) * vec2(1.0, 2.0 + 0.25 * sin(uFlow * 0.31));
    float ra = atan(rq.y, rq.x);
    float lumps = 0.3 * sin(ra * 2.0 - uSpin * 1.6) + 0.22 * snoise(vec3(cos(ra) * 1.2, sin(ra) * 1.2, uFlow * 0.4));
    float thick = 0.2 * (1.0 - 0.3 * sin(ra)) * (1.0 + lumps);
    float rd = (length(rq) - 0.56) / thick;
    ringInk = exp(-rd * rd);
    env = mix(env, ringInk, uRing);       // the ribbons only live inside the ring
    vSoft += 0.3 * uRing;                 // and their folds blur into its body
  }
  float ringSolid = ringInk * uRing * 0.9;

  // A brighter spine down the middle, where the sheets seem to hinge.
  float spine = 1.0 + 0.7 * (1.0 - uRing) * gauss(s + wob * 1.5, vec2(0.10, 0.55));

  // When speaking, the sheets stop coming and going and tile the sphere.
  float gateAmt = 1.0 - 0.6 * uFill;
  float l1 = sheet(s, 0.0, -0.55, 1.6, 0.04 + vSoft, 0.55 * gateAmt);
  float l2 = sheet(s * 1.15 + 0.07, 4.7, -0.2, 1.3, 0.14 + vSoft, 0.8 * gateAmt);
  float l3 = sheet(s * 0.85 - 0.05, 9.2, -0.95, 1.8, 0.28 + vSoft, 1.0 * gateAmt);
  l1 = l1 * env * spine + vInk + ringSolid;
  l2 *= env * spine;
  l3 *= env;

  float dens = (l1 + l2 * 0.8 + l3 * 0.6) * uIntensity;
  // The whirl's and the ring's own pigment stays deep: only the ribbons burn out to white.
  float hot = smoothstep(0.85, 1.7, dens - (vInk + ringSolid) * uIntensity);

  // A soft horizontal flare that rides the ribbons and blooms with the voice.
  vec2 fp = vec2(-0.14, 0.30) + 0.07 * vec2(sin(uFlow * 0.7), cos(uFlow * 0.53));
  float flare = gauss(ps - fp, vec2(0.26, 0.035)) * 0.8 + gauss(ps - fp - vec2(0.1, 0.0), vec2(0.07, 0.05));
  flare *= smoothstep(0.08, 0.55, dens) * (0.35 + 0.9 * uLevel) * uIntensity;

  // ---- ground: glow in dark, shadow in light ------------------------------
  // It sits just under the bottom of the shape, and spreads with a wide one.
  float bottom = 1.0 - 0.04 * uShape.y - (1.0 - PILL_RADIUS) * uShape.z - 0.1 * uShape.w;
  vec2 gp = (p - vec2(0.0, -bottom * uScale - 0.03)) / vec2(1.0 + 0.35 * uShape.z + 0.25 * uShape.w, 1.0);
  float core = gauss(gp, vec2(0.30, 0.045));
  float mid = gauss(gp, vec2(0.72, 0.10));
  float wide = gauss(gp, vec2(1.05, 0.20));
  float edgeFade = 1.0 - smoothstep(uPad - 0.4, uPad, max(abs(p.x), abs(p.y)));
  float lift = 0.75 + 0.6 * uLevel;

  // ======================= DARK ============================================
  vec3 dGround = (uColorA * (mid * 0.5 + wide * 0.16) + mix(uColorA, uColorC, 0.55) * core * 0.75)
    * uShadow * lift * edgeFade;

  vec3 dInk = (uColorA * l1 + mix(uColorA, uColorB, 0.7) * l2 * 0.8 + uColorB * l3 * 0.6) * uIntensity * 1.3;
  float dMax = max(dInk.r, max(dInk.g, dInk.b));
  dInk *= (1.0 - exp(-dMax * 1.35)) / max(dMax, 1e-4);   // hue-preserving soft clip
  dInk = mix(dInk, uColorC, hot * 0.55) + uColorC * flare;

  float litCrescent = smoothstep(0.988, 1.004, shapeR(ps + L * 0.045)) * smoothstep(-0.15, 0.55, facing);
  float farCrescent = smoothstep(0.990, 1.002, shapeR(ps - L * 0.028)) * smoothstep(0.0, 0.7, -facing);
  float ring = smoothstep(1.0 - 0.012, 1.0, r) * 0.10;
  float haze = pow(r, 4.5) * (0.22 * (1.0 - smoothstep(-1.0, 0.3, ps.y)) + 0.30 * smoothstep(0.0, 1.0, -facing));

  float dAlpha = mask * 0.94;
  vec3 dSphere = vec3(0.026, 0.028, 0.034) * dAlpha * (1.0 - 0.35 * pyr * max(pyrSide, 0.0));
  dSphere += mask * (
    dInk
    + uColorA * haze * (0.8 + 0.5 * uLevel)
    + uColorC * (litCrescent + ring)
    + mix(uColorA, uColorC, 0.6) * jSpec * 0.85
    + mix(uColorA, uColorC, 0.45) * farCrescent * 0.9
    + uColorC * pyrRidge * 0.55
    + uColorA * pyr * 0.07 * max(-pyrSide, 0.0) * (1.0 - r * 0.6)
    + mix(uColorA, uColorC, 0.55) * core * 0.5 * uShadow * lift
  );

  // Glow is additive in spirit, but carries just enough alpha to stay a
  // valid premultiplied colour on every compositor.
  vec3 dRgb = min(dSphere + dGround * (1.0 - dAlpha), 1.0);
  vec4 dark = vec4(dRgb, max(dAlpha, max(dRgb.r, max(dRgb.g, dRgb.b))));

  // ======================= LIGHT ===========================================
  float sh = (mid * 0.20 + wide * 0.09 + core * 0.10) * uShadow * edgeFade;
  vec4 lGround = vec4(mix(vec3(0.0), uColorA, 0.22) * sh, sh);

  float rimShade = smoothstep(0.5, 1.0, r);
  vec3 lBody = vec3(0.975);
  lBody -= 0.12 * pow(rimShade, 2.6);
  lBody -= 0.11 * smoothstep(0.95, 1.0, r) * (0.75 + 0.25 * (1.0 - smoothstep(-0.6, 0.6, facing)));
  lBody = mix(lBody, uColorA, 0.05 * pow(r, 3.0));
  // The face turned from the light is a shade darker.
  lBody -= 0.06 * pyr * max(pyrSide, 0.0);

  float lA = smoothstep(0.0, 0.85, dens) * 0.92;
  vec3 lInk = mix(mix(vec3(1.0), uColorA, 0.5), mix(uColorA, uColorB, 0.55), smoothstep(0.15, 1.15, dens));
  lInk = mix(lInk, vec3(1.0), clamp(hot * 0.35 + flare * 0.9, 0.0, 1.0));
  lBody = mix(lBody, lInk, lA);
  // On clear glass the troughs carry the rings: a faint tinted shadow.
  lBody = mix(lBody, vec3(1.0), clamp(jSpec * 0.95, 0.0, 1.0));
  lBody = mix(lBody, uColorA * 0.85, 0.16 * clamp(jShade, 0.0, 1.0)) * (1.0 - 0.2 * clamp(jShade, 0.0, 1.0));

  // glass thickness line + speculars
  float inner = (1.0 - smoothstep(0.0, 0.035, abs(r - 0.945))) * 0.55;
  float specA = (1.0 - smoothstep(0.0, 0.05, abs(shapeR(ps + L * 0.05) - 0.93))) * smoothstep(0.35, 0.9, facing);
  vec2 R = normalize(vec2(0.95, 0.25));
  float specB = (1.0 - smoothstep(0.0, 0.022, abs(shapeR(ps - R * 0.02) - 0.94))) * smoothstep(0.55, 0.95, dot(pn, R));
  lBody = mix(lBody, vec3(1.0), clamp(inner * 0.6 + specA + specB * 0.9 + pyrRidge * 0.8, 0.0, 1.0));

  float lAlpha = mask * mix(0.86, 0.97, rimShade);
  vec4 light = vec4(lBody * lAlpha + lGround.rgb * (1.0 - lAlpha), lAlpha + lGround.a * (1.0 - lAlpha));

  // ---- blend themes, dither away banding ----------------------------------
  vec4 col = mix(dark, light, uTheme);
  col.rgb += (hash12(gl_FragCoord.xy + fract(uTime) * 61.0) - 0.5) / 255.0 * step(0.001, col.a + col.r + col.g + col.b);
  gl_FragColor = max(col, 0.0);
}
`
