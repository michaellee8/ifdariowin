import { useEffect, useRef } from "react";
import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import type { RoomProps, View } from "../types";
import { buildInterior } from "./inside";
import { buildCity } from "./city";
import { clamp, disposeScene, ease, glowTexture } from "./graphics";
import shellUrl from "./apartment.glb?url";
import lightUrl from "./light.webp";
import wearUrl from "./wear.webp";

type Target = Exclude<View, "room">;
type Position = [number, number, number];
type Pose = { eye: Position; aim: Position; fov: number };

const poses: Record<View, Pose> = {
  room: { eye: [-0.19, 1.36, 3.429], aim: [-0.126, 1.135, 0.19], fov: 55 },
  window: { eye: [0.402, 1.705, 1.174], aim: [0.268, 1.464, -0.1], fov: 56 },
  desk: { eye: [-0.294, 1.102, 0.879], aim: [-0.294, 1.089, 0.459], fov: 48 },
  burner: { eye: [-0.568, 0.455, 1.037], aim: [-0.671, 0.327, 0.516], fov: 45 },
  food: { eye: [-1.592, 1.48, 2.044], aim: [-1.676, 1.265, 0.522], fov: 49 },
  door: { eye: [1.611, 1.466, 1.821], aim: [1.807, 1.265, 0.146], fov: 55 },
};
const spots: Record<
  Target,
  { center: Position; size: Position; name: string }
> = {
  desk: {
    center: [-0.294, 1.083, 0.425],
    size: [0.66, 0.544, 0.144],
    name: "1  Desk",
  },
  window: {
    center: [0.107, 1.62, 0.007],
    size: [2.29, 1.467, 0.081],
    name: "2  Window",
  },
  burner: {
    center: [-0.681, 0.331, 0.525],
    size: [0.473, 0.381, 0.353],
    name: "3  Burner",
  },
  food: {
    center: [-1.887, 1.154, 0.403],
    size: [1.115, 1.346, 0.639],
    name: "4  Kitchen",
  },
  door: {
    center: [1.807, 1.189, 0.089],
    size: [1.023, 2.241, 0.251],
    name: "5  Door",
  },
};

type Projected = Partial<Record<Target, { x: number; y: number }>>;
declare global {
  interface Window {
    apartment?: {
      pick: (x: number, y: number) => View | null;
      targets: () => Projected;
    };
  }
}

function hitTest(canvas: HTMLCanvasElement, camera: T.PerspectiveCamera) {
  const ray = new T.Raycaster();
  const cursor = new T.Vector2();
  const unit = new T.BoxGeometry(1, 1, 1);
  const blank = new T.MeshBasicMaterial();
  const hitBoxes = (Object.keys(spots) as Target[]).map((id) => {
    const box = new T.Mesh(unit, blank);
    box.name = id;
    box.position.set(...spots[id].center);
    box.scale.set(...spots[id].size);
    box.updateMatrixWorld();
    return box;
  });
  function pick(x: number, y: number) {
    const rect = canvas.getBoundingClientRect();
    cursor.set(
      (2 * (x - rect.left)) / rect.width - 1,
      1 - (2 * (y - rect.top)) / rect.height,
    );
    ray.setFromCamera(cursor, camera);
    return (
      (ray.intersectObjects(hitBoxes, false)[0]?.object.name as Target) ?? null
    );
  }
  function targets() {
    const out: Projected = {};
    const rect = canvas.getBoundingClientRect();
    for (const box of hitBoxes) {
      const projected = box.position.clone().project(camera);
      if (
        Math.max(
          Math.abs(projected.x),
          Math.abs(projected.y),
          Math.abs(projected.z),
        ) > 1
      )
        continue;
      const x = rect.left + ((1 + projected.x) * rect.width) / 2;
      const y = rect.top + ((1 - projected.y) * rect.height) / 2;
      if (pick(x, y) === box.name) out[box.name as Target] = { x, y };
    }
    return out;
  }
  return {
    pick,
    targets,
    dispose: () => {
      unit.dispose();
      blank.dispose();
    },
  };
}

const endingView = {
  raid: "door",
  aligned: "window",
  blackout: "window",
  banned: "desk",
  tuscany: "desk",
} as const;

