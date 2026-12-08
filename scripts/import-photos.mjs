// Importa el archivo scrapbook-photos.zip (exportado desde el modo edición) a public/photos/.
// Uso: npm run photos:import -- "C:/ruta/a/scrapbook-photos.zip"
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const zipPath = process.argv[2];
if (!zipPath) {
  console.error('Indica la ruta del .zip: npm run photos:import -- "ruta/scrapbook-photos.zip"');
  process.exit(1);
}

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const outDir = path.join(root, "public", "photos");
const zip = readFileSync(zipPath);

// Directorio central (el .zip lo genera la propia app, sin compresión).
const endOffset = zip.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
if (endOffset < 0) throw new Error("El archivo no es un .zip válido");
const count = zip.readUInt16LE(endOffset + 10);
let cursor = zip.readUInt32LE(endOffset + 16);

mkdirSync(outDir, { recursive: true });
const written = [];
for (let i = 0; i < count; i++) {
  if (zip.readUInt32LE(cursor) !== 0x02014b50) throw new Error("Directorio del .zip dañado");
  const method = zip.readUInt16LE(cursor + 10);
  const size = zip.readUInt32LE(cursor + 20);
  const nameLength = zip.readUInt16LE(cursor + 28);
  const extraLength = zip.readUInt16LE(cursor + 30);
  const commentLength = zip.readUInt16LE(cursor + 32);
  const localOffset = zip.readUInt32LE(cursor + 42);
  const name = zip.toString("utf8", cursor + 46, cursor + 46 + nameLength);
  cursor += 46 + nameLength + extraLength + commentLength;

  if (method !== 0) throw new Error(`Formato no soportado en ${name}: usa el .zip exportado por la app`);
  const base = path.basename(name);
  if (!name.startsWith("photos/") || !/^[\w.-]+$/.test(base)) continue;

  const localNameLength = zip.readUInt16LE(localOffset + 26);
  const localExtraLength = zip.readUInt16LE(localOffset + 28);
  const start = localOffset + 30 + localNameLength + localExtraLength;
  writeFileSync(path.join(outDir, base), zip.subarray(start, start + size));
  written.push(base);
}

const manifest = JSON.parse(readFileSync(path.join(outDir, "manifest.json"), "utf8"));
const photos = Object.entries(manifest.photos ?? {});
const missing = photos.filter(([, p]) => p.file && !written.includes(p.file)).map(([id]) => id);
if (missing.length) throw new Error(`Faltan archivos en el .zip para: ${missing.join(", ")}`);

console.log(`✓ ${written.length - 1} fotos y manifest.json importados en public/photos/`);
for (const [id, p] of photos) console.log(`  · ${id}: ${p.file ?? "(solo encuadre)"}  x=${p.x} y=${p.y} zoom=${p.zoom}`);
