// A single scan plane reveals a drafting grid across the whole assembly.
// Keep the grid in each part's own coordinates so it rotates with the robot.
export function createBlueprint({ root, head, ears, boots, laptop }) {
  const scan = { value: 2.75 };
  const offset = [];

  function separate(part, x, y, z) {
    const rest = part.position.clone();
    const end = rest.clone();
    end.x += x;
    end.y += y;
    end.z += z;
    offset.push((amount) => part.position.lerpVectors(rest, end, amount));
  }

  separate(head, 0, 0.33, 0);
  for (const [index, side] of [-1, 1].entries()) {
    separate(ears[index], side * 0.48, 0, 0);
    separate(boots[index], side * 0.1, -0.32, 0);
  }
  separate(laptop, 0, 0.07, 0.5);

  // Keep the face, laptop logo, and emissive details legible in both views.
  root.traverse(({ material }) => {
    if (!material?.isMeshStandardMaterial || material.emissiveMap) return;
    material.onBeforeCompile = (shader) => {
      shader.uniforms.uScan = scan;
      shader.vertexShader = `varying vec4 vDraft;\n${shader.vertexShader}`.replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
        vDraft = vec4(position, (modelMatrix * vec4(position, 1.0)).y);`,
      );
      shader.fragmentShader = `uniform float uScan;\nvarying vec4 vDraft;\n${shader.fragmentShader}`.replace(
        "#include <opaque_fragment>",
        `vec3 grid = vDraft.xyz * 7.0;
        vec3 edge = abs(fract(grid - 0.5) - 0.5);
        vec3 pixel = max(fwidth(grid), vec3(0.0001));
        vec3 ink = (1.0 - smoothstep(vec3(0.0), pixel, edge)) * smoothstep(0.001, 0.03, pixel);
        float lines = max(max(ink.x, ink.y), ink.z);
        float rim = pow(1.0 - abs(dot(normal, normalize(vViewPosition))), 2.0);
        vec3 blue = vec3(0.009, 0.017, 0.09) + outgoingLight * 0.065;
        blue += vec3(0.015, 0.33, 0.8) * lines * 0.68;
        blue += vec3(0.12, 0.85, 1.45) * rim;
        float dist = vDraft.w - uScan;
        outgoingLight = mix(outgoingLight, blue, smoothstep(-0.05, 0.05, dist));
        outgoingLight += vec3(0.48, 1.25, 2.1) * (1.0 - smoothstep(0.0, 0.12, abs(dist)));
        #include <opaque_fragment>`,
      );
    };
  });

  return (progress) => {
    scan.value = 2.75 - 5.5 * progress;
    const amount = progress * progress * (3 - 2 * progress);
    root.scale.setScalar(1 - amount * 0.13);
    for (const update of offset) update(amount);
  };
}