function cameraRig(camera: T.PerspectiveCamera) {
  const aim = new T.Vector3();
  const previousEye = new T.Vector3(),
    previousAim = new T.Vector3();
  const target = new T.Vector3(),
    lookAt = new T.Vector3();
  const pointer = new T.Vector2();
  let lastView: View | undefined;
  let lastParcel = false;
  let previousFov = 0;
  let previousLift = 0;
  let start = 0;
  return (
    state: RoomProps,
    time: number,
    endTime: number,
    mouse: T.Vector2,
    reduce: boolean,
  ) => {
    const view =
      state.ending === "banned" && endTime < 1.66
        ? "food"
        : state.ending
          ? endingView[state.ending]
          : state.view;
    const parcelView =
      view === "door" && Boolean(state.parcel) && !state.ending;
    if (view !== lastView || parcelView !== lastParcel) {
      previousEye.copy(camera.position);
      previousAim.copy(aim);
      previousFov = camera.fov;
      previousLift = camera.view?.enabled
        ? camera.view.offsetY / camera.view.fullHeight
        : 0;
      start = lastView ? time : time - 1;
      lastView = view;
      lastParcel = parcelView;
    }
    const p = poses[view];
    const ratio = camera.aspect;
    target.set(...p.eye);
    lookAt.set(...p.aim);
    // Preserve the horizontal field of view on smaller screens before switching to a central crop.
    const horizontalFit = Math.atan(
      (Math.tan(T.MathUtils.degToRad(p.fov * 0.5)) * 1.68) / ratio,
    );
    let fov = clamp(
      T.MathUtils.radToDeg(horizontalFit) * 2,
      p.fov,
      view === "room" ? 79 : 68,
    );
    if (view === "window" && ratio < 1) {
      lookAt.set(0.445, 1.315, -0.1);
      fov = 72;
      if (state.ending === "aligned")
        target.z += 0.655 * ease(endTime, 0.7, 2.83);
    }
    if (view === "desk" && ratio < 1 && state.ending) {
      target.z = 0.455 + Math.max(0.43, 0.453 / ratio);
    }
    if (view === "food" && ratio < 1) {
      target.set(-1.71, 1.45, 2.796);
      lookAt.set(-1.772, 1.255, 0.54);
    }
    if (parcelView) {
      target.set(1.616, 1.453, 2.621);
      lookAt.set(1.807, 0.771, 0.145);
      fov = ratio < 1 ? 78 : Math.max(fov, 62);
    }
    pointer.lerp(mouse, 0.065);
    if (!reduce && !state.ending && (view === "room" || view === "window")) {
      const pan = ratio < 1 && view === "room" ? 0.68 : 0.077;
      lookAt.x += pointer.x * pan + 0.006 * Math.sin(0.73 * time);
      lookAt.y += pointer.y * 0.041 + 0.005 * Math.sin(0.87 * time);
      target.x += 0.013 * Math.cos(0.81 * time);
    }
    if (state.ending === "raid") {
      const close = ease(endTime, 0.75, 2.36);
      target.lerp(new T.Vector3(1.807, 1.492, 0.251), close);
      lookAt.lerp(new T.Vector3(1.807, 1.492, 0.124), close);
    }
    const progress = reduce ? 1 : ease(time - start, 0, 0.64);
    camera.position.lerpVectors(previousEye, target, progress);
    aim.lerpVectors(previousAim, lookAt, progress);
    // Back away from the desk lip before moving underneath the table.
    if (camera.position.y > 0.52 && camera.position.y < 1.04) {
      camera.position.z = Math.max(camera.position.z, 1.032);
    }
    camera.lookAt(aim);
    const next = T.MathUtils.lerp(previousFov, fov, progress);
    // Keep the parcel, tap and laptop above the bottom sheet in portrait.
    const sheet =
      !state.ending &&
      ratio < 1 &&
      (view === "door" || view === "food" || view === "burner");
    const offset = sheet ? (parcelView ? 0.19 : 0.144) : 0;
    const lift = T.MathUtils.lerp(previousLift, offset, progress);
    const height = 1024,
      width = height * ratio;
    if (
      lift &&
      (!camera.view?.enabled || camera.view.offsetY !== height * lift)
    ) {
      camera.setViewOffset(width, height, 0, height * lift, width, height);
    } else if (!lift && camera.view?.enabled) {
      camera.clearViewOffset();
    }
    if (next !== camera.fov) {
      camera.fov = next;
      camera.updateProjectionMatrix();
    }
    camera.updateMatrixWorld();
    return progress === 1;
  };
}

