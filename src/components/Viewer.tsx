import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import type { Plate } from "@/lib/content";
import { prefersReducedMotion } from "@/lib/motion";

type VTDocument = Document & { startViewTransition?: (cb: () => void) => { finished: Promise<void> } };

/** Full-screen viewer. The clicked picture grows into it; a click inside zooms. */
export function useViewer() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const paneRef = useRef<HTMLDivElement>(null);
  const thumbs = useRef<Record<string, HTMLElement | null>>({});
  const [open, setOpen] = useState<Plate | null>(null);
  const [zoomed, setZoomed] = useState(false);
  const [second, setSecond] = useState(false);

  // the picture itself travels between the rail and the viewer
  const morph = (plate: Plate, change: () => void, opening: boolean) => {
    const doc = document as VTDocument, thumb = thumbs.current[plate.id];
    if (!doc.startViewTransition || prefersReducedMotion() || !thumb) return change();
    if (opening) thumb.style.viewTransitionName = "plate";
    const vt = doc.startViewTransition(() => {
      thumb.style.viewTransitionName = opening ? "" : "plate";
      flushSync(change);
    });
    vt.finished.finally(() => (thumb.style.viewTransitionName = ""));
  };

  const show = (plate: Plate) => {
    morph(plate, () => {
      flushSync(() => setOpen(plate));
      dialogRef.current?.showModal();
    }, true);
  };
  const close = () => {
    if (!open) return;
    morph(open, () => {
      dialogRef.current?.close();
      setOpen(null);
      setZoomed(false);
      setSecond(false);
    }, false);
  };

  useEffect(() => {
    document.documentElement.classList.toggle("locked", !!open);
  }, [open]);

  const toggleZoom = (e: React.MouseEvent) => {
    const pane = paneRef.current!;
    const g = pane.getBoundingClientRect();
    const fx = (e.clientX - g.left) / g.width, fy = (e.clientY - g.top) / g.height;
    flushSync(() => setZoomed(!zoomed));
    pane.scrollLeft = fx * (pane.scrollWidth - pane.clientWidth);
    pane.scrollTop = fy * (pane.scrollHeight - pane.clientHeight);
  };

  // with a mouse the enlarged plate follows the pointer; with a finger it scrolls
  const look = (e: React.PointerEvent) => {
    if (!zoomed || e.pointerType !== "mouse") return;
    const pane = paneRef.current!, g = pane.getBoundingClientRect();
    pane.scrollLeft = ((e.clientX - g.left) / g.width) * (pane.scrollWidth - pane.clientWidth);
    pane.scrollTop = ((e.clientY - g.top) / g.height) * (pane.scrollHeight - pane.clientHeight);
  };

  const shown = open?.second && second ? open.second : open;

  const viewer = (
      <dialog
        ref={dialogRef}
        className="viewer"
        aria-label={open?.name}
        onCancel={(e) => {
          e.preventDefault();
          close();
        }}
      >
        {open && (
          <>
            <div className="viewer-bar">
              <strong>{open.name}</strong>
              {open.second && (
                <div className="switch" role="group" aria-label="Board">
                  <button aria-pressed={!second} onClick={() => setSecond(false)}>{open.label}</button>
                  <button aria-pressed={second} onClick={() => setSecond(true)}>{open.second.label}</button>
                </div>
              )}
              <button className="close" onClick={close}>Close</button>
            </div>
            {open.video ? (
              <div className="pane">
                <video src={open.video} poster={open.image} controls autoPlay muted playsInline style={{ viewTransitionName: "plate" }} />
              </div>
            ) : (
              <div className={zoomed ? "pane zoomed" : "pane"} ref={paneRef} onPointerMove={look}>
                <img src={shown!.image} alt={shown!.alt} onClick={toggleZoom} style={{ viewTransitionName: "plate" }} />
              </div>
            )}
            <small>{shown!.source}</small>
          </>
        )}
      </dialog>
  );

  const thumbRef = (id: string) => (el: HTMLElement | null) => {
    thumbs.current[id] = el;
  };
  return { show, viewer, thumbRef };
}
