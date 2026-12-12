import fs from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { MspService } = require('../../backend/src/services/msp-service.js');

const frontendDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outPath = path.join(frontendDir, 'src', 'generated', 'msp-price-list.json');

const service = new MspService();
const current = service.getCurrentMsp();

const latestSeason = (rows) => {
  const active = rows
    .filter((r) => r.crop_year)
    .sort((a, b) => b.crop_year - a.crop_year);
  return active[0]?.marketing_season || '';
};

const kharif = current.filter((r) => r.season === 'kharif');
const rabi = current.filter((r) => r.season === 'rabi');
const commercial = current.filter((r) => r.season === 'commercial');

const payload = {
  meta: {
    source_primary: service.meta.source_primary,
    source_secondary: service.meta.source_secondary,
    last_snapshot_at: service.meta.last_snapshot_at,
    commodities_count: current.length,
    kharif_marketing_season: latestSeason(kharif),
    rabi_marketing_season: latestSeason(rabi),
  },
  kharif,
  rabi,
  commercial,
};

await fs.mkdir(path.dirname(outPath), { recursive: true });
await fs.writeFile(outPath, `${JSON.stringify(payload, null, 2)}\n`);
console.log(`[build-tool-data] Wrote ${current.length} MSP crops (kharif: ${kharif.length}, rabi: ${rabi.length}, commercial: ${commercial.length}).`);
