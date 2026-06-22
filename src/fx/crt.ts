import Phaser from "phaser";

const FRAG = `
precision mediump float;
uniform sampler2D uMainSampler;
uniform vec2 uResolution;
varying vec2 outTexCoord;

void main(void) {
  vec2 uv = outTexCoord;
  // Barrel distortion (screen curvature).
  vec2 cc = uv - 0.5;
  float d = dot(cc, cc);
  uv = uv + cc * d * 0.16;

  if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) {
    gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0);
    return;
  }

  // Chromatic aberration: split the colour channels slightly.
  float ab = 0.0016;
  vec4 col;
  col.r = texture2D(uMainSampler, uv + vec2(ab, 0.0)).r;
  col.g = texture2D(uMainSampler, uv).g;
  col.b = texture2D(uMainSampler, uv - vec2(ab, 0.0)).b;
  col.a = 1.0;

  // Scanlines.
  float scan = sin(uv.y * uResolution.y * 1.6) * 0.05;
  col.rgb -= scan;

  // Vignette toward the edges.
  float vig = smoothstep(1.0, 0.2, d * 2.2);
  col.rgb *= mix(0.72, 1.0, vig);

  gl_FragColor = col;
}
`;

export class CRTPipeline extends Phaser.Renderer.WebGL.Pipelines.PostFXPipeline {
  constructor(game: Phaser.Game) {
    super({ game, fragShader: FRAG });
  }

  onPreRender(): void {
    this.set2f("uResolution", this.renderer.width, this.renderer.height);
  }
}

export const CRT_KEY = "CRT";

let registered = false;

// Apply the CRT post-FX to a scene's main camera when WebGL is available.
// Returns true if applied (so callers can skip the drawn scanline fallback).
export function applyCRT(scene: Phaser.Scene): boolean {
  if (scene.renderer.type !== Phaser.WEBGL) return false;
  const renderer = scene.renderer as Phaser.Renderer.WebGL.WebGLRenderer;
  if (!registered) {
    renderer.pipelines.addPostPipeline(CRT_KEY, CRTPipeline);
    registered = true;
  }
  scene.cameras.main.setPostPipeline(CRT_KEY);
  return true;
}
