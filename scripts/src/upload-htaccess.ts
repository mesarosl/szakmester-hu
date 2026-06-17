import * as ftp from "basic-ftp";
import fs from "fs";
import path from "path";

const HTACCESS = path.resolve(
  import.meta.dirname,
  "../../artifacts/szakmester/dist-static/.htaccess"
);

const dir = process.env.FTP_DIR ?? "/szakmester.hu/public_html/";

console.log("📄 .htaccess tartalom:");
console.log(fs.readFileSync(HTACCESS, "utf8"));

const client = new ftp.Client();
try {
  await client.access({
    host: process.env.FTP_HOST!,
    user: process.env.FTP_USER!,
    password: process.env.FTP_PASSWORD!,
    secure: false,
  });
  await client.cd(dir);
  await client.uploadFrom(HTACCESS, ".htaccess");
  console.log("✅ .htaccess sikeresen feltöltve!");
} finally {
  client.close();
}