function runRoom(
  canvas: HTMLCanvasElement,
  tooltip: HTMLElement,
  getState: () => RoomProps,
) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: false,
    powerPreference: "high-performance",
  });
  const gl = renderer.getContext();
  const debug = gl.getExtension("WEBGL_debug_renderer_info");
  const software =
    debug &&
    /swiftshader|llvmpipe|software/i.test(
      gl.getParameter(debug.UNMASKED_RENDERER_WEBGL),
    );
  const scene = new T.Scene();
  scene.background = new T.Color(0x09101c);
  const camera = new T.PerspectiveCamera(56, 1, 0.026, 190);
  const aim = cameraRig(camera);
  const mouse = new T.Vector2();
  const testing = hitTest(canvas, camera);
  const halo = glowTexture();
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let closed = false;
  let raf = 0;
  let last = 0;
  let currentEnding: RoomProps["ending"] = null;
  let endStart = 0;
  let settled = false;
  let open = getState().lid ? 1 : 0;
  let blinds = getState().blinds ? 1 : 0;

  function resize() {
    const width = canvas.clientWidth,
      height = canvas.clientHeight;
    if (!width || !height) return;
    const scale = Math.min(
      Math.max(1.35, window.devicePixelRatio),
      2,
      Math.sqrt((software ? 570000 : 2450000) / (width * height)),
    );
    const w = Math.round(width * scale),
      h = Math.round(height * scale);
    if (
      w === canvas.width &&
      h === canvas.height &&
      width / height === camera.aspect
    )
      return;
    renderer.setSize(w, h, false);
    camera.aspect = width / height;
    camera.clearViewOffset();
    camera.updateProjectionMatrix();
    last = 0;
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();
  function click(event: MouseEvent) {
    if (!settled || getState().ending) return;
    const hit = testing.pick(event.clientX, event.clientY);
    if (hit) getState().onSelect(hit);
  }
  function move(event: PointerEvent) {
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left,
      y = event.clientY - rect.top;
    mouse.set((2 * x) / rect.width - 1, 1 - (2 * y) / rect.height);
    if (event.pointerType !== "mouse" || getState().ending) return;
    const hit = settled ? testing.pick(event.clientX, event.clientY) : null;
    canvas.style.cursor =
      hit && getState().view !== hit ? "pointer" : "default";
    tooltip.hidden = !hit || getState().view !== "room";
    if (!tooltip.hidden && hit) {
      tooltip.textContent = spots[hit].name;
      tooltip.style.transform =
        "translate(" +
        Math.min(x + 16, rect.width - 130) +
        "px," +
        Math.max(0, y - 35) +
        "px)";
    }
  }
  function leave() {
    mouse.set(0, 0);
    tooltip.hidden = true;
  }
  function failed() {
    if (!closed) getState().onFailure();
  }
  canvas.addEventListener("click", click);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerleave", leave);
  canvas.addEventListener("webglcontextlost", failed);

  const textures = new T.TextureLoader();
  const load = [
    new GLTFLoader().loadAsync(shellUrl),
    textures.loadAsync(lightUrl),
    textures.loadAsync(wearUrl),
    textures.loadAsync("/skyline.webp"),
    new T.ImageLoader().loadAsync("/lord-dario.jpg").catch(() => null),
  ] as const;
  Promise.all(load)
    .then(([model, light, wear, sky, portrait]) => {
      if (closed) {
        disposeScene(model.scene);
        light.dispose();
        wear.dispose();
        sky.dispose();
        return;
      }
      const shell = model.scene.children[0] as T.Mesh<
        T.BufferGeometry,
        T.MeshStandardMaterial
      >;
      shell.material.dispose();
      const inside = buildInterior(
        scene,
        shell,
        light,
        wear,
        halo,
        portrait,
        getState(),
      );
      const outdoors = new T.Group();
      scene.add(outdoors);
      const city = buildCity(outdoors, sky, halo);
      let ready = false;
      let shown: RoomProps | undefined;
      const still = reduce || Boolean(software);
      function frame(now: number) {
        if (closed) return;
        raf = requestAnimationFrame(frame);
        const state = getState();
        const time = now * 0.001;
        if (shown?.view !== state.view) leave();
        if (
          shown &&
          settled &&
          last &&
          state.view === shown.view &&
          state.ending === shown.ending
        ) {
          // Preserve the last frame behind the SafeOS overlay. With a software
          // renderer, spend frames on visible patrols and changes to the room.
          if (state.ending && time - endStart > 5.2) return;
          if (
            !state.ending &&
            state.view === "desk" &&
            shown.persona === state.persona
          )
            return;
          if (
            still &&
            !state.ending &&
            state.day === shown.day &&
            state.blinds === shown.blinds &&
            state.lid === shown.lid &&
            state.safety === shown.safety &&
            state.laptop === shown.laptop &&
            state.chunks === shown.chunks &&
            state.parcel === shown.parcel &&
            state.hungry === shown.hungry &&
            state.tap === shown.tap &&
            state.persona === shown.persona &&
            state.scan === shown.scan
          ) {
            if (reduce || (state.view !== "room" && state.view !== "window"))
              return;
            if (time - last < 2.4) return;
          }
          if (time - last < (software && state.ending ? 0.31 : 1 / 61)) return;
        }
        shown = state;
        const dt = Math.min(0.5, time - last);
        last = time;
        if (state.ending !== currentEnding) {
          endStart = time;
          currentEnding = state.ending;
          leave();
        }
        const elapsed = time - endStart;
        const outage = state.ending === "blackout" || state.ending === "banned";
        const cut = state.ending === "banned" ? 1.82 : 0.83;
        const power = outage ? 1 - ease(elapsed, cut, cut + 1.49) * 0.99 : 1;
        const siren =
          state.ending === "raid"
            ? Math.sin(time * 10) * (reduce ? 0.045 : 1)
            : 0;
        settled = aim(state, time, elapsed, mouse, still);
        open = still
          ? Number(state.lid)
          : T.MathUtils.damp(open, Number(state.lid), 19, dt);
        const shutter = Number(state.blinds && !state.ending);
        blinds = still ? shutter : T.MathUtils.damp(blinds, shutter, 14, dt);
        inside(state, time, open, blinds, power, siren);
        const behindDesk = state.ending
          ? endingView[state.ending] === "desk"
          : state.view === "burner" || state.view === "desk";
        outdoors.visible =
          !settled ||
          !behindDesk ||
          (state.ending === "banned" && elapsed < 1.66);
        if (outdoors.visible) city(state, time, elapsed, reduce);
        renderer.render(scene, camera);
        if (!ready) {
          ready = true;
          window.apartment = { pick: testing.pick, targets: testing.targets };
          getState().onReady();
        }
      }
      frame(performance.now());
    })
    .catch(failed);
  return () => {
    closed = true;
    if (window.apartment?.pick === testing.pick) delete window.apartment;
    cancelAnimationFrame(raf);
    observer.disconnect();
    canvas.removeEventListener("click", click);
    canvas.removeEventListener("pointermove", move);
    canvas.removeEventListener("pointerleave", leave);
    canvas.removeEventListener("webglcontextlost", failed);
    disposeScene(scene);
    testing.dispose();
    halo.dispose();
    for (const item of load.slice(1))
      item
        .then((asset) => {
          if (asset instanceof T.Texture) asset.dispose();
        })
        .catch(() => {});
    renderer.dispose();
    // A new game creates a fresh canvas. Release this context before the next run.
    if (!gl.isContextLost()) renderer.forceContextLoss();
  };
}

export default function Room(props: RoomProps) {
  const latest = useRef(props);
  latest.current = props;
  const canvas = useRef<HTMLCanvasElement>(null);
  const tooltip = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    try {
      return runRoom(canvas.current!, tooltip.current!, () => latest.current);
    } catch {
      latest.current.onFailure();
    }
  }, []);
  return (
    <>
      <canvas
        ref={canvas}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          display: "block",
        }}
        aria-label="Apartment 4B"
      />
      <span
        hidden
        ref={tooltip}
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          pointerEvents: "none",
          padding: "5px 9px",
          color: "#fbe8c8",
          background: "#0f1117e8",
          borderLeft: "2px solid #ff8157",
          font: "bold 13px monospace",
        }}
      />
    </>
  );
}
