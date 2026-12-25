// node build.mjs -> ../d-web.html (one file, nothing fetched)
import { readFileSync as r, writeFileSync as w, readdirSync as d } from "node:fs";
const dir = new URL(".", import.meta.url).pathname;
const js = d(dir).filter(f => /^\d.*\.js$/.test(f)).sort().map(f => r(dir + f, "utf8")).join("\n");
w(dir + "../d-web.html", r(dir + "page.html", "utf8").replace("/*JS*/", () => '"use strict";(()=>{\n' + js + "\n})();"));
console.log("ok", js.length);
