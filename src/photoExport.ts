// Exporta las fotografías (IndexedDB + publicadas) como recursos estáticos con su encuadre.

import type { PhotoFrame } from "./photoStore";

export type PublishedPhoto = PhotoFrame & {
  /** Nombre del archivo dentro de la carpeta photos/, o null si solo se guardó el encuadre. */
  file: string | null;
};

export type PhotoManifest = {
  version: 1;
  exportedAt: string;
  photos: Record<string, PublishedPhoto>;
};

export type ExportEntry = PhotoFrame & { id: string; blob?: Blob };

const MAX_SIDE = 2000;
const EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

/** Ruta de un recurso estático respetando la base de Vite (necesario en GitHub Pages). */
export function asset(path: string): string {
  return `${import.meta.env.BASE_URL}${path.replace(/^\/+/, "")}`;
}

/** Reduce fotos muy grandes para que la página publicada cargue rápido. */
async function optimize(blob: Blob): Promise<Blob> {
  const type = EXTENSIONS[blob.type] ? blob.type : "image/jpeg";
  try {
    const bitmap = await createImageBitmap(blob);
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    if (scale === 1 && EXTENSIONS[blob.type]) {
      bitmap.close();
      return blob;
    }
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const result = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, 0.9));
    return result ?? blob;
  } catch {
    return blob;
  }
}

export async function buildExport(
  entries: ExportEntry[],
): Promise<{ manifest: PhotoManifest; files: { name: string; blob: Blob }[] }> {
  const manifest: PhotoManifest = { version: 1, exportedAt: new Date().toISOString(), photos: {} };
  const files: { name: string; blob: Blob }[] = [];
  for (const entry of entries) {
    let file: string | null = null;
    if (entry.blob) {
      const blob = await optimize(entry.blob);
      file = `${entry.id}.${EXTENSIONS[blob.type] ?? "jpg"}`;
      files.push({ name: file, blob });
    }
    manifest.photos[entry.id] = {
      file,
      x: Math.round(entry.x * 100) / 100,
      y: Math.round(entry.y * 100) / 100,
      zoom: Math.round(entry.zoom * 100) / 100,
    };
  }
  return { manifest, files };
}

/* ---------- Escritura directa en la carpeta public/ del proyecto ---------- */

type WritableFile = { write: (data: Blob | string) => Promise<void>; close: () => Promise<void> };
type FileHandle = { createWritable: () => Promise<WritableFile> };
type DirectoryHandle = {
  name: string;
  getDirectoryHandle: (name: string, options?: { create?: boolean }) => Promise<DirectoryHandle>;
  getFileHandle: (name: string, options?: { create?: boolean }) => Promise<FileHandle>;
};
type DirectoryPicker = (options?: { id?: string; mode?: "readwrite" }) => Promise<DirectoryHandle>;

export function canWriteToFolder(): boolean {
  return typeof (window as unknown as { showDirectoryPicker?: DirectoryPicker }).showDirectoryPicker === "function";
}

/** Pide la carpeta public/ del proyecto y escribe photos/<id>.<ext> y photos/manifest.json. */
export async function writeToProjectFolder(
  manifest: PhotoManifest,
  files: { name: string; blob: Blob }[],
): Promise<string> {
  const picker = (window as unknown as { showDirectoryPicker: DirectoryPicker }).showDirectoryPicker;
  const picked = await picker({ id: "scrapbook-public", mode: "readwrite" });
  const folder = picked.name === "photos" ? picked : await picked.getDirectoryHandle("photos", { create: true });
  const write = async (name: string, data: Blob | string) => {
    const handle = await folder.getFileHandle(name, { create: true });
    const writable = await handle.createWritable();
    await writable.write(data);
    await writable.close();
  };
  for (const file of files) await write(file.name, file.blob);
  await write("manifest.json", JSON.stringify(manifest, null, 2) + "\n");
  return picked.name === "photos" ? picked.name : `${picked.name}/photos`;
}

/* ---------- Alternativa: descarga .zip (sin compresión) ---------- */

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(data: Uint8Array): number {
  let crc = 0xffffffff;
  for (const byte of data) crc = CRC_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

export async function buildZip(manifest: PhotoManifest, files: { name: string; blob: Blob }[]): Promise<Blob> {
  const encoder = new TextEncoder();
  const all = [
    ...(await Promise.all(
      files.map(async (f) => ({ name: `photos/${f.name}`, data: new Uint8Array(await f.blob.arrayBuffer()) })),
    )),
    { name: "photos/manifest.json", data: encoder.encode(JSON.stringify(manifest, null, 2) + "\n") },
  ];
  const parts: BlobPart[] = [];
  const central: BlobPart[] = [];
  let offset = 0;
  let centralSize = 0;
  for (const file of all) {
    const name = encoder.encode(file.name);
    const crc = crc32(file.data);
    const local = new DataView(new ArrayBuffer(30));
    local.setUint32(0, 0x04034b50, true);
    local.setUint16(4, 20, true);
    local.setUint16(6, 0x0800, true);
    local.setUint32(14, crc, true);
    local.setUint32(18, file.data.length, true);
    local.setUint32(22, file.data.length, true);
    local.setUint16(26, name.length, true);
    parts.push(local.buffer, name, file.data);

    const entry = new DataView(new ArrayBuffer(46));
    entry.setUint32(0, 0x02014b50, true);
    entry.setUint16(4, 20, true);
    entry.setUint16(6, 20, true);
    entry.setUint16(8, 0x0800, true);
    entry.setUint32(16, crc, true);
    entry.setUint32(20, file.data.length, true);
    entry.setUint32(24, file.data.length, true);
    entry.setUint16(28, name.length, true);
    entry.setUint32(42, offset, true);
    central.push(entry.buffer, name);

    offset += 30 + name.length + file.data.length;
    centralSize += 46 + name.length;
  }
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true);
  end.setUint16(8, all.length, true);
  end.setUint16(10, all.length, true);
  end.setUint32(12, centralSize, true);
  end.setUint32(16, offset, true);
  return new Blob([...parts, ...central, end.buffer], { type: "application/zip" });
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
