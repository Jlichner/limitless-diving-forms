// Copies the Home page (home.js) into index.html as plain HTML, so search engines and AI
// assistants that don't run JavaScript can still read it. app.js redraws #main as usual.
// Run after changing home.js:  node tools/prerender-home.js
const fs = require("fs"), path = require("path");
global.window = {};
require(path.join(__dirname, "..", "home.js"));
const file = path.join(__dirname, "..", "index.html");
const html = fs.readFileSync(file, "utf8");
const re = /<main id="main" class="shell[^"]*">[\s\S]*?<\/main>/;
if (!re.test(html)) throw new Error("index.html: <main id=\"main\"> not found");
const out = html.replace(re, () => `<main id="main" class="shell home-shell"><!-- prerendered by tools/prerender-home.js -->\n${window.LDHome.render()}\n</main>`);
fs.writeFileSync(file, out);
console.log("index.html: Home prerendered");
