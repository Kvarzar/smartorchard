// Сборка portable .exe через программный API electron-builder
// (обход бага CLI-шлюза на Windows: yargs считает путь cli.js лишним аргументом)
const builder = require("electron-builder");

builder
  .build({
    targets: builder.Platform.WINDOWS.createTarget("portable"),
    config: {
      appId: "ru.smartorchard.app",
      productName: "SmartOrchard",
      directories: { output: "release" },
      files: ["main.cjs", "dist/**/*"],
      win: { icon: "build/icon.ico", target: [{ target: "portable", arch: ["x64"] }] },
      portable: { artifactName: "SmartOrchard-${version}.${ext}" },
    },
  })
  .then(() => console.log("СБОРКА ЗАВЕРШЕНА"))
  .catch((err) => {
    console.error("ОШИБКА СБОРКИ:", err);
    process.exit(1);
  });
