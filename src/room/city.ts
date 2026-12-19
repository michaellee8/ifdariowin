import * as T from "three";
import type { RoomProps } from "../types";
import { block, ease, glow, paint, panel } from "./graphics";
import { patrol } from "./drones";

// Exterior detail sits at three different depths. The sun and distant stacks
// are a sky plate. Towers, the kitchen line, and patrols move independently.
function towers(scene: T.Object3D) {
  const heights = [
    [-24, 7, -46, 6.5],
    [21, 8, -55, 6.5],
    [-15, 13, -45, 4],
    [11, 10, -39, 4],
    [5, 6, -42, 7],
    [-6, 9, -42, 6],
    [17, 14, -35, 4],
  ];
  const facade = paint(256, 720, (ctx) => {
    const shade = ctx.createLinearGradient(0, 0, 256, 0);
    for (const [position, color] of [
      [0, "#815545"],
      [0.13, "#573c37"],
      [0.16, "#362c2b"],
      [0.8, "#493336"],
      [0.86, "#5d433d"],
      [0.9, "#30272b"],
      [1, "#211f25"],
    ] as const)
      shade.addColorStop(position, color);
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, 256, 720);
    ctx.fillStyle = "#201e21";
    for (let i = 0; i < 16; i++) {
      ctx.fillRect(0, i * 43, 256, 6);
      ctx.fillRect(51, i * 43 + 11, 107, 22);
      for (let j = 0; j < 7; j++) {
        ctx.fillStyle = "#453437";
        ctx.fillRect(55, i * 43 + 13 + 3 * j, 98, 1);
      }
      if (i % 3 !== 0) {
        ctx.fillStyle = i % 2 ? "#d18966" : "#8bc1bd";
        ctx.fillRect(61, i * 43 + 21, 81, 5);
      }
      ctx.fillStyle = "#201e21";
    }
    for (const x of [17, 34, 163, 181, 228]) {
      ctx.fillStyle = "#302529";
      ctx.fillRect(x, 0, 9, 720);
      ctx.fillStyle = "#825d4c";
      ctx.fillRect(x, 0, 3, 720);
    }
    ctx.fillStyle = "#372c30";
    ctx.fillRect(32, 44, 164, 99);
    ctx.fillStyle = "#dd8b60";
    ctx.font = "bold 22px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("ANTHROPIC", 114, 101);
    const haze = ctx.createLinearGradient(0, 245, 0, 654);
    haze.addColorStop(0, "#e3815800");
    haze.addColorStop(1, "#d77b513b");
    ctx.fillStyle = haze;
    ctx.fillRect(0, 198, 256, 520);
    for (let x = 0; x < 228; x += 23) {
      ctx.fillStyle = "#15131b54";
      ctx.fillRect(x + 3, 176, 3, 535);
    }
    ctx.fillStyle = "#20222a";
    ctx.fillRect(0, 0, 256, 13);
    ctx.fillStyle = "#ff6841";
    ctx.fillRect(96, 4, 27, 7);
  });
  const concrete = new T.MeshBasicMaterial({ map: facade });
  const buildings = new T.InstancedMesh(
    new T.BoxGeometry(),
    concrete,
    heights.length,
  );
  const rooftops = new T.InstancedMesh(
    new T.BoxGeometry(),
    new T.MeshBasicMaterial({ color: 0x403034 }),
    heights.length * 4,
  );
  const pose = new T.Object3D();
  heights.forEach(([x, top, z, w], i) => {
    pose.position.set(x, (top - 23) / 2, z);
    pose.scale.set(w, top + 23, w * 0.75);
    pose.rotation.y = 0.24 * Math.sign(x);
    pose.updateMatrix();
    buildings.setMatrixAt(i, pose.matrix);
    for (let j = 0; j < 4; j++) {
      pose.position.set(x + (j - 1.5) * w * 0.21, top, z + w * 0.08);
      pose.scale.set(
        j === 1 ? 0.084 : 0.73,
        j === 1 ? 4.5 + (i % 3) : 0.47 + j * 0.37,
        0.68,
      );
      pose.updateMatrix();
      rooftops.setMatrixAt(4 * i + j, pose.matrix);
    }
  });
  scene.add(buildings, rooftops);
  const wall = block(scene, 9.1, 8, 1, 0.556, -7, -2.66, 0xefffff);
  wall.material.map = paint(900, 960, (c) => {
    c.fillStyle = "#313136";
    c.fillRect(0, 0, 900, 960);
    for (let i = 0; i < 14; i++) {
      c.fillStyle = "#222227";
      c.fillRect(0, 80 * i, 900, 7);
    }
    for (const x of [72, 223, 676, 812]) {
      c.fillStyle = "#16181e";
      c.fillRect(x, 0, 31, 960);
      c.fillStyle = "#4c4b49";
      c.fillRect(x, 0, 7, 960);
    }
    for (let i = 0; i < 13000; i++) {
      c.fillStyle = i % 2 ? "#0505082b" : "#bdae8e1f";
      c.fillRect(
        Math.random() * 900,
        Math.random() * 960,
        1,
        Math.random() * 7,
      );
    }
    c.fillStyle = "#e08054";
    c.fillRect(352, 370, 212, 5);
    c.font = "bold 21px monospace";
    c.textAlign = "center";
    c.fillText("ANTHROPIC", 458, 423);
    c.font = "bold 33px monospace";
    c.fillText("TOWER 08", 458, 472);
    c.font = "bold 12px monospace";
    c.fillText("THANK YOU FOR THE VIEW", 458, 511);
  });
  return (state: RoomProps, elapsed: number, power: number) => {
    buildings.count = Math.min(heights.length, state.day + 1);
    rooftops.count = 4 * buildings.count;
    concrete.color.setScalar(0.014 + 0.81 * power);
    rooftops.material.color
      .setHex(0x403034)
      .multiplyScalar(0.014 + 0.81 * power);
    wall.visible = state.ending === "aligned";
    if (wall.visible) wall.position.y = -7 + ease(elapsed, 0.92, 3.47) * 8.16;
  };
}

