// Makes the Android project from this folder and builds it. The Android project is generated each time, so only our own files are kept in the repo.
// Usage: node exam-app/android-app/build.mjs [debug|release|release-test|sync]   Needs JAVA_HOME (JDK 21) and ANDROID_HOME; "sync" stops before Gradle and needs neither.
// release: what goes to Google Play (then run sign.mjs). release-test: the same shrunk code with the page debugger on, so test/device_test.mjs can drive it. Never publish that one.
// The work folder is short on purpose: Android build tools fail on long Windows paths. Override with DOST_BUILD_DIR.
import fs from "node:fs"; import path from "node:path"; import os from "node:os"; import { execFileSync } from "node:child_process"; import { fileURLToPath } from "node:url";
const HERE = path.dirname(fileURLToPath(import.meta.url)), OUT = process.env.DOST_BUILD_DIR || path.join(os.homedir(), "android-tools", "build", "dost"), mode = process.argv[2] || "debug";
if (!["debug", "release", "release-test", "sync"].includes(mode)) throw new Error("use debug, release, release-test or sync");
const win = process.platform === "win32", node = process.execPath, npmCli = path.join(path.dirname(node), "node_modules/npm/bin/npm-cli.js");
const run = (cmd, args, cwd = OUT) => { console.log("> " + [path.basename(cmd), ...args].join(" ").slice(0, 150)); execFileSync(cmd, args, { cwd, stdio: "inherit", env: { ...process.env, CI: "1" } }); };
const cap = (...a) => run(node, [path.join(OUT, "node_modules/@capacitor/cli/bin/capacitor"), ...a]);
const edit = (f, pairs) => { let s = fs.readFileSync(f, "utf8"); for (const [a, b] of pairs) { if (s.split(a).length !== 2) throw new Error(`${path.basename(f)}: the Capacitor template changed, cannot find: ${a}`); s = s.replace(a, () => b); } fs.writeFileSync(f, s); };

/* our files */
fs.mkdirSync(OUT, { recursive: true });
for (const f of ["package.json", "package-lock.json", "capacitor.config.json"]) fs.copyFileSync(path.join(HERE, f), path.join(OUT, f));
fs.rmSync(path.join(OUT, "www"), { recursive: true, force: true }); fs.cpSync(path.join(HERE, "www"), path.join(OUT, "www"), { recursive: true });
if (mode !== "release") edit(path.join(OUT, "capacitor.config.json"), [['"webContentsDebuggingEnabled": false', '"webContentsDebuggingEnabled": true']]);
run(node, [npmCli, "ci", "--no-audit", "--no-fund"]);
const lib = path.join(OUT, "node_modules/@capacitor/core/dist/capacitor.js"), strip = f => fs.readFileSync(f, "utf8").replace(/^\/\/# sourceMappingURL.*$/m, "").trim();
if (strip(lib) !== strip(path.join(HERE, "www/vendor/capacitor.js"))) throw new Error("www/vendor/capacitor.js is not the installed @capacitor/core version: copy it again");

/* a fresh Android project */
const DROID = path.join(OUT, "android"), MAIN = path.join(DROID, "app/src/main"), RES = path.join(MAIN, "res");
fs.rmSync(DROID, { recursive: true, force: true });
cap("add", "android");
const v = JSON.parse(fs.readFileSync(path.join(HERE, "package.json"), "utf8")).version, [a, b, c] = v.split(".").map(Number);
edit(path.join(DROID, "app/build.gradle"), [["versionCode 1", `versionCode ${a * 10000 + b * 100 + c}`], ['versionName "1.0"', `versionName "${v}"`]]);
edit(path.join(MAIN, "AndroidManifest.xml"), [
  ['<manifest xmlns:android="http://schemas.android.com/apk/res/android">', '<manifest xmlns:android="http://schemas.android.com/apk/res/android" xmlns:tools="http://schemas.android.com/tools">'],
  ['android:allowBackup="true"', 'android:allowBackup="false"\n        android:usesCleartextTraffic="false"'], // followed exams stay on this phone; no plain-http requests
  ['<uses-permission android:name="android.permission.INTERNET" />', '<uses-permission android:name="android.permission.INTERNET" />\n    <!-- Reminders do not need to-the-minute alarms. -->\n    <uses-permission android:name="android.permission.SCHEDULE_EXACT_ALARM" tools:node="remove" />'],
]);
for (const d of fs.readdirSync(RES)) if (/^(mipmap|drawable)/.test(d)) fs.rmSync(path.join(RES, d), { recursive: true }); // the template's pictures
const put = (from, to) => { fs.mkdirSync(path.dirname(path.join(RES, to)), { recursive: true }); fs.copyFileSync(path.join(HERE, "native", from), path.join(RES, to)); };
put("icon.png", "drawable-nodpi/icon.png"); put("drawable/ic_stat_dost.xml", "drawable/ic_stat_dost.xml"); put("drawable/ic_launcher.xml", "mipmap-anydpi-v26/ic_launcher.xml"); put("drawable/ic_launcher.xml", "mipmap-anydpi-v26/ic_launcher_round.xml"); put("values/styles.xml", "values/styles.xml"); put("values/colors.xml", "values/colors.xml"); put("values-night/colors.xml", "values-night/colors.xml");
edit(path.join(RES, "values/ic_launcher_background.xml"), [["#FFFFFF", "#06222E"]]);
if (mode === "sync") { console.log("Android project ready in " + DROID); process.exit(0); }

/* Gradle */
for (const k of ["JAVA_HOME", "ANDROID_HOME"]) if (!process.env[k] || !fs.existsSync(process.env[k])) throw new Error(k + " is not set to a real folder");
const jar = path.join(DROID, "gradle/wrapper/gradle-wrapper.jar"), java = path.join(process.env.JAVA_HOME, "bin", win ? "java.exe" : "java");
run(java, ["-classpath", jar, "org.gradle.wrapper.GradleWrapperMain", ...{ release: ["bundleRelease", "assembleRelease"], "release-test": ["assembleRelease"], debug: ["assembleDebug"] }[mode], "--console=plain", "--warning-mode=summary"], DROID);
console.log("Built: " + path.join(DROID, mode === "debug" ? "app/build/outputs/apk/debug/app-debug.apk" : "app/build/outputs/apk/release/app-release-unsigned.apk"));
if (mode === "release") {
  const to = path.join(HERE, "dist", `deadline-dost-${v}-unsigned.aab`); fs.mkdirSync(path.dirname(to), { recursive: true });
  fs.copyFileSync(path.join(DROID, "app/build/outputs/bundle/release/app-release.aab"), to); console.log("For Google Play: " + to + "  Next: node sign.mjs");
}
