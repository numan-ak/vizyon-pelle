// Başlatıcı: Node sürümünü kontrol eder, sonra sunucuyu açar.
const [maj, min] = process.versions.node.split('.').map(Number);
if (maj < 22 || (maj === 22 && min < 13)) {
  console.error(`\n  Node.js ${process.versions.node} çok eski. Lütfen https://nodejs.org adresinden Node.js 24 LTS kurun.\n`);
  process.exit(1);
}
// .env dosyası varsa anahtarları oradan okur (PHOTOROOM_API_KEY, ANTHROPIC_API_KEY…). Komut satırında verilen değerler önceliklidir.
try { process.loadEnvFile(new URL('./.env', import.meta.url)); console.log('  .env okundu'); } catch (e) { if (e.code !== 'ENOENT') console.warn('  .env okunamadı:', e.message); }
process.removeAllListeners('warning');
process.on('warning', (w) => { if (w.name !== 'ExperimentalWarning') console.warn(w); });
await import('./server.js');
