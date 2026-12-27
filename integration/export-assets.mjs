import { render, hz, effects, textures } from "../src/soundDesign.ts";
import fs from "node:fs";
for (const [set, names, loop] of [
  ["effects", effects, false],
  ["textures", textures, true],
]) {
  const dir = "media/audio/" + set;
  fs.mkdirSync(dir, { recursive: true });
  for (const name of Object.keys(names)) {
    const signal = render(name, loop);
    const wav = Buffer.alloc(44 + signal.length * 2);
    wav.write("RIFF");
    wav.writeUInt32LE(wav.length - 8, 4);
    wav.write("WAVEfmt ", 8);
    wav.writeUInt32LE(16, 16);
    wav.writeUInt16LE(1, 20);
    wav.writeUInt16LE(1, 22);
    wav.writeUInt32LE(hz, 24);
    wav.writeUInt32LE(2 * hz, 28);
    wav.writeUInt16LE(2, 32);
    wav.writeUInt16LE(16, 34);
    wav.write("data", 36);
    wav.writeUInt32LE(signal.length * 2, 40);
    signal.forEach((v, i) =>
      wav.writeInt16LE(
        Math.round(Math.max(-1, Math.min(1, v)) * 32767),
        44 + i * 2,
      ),
    );
    fs.writeFileSync(dir + "/" + name + ".wav", wav);
  }
}
console.log(Object.keys(effects).length, Object.keys(textures).length);
