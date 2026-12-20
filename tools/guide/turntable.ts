// Build-time only. Render transparent orthographic faces for the low-power
// turntable from the same model as the full WebGL scene.
import {
  createStudio,
  hardware,
  screenImage,
} from "../../src/app/momin/guide/rig";
import * as T from "three";

export function baker(canvas: HTMLCanvasElement) {
  const { renderer, scene, camera } = createStudio(canvas);
  // The first manual clear must preserve the gaps around every component.
  renderer.setClearColor(0x000000, 0);
  renderer.autoClear = false;
  return async function bake(name: string, id: number) {
    const { group, panel, glass, shell, tray, eye, board, coil, battery, h } =
      hardware(name, await screenImage(id, "https://studio.test/"));
    const scale = 512 / (h * 1.04);
    scene.add(group);
    renderer.clear();
    function face(
      index: number,
      layers: T.Group[],
      yaw = 0,
      pitch = 0,
      x = 0,
      y = 0,
      width = 384,
      height = 512,
    ) {
      const half = width / scale / 2;
      const top = height / scale / 2;
      Object.assign(camera, { left: -half, right: half, top, bottom: -top });
      camera.updateProjectionMatrix();
      group.rotation.set(pitch, yaw, 0, "ZXY");
      for (const child of group.children)
        child.visible = layers.includes(child as T.Group);
      renderer.setViewport(
        (index % 3) * 384 + x,
        (2 - Math.floor(index / 3)) * 512 + 512 - y - height,
        width,
        height,
      );
      renderer.render(scene, camera);
    }
    face(0, [panel]);
    face(1, [glass]);
    face(2, [shell, tray]);
    face(3, [battery]);
    face(4, [board]);
    face(5, [eye]);
    face(6, [coil]);
    face(7, [shell], Math.PI);
    face(8, [shell], Math.PI / 2, 0, 0, 0, 80);
    face(8, [shell], -Math.PI / 2, 0, 80, 0, 80);
    face(5, [shell], 0, -Math.PI / 2, 0, 352, 384, 80);
    face(5, [shell], 0, Math.PI / 2, 0, 432, 384, 80);
    const data = canvas.toDataURL("image/webp", 0.91).split(",")[1];
    scene.remove(group);
    const materials = new Set<T.MeshStandardMaterial>();
    group.traverse((m) => {
      if (m instanceof T.Mesh) {
        m.geometry.dispose();
        materials.add(m.material);
      }
    });
    for (const mat of materials) {
      mat.map?.dispose();
      mat.dispose();
    }
    renderer.renderLists.dispose();
    return data;
  };
}
