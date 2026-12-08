import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import {
  deletePhoto,
  getAllPhotos,
  putPhoto,
  requestPersistentStorage,
  type PhotoFrame,
  type PhotoRecord,
} from "./photoStore";
import {
  asset,
  buildExport,
  buildZip,
  canWriteToFolder,
  downloadBlob,
  writeToProjectFolder,
  type ExportEntry,
  type PhotoManifest,
  type PublishedPhoto,
} from "./photoExport";

type Mode = "edit" | "present";

type PhotoContextValue = {
  mode: Mode;
  setMode: (mode: Mode) => void;
  records: Record<string, PhotoRecord>;
  urlFor: (id: string) => string | undefined;
  frameFor: (id: string) => PhotoFrame | undefined;
  exportPhotos: (target: "folder" | "zip") => Promise<void>;
  savePhoto: (id: string, file: File) => Promise<void>;
  saveFrame: (id: string, frame: PhotoFrame) => Promise<void>;
  removePhoto: (id: string) => Promise<void>;
  notify: (message: string) => void;
};

const PhotoContext = createContext<PhotoContextValue | null>(null);

const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const ACCEPTED_EXTENSIONS = /\.(jpe?g|png|webp)$/i;
const ACCEPT_ATTRIBUTE = ".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp";
const MODE_KEY = "scrapbook-mode";
const CENTER: PhotoFrame = { x: 50, y: 50, zoom: 1 };

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

