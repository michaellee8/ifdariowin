import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import type { RoomProps } from "../types";
import { ease, paint } from "./graphics";

const routes = [
  [0.71, 1.873, -1.587],
  [-1.259, 1.596, -2.47],
  [5.484, 3.071, -12.78],
  [-1.487, 2.241, -9.64],
  [0.874, 3.725, -8.691],
  [-4.365, 1.718, -5.216],
  [5.14, 1.026, -10.7],
  [-7.986, 2.993, -13.156],
  [5.879, 5.945, -17.163],
  [7.302, 2.224, -11.955],
  [-2.056, 1.013, -12.171],
  [-2.877, 5.083, -15.08],
];

// A single vertex-coloured hull for the entire patrol. Orange trim faces the
// skyline, cold bevels face the room and pick out silhouettes after dark.
function airframe() {
  const parts: T.BufferGeometry[] = [];
  function add(
    shape: T.BufferGeometry,
    x: number,
    y: number,
    z: number,
    color: number,
    rx = 0,
    rz = 0,
  ) {
    const g = shape.index ? shape.toNonIndexed() : shape;
    g.rotateX(rx);
    g.rotateZ(rz);
    g.translate(x, y, z);
    const normals = g.getAttribute("normal");
    const colors = new Float32Array(normals.count * 3);
    for (let i = 0; i < normals.count; i++) {
      const top = normals.getY(i),
        side = normals.getX(i),
        back = -normals.getZ(i);
      const tint = new T.Color(color).multiplyScalar(
        0.54 + 0.55 * top + 0.3 * side,
      );
      const rim = Math.max(0, top * 0.61 + side * 0.36 + back * 0.44);
      tint.add(new T.Color(0xff9058).multiplyScalar(rim ** 2 * 0.37));
      tint.toArray(colors, i * 3);
    }
    g.setAttribute("color", new T.BufferAttribute(colors, 3));
    parts.push(g);
  }
  add(
    new RoundedBoxGeometry(0.383, 0.179, 0.429, 1, 0.049),
    0,
    0,
    -0.02,
    0x354256,
  );
  add(
    new RoundedBoxGeometry(0.336, 0.11, 0.286, 1, 0.03),
    0,
    0.069,
    -0.05,
    0x26303d,
  );
  add(
    new RoundedBoxGeometry(0.216, 0.15, 0.23, 1, 0.04),
    0,
    0.018,
    0.117,
    0x242d42,
    -0.23,
  );
  add(new T.BoxGeometry(0.177, 0.011, 0.09), 0, 0.13, -0.124, 0x171622);
  add(new T.BoxGeometry(0.146, 0.008, 0.008), 0, 0.136, -0.095, 0x714839);
  add(
    new T.CylinderGeometry(0.057, 0.057, 0.072, 14),
    0,
    -0.096,
    0.198,
    0x131926,
    Math.PI / 2,
  );
  add(
    new T.CylinderGeometry(0.045, 0.045, 0.022, 14),
    0,
    -0.096,
    0.239,
    0x4a525a,
    Math.PI / 2,
  );
  add(
    new T.CylinderGeometry(0.039, 0.039, 0.027, 14),
    0,
    -0.096,
    0.253,
    0xf22c12,
    Math.PI / 2,
  );
  add(
    new T.CylinderGeometry(0.026, 0.026, 0.022, 14),
    0,
    -0.096,
    0.265,
    0xff9b4c,
    Math.PI / 2,
  );
  for (const sign of [-1, 1]) {
    add(
      new T.BoxGeometry(0.025, 0.113, 0.185),
      sign * 0.13,
      0.016,
      0.121,
      0x181d24,
      -0.09,
      -sign * 0.18,
    );
    add(
      new T.BoxGeometry(0.011, 0.016, 0.01),
      sign * 0.14,
      0.06,
      0.213,
      0x894238,
    );
    add(
      new T.BoxGeometry(0.015, 0.019, 0.011),
      sign * 0.135,
      -0.01,
      0.219,
      0x8a7659,
    );
    add(
      new T.BoxGeometry(0.163, 0.042, 0.225),
      sign * 0.235,
      0.026,
      -0.035,
      0x4a5057,
      0,
      0.21 * sign,
    );
    add(
      new RoundedBoxGeometry(0.176, 0.136, 0.36, 1, 0.025),
      sign * 0.302,
      0.034,
      -0.049,
      0x303b4a,
    );
    add(
      new T.BoxGeometry(0.122, 0.072, 0.016),
      sign * 0.302,
      0.031,
      0.137,
      0x0d1119,
    );
    add(
      new T.BoxGeometry(0.098, 0.016, 0.01),
      sign * 0.302,
      0.034,
      0.148,
      0xff7a48,
    );
    add(
      new T.BoxGeometry(0.151, 0.016, 0.221),
      sign * 0.293,
      0.106,
      -0.047,
      0x222934,
      0,
      -sign * 0.09,
    );
    for (let j = 0; j < 4; j++)
      add(
        new T.BoxGeometry(0.104, 0.01, 0.016),
        sign * 0.302,
        0.115,
        -0.133 + j * 0.046,
        0x11141f,
      );
    add(
      new T.BoxGeometry(0.012, 0.021, 0.19),
      sign * 0.389,
      0.06,
      0.001,
      0x4c3b39,
    );
    add(
      new T.BoxGeometry(0.016, 0.014, 0.061),
      sign * 0.39,
      0.061,
      0.054,
      0xff5f23,
    );
    for (let j = 0; j < 3; j++)
      add(
        new T.BoxGeometry(0.007, 0.029, 0.011),
        sign * (0.28 + 0.021 * j),
        0.032,
        0.152,
        0x44281c,
      );
    add(
      new T.CylinderGeometry(0.073, 0.062, 0.069, 10),
      sign * 0.304,
      -0.061,
      -0.112,
      0x1c263f,
    );
    add(
      new T.CylinderGeometry(0.06, 0.058, 0.017, 10),
      sign * 0.304,
      -0.1,
      -0.112,
      0x6aeefa,
    );
    add(
      new T.BoxGeometry(0.014, 0.111, 0.071),
      sign * 0.097,
      0.144,
      -0.162,
      0x1c2432,
      -0.38,
      -sign * 0.39,
    );
    add(
      new T.BoxGeometry(0.012, 0.023, 0.022),
      sign * 0.116,
      0.194,
      -0.184,
      0xf1241c,
    );
    add(
      new T.CylinderGeometry(0.035, 0.037, 0.096, 10),
      sign * 0.145,
      -0.119,
      0.083,
      0x242736,
      Math.PI / 2,
    );
  }
  return mergeGeometries(parts);
}

