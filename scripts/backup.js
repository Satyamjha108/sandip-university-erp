import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, "..", "data");
const STORE_PATH = path.join(DATA_DIR, "erp-store.json");
const BACKUP_DIR = path.join(DATA_DIR, "backups");
const MAX_BACKUPS = 10;

function formatTimestamp(date = new Date()) {
  return date.toISOString().replace(/[:.]/g, "-");
}

function runBackup() {
  if (!fs.existsSync(STORE_PATH)) {
    console.log(`No store file found at ${STORE_PATH}; skipping backup.`);
    return;
  }

  fs.mkdirSync(BACKUP_DIR, { recursive: true });
  const backupName = `erp-store-${formatTimestamp()}.json`;
  const backupPath = path.join(BACKUP_DIR, backupName);

  fs.copyFileSync(STORE_PATH, backupPath);

  const backups = fs
    .readdirSync(BACKUP_DIR)
    .filter((file) => /^erp-store-.+\.json$/.test(file))
    .sort();

  const excess = backups.length - MAX_BACKUPS;
  if (excess > 0) {
    for (const oldFile of backups.slice(0, excess)) {
      fs.unlinkSync(path.join(BACKUP_DIR, oldFile));
    }
  }

  console.log(`Backup created: ${backupPath} (kept ${Math.min(backups.length, MAX_BACKUPS)} of max ${MAX_BACKUPS})`);
}

runBackup();
