// Signs the Google Play file. Run it yourself, in a terminal: Java's own tools ask for the password, and it is never saved or passed through this script.
// Usage: node exam-app/android-app/sign.mjs     First run: makes the key. Later runs: use the same key.
// The key stays outside the repo: Documents/Deadline Dost key/upload-key.p12 (or set DOST_KEY_FILE). An existing key is never replaced.
import fs from "node:fs"; import path from "node:path"; import os from "node:os"; import { spawnSync } from "node:child_process"; import { fileURLToPath } from "node:url";
const HERE = path.dirname(fileURLToPath(import.meta.url)), win = process.platform === "win32", exe = win ? ".exe" : "";
const fail = m => { console.error("\n" + m); process.exit(1); };
const jdks = path.join(os.homedir(), "android-tools", "jdk"), JAVA = process.env.JAVA_HOME || (fs.existsSync(jdks) ? fs.readdirSync(jdks).map(d => path.join(jdks, d)).find(d => fs.existsSync(path.join(d, "bin", "jarsigner" + exe))) : "");
if (!JAVA || !fs.existsSync(path.join(JAVA, "bin", "jarsigner" + exe))) fail("Java 21 was not found. Set JAVA_HOME to its folder.");
const docs = win ? spawnSync("powershell", ["-NoProfile", "-Command", "[Environment]::GetFolderPath('MyDocuments')"], { encoding: "utf8" }).stdout?.trim() : "";
const KEY = path.resolve(process.env.DOST_KEY_FILE || path.join(docs || path.join(os.homedir(), "Documents"), "Deadline Dost key", "upload-key.p12"));
const { version } = JSON.parse(fs.readFileSync(path.join(HERE, "package.json"), "utf8")), IN = path.join(HERE, "dist", `deadline-dost-${version}-unsigned.aab`), OUT = path.join(HERE, "dist", `deadline-dost-${version}.aab`), TMP = OUT + ".part";
if (!fs.existsSync(IN)) fail("There is no release file yet. Run: node exam-app/android-app/build.mjs release");
if (path.relative(path.resolve(HERE, "../.."), KEY).split(path.sep)[0] !== ".." && !path.isAbsolute(path.relative(path.resolve(HERE, "../.."), KEY))) fail("Keep the key outside the project folder.");
const tool = (name, args, stdio = "inherit") => spawnSync(path.join(JAVA, "bin", name + exe), args, { stdio, encoding: "utf8" });

if (!fs.existsSync(KEY)) {
  console.log("Making your signing key in:\n  " + KEY + "\n\nChoose a password (at least 6 characters) and type it twice. Nothing shows while you type. Save it in your password manager.\n");
  fs.mkdirSync(path.dirname(KEY), { recursive: true });
  const r = tool("keytool", ["-genkeypair", "-keystore", KEY, "-storetype", "PKCS12", "-alias", "upload", "-keyalg", "RSA", "-keysize", "4096", "-validity", "10950", "-dname", "CN=Deadline Dost"]);
  if (r.status !== 0 || !fs.existsSync(KEY)) fail("The key was not made. Run this again.");
  console.log("\nKey made. Now type the same password once more to sign the app.\n");
} else console.log("Using your key in:\n  " + KEY + "\n\nType its password to sign the app.\n");

fs.rmSync(TMP, { force: true });
const s = tool("jarsigner", ["-keystore", KEY, "-storetype", "PKCS12", "-sigalg", "SHA256withRSA", "-digestalg", "SHA-256", "-signedjar", TMP, IN, "upload"]);
if (s.status !== 0) { fs.rmSync(TMP, { force: true }); fail("Not signed: the password may be wrong. Run this again."); }
const check = tool("jarsigner", ["-verify", TMP], "pipe"), cert = tool("keytool", ["-printcert", "-jarfile", TMP], "pipe").stdout || "";
if (check.status !== 0 || !/jar verified/.test(check.stdout) || !/CN=Deadline Dost/.test(cert)) { fs.rmSync(TMP, { force: true }); fail("The signed file did not pass its check, so it was removed."); }
fs.renameSync(TMP, OUT);
console.log("\nSigned and checked. Upload this file to Google Play:\n  " + OUT + "\n\nKey fingerprint (safe to share), SHA-256:\n  " + (cert.match(/SHA256: ([0-9A-F:]+)/) || [])[1] + "\n\nNow copy the key file to a second safe place, such as a USB drive:\n  " + KEY);
