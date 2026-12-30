import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { PNG } from "pngjs";

const source = process.argv[2];
const output = "public/assets/pirate";

function pack(name, width, factor, baseline, centres, file = name, cuts = [0, 543, 1086, 1629, 2172]) {
  const image = PNG.sync.read(readFileSync(join(source, file + ".png")));
  const cell = Math.round(width / factor);
  const height = Math.round(256 / factor);
  const sheet = new PNG({ width: cell * centres.length, height });

  centres.forEach((centre, index) => {
    const y = Math.round(height * 0.975) - (Array.isArray(baseline) ? baseline[index] : baseline);
    const left = centre - Math.floor(cell / 2);
    const from = Math.max(left, cuts[index]);
    const to = Math.min(left + cell, cuts[index + 1]);
    PNG.bitblt(image, sheet, from, Math.max(0, -y), to - from,
      Math.min(image.height + Math.min(0, y), height - Math.max(0, y)),
      index * cell + from - left, Math.max(0, y));
  });

  const path = join(output, `arthur-${name}.png`);
  writeFileSync(path, PNG.sync.write(sheet));
  execFileSync("sips", ["-z", "256", String(width * centres.length), path]);
}

pack("idle", 192, 244 / 673, 698, [274, 817, 1360, 1903]);
pack("run", 232, 242 / 579, 655, [278, 808, 1364, 1886]);
pack("attack", 368, 244 / 471, 600, [298, 822, 1298, 1916], "attack", [0, 540, 1086, 1680, 2172]);
pack("telescope", 224, 244 / 608, 649, [250, 793, 1336, 1879]);
pack("cheer", 208, 0.365, [708, 625], [260, 813], "reactions", [0, 520, 1086]);
pack("hit", 208, 0.365, 708, [1360], "reactions", [1086, 1629]);
pack("dead", 208, 0.365, 716, [1902], "reactions", [1629, 2172]);
