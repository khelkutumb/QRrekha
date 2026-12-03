const fs = require("node:fs");
const app = fs.readFileSync("qrivora/src/App.tsx", "utf8");
const main = fs.readFileSync("qrivora/src/main.tsx", "utf8");
const summary = {
  appImports: app.split("\n").filter(x => /^import\s/.test(x)).slice(0, 30),
  appExports: app.split("\n").filter(x => /^\s*export\b/.test(x)).slice(0, 50),
  appDeclarations: app.split("\n").filter(x => /\b(function|const|class)\s+[A-Z][A-Za-z0-9_]*/.test(x)).slice(0, 50),
  main: main.slice(0, 2500),
  appPreview: app.slice(0, 9000)
};
throw new Error("QRIVORA_FRONTEND_DIAGNOSTIC " + JSON.stringify(summary));
