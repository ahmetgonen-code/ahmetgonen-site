import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { homedir } from "node:os";
import { join } from "node:path";
import {
  access,
  mkdir,
  readdir,
  readFile,
  rename,
  rm,
  writeFile,
} from "node:fs/promises";
import { randomUUID } from "node:crypto";
import nodemailer from "nodemailer";

export const directory = join(homedir(), "Industry55-Feedback");
export const secretPath = join(directory, "gmail.dpapi");
export async function recipient() {
  const address = (
    await readFile(join(directory, "recipient.txt"), "utf8")
  ).trim();
  if (!/^[a-z0-9._+-]+@gmail\.com$/i.test(address))
    throw Error("Invalid recipient");
  return address;
}
export async function windows(command, input = "", timeout = 15000) {
  const child = promisify(execFile)(
    "powershell.exe",
    [
      "-NoProfile",
      "-NonInteractive",
      "-Command",
      "$ErrorActionPreference='Stop';[Console]::InputEncoding=[Text.UTF8Encoding]::new($false);[Console]::OutputEncoding=[Text.UTF8Encoding]::new($false);" + command,
    ],
    { windowsHide: true, timeout },
  );
  child.child.stdin.end(input);
  return (await child).stdout.trim();
}

const init =
  "[void][Reflection.Assembly]::LoadWithPartialName('System.Security');";
const encrypt =
  "[Console]::Write([Convert]::ToBase64String([Security.Cryptography.ProtectedData]::Protect([Text.Encoding]::UTF8.GetBytes($value),$null,'CurrentUser')))";
export function protect(value) {
  return windows(init + "$value=[Console]::In.ReadToEnd();" + encrypt, value);
}
export function unprotect(value) {
  return windows(
    init +
      "[Console]::Write([Text.Encoding]::UTF8.GetString([Security.Cryptography.ProtectedData]::Unprotect([Convert]::FromBase64String([Console]::In.ReadToEnd()),$null,'CurrentUser')))",
    value,
  );
}
export function promptSecret() {
  return windows(
    init +
      `
[void][Reflection.Assembly]::LoadWithPartialName('System.Windows.Forms')
[void][Reflection.Assembly]::LoadWithPartialName('System.Drawing')
$form=New-Object Windows.Forms.Form
$form.Text='INDUSTRY 5.5 - Gmail'
$form.ClientSize=New-Object Drawing.Size(420,145)
$form.StartPosition='CenterScreen'
$form.TopMost=$true
$label=New-Object Windows.Forms.Label
$label.Text='Google uygulama şifrenizi girin (16 karakter). Normal şifrenizi kullanmayın.'
$label.SetBounds(16,12,390,36)
$box=New-Object Windows.Forms.TextBox
$box.UseSystemPasswordChar=$true
$box.SetBounds(16,55,386,25)
$ok=New-Object Windows.Forms.Button
$ok.Text='Doğrula'
$ok.SetBounds(290,92,112,32)
$ok.DialogResult='OK'
$form.Controls.AddRange(@($label,$box,$ok))
$form.AcceptButton=$ok
if($form.ShowDialog() -ne 'OK'){exit 1}
$value=$box.Text.Replace(' ','')
$form.Dispose()
` +
      encrypt,
    "",
    600000,
  );
}
export function transport(user, pass) {
  return nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: { user, pass },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 20000,
    disableFileAccess: true,
    disableUrlAccess: true,
  });
}
export function message(address, entry) {
  return {
    from: address,
    to: address,
    messageId: "<industry55-" + entry.id + "@gmail.com>",
    subject: "INDUSTRY 5.5 · Yeni görüş · " + entry.rating + "/5",
    text: [
      "INDUSTRY 5.5",
      "Puan: " + entry.rating + "/5",
      "Tarih: " + new Date(entry.time).toLocaleString("tr-TR"),
      "",
      "Kullanıcı yorumu:",
      entry.comment || "Yorum bırakılmadı.",
    ].join("\n"),
  };
}
export async function enqueue(root, { rating, comment }) {
  const dir = join(root, "pending");
  await mkdir(dir, { recursive: true });
  const id = randomUUID(),
    path = join(dir, id);
  await writeFile(
    path + ".tmp",
    JSON.stringify({ rating, comment, id, time: Date.now() }),
    { mode: 0o600, flag: "wx" },
  );
  await rename(path + ".tmp", path + ".json");
}
export async function drain(root, send) {
  const dir = join(root, "pending");
  let files;
  try {
    files = await readdir(dir);
  } catch (e) {
    if (e.code === "ENOENT") return;
    throw e;
  }
  for (const name of files) {
    if (!/^[a-f0-9-]+\.json$/.test(name)) continue;
    const path = join(dir, name),
      lock = path + ".lock";
    try {
      await writeFile(lock, String(Date.now()), { flag: "wx" });
    } catch (e) {
      if (e.code !== "EEXIST") throw e;
      const timestamp = Number(await readFile(lock, "utf8").catch(() => ""));
      if (timestamp > 0 && Date.now() - timestamp > 300000)
        await rm(lock, { force: true });
      continue;
    }
    try {
      const raw = await readFile(path, "utf8").catch((e) => {
        if (e.code !== "ENOENT") throw e;
      });
      if (!raw) continue;
      await send(JSON.parse(raw));
      await rm(path);
    } finally {
      await rm(lock, { force: true });
    }
  }
}
let running = false;
export async function flush() {
  if (running || process.env.IND55_TEST === "1") return;
  running = true;
  try {
    if (
      !(await access(secretPath).then(
        () => true,
        () => false,
      ))
    )
      return;
    let smtp;
    const address = await recipient();
    await drain(directory, async (entry) => {
      smtp ??= transport(
        address,
        await unprotect(await readFile(secretPath, "utf8")),
      );
      const result = await smtp.sendMail(message(address, entry));
      if (!result.accepted.length) throw Error();
    });
  } catch {
    console.warn(
      "INDUSTRY 5.5: E-posta bekliyor. Gmail ayarlarını kontrol edin.",
    );
  } finally {
    running = false;
  }
}
export function startQueue(server) {
  if (!server || process.env.IND55_TEST === "1") return;
  const timer = setInterval(flush, 60000);
  timer.unref();
  server.once("close", () => clearInterval(timer));
  void flush();
}
