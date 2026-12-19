import * as T from "three";

export const clamp = T.MathUtils.clamp;
export const ease = T.MathUtils.smoothstep;

export function panel(
  parent: T.Object3D,
  width: number,
  height: number,
  x: number,
  y: number,
  z: number,
  color: number,
) {
  const panel = new T.Mesh(
    new T.PlaneGeometry(width, height),
    new T.MeshBasicMaterial({ color }),
  );
  panel.position.set(x, y, z);
  parent.add(panel);
  return panel;
}

export function block(
  parent: T.Object3D,
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  color: number,
) {
  const box = new T.Mesh(
    new T.BoxGeometry(w, h, d),
    new T.MeshBasicMaterial({ color }),
  );
  box.position.set(x, y, z);
  parent.add(box);
  return box;
}

export function paint(
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D) => void,
) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  // These textures are painted once and then uploaded to WebGL. Keep the
  // source canvas in system memory to avoid a round trip through the GPU.
  const context = canvas.getContext("2d", { willReadFrequently: true })!;
  draw(context);
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 2;
  return texture;
}

export function glowTexture() {
  return paint(128, 128, (ctx) => {
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (const [radius, brightness] of [
      [0, 1],
      [0.12, 0.6],
      [0.34, 0.18],
      [0.66, 0.035],
      [1, 0],
    ])
      g.addColorStop(radius, "rgba(255,255,255," + brightness + ")");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
  });
}

export function glow(
  parent: T.Object3D,
  map: T.Texture,
  color: number,
  x: number,
  y: number,
  z: number,
  w: number,
  h = w,
  opacity = 1,
) {
  const sprite = new T.Sprite(
    new T.SpriteMaterial({
      map,
      color,
      opacity,
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }),
  );
  sprite.position.set(x, y, z);
  sprite.scale.set(w, h, 1);
  parent.add(sprite);
  return sprite;
}

export function disposeScene(scene: T.Object3D) {
  scene.traverse((obj) => {
    if (!(
      obj instanceof T.Mesh ||
      obj instanceof T.Line ||
      obj instanceof T.Points ||
      obj instanceof T.Sprite
    ))
      return;
    if (!(obj instanceof T.Sprite)) obj.geometry.dispose();
    const list = Array.isArray(obj.material) ? obj.material : [obj.material];
    for (const material of list) {
      material.map?.dispose();
      material.dispose();
    }
  });
}