export function PhotoProvider({ children }: { children: ReactNode }) {
  const [records, setRecords] = useState<Record<string, PhotoRecord>>({});
  const [published, setPublished] = useState<Record<string, PublishedPhoto>>({});
  const [mode, setModeState] = useState<Mode>(() =>
    localStorage.getItem(MODE_KEY) === "edit" ? "edit" : "present",
  );
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<number | undefined>(undefined);
  const urlCache = useRef(new Map<string, { blob: Blob; url: string }>());

  const notify = useCallback((message: string) => {
    setToast(message);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 3600);
  }, []);

  const setMode = useCallback(
    (next: Mode) => {
      setModeState(next);
      localStorage.setItem(MODE_KEY, next);
      notify(
        next === "edit"
          ? "Modo edición: haz clic en cualquier foto para subirla o cambiarla"
          : "Modo presentación · pulsa E para volver a editar",
      );
    },
    [notify],
  );

  useEffect(() => {
    requestPersistentStorage();
    // Fotos publicadas junto con el sitio (exportadas a public/photos/).
    fetch(asset("photos/manifest.json"), { cache: "no-cache" })
      .then((response) =>
        response.ok && response.headers.get("content-type")?.includes("json")
          ? (response.json() as Promise<PhotoManifest>)
          : null,
      )
      .then((manifest) => {
        if (manifest?.version === 1) setPublished(manifest.photos);
      })
      .catch(() => undefined);
    getAllPhotos()
      .then((list) => setRecords(Object.fromEntries(list.map((item) => [item.id, item]))))
      .catch(() => notify("No se pudo abrir el almacenamiento local de fotos"));
    if (localStorage.getItem(MODE_KEY) !== "edit") {
      notify("Pulsa E para entrar al modo edición");
    }
  }, [notify]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (target && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)) return;
      if (event.key.toLowerCase() === "e") {
        setMode(mode === "edit" ? "present" : "edit");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mode, setMode]);

  useEffect(() => {
    const cache = urlCache.current;
    return () => {
      cache.forEach(({ url }) => URL.revokeObjectURL(url));
      cache.clear();
    };
  }, []);

  const urlFor = useCallback(
    (id: string) => {
      const blob = records[id]?.blob;
      const cache = urlCache.current;
      const cached = cache.get(id);
      if (!blob) {
        if (cached) {
          URL.revokeObjectURL(cached.url);
          cache.delete(id);
        }
        const file = published[id]?.file;
        return file ? asset(`photos/${file}`) : undefined;
      }
      if (cached?.blob === blob) return cached.url;
      if (cached) URL.revokeObjectURL(cached.url);
      const url = URL.createObjectURL(blob);
      cache.set(id, { blob, url });
      return url;
    },
    [records, published],
  );

  const frameFor = useCallback(
    (id: string): PhotoFrame | undefined => {
      const source = records[id] ?? published[id];
      return source ? { x: source.x, y: source.y, zoom: source.zoom } : undefined;
    },
    [records, published],
  );

  const exportPhotos = useCallback(
    async (target: "folder" | "zip") => {
      try {
        // Instantánea completa: fotos publicadas + cambios locales (los locales ganan).
        const ids = new Set([...Object.keys(published), ...Object.keys(records)]);
        const entries: ExportEntry[] = [];
        for (const id of ids) {
          const local = records[id];
          const pub = published[id];
          let blob = local?.blob;
          if (!blob && pub?.file) {
            const response = await fetch(asset(`photos/${pub.file}`));
            if (response.ok) blob = await response.blob();
          }
          const frame = local ?? pub;
          entries.push({ id, blob, x: frame.x, y: frame.y, zoom: frame.zoom });
        }
        if (entries.length === 0) {
          notify("Todavía no hay fotos guardadas para exportar");
          return;
        }
        const { manifest, files } = await buildExport(entries);
        if (target === "folder" && canWriteToFolder()) {
          const where = await writeToProjectFolder(manifest, files);
          notify(`${files.length} fotos exportadas en ${where}`);
        } else {
          downloadBlob(await buildZip(manifest, files), "scrapbook-photos.zip");
          notify(`${files.length} fotos exportadas en scrapbook-photos.zip`);
        }
      } catch (error) {
        if ((error as DOMException)?.name === "AbortError") return;
        notify("No se pudieron exportar las fotos");
      }
    },
    [records, published, notify],
  );

  const savePhoto = useCallback(
    async (id: string, file: File) => {
      const validType = ACCEPTED_TYPES.includes(file.type) || ACCEPTED_EXTENSIONS.test(file.name);
      if (!validType) {
        notify("Formato no válido. Usa una imagen JPG, JPEG, PNG o WEBP");
        return;
      }
      const record: PhotoRecord = {
        id,
        blob: new Blob([file], { type: file.type || "image/jpeg" }),
        ...CENTER,
        updatedAt: Date.now(),
      };
      try {
        await putPhoto(record);
        setRecords((current) => ({ ...current, [id]: record }));
        notify("Foto guardada ✓");
      } catch {
        notify("No se pudo guardar la foto en este navegador");
      }
    },
    [notify],
  );

  const saveFrame = useCallback(
    async (id: string, frame: PhotoFrame) => {
      const record: PhotoRecord = {
        ...(records[id] ?? { id }),
        ...frame,
        id,
        updatedAt: Date.now(),
      };
      try {
        await putPhoto(record);
        setRecords((current) => ({ ...current, [id]: record }));
      } catch {
        notify("No se pudo guardar el encuadre");
      }
    },
    [records, notify],
  );

  const removePhoto = useCallback(
    async (id: string) => {
      try {
        await deletePhoto(id);
        setRecords((current) => {
          const next = { ...current };
          delete next[id];
          return next;
        });
        notify("Foto quitada");
      } catch {
        notify("No se pudo quitar la foto");
      }
    },
    [notify],
  );

  const value = useMemo(
    () => ({
      mode,
      setMode,
      records,
      urlFor,
      frameFor,
      exportPhotos,
      savePhoto,
      saveFrame,
      removePhoto,
      notify,
    }),
    [mode, setMode, records, urlFor, frameFor, exportPhotos, savePhoto, saveFrame, removePhoto, notify],
  );

  return (
    <PhotoContext.Provider value={value}>
      {children}
      {toast && (
        <p className="scrap-toast" role="status">
          {toast}
        </p>
      )}
    </PhotoContext.Provider>
  );
}

export function usePhotos() {
  const context = useContext(PhotoContext);
  if (!context) throw new Error("usePhotos debe usarse dentro de PhotoProvider");
  return context;
}

export function ModeSwitch() {
  const { mode, setMode, exportPhotos } = usePhotos();
  if (mode !== "edit") return null;

  return (
    <div className="mode-switch">
      <span className="mode-badge">modo edición</span>
      {canWriteToFolder() && (
        <button
          type="button"
          onClick={() => void exportPhotos("folder")}
          title="Elige la carpeta public del proyecto: se guardan en public/photos"
        >
          exportar fotos al proyecto
        </button>
      )}
      <button type="button" onClick={() => void exportPhotos("zip")}>
        descargar .zip
      </button>
      <button type="button" onClick={() => setMode("present")}>
        ver presentación ▸
      </button>
    </div>
  );
}

