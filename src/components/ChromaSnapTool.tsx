import {
  useRef,
  useState,
  type ChangeEvent,
  type CSSProperties,
  type DragEvent,
} from 'react';
import { COPY, type Lang } from '../content';
import {
  downloadPalettePng,
  extractPaletteFromRgba,
  isSupportedImageFile,
  pickAccessibleInk,
  sampleImageFile,
} from '../utils/chromaSnap';

interface ChromaSnapToolProps {
  lang: Lang;
  customPalette: readonly string[] | null;
  uploadedPreview: string | null;
  onPaletteExtracted: (palette: string[], previewUrl: string, rgba: Uint8ClampedArray) => void;
  onResetColors: () => void;
  rgbaCache: Uint8ClampedArray | null;
}

export function ChromaSnapTool({
  lang,
  customPalette,
  uploadedPreview,
  onPaletteExtracted,
  onResetColors,
  rgbaCache,
}: ChromaSnapToolProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const [seed, setSeed] = useState(1);
  const [busy, setBusy] = useState(false);

  const activePalette = customPalette ?? COPY.projects.chromasnap.palette;

  const processFile = async (file: File | undefined) => {
    if (!file) return;
    if (!isSupportedImageFile(file)) {
      setErrorMsg(COPY.chromaTool.invalidFile[lang]);
      return;
    }

    setBusy(true);
    setErrorMsg(null);
    try {
      const nextSeed = 1;
      setSeed(nextSeed);
      const { palette, dataUrl, rgba } = await sampleImageFile(file, nextSeed);
      onPaletteExtracted(palette, dataUrl, rgba);
    } catch {
      setErrorMsg(COPY.chromaTool.readError[lang]);
    } finally {
      setBusy(false);
    }
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    void processFile(file);
    // Reset input value so selecting the same file again still triggers onChange
    event.target.value = '';
  };

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    void processFile(file);
  };

  const handleShuffle = () => {
    if (rgbaCache && uploadedPreview) {
      const nextSeed = seed + 1;
      setSeed(nextSeed);
      const nextPalette = extractPaletteFromRgba(rgbaCache, 5, nextSeed);
      onPaletteExtracted(nextPalette, uploadedPreview, rgbaCache);
      return;
    }
    // Rotate existing palette when shuffling without a cached bitmap
    const rotated = [...activePalette.slice(1), activePalette[0]];
    if (uploadedPreview && rgbaCache) {
      onPaletteExtracted(rotated, uploadedPreview, rgbaCache);
    } else {
      const nextSeed = seed + 1;
      setSeed(nextSeed);
      onPaletteExtracted(rotated, uploadedPreview ?? '', new Uint8ClampedArray(0));
    }
  };

  const handleCopyHex = async (hex: string) => {
    try {
      await navigator.clipboard.writeText(hex);
    } catch {
      // Clipboard fallback
    }
    setCopiedHex(hex);
    window.setTimeout(() => setCopiedHex(null), 1500);
  };

  const openFilePicker = () => {
    inputRef.current?.click();
  };

  return (
    <div className="chroma-tool" data-testid="chromasnap-tool">
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        className="sr-only-input"
        onChange={handleFileChange}
        data-testid="chromasnap-file-input"
        tabIndex={-1}
        aria-hidden="true"
      />

      <div
        className={`chroma-dropzone${isDragging ? ' is-dragging' : ''}${uploadedPreview ? ' has-photo' : ''}`}
        onDragEnter={handleDragOver}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        data-testid="chromasnap-dropzone"
      >
        {uploadedPreview ? (
          <div className="chroma-preview-row">
            <img
              src={uploadedPreview}
              alt="Uploaded preview"
              className="chroma-preview-img"
              data-testid="chromasnap-preview-img"
            />
            <div className="chroma-preview-actions">
              <p className="chroma-drop-hint">{COPY.chromaTool.dropHint[lang]}</p>
              <button
                type="button"
                className="brutal-btn brutal-btn-sm"
                style={{ '--btn-bg': '#7EE0C3' } as CSSProperties}
                onClick={openFilePicker}
                disabled={busy}
                data-testid="chromasnap-upload-btn"
              >
                {COPY.chromaTool.changeButton[lang]}
              </button>
            </div>
          </div>
        ) : (
          <div className="chroma-empty-state">
            <p className="pp-upload-title">{COPY.chromaTool.dropTitle[lang]}</p>
            <p className="pp-upload-sub">{COPY.chromaTool.dropHint[lang]}</p>
            <button
              type="button"
              className="brutal-btn"
              style={{ '--btn-bg': '#7EE0C3' } as CSSProperties}
              onClick={openFilePicker}
              disabled={busy}
              data-testid="chromasnap-upload-btn"
            >
              {COPY.chromaTool.chooseButton[lang]}
            </button>
          </div>
        )}
      </div>

      {errorMsg && (
        <p className="chroma-error" role="alert" data-testid="chromasnap-error">
          {errorMsg}
        </p>
      )}

      <div
        className="pp-palette-strip chroma-live-strip"
        dir="ltr"
        aria-label="ChromaSnap extracted palette"
        data-testid="chromasnap-palette"
      >
        {activePalette.map((hex) => (
          <button
            key={hex}
            type="button"
            className="pp-swatch"
            style={{
              backgroundColor: hex,
              color: pickAccessibleInk(hex),
            }}
            onClick={() => handleCopyHex(hex)}
          >
            <span dir="ltr">{copiedHex === hex ? COPY.talk.copied[lang] : hex}</span>
          </button>
        ))}
      </div>

      <div className="chroma-controls">
        <button
          type="button"
          className="brutal-btn brutal-btn-sm"
          style={{ '--btn-bg': '#FFE066' } as CSSProperties}
          onClick={handleShuffle}
          disabled={busy}
          data-testid="chromasnap-shuffle-btn"
        >
          {COPY.chromaTool.shuffle[lang]}
        </button>

        <button
          type="button"
          className="brutal-btn brutal-btn-sm"
          style={{ '--btn-bg': '#B5E2FA' } as CSSProperties}
          onClick={() => downloadPalettePng(activePalette)}
          disabled={busy}
          data-testid="chromasnap-download-btn"
        >
          {COPY.chromaTool.downloadPng[lang]}
        </button>

        {customPalette && (
          <button
            type="button"
            className="brutal-btn brutal-btn-sm chroma-reset-btn"
            style={{ '--btn-bg': 'var(--paper)' } as CSSProperties}
            onClick={onResetColors}
            data-testid="chromasnap-reset-btn"
          >
            {COPY.chromaTool.resetColors[lang]}
          </button>
        )}
      </div>
    </div>
  );
}
