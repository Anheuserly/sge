import * as THREE from "three";

/**
 * Recursively disposes Three.js geometries, non-shared materials, and textures
 * inside a scene/group before removing children, preventing WebGL GPU memory leaks.
 */
export function disposeObject(
  obj: THREE.Object3D | null | undefined,
  sharedMaterials?: Set<THREE.Material>
): void {
  if (!obj) return;

  // Remove and dispose children first
  while (obj.children.length > 0) {
    const child = obj.children[0];
    obj.remove(child);
    disposeObject(child, sharedMaterials);
  }

  // Skip disposal for cached GLTF template meshes shared across rebuilds
  if (obj.userData?.__sharedGlbAsset) {
    return;
  }

  const mesh = obj as THREE.Mesh;
  if (mesh.geometry && typeof mesh.geometry.dispose === "function") {
    mesh.geometry.dispose();
  }

  if (mesh.material) {
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    for (const mat of mats) {
      if (!mat) continue;
      if (sharedMaterials && sharedMaterials.has(mat)) {
        continue;
      }
      // Dispose any texture maps attached to this material
      const record = mat as unknown as Record<string, unknown>;
      for (const key of Object.keys(record)) {
        const val = record[key];
        if (val && typeof val === "object" && (val as THREE.Texture).isTexture) {
          (val as THREE.Texture).dispose();
        }
      }
      mat.dispose();
    }
  }
}
