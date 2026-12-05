const fs = require("node:fs");
const path = "qrrekha/src/App.tsx";
if (!fs.existsSync(path)) throw new Error("Expected frontend entry file not found: " + path);
const source = fs.readFileSync(path, "utf8");
if (/export\s+default\b/.test(source)) {
  console.log("App.tsx already has a default export.");
} else if (/\bexport\s+(?:function|const|class)\s+App\b/.test(source)) {
  fs.appendFileSync(path, "\n\n// Build compatibility: main.tsx imports App as the default component.\nexport { App as default };\n");
  console.log("Added a default export for the named App component.");
} else if (/\b(?:function|const|class)\s+App\b/.test(source)) {
  fs.appendFileSync(path, "\n\n// Build compatibility: main.tsx imports App as the default component.\nexport default App;\n");
  console.log("Exported the existing App component as default.");
} else {
  throw new Error("App.tsx has no recognizable App component; refusing to guess an export.");
}
