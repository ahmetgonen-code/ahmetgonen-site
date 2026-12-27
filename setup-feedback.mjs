import { writeFile, rename } from "node:fs/promises";
import {
  windows,
  unprotect,
  promptSecret,
  secretPath,
  recipient,
  transport,
  flush,
} from "./feedback-mail.mjs";

try {
  const user = await recipient();
  console.log("INDUSTRY 5.5 — " + user);
  console.log(
    "Google uygulama şifresi oluşturun: https://myaccount.google.com/apppasswords",
  );
  console.log(
    "Normal Gmail şifrenizi girmeyin. İptal etmek için pencereyi kapatın.",
  );
  const sealed = await promptSecret();
  const pass = await unprotect(sealed);
  if (!/^[a-z]{16}$/i.test(pass)) throw Error();
  const smtp = transport(user, pass);
  await smtp.verify();
  await writeFile(secretPath + ".new", sealed, { mode: 0o600 });
  await rename(secretPath + ".new", secretPath);
  console.log("Gmail bağlantısı doğrulandı. Otomatik bildirim etkin.");
  await flush();
  await notify("Gmail bağlantısı doğrulandı. Görüş bildirimleri etkin.");
} catch {
  console.error(
    "Kurulum tamamlanamadı. Adresi, uygulama şifresini ve bağlantıyı kontrol edin.",
  );
  process.exitCode = 1;
  await notify(
    "Bildirimler etkinleştirilemedi. Yeniden denemek için Gmail-Kurulum.cmd dosyasını açın.",
  );
}

async function notify(text) {
  await windows(
    "[void][Reflection.Assembly]::LoadWithPartialName('System.Windows.Forms');[void][Windows.Forms.MessageBox]::Show([Console]::In.ReadToEnd(),'INDUSTRY 5.5')",
    text,
    60000,
  ).catch(() => {});
}
