/** Shared industrial design language for the conceptual vacuum and live robot.
 * Geometry is normalized to a unit body radius. Motion remains Python-owned. */
export const robotFinish = {
  shell:"#d8e1e9", bumper:"#253043", seam:"#65758a", sensor:"#142238",
  metal:"#879db7", button:"#a8c9ff", lens:"#83c5e8", wheel:"#17202b",
  highlight:"#f5d48e", board:"#347c69", battery:"#bd9058", bin:"#7198ad"
} as const;


/** Deliberately use the existing standard-material pipeline in both scenes.
 * No external HDRI, extra render targets or postprocessing pass. The values
 * describe illustrative finishes, not measured commercial material samples. */
export const robotSurface = {
  shell:{metalness:.08,roughness:.36},
  bumper:{metalness:.03,roughness:.66},
  seam:{metalness:.18,roughness:.57},
  brushedMetal:{metalness:.72,roughness:.38},
  optical:{metalness:.12,roughness:.19},
  rubber:{metalness:0,roughness:.94},
} as const;
