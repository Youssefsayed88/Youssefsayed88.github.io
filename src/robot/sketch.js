import * as THREE from 'three'

// The robot as a drawing on the page: an inked outline, pencil hatching where
// the form turns away from the light, and a line that never sits quite still.
//
// Two passes, because a drawing is made of edges and a mesh does not know
// where its edges are until it has been rendered:
//
//  1. The model is drawn into an off-screen target, not as colour but as what
//     the pen needs to know about each pixel: which way the surface faces, how
//     far away it is, and which of the three materials it belongs to.
//  2. One full-frame shader reads that and draws: a line wherever the
//     silhouette, the depth, the material or the surface direction jumps, and
//     hatching by how much light the surface would have caught.
//
// The colours are the page's own tokens (ink, paper, the red pencil), so the
// dark theme redraws the robot as a blueprint along with everything else.

// What a material is drawn as. The value is what pass 1 writes to alpha, so 0
// stays free to mean "nothing here".
export const KIND = { body: 1.0, plain: 0.66, dark: 0.33 }

// Depths written to the target, in units from the camera. Robot.js stands the
// camera 10 away from a 1.8-tall model, so this brackets it with room to spare
// and leaves an 8-bit channel about 60 steps across the body.
const DEPTH_RANGE = { near: 8, far: 12 }

// How many times a second the line is redrawn. A drawn line held on "threes"
// boils; one redrawn every frame only shimmers.
const BOIL_FPS = 8

const SURFACE_VERTEX = /* glsl */`
  #include <common>
  #include <skinning_pars_vertex>
  varying vec3 vViewNormal;
  varying float vViewDepth;
  void main() {
    #include <beginnormal_vertex>
    #include <skinbase_vertex>
    #include <skinnormal_vertex>
    #include <defaultnormal_vertex>
    #include <begin_vertex>
    #include <skinning_vertex>
    #include <project_vertex>
    vViewNormal = normalize(transformedNormal);
    vViewDepth = -mvPosition.z;
  }
`

const SURFACE_FRAGMENT = /* glsl */`
  uniform float uKind;
  uniform vec2 uDepthRange;
  varying vec3 vViewNormal;
  varying float vViewDepth;
  void main() {
    vec3 n = normalize(vViewNormal);
    float depth = clamp((vViewDepth - uDepthRange.x) / (uDepthRange.y - uDepthRange.x), 0.0, 1.0);
    gl_FragColor = vec4(n.xy * 0.5 + 0.5, depth, uKind);
  }
`

const DRAW_VERTEX = /* glsl */`
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`