export function EditablePhoto({
  id,
  label,
  alt,
  fallbackSrc,
  baseClass = "photo-placeholder",
  defaultFrame = CENTER,
}: {
  id: string;
  label: string;
  alt: string;
  fallbackSrc?: string;
  baseClass?: string;
  defaultFrame?: PhotoFrame;
}) {
  const { mode, records, urlFor, frameFor, savePhoto, saveFrame, removePhoto } = usePhotos();
  const record = records[id];
  const src = urlFor(id) ?? (fallbackSrc ? asset(fallbackSrc) : undefined);
  const [brokenSrc, setBrokenSrc] = useState<string | null>(null);
  const hasImage = Boolean(src) && brokenSrc !== src;
  const editing = mode === "edit";

  const savedFrame: PhotoFrame = frameFor(id) ?? defaultFrame;
  const [framing, setFraming] = useState(false);
  const [draft, setDraft] = useState<PhotoFrame>(savedFrame);
  const frame = framing ? draft : savedFrame;

  const inputRef = useRef<HTMLInputElement>(null);
  const slotRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ px: number; py: number; x: number; y: number } | null>(null);

  useEffect(() => {
    if (!editing) setFraming(false);
  }, [editing]);

  const openPicker = () => inputRef.current?.click();

  const startFraming = () => {
    setDraft(savedFrame);
    setFraming(true);
  };

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { px: event.clientX, py: event.clientY, x: draft.x, y: draft.y };
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const start = drag.current;
    const rect = slotRef.current?.getBoundingClientRect();
    if (!start || !rect) return;
    const dx = ((event.clientX - start.px) / rect.width) * 100;
    const dy = ((event.clientY - start.py) / rect.height) * 100;
    setDraft((current) => ({
      ...current,
      x: clamp(start.x - dx, 0, 100),
      y: clamp(start.y - dy, 0, 100),
    }));
  };

  const zoomBy = (delta: number) =>
    setDraft((current) => ({ ...current, zoom: clamp(current.zoom + delta, 1, 3) }));

  const onFramingKey = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const step = event.shiftKey ? 10 : 3;
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    };
    const move = moves[event.key];
    if (move) {
      event.preventDefault();
      setDraft((current) => ({
        ...current,
        x: clamp(current.x + move[0], 0, 100),
        y: clamp(current.y + move[1], 0, 100),
      }));
    } else if (event.key === "+" || event.key === "=") {
      zoomBy(0.1);
    } else if (event.key === "-") {
      zoomBy(-0.1);
    }
  };

  return (
    <div
      ref={slotRef}
      className={[
        baseClass,
        "photo-slot",
        hasImage ? "has-photo" : "",
        editing ? "is-editable" : "",
        framing ? "is-framing" : "",
      ].join(" ")}
    >
      {hasImage ? (
        <img
          className="photo-img"
          src={src}
          alt={alt}
          draggable={false}
          onError={() => setBrokenSrc(src ?? null)}
          style={{
            objectPosition: `${frame.x}% ${frame.y}%`,
            transform: `scale(${frame.zoom})`,
            transformOrigin: `${frame.x}% ${frame.y}%`,
          }}
        />
      ) : (
        <>
          {baseClass === "photo-placeholder" && <span className="photo-sun" aria-hidden="true" />}
          <span className="photo-label">{label}</span>
        </>
      )}

      {editing && (
        <>
          <input
            ref={inputRef}
            className="photo-input"
            type="file"
            accept={ACCEPT_ATTRIBUTE}
            data-photo-input={id}
            tabIndex={-1}
            aria-hidden="true"
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (file) void savePhoto(id, file);
            }}
          />

          {!framing && (
            <button
              className="photo-pick"
              type="button"
              onClick={openPicker}
              aria-label={`${hasImage ? "Reemplazar" : "Subir"} fotografía: ${label}`}
            >
              <span>{hasImage ? "cambiar foto" : "+ subir foto"}</span>
            </button>
          )}

          {!framing && hasImage && (
            <span className="photo-tools">
              <button type="button" onClick={startFraming}>
                encuadre
              </button>
              {record?.blob && (
                <button type="button" onClick={() => void removePhoto(id)}>
                  quitar
                </button>
              )}
            </span>
          )}

          {framing && (
            <>
              <div
                className="framing-overlay"
                role="application"
                aria-label="Arrastra para mover la foto. Flechas para mover, + y − para acercar o alejar"
                tabIndex={0}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={() => (drag.current = null)}
                onPointerCancel={() => (drag.current = null)}
                onWheel={(event) => zoomBy(event.deltaY < 0 ? 0.1 : -0.1)}
                onKeyDown={onFramingKey}
              />
              <div className="framing-bar">
                <button type="button" onClick={() => zoomBy(-0.15)} aria-label="Alejar">
                  −
                </button>
                <button type="button" onClick={() => zoomBy(0.15)} aria-label="Acercar">
                  +
                </button>
                <button type="button" onClick={() => setDraft(defaultFrame)}>
                  centrar
                </button>
                <button
                  type="button"
                  className="framing-done"
                  onClick={() => {
                    void saveFrame(id, draft);
                    setFraming(false);
                  }}
                >
                  listo
                </button>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}