export function patrol(scene: T.Object3D, halo: T.Texture) {
  const logoMap = paint(160, 136, (c) => {
    c.fillStyle = "#ff9565";
    c.beginPath();
    for (const [x, y] of [
      [7, 114],
      [50, 17],
      [73, 17],
      [117, 114],
      [88, 114],
      [61, 50],
      [35, 114],
    ])
      c.lineTo(x, y);
    c.fill();
    c.beginPath();
    for (const [x, y] of [
      [81, 17],
      [107, 17],
      [151, 114],
      [124, 114],
    ])
      c.lineTo(x, y);
    c.fill();
  });
  function fleet(geometry: T.BufferGeometry, material: T.Material) {
    const batch = new T.InstancedMesh(geometry, material, routes.length);
    batch.frustumCulled = false;
    scene.add(batch);
    return batch;
  }
  const solid = fleet(
    airframe(),
    new T.MeshBasicMaterial({ vertexColors: true }),
  );
  const emblem = fleet(
    new T.PlaneGeometry(0.169, 0.133).rotateX(-0.23).translate(0, 0.022, 0.238),
    new T.MeshBasicMaterial({
      map: logoMap,
      transparent: true,
      depthWrite: false,
    }),
  );
  const flare = fleet(
    new T.PlaneGeometry(0.52, 0.52).translate(0, -0.096, 0.29),
    new T.MeshBasicMaterial({
      map: halo,
      color: 0xff4824,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  );
  // Fade across the cone's circular cross section and along its throw.
  const beam = fleet(
    new T.CylinderGeometry(0.033, 0.5, 1, 24, 1, true).translate(0, -0.5, 0),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `
        varying vec3 direction;
        varying vec3 radial;
        varying float distanceFromTip;
        void main(){
          mat4 beamView=modelViewMatrix*instanceMatrix;
          vec4 point=beamView*vec4(position,1.);
          direction=-point.xyz;
          radial=mat3(beamView)*vec3(normal.x,0.,normal.z);
          distanceFromTip=1.-uv.y;
          gl_Position=projectionMatrix*point;
        }`,
      fragmentShader: `
        varying vec3 direction;
        varying vec3 radial;
        varying float distanceFromTip;
        void main(){
          float t=distanceFromTip;
          float center=max(dot(normalize(direction),normalize(radial)),0.);
          float fade=(1.-t)*(1.-t);
          vec3 tint=mix(vec3(1.,.25,.14),vec3(1.,.78,.59),exp(-t*12.));
          gl_FragColor=vec4(tint,fade*center*center*.96);
        }`,
    }),
  );
  const batches = [solid, emblem, flare, beam];
  const drone = new T.Object3D(),
    scan = new T.Object3D();
  return (state: RoomProps, time: number, elapsed: number, reduce: boolean) => {
    const t = reduce ? 0 : time;
    const outage = state.ending === "blackout";
    const blinded = outage && elapsed > 1.27;
    const count = [2, 4, 6, 7, 9, 12, 12][state.day - 1];
    for (const batch of batches) batch.count = count;
    beam.visible = flare.visible = emblem.visible = !blinded;
    const inspect = state.ending
      ? 0
      : state.scan === "active"
        ? 1
        : state.scan === "warning"
          ? 0.47
          : 0;
    for (let i = 0; i < count; i++) {
      const [x, y, z] = routes[i];
      const phase = t * 0.57 + i * 2.173;
      const falling = outage
        ? ease(elapsed, 1.31 + i * 0.034, 2.53 + i * 0.051)
        : 0;
      const hover = i < 2 ? 0.113 : 0.366;
      drone.position.set(
        x + hover * Math.sin(phase),
        y + 0.066 * Math.cos(2.3 * phase) - falling * 14,
        z + 0.117 * Math.cos(phase),
      );
      if (!i) {
        drone.position.z += inspect * 0.684;
        drone.position.y -= inspect * 0.204;
        drone.position.x -= inspect * 0.138;
      }
      if (i === 0 && state.ending === "aligned")
        drone.position.y += ease(elapsed, 0.43, 1.96) * 2;
      drone.rotation.set(
        0.211 + 0.052 * Math.sin(1.75 * phase) + falling * 3,
        -Math.sign(x) * 0.354 + 0.221 * Math.cos(0.51 * phase),
        0.085 * Math.cos(phase) + falling * 6,
      );
      drone.scale.setScalar(i === 0 ? 1 : i === 1 ? 0.844 : 1.18);
      drone.updateMatrix();
      for (const batch of [solid, emblem, flare])
        batch.setMatrixAt(i, drone.matrix);
      scan.position.set(0, -0.096, 0.266).applyMatrix4(drone.matrix);
      scan.rotation.set(
        -0.28 - 0.34 * inspect,
        0.3 * Math.sin(phase),
        0.367 * Math.cos(1.35 * phase),
      );
      scan.scale.set(1, i < 2 ? 1.74 - inspect * 1.12 : 3.39, 1);
      scan.updateMatrix();
      beam.setMatrixAt(i, scan.matrix);
    }
    for (const batch of batches) batch.instanceMatrix.needsUpdate = true;
  };
}
