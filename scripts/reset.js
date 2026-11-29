// Demo verisini sıfırlar: veritabanını ve yüklenen görselleri siler. Admin şifresi de silinir.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
for (const d of ['data', 'uploads']) fs.rmSync(path.join(root, d), { recursive: true, force: true });
console.log('Veriler silindi. "npm start" ile site örnek verilerle yeniden kurulur.');
