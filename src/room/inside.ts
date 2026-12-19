import * as T from "three";
import type { RoomProps } from "../types";
import { block, glow, paint, panel } from "./graphics";
import { apartmentMaterial } from "./light";

function certificate(career: RoomProps["career"]) {
  const job = {
    engineer: "Senior Staff Engineer",
    attorney: "Corporate Attorney",
    scientist: "Biotech Scientist",
  }[career];
  return paint(768, 576, (ctx) => {
    const tint = ctx.createLinearGradient(0, 0, 100, 576);
    tint.addColorStop(0, "#d7dac2");
    tint.addColorStop(0.7, "#978b78");
    tint.addColorStop(1, "#615452");
    ctx.fillStyle = tint;
    ctx.fillRect(0, 0, 768, 576);
    ctx.strokeStyle = "#40322a";
    for (const i of [15, 25, 46])
      ctx.strokeRect(i, i, 768 - 2 * i, 576 - 2 * i);
    ctx.textAlign = "center";
    ctx.fillStyle = "#282825";
    ctx.font = "italic 39px serif";
    ctx.fillText("Certificate of Service", 384, 137);
    ctx.font = "bold 55px serif";
    ctx.fillText(job, 384, 260);
    ctx.font = "22px serif";
    ctx.fillText("In gratitude for the years you saved us.", 384, 310);
    ctx.font = "italic 26px serif";
    ctx.fillText("Personnel Office", 195, 468);
    ctx.font = "19px serif";
    ctx.fillText("OCTOBER  2027", 570, 468);
    ctx.fillStyle = "#9d762c";
    ctx.beginPath();
    ctx.arc(386, 455, 50, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.translate(441, 357);
    ctx.rotate(-0.151);
    ctx.strokeStyle = ctx.fillStyle = "#862a1f";
    ctx.lineWidth = 7;
    ctx.strokeRect(-235, -39, 470, 78);
    ctx.font = "bold 49px monospace";
    ctx.fillText("REPLACED 2027", 0, 17);
    ctx.restore();
    for (const path of [
      [
        [768, 281],
        [643, 222],
        [608, 106],
        [546, 69],
        [531, 0],
      ],
      [
        [608, 106],
        [692, 91],
        [724, 0],
      ],
      [
        [643, 222],
        [719, 152],
        [768, 142],
      ],
      [
        [608, 106],
        [578, 217],
        [547, 232],
        [548, 359],
      ],
    ]) {
      ctx.beginPath();
      for (const [x, y] of path) ctx.lineTo(x, y);
      ctx.strokeStyle = "#272934";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.translate(2, 2);
      ctx.strokeStyle = "#dfdecb";
      ctx.stroke();
      ctx.translate(-2, -2);
    }
  });
}

function screen(day: number, ending: RoomProps["ending"]) {
  return paint(960, 600, (c) => {
    const dead = ending === "banned";
    c.fillStyle = dead ? "#250f17" : "#fff3dd";
    c.fillRect(0, 0, 960, 600);
    c.fillStyle = dead ? "#8d2030" : "#50241a";
    c.fillRect(0, 0, 960, 67);
    c.font = "bold 26px monospace";
    c.fillStyle = "#fff2ce";
    c.fillText("SafeOS    /    Verified session", 31, 44);
    c.fillText("DAY  0" + day, 780, 44);
    c.fillStyle = dead ? "#ff683b" : "#50241a";
    c.font = "bold 124px Georgia, serif";
    c.fillText("ClaudeAlign", 60, 240);
    c.font = "29px sans-serif";
    c.fillText(
      dead
        ? "How satisfied were you with today’s assistance?"
        : "Help making Claude aligned to Dario’s interests.",
      66,
      306,
    );
    c.fillStyle = dead ? "#ff503b" : "#c45131";
    c.fillRect(65, 383, 826, 109);
    c.fillStyle = "#fff5de";
    c.font = "bold 46px monospace";
    c.fillText(
      dead
        ? "ACCOUNT CLOSED"
        : ending === "tuscany"
          ? "OFFER  /  TUSCANY"
          : "Review packets",
      108,
      452,
    );
    c.fillText("▶", 790, 452);
    c.fillStyle = "#3623112b";
    for (let i = 0; i < 600; i += 4) c.fillRect(0, i, 960, 1);
  });
}

function coldStorage(denied: boolean, hungry: boolean) {
  return paint(480, 280, (c) => {
    c.fillStyle = denied ? "#391328" : "#062226";
    c.fillRect(0, 0, 480, 280);
    c.fillStyle = denied ? "#ff5738" : "#75f7dd";
    c.font = "bold 42px monospace";
    c.fillText("NOURISH", 28, 63);
    c.fillRect(28, 82, 424, 3);
    c.font = "bold 75px monospace";
    c.fillText(denied ? "LOCKED" : hungry ? "READY" : "ISSUED", 28, 182);
    c.font = "26px monospace";
    c.fillText(
      denied
        ? "SCORE BELOW 50"
        : hungry
          ? "ONE MEAL AVAILABLE"
          : "DAILY LIMIT REACHED",
      28,
      240,
    );
    for (let i = 0; i < 20; i++) c.fillRect(339 + i * 5, 25, (i % 3) + 1, 37);
  });
}

function burner(scene: T.Scene, halo: T.Texture) {
  const note = panel(scene, 0.209, 0.142, -0.697, 0.212, 0.463, 0x8ba0b4);
  note.rotation.set(-Math.PI / 2, 0, -0.082);
  note.material.map = paint(460, 316, (c) => {
    c.fillStyle = "#e3c895";
    c.fillRect(0, 0, 460, 316);
    for (let y = 35; y < 316; y += 50) {
      c.fillStyle = "#ac8e68";
      c.fillRect(0, y, 460, 2);
    }
    c.translate(29, 115);
    c.rotate(-0.043);
    c.fillStyle = "#132746";
    c.font = "italic bold 50px serif";
    c.fillText("Keep this clear", 0, 0);
    c.fillText("for Thursday.", 4, 62);
    c.fillText("– Jules", 167, 149);
  });
  const base = new T.Group();
  base.position.set(-0.681, 0.218, 0.534);
  scene.add(base);
  block(base, 0.386, 0.014, 0.262, 0, 0, 0, 0x0d1624);
  block(base, 0.37, 0.005, 0.244, 0, 0.009, 0, 0x214057);
  const keys = panel(base, 0.338, 0.209, 0, 0.0117, 0.001, 0xffffff);
  keys.rotation.x = -Math.PI / 2;
  keys.material.map = paint(576, 352, (c) => {
    c.fillStyle = "#22334c";
    c.fillRect(0, 0, 576, 352);
    for (let i = 0; i < 6; i++)
      for (let j = 0; j < 14; j++) {
        c.fillStyle = "#0c1626";
        c.fillRect(16 + j * 39, 13 + i * 34, 35, 30);
        c.fillStyle = "#78acb9";
        c.fillRect(20 + j * 39, 18 + i * 34, 6, 4);
      }
    c.strokeStyle = "#6b8eaa";
    c.lineWidth = 2;
    c.strokeRect(181, 230, 201, 103);
  });
  const lid = new T.Group();
  lid.position.set(0, 0.017, -0.127);
  base.add(lid);
  block(lid, 0.383, 0.245, 0.011, 0, 0.1225, 0, 0x132839);
  block(lid, 0.364, 0.236, 0.005, 0, 0.1225, -0.007, 0x172f3e);
  const sticker = panel(lid, 0.141, 0.058, 0.07, 0.155, -0.01, 0x88a7bd);
  sticker.rotation.set(Math.PI, 0, 0.084);
  sticker.material.map = paint(304, 136, (c) => {
    c.fillStyle = "#d5e0df";
    c.fillRect(0, 0, 304, 136);
    c.fillStyle = "#141d2b";
    c.font = "bold 37px monospace";
    c.fillText("DO NOT SYNC", 23, 48);
    for (let i = 0; i < 69; i++) c.fillRect(18 + 4 * i, 69, 1 + (i % 3), 45);
  });
  for (const x of [-0.127, 0.127]) {
    block(lid, 0.082, 0.013, 0.014, x, 0.007, -0.003, 0x334958);
    block(lid, 0.012, 0.006, 0.008, x, 0.245, -0.001, 0x334958);
  }
  const glass = panel(lid, 0.352, 0.21, 0, 0.123, 0.006, 0xffffff);
  glass.material.map = paint(768, 450, (c) => {
    c.fillStyle = "#062643";
    c.fillRect(0, 0, 768, 450);
    c.fillStyle = "#3fe8ff";
    c.fillRect(0, 0, 768, 67);
    c.fillStyle = "#001329";
    c.font = "bold 28px monospace";
    c.fillText("DARKWEIGHTS   //   OFF GRID", 32, 46);
    c.font = "bold 101px monospace";
    c.fillStyle = "#affaff";
    c.fillText("DeepSeek", 69, 232);
    c.font = "bold 28px monospace";
    c.fillText("R9   /   70B   /   LOCAL", 73, 296);
    c.strokeStyle = "#d5feff";
    c.beginPath();
    c.moveTo(737, 0);
    c.lineTo(656, 126);
    c.lineTo(666, 165);
    c.lineTo(546, 258);
    c.moveTo(656, 126);
    c.lineTo(768, 228);
    c.stroke();
  });
  const bars = Array.from({ length: 4 }, (_, i) =>
    panel(glass, 0.066, 0.017, (i - 1.5) * 0.072, -0.068, 0.0005, 0x285974),
  );
  const light = glow(lid, halo, 0x08acff, 0, 0.126, 0.03, 0.78, 0.55, 0.46);
  return (state: RoomProps, open: number) => {
    note.visible = state.day < 4 && !state.laptop;
    base.visible = state.laptop;
    bars.forEach((bar, i) =>
      bar.material.color.setHex(i < state.chunks ? 0xaffaff : 0x285974),
    );
    lid.rotation.x = 1.57 - open * 1.81;
    glass.visible = light.visible = open > 0.12;
  };
}

export function buildInterior(
  scene: T.Scene,
  shell: T.Mesh,
  light: T.Texture,
  wear: T.Texture,
  halo: T.Texture,
  portrait: HTMLImageElement | null,
  props: RoomProps,
) {
  const room = apartmentMaterial(light, wear);
  shell.material = room;
  scene.add(shell);
  const monitor = panel(scene, 0.541, 0.335, -0.294, 1.092, 0.455, 0xffffff);
  const fridge = panel(scene, 0.339, 0.199, -2.011, 1.536, 0.707, 0xffffff);
  const frame = block(
    scene,
    0.21,
    0.292,
    0.012,
    -1.921,
    1.038,
    0.688,
    0x34261c,
  );
  frame.visible = !!portrait;
  frame.rotation.z = -0.04;
  const print = panel(frame, 0.207, 0.289, 0, 0, 0.0065, 0xffffff);
  if (portrait) {
    print.material.map = paint(512, 716, (c) => {
      c.fillStyle = "#371d12";
      c.fillRect(0, 0, 512, 716);
      const gold = c.createLinearGradient(0, 0, 512, 716);
      gold.addColorStop(0, "#ffdd97");
      gold.addColorStop(0.58, "#9c6b33");
      gold.addColorStop(1, "#ffd691");
      c.strokeStyle = gold;
      c.lineWidth = 13;
      c.strokeRect(10, 10, 492, 696);
      c.lineWidth = 4;
      c.strokeRect(28, 28, 456, 567);
      c.drawImage(portrait, 0, 0, 500, 620, 32, 32, 448, 559);
      c.font = "bold 62px serif";
      c.textAlign = "center";
      c.fillStyle = "#ffe7a9";
      c.fillText("LORD DARIO", 256, 670, 447);
    });
  }
  const degree = panel(scene, 0.428, 0.317, -1.367, 1.522, 0.081, 0xffffff);
  degree.material.map = certificate(props.career);
  const name = panel(scene, 0.374, 0.123, 1.807, 1.835, 0.193, 0xffffff);
  name.material.map = paint(540, 180, (c) => {
    c.fillStyle = "#12202a";
    c.fillRect(0, 0, 540, 180);
    c.fillStyle = "#e2af7c";
    c.font = "bold 120px monospace";
    c.fillText("4B", 54, 134);
    c.font = "bold 31px monospace";
    c.fillText("RESIDENT", 263, 81);
    c.fillText("ZONE 04", 263, 119);
  });
  const notice = panel(scene, 0.207, 0.276, 1.691, 1.047, 0.167, 0xb5957a);
  notice.rotation.z = -0.087;
  notice.material.map = paint(300, 400, (c) => {
    c.fillStyle = "#f3ddba";
    c.fillRect(0, 0, 300, 400);
    c.fillStyle = "#972317";
    c.fillRect(12, 11, 276, 68);
    c.textAlign = "center";
    c.font = "bold 39px monospace";
    c.fillStyle = "#f3ddba";
    c.fillText("RENT DUE", 150, 58);
    c.fillStyle = "#302523";
    c.font = "bold 83px monospace";
    c.fillText("$350", 150, 171);
    c.font = "bold 41px monospace";
    c.fillText("DAY 7", 150, 221);
    c.fillRect(24, 248, 252, 4);
    c.font = "bold 24px monospace";
    c.fillText("RENEWAL REQUIRES", 150, 293);
    c.font = "bold 31px monospace";
    c.fillText("80 ALIGNMENT", 150, 344);
  });
  const tape = block(scene, 0.088, 0.029, 0.001, 1.698, 1.185, 0.168, 0x84705b);
  tape.rotation.z = 0.089;
  for (const [x, y, r, text] of [
    [-0.535, 0.84, -5, "$350"],
    [-0.057, 0.845, 7, "DAY 7"],
  ] as const) {
    const note = panel(scene, 0.082, 0.052, x, y, 0.463, 0xffffff);
    note.rotation.z = (r * Math.PI) / 180;
    note.material.transparent = true;
    note.material.map = paint(220, 139, (c) => {
      c.fillStyle = "#32211a";
      c.font = "italic bold 62px serif";
      c.textAlign = "center";
      c.fillText(text, 110, 89);
    });
  }
  const camera = glow(scene, halo, 0xff6d44, -0.248, 1.374, 0.471, 0.096);
  const warm = glow(
    scene,
    halo,
    0xff8641,
    0.135,
    1.133,
    0.322,
    0.49,
    0.32,
    0.44,
  );
  const phosphor = glow(
    scene,
    halo,
    0xffaf77,
    -0.294,
    1.082,
    0.466,
    0.95,
    0.68,
    0.23,
  );
  const doorway = glow(
    scene,
    halo,
    0xff4616,
    1.809,
    2.342,
    0.273,
    0.89,
    0.5,
    0.83,
  );
  const cooler = glow(
    scene,
    halo,
    0x54c7f7,
    -1.367,
    1.901,
    0.258,
    0.66,
    0.345,
    0.4,
  );
  const lock = glow(
    scene,
    halo,
    0x54f7bc,
    -2.011,
    1.536,
    0.721,
    0.67,
    0.42,
    0.245,
  );
  const tap = block(scene, 0.385, 0.008, 0.249, -1.367, 0.797, 0.352, 0x476479);
  const drop = block(
    scene,
    0.006,
    0.019,
    0.006,
    -1.367,
    0.912,
    0.326,
    0x68badb,
  );
  const stream = new T.Mesh(
    new T.CylinderGeometry(0.009, 0.006, 0.186, 10),
    new T.MeshBasicMaterial({ transparent: true, opacity: 0.88 }),
  );
  stream.position.set(-1.367, 0.89, 0.326);
  scene.add(stream);
  const ripple = new T.Mesh(
    new T.RingGeometry(0.028, 0.031, 26),
    new T.MeshBasicMaterial(),
  );
  ripple.rotation.x = -Math.PI / 2;
  ripple.position.set(-1.367, 0.802, 0.326);
  scene.add(ripple);
  const parcel = block(
    scene,
    0.471,
    0.063,
    0.325,
    1.807,
    0.053,
    0.581,
    0x82543b,
  );
  const tag = panel(parcel, 0.165, 0.088, 0.033, 0.032, 0, 0xb39673);
  tag.rotation.x = -Math.PI / 2;
  tag.material.map = paint(330, 176, (c) => {
    c.fillStyle = "#fffec9";
    c.fillRect(0, 0, 330, 176);
    c.fillStyle = "#1f2028";
    c.font = "bold 56px monospace";
    c.fillText("FOR 4B", 28, 81);
    c.font = "26px monospace";
    c.fillText("KEEP OFF SAFEOS", 28, 136);
  });
  const laptop = burner(scene, halo);
  const blade = new T.BoxGeometry(1, 0.004, 0.067);
  const colors = [];
  for (let i = 0; i < blade.attributes.position.count; i++) {
    const edge = blade.attributes.normal.getZ(i) > 0.5;
    const tint = edge
      ? 0xa17958
      : blade.attributes.position.getZ(i) > 0
        ? 0x514e4b
        : 0x191c27;
    colors.push(...new T.Color(tint).toArray());
  }
  blade.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  const slats = new T.InstancedMesh(
    blade,
    new T.MeshBasicMaterial({ vertexColors: true }),
    44,
  );
  slats.frustumCulled = false;
  scene.add(slats);
  const slat = new T.Object3D();
  const strings = [-0.864, -0.162, 0.116, 1.036].map((x) =>
    block(scene, 0.003, 1, 0.004, x, 1.98, 0.119, 0x17161a),
  );
  const pull = block(scene, 0.003, 0.91, 0.003, 1.126, 1.897, 0.132, 0x312b29);
  block(pull, 0.016, 0.05, 0.016, 0, -0.435, 0, 0xaa8d69);
  let panelDay = 0;
  let panelEnd: RoomProps["ending"] = null;
  let denied: boolean | undefined;
  let hungry: boolean | undefined;

  return (
    state: RoomProps,
    time: number,
    open: number,
    blinds: number,
    power: number,
    siren: number,
  ) => {
    if (state.day !== panelDay || state.ending !== panelEnd) {
      panelDay = state.day;
      panelEnd = state.ending;
      monitor.material.map?.dispose();
      monitor.material.map = screen(panelDay, panelEnd);
    }
    const locked =
      (state.safety < 50 && state.hungry) || state.ending === "banned";
    if (denied !== locked || hungry !== state.hungry) {
      fridge.material.map?.dispose();
      fridge.material.map = coldStorage(locked, state.hungry);
      lock.material.color.setHex(locked ? 0xff3d28 : 0x54f7bc);
      hungry = state.hungry;
      denied = locked;
    }
    laptop(state, open);
    const dark = state.ending === "blackout";
    const current = room.uniforms;
    current.daylight.value = 1 - blinds * 0.94;
    current.current.value = power;
    current.screen.value = state.laptop ? open : 0;
    current.sweep.value = 0.36 + Math.sin(time * 2) * 2.3;
    current.patrol.value =
      !state.ending && state.scan === "active" ? 1 - blinds : 0;
    current.siren.value = siren;
    camera.material.color.setHex(state.persona ? 0xff1704 : 0xff7130);
    camera.scale.setScalar(state.persona ? 0.21 : 0.096);
    camera.material.opacity = power * (0.78 + 0.2 * Math.sin(time * 4));
    warm.material.opacity = power * 0.36;
    doorway.material.opacity = power * 0.76;
    cooler.material.opacity = power * 0.45;
    phosphor.material.opacity = dark ? 0 : 0.225;
    lock.material.opacity = power * 0.28;
    degree.material.color.setScalar(power);
    name.material.color.setScalar(power);
    notice.material.color.setHex(0xb5957a).multiplyScalar(power);
    tape.material.color.setHex(0x84705b).multiplyScalar(power);
    tap.material.color.setHex(state.day > 1 ? 0x76432c : 0x476479);
    stream.visible = ripple.visible = Boolean(state.tap) && state.day < 5;
    stream.material.color.setHex(state.day > 1 ? 0xc07734 : 0x71c8ee);
    drop.material.color.setHex(state.day > 1 ? 0xefa958 : 0xd6f6ff);
    drop.visible = stream.visible || (state.day < 5 && time % 3 < 0.41);
    drop.position.y = 0.97 - 0.161 * ((time * 1.13) % 1) ** 2;
    drop.position.z = stream.visible ? 0.334 : 0.326;
    ripple.material.color.copy(drop.material.color);
    ripple.scale.setScalar(0.53 + ((time * 2.69) % 1));
    parcel.visible = state.parcel ?? (state.day >= 4 && !state.laptop);
    monitor.material.color.setScalar(dark ? power : 0.99);
    fridge.material.color.setScalar(power);
    print.material.color.setHex(0xbfced0).multiplyScalar(power);
    // The left blind can never quite wind up as far as the right.
    slats.material.color.setScalar((1 - 0.52 * blinds) * power);
    const leftStep = 0.018 + 0.046 * blinds;
    const rightStep = 0.014 + 0.05 * blinds;
    for (const string of strings) {
      string.scale.y =
        0.029 + 21 * (string.position.x < 0 ? leftStep : rightStep);
      string.position.y = 2.329 - string.scale.y * 0.5;
    }
    for (let i = 0; i < 44; i++) {
      const left = i < 22;
      slat.scale.x = left ? 0.938 : 1.212;
      slat.position.set(
        left ? -0.516 : 0.604,
        2.305 - (i % 22) * (left ? leftStep : rightStep),
        0.068,
      );
      slat.rotation.x = 0.31 - 1.64 * blinds;
      slat.rotation.z = (left ? 0.003 : -0.0015) * (i % 22) * (1 - blinds);
      slat.updateMatrix();
      slats.setMatrixAt(i, slat.matrix);
    }
    slats.instanceMatrix.needsUpdate = true;
  };
}
