const fs = require("fs");
const path = require("path");
const html = path.join(process.cwd(), "dist", "index.html");
if (!fs.existsSync(html)) throw new Error("Expo web export did not create dist/index.html");
let source = fs.readFileSync(html, "utf8");
const tags = '<link rel="manifest" href="./manifest.json"><meta name="theme-color" content="#07110C"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="apple-mobile-web-app-title" content="LUNEX"><link rel="apple-touch-icon" href="./icons/lunex.svg"><script>if ("serviceWorker" in navigator) window.addEventListener("load",()=>navigator.serviceWorker.register("./service-worker.js").catch(()=>{}));</script>';
if (!source.includes('rel="manifest"')) source = source.replace("</head>", tags + "</head>");
fs.writeFileSync(html, source);