// Everything here is measured in CSS pixels (`px`), so the drawing is the same
// weight on a 1x and a 2x screen.
const DRAW_FRAGMENT = /* glsl */`
  precision highp float;

  uniform sampler2D tSurface;
  uniform vec2 uTexel;      // one CSS pixel, in uv
  uniform float uRatio;     // device pixels per CSS pixel
  uniform float uSeed;      // changes each time the line is redrawn
  uniform vec3 uInk;
  uniform vec3 uPaper;
  uniform vec3 uPencil;
  varying vec2 vUv;

  const vec3 LIGHT = vec3(-0.42, 0.62, 0.66);   // upper-left front, like the old matcap's key

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
               mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
  }

  vec3 normalOf(vec4 s) {
    vec2 xy = s.rg * 2.0 - 1.0;
    return vec3(xy, sqrt(max(0.0, 1.0 - dot(xy, xy))));
  }
  float covered(vec4 s) { return step(0.16, s.a); }
  // Nothing there is as far away as it gets, so the silhouette is a depth edge too.
  float depthOf(vec4 s) { return mix(1.0, s.b, covered(s)); }

  // How much of a line belongs between two samples either side of this pixel.
  // x: a hard edge (silhouette, something in front of something else, a change
  // of material). y: a crease, where one surface folds.
  vec2 edgeAcross(vec2 uv, vec2 offset, vec4 centre) {
    vec4 a = texture2D(tSurface, uv + offset);
    vec4 b = texture2D(tSurface, uv - offset);
    float ca = covered(a), cb = covered(b), cc = covered(centre);

    float outline = max(abs(ca - cc), abs(cb - cc));
    // Second difference, so a surface merely sloping away is not an edge.
    float step_ = abs(depthOf(a) + depthOf(b) - 2.0 * depthOf(centre));
    float depth = smoothstep(0.012, 0.03, step_);
    float kind = ca * cb * step(0.2, abs(a.a - b.a));
    float crease = ca * cb * smoothstep(0.35, 0.75, 1.0 - dot(normalOf(a), normalOf(b)));

    return vec2(max(outline, max(depth, kind)), crease);
  }

  // Parallel pencil strokes. Each stroke wanders a little off its line and
  // presses harder in some places than others.
  float hatch(vec2 px, float angle, float spacing, float width) {
    vec2 dir = vec2(cos(angle), sin(angle));
    float across = dot(px, dir) / spacing + (noise(px * 0.11 + uSeed * 5.0) - 0.5) * 0.7;
    float along = dot(px, vec2(-dir.y, dir.x));
    float distance_ = abs(fract(across) - 0.5) * spacing;
    float pressure = 0.55 + 0.45 * noise(vec2(floor(across) * 7.3 + uSeed * 3.0, along * 0.16));
    return (1.0 - smoothstep(width * 0.5 - 0.45, width * 0.5 + 0.45, distance_)) * pressure;
  }

  void main() {
    vec2 px = gl_FragCoord.xy / uRatio;

    // The hand: the whole drawing is read through a slow wobble, redrawn with
    // a new one a few times a second.
    vec2 wobble = vec2(noise(px * 0.085 + uSeed * 17.0), noise(px * 0.085 + 41.0 + uSeed * 17.0)) - 0.5;
    vec2 uv = vUv + wobble * 2.2 * uTexel;

    vec4 centre = texture2D(tSurface, uv);
    float inside = smoothstep(0.1, 0.3, centre.a);

    // The pen is about a pixel and a half wide: it looks one pixel out in
    // eight directions.
    vec2 r = uTexel * 0.8;
    vec2 edge = max(
      max(edgeAcross(uv, vec2(r.x, 0.0), centre), edgeAcross(uv, vec2(0.0, r.y), centre)),
      max(edgeAcross(uv, r * 0.707, centre), edgeAcross(uv, vec2(r.x, -r.y) * 0.707, centre)));
    // The pen skips now and then; a crease is a lighter line than an outline.
    float skip = 0.8 + 0.2 * noise(px * 0.5 + uSeed * 9.0);
    float line = max(edge.x * skip, edge.y * 0.55);

    // How far the surface turns from the light: 0 facing it, 1 facing away.
    float shade = 1.0 - (dot(normalOf(centre), normalize(LIGHT)) * 0.5 + 0.5);

    vec3 colour = uPaper;
    if (centre.a > 0.83) {
      // The body: coloured in with the red pencil. One layer of strokes all
      // over, pressed harder in the shade, and a second across it in the dark.
      float first = hatch(px, 0.95, 2.3, mix(0.7, 1.5, smoothstep(0.2, 0.75, shade)));
      float second = hatch(px, -0.5, 2.6, 1.0) * smoothstep(0.42, 0.68, shade);
      colour = mix(uPaper, uPencil, mix(0.26, 0.42, shade));
      colour = mix(colour, uPencil, max(first * 0.6, second * 0.8));
    } else if (centre.a > 0.5) {
      // Bare paper, shaded in ink only where it turns away.
      float first = hatch(px, 0.95, 2.5, 0.8) * smoothstep(0.38, 0.6, shade);
      float second = hatch(px, -0.5, 2.8, 0.8) * smoothstep(0.62, 0.82, shade);
      colour = mix(uPaper, uInk, max(first, second) * 0.6);
    } else {
      // Filled in: ink scribbled until nearly solid, paper showing between.
      float gaps = hatch(px, 0.95, 3.0, 0.9) * (1.0 - smoothstep(0.3, 0.7, shade));
      colour = mix(mix(uPaper, uInk, 0.86), uPaper, gaps * 0.5);
    }

    colour = mix(colour, uInk, line);
    float alpha = max(inside, line);
    gl_FragColor = vec4(colour * alpha, alpha);   // premultiplied, as the canvas expects
  }
`

