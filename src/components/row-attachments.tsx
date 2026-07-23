"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { api, type Attachment } from "@/lib/client";

function sizeLabel(n: number): string {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${Math.round(n / 1024)} KB`;
  return `${(n / (1024 * 1024)).toFixed(1)} MB`;
}

// Receipts / photos / PDFs attached to a row, shown in the Row Detail slide-over.
export function RowAttachments({
  rowId,
  readOnly = false,
}: {
  rowId: string;
  readOnly?: boolean;
}) {
  const [items, setItems] = useState<Attachment[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const fileInput = useRef<HTMLInputElement>(null);

  const load = useCallback(() => {
    api.listAttachments(rowId).then(setItems).catch(() => setItems([]));
  }, [rowId]);
  useEffect(() => load(), [load]);

  async function upload(file: File) {
    setBusy(true);
    setError("");
    try {
      await api.uploadAttachment(rowId, file);
      load();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
      if (fileInput.current) fileInput.current.value = "";
    }
  }

  async function remove(id: string) {
    await api.deleteAttachment(id);
    load();
  }

  return (
    <div className="space-y-2">
      {items.length > 0 && (
        <ul className="grid grid-cols-2 gap-2">
          {items.map((a) => (
            <li
              key={a.id}
              className="group relative overflow-hidden rounded-lg border border-border bg-muted/30"
            >
              <a
                href={`/api/attachments/${a.id}`}
                target="_blank"
                rel="noreferrer"
                className="block"
              >
                {a.mime.startsWith("image/") ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={`/api/attachments/${a.id}`}
                    alt={a.filename}
                    className="h-24 w-full object-cover"
                  />
                ) : (
                  <div className="flex h-24 items-center justify-center text-3xl">📄</div>
                )}
                <div className="truncate px-2 py-1 text-xs">
                  <div className="truncate font-medium">{a.filename}</div>
                  <div className="text-muted-foreground">{sizeLabel(a.size)}</div>
                </div>
              </a>
              {!readOnly && (
                <button
                  onClick={() => remove(a.id)}
                  aria-label="Delete attachment"
                  className="absolute right-1 top-1 hidden rounded bg-background/80 px-1.5 text-muted-foreground hover:text-destructive group-hover:block"
                >
                  ✕
                </button>
              )}
            </li>
          ))}
        </ul>
      )}

      {!readOnly && (
        <>
          <input
            ref={fileInput}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif,application/pdf"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) upload(f);
            }}
          />
          <Button
            size="sm"
            variant="outline"
            className="w-full"
            disabled={busy}
            onClick={() => fileInput.current?.click()}
          >
            {busy ? "Uploading…" : "📎 Attach receipt / photo / PDF"}
          </Button>
          {error && <p className="text-xs text-destructive">{error}</p>}
        </>
      )}
      {readOnly && items.length === 0 && (
        <p className="text-xs text-muted-foreground">No attachments.</p>
      )}
    </div>
  );
}
