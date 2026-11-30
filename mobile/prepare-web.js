// Copies the built game (../index.html + ../assets) into www/, which Capacitor bundles inside the app.
// No service worker or manifest: inside the app every file is already on the device.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), www = path.join(__dirname, 'www');
fs.rmSync(www, { recursive: true, force: true }); fs.mkdirSync(www, { recursive: true });
let html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
html = html.replace(/<link rel="manifest"[^>]*>\n?/, '').replace(/<script>if \("serviceWorker" in navigator[^<]*<\/script>\n?/, '');
fs.writeFileSync(path.join(www, 'index.html'), html);
fs.cpSync(path.join(root, 'assets'), path.join(www, 'assets'), { recursive: true });
fs.cpSync(path.join(root, 'mission'), path.join(www, 'mission'), { recursive: true }); // the Cell Rescue missions story mode opens in a frame (1.1)
let n = 0, bytes = 0; (function walk(d) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); const st = fs.statSync(p); if (st.isDirectory()) walk(p); else { n++; bytes += st.size; } } })(www);
console.log(`www/: ${n} files, ${(bytes / 1048576).toFixed(1)} MB`);
