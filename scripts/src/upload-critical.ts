import * as ftp from "basic-ftp";
import path from "path";

const dir = process.env.FTP_DIR ?? "/szakmester.hu/public_html/";
const distDir = path.resolve(import.meta.dirname, "../../artifacts/szakmester/dist-static");

const client = new ftp.Client();
client.ftp.verbose = false;

try {
  await client.access({
    host: process.env.FTP_HOST!,
    user: process.env.FTP_USER!,
    password: process.env.FTP_PASSWORD!,
    secure: false,
  });
  await client.cd(dir);

  await client.uploadFrom(path.join(distDir, ".htaccess"), ".htaccess");
  console.log("✅ .htaccess feltöltve");

  await client.uploadFrom(path.join(distDir, "index.php"), "index.php");
  console.log("✅ index.php feltöltve");

  console.log("🎉 Kész!");
} finally {
  client.close();
}
