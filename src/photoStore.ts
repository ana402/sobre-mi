// Almacenamiento local de fotografías con IndexedDB (sin servidores externos).

export type PhotoFrame = {
  /** Posición horizontal del encuadre, 0–100 (object-position). */
  x: number;
  /** Posición vertical del encuadre, 0–100 (object-position). */
  y: number;
  /** Zoom del encuadre, 1–3. */
  zoom: number;
};

export type PhotoRecord = PhotoFrame & {
  id: string;
  /** Imagen subida por la usuaria. Si falta, se usa la imagen por defecto del espacio. */
  blob?: Blob;
  updatedAt: number;
};

const DB_NAME = "scrapbook-photos";
const STORE = "photos";
const VERSION = 1;

let dbPromise: Promise<IDBDatabase> | null = null;

function openDb(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE)) {
        db.createObjectStore(STORE, { keyPath: "id" });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => {
      dbPromise = null;
      reject(request.error);
    };
  });
  return dbPromise;
}

function run<T>(
  mode: IDBTransactionMode,
  action: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  return openDb().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const tx = db.transaction(STORE, mode);
        const request = action(tx.objectStore(STORE));
        tx.oncomplete = () => resolve(request.result);
        tx.onerror = () => reject(tx.error);
        tx.onabort = () => reject(tx.error);
      }),
  );
}

export function getAllPhotos(): Promise<PhotoRecord[]> {
  return run("readonly", (store) => store.getAll() as IDBRequest<PhotoRecord[]>);
}

export function putPhoto(record: PhotoRecord): Promise<IDBValidKey> {
  return run("readwrite", (store) => store.put(record));
}

export function deletePhoto(id: string): Promise<undefined> {
  return run("readwrite", (store) => store.delete(id));
}

/** Pide al navegador que no borre estos datos automáticamente cuando falte espacio. */
export function requestPersistentStorage(): void {
  navigator.storage?.persist?.().catch(() => undefined);
}