const surfaces = new Map()

// The pass-1 material for one kind of surface. Shared: there are three kinds
// and fourteen meshes.
export function surfaceMaterial(kind) {
  if (!surfaces.has(kind)) {
    surfaces.set(kind, new THREE.ShaderMaterial({
      uniforms: {
        uKind: { value: kind },
        uDepthRange: { value: new THREE.Vector2(DEPTH_RANGE.near, DEPTH_RANGE.far) },
      },
      vertexShader: SURFACE_VERTEX,
      fragmentShader: SURFACE_FRAGMENT,
      // Alpha is carrying the kind, not transparency.
      blending: THREE.NoBlending,
    }))
  }
  return surfaces.get(kind)
}

// A CSS colour token as the raw sRGB the canvas is written in. The tokens are
// all hex; anything else keeps the fallback.
function token(name, fallback) {
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim()
  const hex = /^#([0-9a-f]{6})$/i.exec(value)?.[1] ?? fallback.slice(1)
  const n = parseInt(hex, 16)
  return new THREE.Vector3(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255)
}

export class SketchPass {
  // `width` and `height` in CSS pixels; the renderer's pixel ratio does the rest.
  constructor(renderer, width, height) {
    this.renderer = renderer
    const ratio = renderer.getPixelRatio()

    this.target = new THREE.WebGLRenderTarget(Math.round(width * ratio), Math.round(height * ratio), {
      samples: 4,
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
    })

    this.material = new THREE.ShaderMaterial({
      uniforms: {
        tSurface: { value: this.target.texture },
        uTexel: { value: new THREE.Vector2(1 / width, 1 / height) },
        uRatio: { value: ratio },
        uSeed: { value: 0 },
        uInk: { value: new THREE.Vector3() },
        uPaper: { value: new THREE.Vector3() },
        uPencil: { value: new THREE.Vector3() },
      },
      vertexShader: DRAW_VERTEX,
      fragmentShader: DRAW_FRAGMENT,
      blending: THREE.NoBlending,
      depthTest: false,
      depthWrite: false,
    })

    this.page = new THREE.Scene()
    const sheet = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.material)
    sheet.frustumCulled = false
    this.page.add(sheet)
    this.pageCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)

    this.time = 0
    // Someone who asked for less motion gets a drawing that holds still.
    this.still = window.matchMedia('(prefers-reduced-motion: reduce)')

    // The theme can change under the robot: by the toggle (data-theme on
    // <html>) or by the system while no theme is picked.
    this.readPalette()
    const reread = () => this.readPalette()
    new MutationObserver(reread).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', reread)
  }

  readPalette() {
    const u = this.material.uniforms
    u.uInk.value.copy(token('--ink', '#1e2b48'))
    u.uPaper.value.copy(token('--surface', '#ffffff'))
    u.uPencil.value.copy(token('--accent', '#d5412c'))
  }

  render(scene, camera, delta) {
    this.time += delta
    const frame = this.still.matches ? 0 : Math.floor(this.time * BOIL_FPS)
    // Small and never repeating in step with anything on screen.
    this.material.uniforms.uSeed.value = (frame * 0.618034) % 1

    const { renderer } = this
    renderer.setRenderTarget(this.target)
    renderer.clear()
    renderer.render(scene, camera)
    renderer.setRenderTarget(null)
    renderer.render(this.page, this.pageCamera)
  }
}