// The queue is long enough to read as a single shadow at the desk. By the
// window, individual umbrellas and protesters' signs come into view.
function fourthStreet(scene: T.Object3D, halo: T.Texture) {
  const road = panel(scene, 54, 17, 0, -7.13, -14.57, 0xffffff);
  road.rotation.x = -Math.PI / 2;
  road.material.map = paint(2048, 640, (c) => {
    c.fillStyle = "#30262a";
    c.fillRect(0, 0, 2048, 640);
    c.fillStyle = "#4a3832";
    c.fillRect(0, 0, 2048, 162);
    c.fillStyle = "#120e17";
    c.fillRect(0, 159, 2048, 5);
    c.fillStyle = "#88705b";
    c.fillRect(0, 156, 2048, 3);
    for (let x = 0; x < 2048; x += 79) {
      c.fillStyle = "#14121d";
      c.fillRect(x, 0, 2, 156);
      c.fillStyle = "#cba486";
      c.fillRect(x, 292, 37, 4);
    }
    for (let i = 0; i < 1470; i++) {
      const x = 1051 + (Math.random() - 0.5) * 276;
      const y = 72 + Math.random() ** 2 * 305;
      const light = c.createLinearGradient(0, y, 0, y + 60);
      light.addColorStop(0, ["#e6824849", "#2e80914e", "#c7552857"][i % 3]);
      light.addColorStop(1, "#f59a4900");
      c.fillStyle = light;
      c.fillRect(x, y, 1 + Math.random() * 4, 60);
    }
    for (let i = 0; i < 14568; i++) {
      c.fillStyle = i % 2 ? "#c0b6b61c" : "#200c1331";
      c.fillRect(
        Math.random() * 2048,
        Math.random() * 640,
        Math.random() * 25,
        1.5,
      );
    }
  });
  const homes = panel(scene, 52, 4.31, 0, -5.036, -23.042, 0xffffff);
  homes.material.map = paint(2048, 176, (c) => {
    for (let i = 0; i < 16; i++) {
      const x = i * 128,
        offset = 7 + (i % 3) * 14;
      c.fillStyle = i % 2 ? "#2b2128" : "#271d24";
      c.fillRect(x, offset, 128, 176);
      c.fillStyle = "#16161f";
      c.fillRect(x, offset, 128, 9);
      for (let j = 0; j < 3; j++) {
        const cx = x + 7 + j * 39;
        c.fillStyle = "#100e12";
        c.fillRect(cx, offset + 27, 33, 145);
        c.fillStyle = (i + j) % 3 ? "#4e3c3b" : "#d88552";
        c.fillRect(cx + 4, offset + 29, 26, 44);
        c.fillStyle = "#16161d";
        c.fillRect(cx + 16, offset + 29, 3, 48);
        c.fillRect(cx, offset + 47, 28, 3);
      }
      c.fillStyle = "#453334";
      c.fillRect(x + 98, 0, 11, offset);
      c.fillStyle = "#e8855d";
      c.fillRect(x, offset + 2, 128, 1);
    }
  });
  homes.material.alphaTest = 0.5;
  const bank = block(scene, 6.7, 3.687, 4, 0.71, -5.22, -23.1, 0xffffff);
  const sign = panel(scene, 6.71, 3.687, 0.71, -5.22, -21.088, 0xffffff);
  sign.material.map = paint(760, 420, (c) => {
    c.fillStyle = "#312a32";
    c.fillRect(0, 0, 760, 420);
    for (let i = 0; i < 37; i++) {
      c.fillStyle = i % 4 === 0 ? "#4e3732" : "#393032";
      c.fillRect(i * 21, 0, 10, 395);
    }
    c.fillStyle = "#15393d";
    c.fillRect(10, 40, 740, 128);
    c.fillStyle = "#8efbf4";
    c.fillRect(10, 38, 740, 4);
    c.fillRect(10, 165, 740, 3);
    c.font = "bold 49px sans-serif";
    c.textAlign = "center";
    c.fillText("NOURISH  /  FOOD BANK", 380, 121);
    c.fillStyle = "#15171b";
    c.fillRect(22, 181, 716, 233);
    for (let i = 0; i < 7; i++) {
      c.fillStyle = i % 3 ? "#7b583f" : "#f0b272";
      c.fillRect(50 + i * 96, 198, 88, 131);
      c.fillStyle = "#cd8756";
      c.fillRect(50 + i * 96, 197, 88, 19);
      for (let j = 0; j < 6; j++) {
        c.fillStyle = "#45302b";
        c.fillRect(51 + i * 96, 205 + 21 * j, 87, 2);
      }
    }
    c.fillStyle = "#271e22";
    c.fillRect(0, 171, 760, 17);
  });
  bank.material.color.setHex(0x322632);
  const trim = block(scene, 6.83, 0.22, 4.48, 0.71, -3.368, -23, 0x19171b);
  const lanterns = [-9.8, -2.94, 4.33, 11.22].map((x) => {
    const stem = block(scene, 0.097, 4.76, 0.095, x, -4.773, -18.85, 0x1d181e);
    const bulb = block(stem, 0.41, 0.169, 0.36, 0.11, 2.37, 0, 0xb87243);
    const haloLight = glow(
      stem,
      halo,
      0xff9563,
      0.14,
      2.36,
      0.23,
      3.8,
      3.8,
      0.79,
    );
    const puddle = glow(
      stem,
      halo,
      0xff8d45,
      0.18,
      -2.32,
      0.32,
      1.36,
      0.41,
      0.44,
    );
    return { haloLight, puddle, bulb };
  });
  const crowd = paint(768, 178, (c) => {
    // Coat hems, wet pavement, and the hard orange rim cast by the substation.
    for (let i = 0; i < 10; i++) {
      const x = 34 + 74 * i,
        y = 26 + Math.random() * 29;
      c.fillStyle = ["#231b21", "#3f3030", "#201d27", "#182029"][i % 4];
      c.strokeStyle = "#6c453b";
      c.lineWidth = 2;
      c.beginPath();
      c.ellipse(x, y, 13, 16, -0.06, 0, Math.PI * 2);
      c.fill();
      c.stroke();
      c.beginPath();
      c.moveTo(x - 17, y + 13);
      c.lineTo(x + 17, y + 11);
      c.lineTo(x + 24, 110);
      c.lineTo(x - 23, 113);
      c.closePath();
      c.fill();
      c.stroke();
      c.fillRect(x - 17, 101, 14, 69);
      c.fillRect(x + 5, 100, 13, 70);
      if (i % 3 === 1) {
        c.fillStyle = "#342223";
        c.beginPath();
        c.ellipse(x, y - 11, 62, 22, 0, Math.PI, Math.PI * 2);
        c.fill();
        c.stroke();
        c.fillRect(x + 25, y - 11, 3, 65);
      }
    }
  });
  const people = Array.from({ length: 3 }, (_, i) => {
    const person = panel(
      scene,
      8,
      1.864,
      1.16 - i * 5.55,
      -6.178,
      -20.76 + i * 1.631,
      0xffffff,
    );
    person.material.map = crowd;
    person.material.alphaTest = 0.3;
    return person;
  });
  const march = panel(scene, 7.53, 2.86, -0.31, -5.67, -16.18, 0xffffff);
  march.material.alphaTest = 0.37;
  march.material.map = paint(768, 296, (c) => {
    c.drawImage(crowd.image, 0, 111, 768, 178);
    for (const [i, text] of [
      "LET US DRINK",
      "NO TOWER 8",
      "WATER FIRST",
    ].entries()) {
      const x = 133 + i * 223;
      c.save();
      c.translate(x, 55 + (i % 2) * 33);
      c.rotate((i - 1) * 0.09);
      c.fillStyle = "#332532";
      c.fillRect(-5, 0, 9, 133);
      c.fillStyle = "#e3b573";
      c.fillRect(-106, -36, 212, 75);
      c.fillStyle = "#331821";
      c.textAlign = "center";
      c.font = "bold 22px sans-serif";
      c.fillText(text, 0, 6);
      c.restore();
    }
  });
  return (day: number, time: number, power: number) => {
    march.visible = day >= 3;
    march.position.x = -0.31 + Math.sin(time * 0.31) * 0.37;
    people[1].visible = day >= 2;
    people[2].visible = day >= 4;
    for (const m of [...people, sign, march, road, homes])
      m.material.color.setScalar(0.052 + 0.89 * power);
    bank.material.color.setHex(0x302732).multiplyScalar(0.052 + 0.89 * power);
    trim.material.color.setHex(0x19171b).multiplyScalar(0.052 + 0.89 * power);
    for (const { haloLight, puddle, bulb } of lanterns) {
      haloLight.material.opacity = 0.79 * power;
      puddle.material.opacity = 0.44 * power;
      bulb.material.color.setHex(0xb87243).multiplyScalar(power);
    }
  };
}

