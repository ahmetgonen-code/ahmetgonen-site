import { cp, mkdir, access, readdir, unlink } from "node:fs/promises";
await access("dist/index.html");
await access("site-test/index.html");
await mkdir("web", { recursive: true });
await cp("site-test", "web", { recursive: true, filter: path => !path.endsWith(".jpeg") });
const assets = "web/industry-5-5/assets";
await mkdir(assets, { recursive: true });
const built = new Set(await readdir("dist/assets"));
for (const file of await readdir(assets)) {
  if (!built.has(file) && /^[\w.-]+-[\w-]{8}\.(js|css)$/.test(file))
    await unlink(assets + "/" + file);
}
await cp("dist", "web/industry-5-5", { recursive: true });
console.log("Combined web/ ready");
