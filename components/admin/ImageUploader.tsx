"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { CloseIcon } from "@/components/ui/icons";
import type { ProductImageRow } from "@/lib/supabase/types";

const MAX_IMAGES = 4; // mirrors the product_images trigger and the action

type Existing = { id: string; url: string; alt: string | null };
type Pending = { file: File; preview: string };

/**
 * Product gallery editor — up to 4 images.
 *
 * Posts two things to the Server Action:
 *   - `existingImages`: JSON of the images to KEEP, in display order.
 *     Anything absent from that list is deleted (row and storage object).
 *   - `images`: the new File objects, as normal multipart parts.
 *
 * The 4-image cap is enforced here for feedback, in the action for
 * correctness, and by a database trigger as the backstop.
 */
export function ImageUploader({
  initial,
  error,
}: {
  initial: ProductImageRow[];
  error?: string;
}) {
  const [existing, setExisting] = useState<Existing[]>(
    initial.map((i) => ({ id: i.id, url: i.url, alt: i.alt })),
  );
  const [pending, setPending] = useState<Pending[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  const total = existing.length + pending.length;
  const room = MAX_IMAGES - total;

  // Object URLs are a memory leak if you never revoke them.
  useEffect(() => {
    return () => {
      pending.forEach((p) => URL.revokeObjectURL(p.preview));
    };
  }, [pending]);

  const addFiles = (files: FileList | null) => {
    if (!files?.length) return;
    const accepted = Array.from(files).slice(0, Math.max(0, room));
    setPending((prev) => [
      ...prev,
      ...accepted.map((file) => ({ file, preview: URL.createObjectURL(file) })),
    ]);
    syncFileInput([...pending.map((p) => p.file), ...accepted]);
  };

  /**
   * A file input's FileList is read-only, so removing one pending file means
   * rebuilding the input's list. DataTransfer is the only way to do that.
   */
  const syncFileInput = (files: File[]) => {
    if (!inputRef.current) return;
    const dt = new DataTransfer();
    files.forEach((f) => dt.items.add(f));
    inputRef.current.files = dt.files;
  };

  const removePending = (index: number) => {
    const next = pending.filter((_, i) => i !== index);
    URL.revokeObjectURL(pending[index].preview);
    setPending(next);
    syncFileInput(next.map((p) => p.file));
  };

  const move = (index: number, delta: number) => {
    const target = index + delta;
    if (target < 0 || target >= existing.length) return;
    const next = [...existing];
    [next[index], next[target]] = [next[target], next[index]];
    setExisting(next);
  };

  return (
    <div>
      <input type="hidden" name="existingImages" value={JSON.stringify(existing.map(({ id, alt }) => ({ id, alt })))} readOnly />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {existing.map((img, i) => (
          <figure key={img.id} className="group relative">
            <div className="relative aspect-[4/5] overflow-hidden border border-line bg-stone">
              <Image src={img.url} alt={img.alt ?? ""} fill sizes="200px" className="object-cover" />
              {i === 0 && (
                <span className="absolute left-1 top-1 bg-ink px-1.5 py-0.5 text-[0.55rem] uppercase tracking-[0.14em] text-paper">
                  Main
                </span>
              )}
              <button
                type="button"
                aria-label="Remove image"
                onClick={() => setExisting((prev) => prev.filter((e) => e.id !== img.id))}
                className="absolute right-1 top-1 bg-paper/90 p-1 text-ink opacity-0 transition-opacity group-hover:opacity-100 focus:opacity-100"
              >
                <CloseIcon className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="mt-1.5 flex gap-1">
              <button
                type="button"
                onClick={() => move(i, -1)}
                disabled={i === 0}
                aria-label="Move left"
                className="flex-1 border border-line py-1 text-[0.6rem] text-fog hover:border-ink hover:text-ink disabled:opacity-30"
              >
                ←
              </button>
              <button
                type="button"
                onClick={() => move(i, 1)}
                disabled={i === existing.length - 1}
                aria-label="Move right"
                className="flex-1 border border-line py-1 text-[0.6rem] text-fog hover:border-ink hover:text-ink disabled:opacity-30"
              >
                →
              </button>
            </div>

            <input
              value={img.alt ?? ""}
              onChange={(e) =>
                setExisting((prev) =>
                  prev.map((p) => (p.id === img.id ? { ...p, alt: e.target.value } : p)),
                )
              }
              placeholder="Alt text"
              aria-label={`Alt text for image ${i + 1}`}
              className="mt-1.5 w-full border border-line px-2 py-1 text-[0.68rem] focus:border-ink focus:outline-none"
            />
          </figure>
        ))}

        {pending.map((p, i) => (
          <figure key={p.preview} className="group relative">
            <div className="relative aspect-[4/5] overflow-hidden border border-dashed border-ink/40 bg-stone">
              {/* Local object URL — next/image can't optimize it, and there
                  is nothing to optimize before it is uploaded. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.preview} alt="" className="h-full w-full object-cover" />
              <span className="absolute left-1 top-1 bg-ember px-1.5 py-0.5 text-[0.55rem] uppercase tracking-[0.14em] text-paper">
                New
              </span>
              <button
                type="button"
                aria-label="Remove image"
                onClick={() => removePending(i)}
                className="absolute right-1 top-1 bg-paper/90 p-1 text-ink"
              >
                <CloseIcon className="h-3.5 w-3.5" />
              </button>
            </div>
            <p className="mt-1.5 truncate text-[0.6rem] text-fog">{p.file.name}</p>
          </figure>
        ))}

        {room > 0 && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="flex aspect-[4/5] flex-col items-center justify-center gap-1 border border-dashed border-line text-fog transition-colors hover:border-ink hover:text-ink"
          >
            <span className="text-2xl leading-none">+</span>
            <span className="text-[0.6rem]">Add image</span>
          </button>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        name="images"
        multiple
        accept="image/jpeg,image/png,image/webp,image/avif"
        onChange={(e) => addFiles(e.target.files)}
        className="sr-only"
      />

      <p className="mt-3 text-xs text-fog">
        {total}/{MAX_IMAGES} images. The first is the main shot used on cards and in the basket.
        JPG, PNG, WEBP or AVIF, up to 5MB each. 4:5 portrait works best.
      </p>

      {error && <p className="mt-1.5 text-xs text-ember">{error}</p>}
    </div>
  );
}