function rainfall(scene: T.Object3D) {
  const glass = panel(scene, 2.201, 1.42, 0.1, 1.631, -0.029, 0xffffff);
  glass.material.transparent = true;
  glass.material.depthWrite = false;
  glass.material.map = paint(1664, 1024, (c) => {
    for (let i = 0; i < 5900; i++) {
      const x = Math.random() * 1664,
        y = Math.random() * 1024;
      const radius = Math.random() ** 4 * 2.2 + 0.23;
      c.fillStyle = "#20263ba5";
      c.beginPath();
      c.ellipse(x, y, radius, radius * 1.67, 0.2, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = "#ffe1b391";
      c.fillRect(
        x - radius * 0.76,
        y + 0.87 * radius,
        radius * 1.04,
        0.96 * radius,
      );
      if (i % 37 === 0) {
        c.strokeStyle = "#c4c1a448";
        c.beginPath();
        for (let j = 0; j < 19; j++)
          c.lineTo(x + Math.sin(i + j * 0.77) * 1.55, y - 8.87 * j);
        c.stroke();
      }
    }
    for (const x of [0, 740, 1664]) {
      const smear = c.createLinearGradient(x - 36, 0, x + 36, 0);
      smear.addColorStop(0, "#f8c59e00");
      smear.addColorStop(0.5, "#ebce996e");
      smear.addColorStop(1, "#f8c59e00");
      c.fillStyle = smear;
      c.fillRect(x - 36, 0, 72, 1024);
    }
  });
  const drops = new Float32Array(470 * 6);
  for (let i = 0; i < drops.length; i += 6) {
    const x = Math.random() * 4 - 2,
      y = Math.random() * 4,
      z = -0.08 - Math.random() * 1.25;
    drops.set([x, y, z, x - 0.018, y - 0.102, z], i);
  }
  const lines = new T.BufferGeometry();
  lines.setAttribute("position", new T.BufferAttribute(drops, 3));
  const rain = new T.LineSegments(
    lines,
    new T.LineBasicMaterial({
      color: 0xbfcddc,
      transparent: true,
      opacity: 0.19,
      depthWrite: false,
    }),
  );
  scene.add(rain);
  return (time: number, power: number) => {
    rain.position.y = 1.21 - ((time * 1.8) % 1.18);
    rain.material.opacity = 0.16 * power;
    glass.material.opacity = 0.47 * power;
  };
}

export function buildCity(scene: T.Object3D, sky: T.Texture, halo: T.Texture) {
  const city = panel(scene, 248, 124, 0, 1.5, -89, 0xffffff);
  sky.colorSpace = T.SRGBColorSpace;
  city.material.map = sky;
  const night = panel(scene, 232, 116, 0, 2.1, -85, 0xffffff);
  night.material.transparent = true;
  night.material.depthWrite = false;
  night.material.map = paint(1760, 880, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 880);
    g.addColorStop(0, "#030914");
    g.addColorStop(0.51, "#233958");
    g.addColorStop(0.63, "#030811");
    c.fillStyle = g;
    c.fillRect(0, 0, 1760, 880);
    for (let i = 0; i < 2100; i++) {
      const r = Math.random() ** 5 * 1.47 + 0.34;
      c.fillStyle = i % 2 === 0 ? "#ffffd9" : "#90baf9";
      c.beginPath();
      c.arc(Math.random() * 1760, Math.random() * 467, r, 0, Math.PI * 2);
      c.fill();
    }
  });
  const street = fourthStreet(scene, halo);
  const tower = towers(scene);
  const drones = patrol(scene, halo);
  const rain = rainfall(scene);
  return (state: RoomProps, time: number, elapsed: number, reduce: boolean) => {
    const outage = state.ending === "blackout" ? ease(elapsed, 1.8, 3.48) : 0;
    night.visible = outage > 0;
    night.material.opacity = outage;
    city.material.color.setRGB(1, 1 - state.day * 0.066, 1 - state.day * 0.083);
    tower(state, elapsed, 1 - outage);
    street(state.day, reduce ? 0 : time, 1 - outage);
    drones(state, time, elapsed, reduce);
    rain(reduce ? 0 : time, 1 - outage);
  };
}
