import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { plates, type Plate } from "@/lib/content";
import { prefersReducedMotion } from "@/lib/motion";

type VTDocument = Document & { startViewTransition?: (cb: () => void) => { finished: Promise<void> } };

/** Sideways rail of exhibits. A click grows the plate into a full-screen viewer with zoom. */
export function Plates() {
  const railRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const paneRef = useRef<HTMLDivElement>(null);
  const thumbs = useRef<Record<string, HTMLElement | null>>({});
  const drag = useRef({ x: 0, left: 0, on: false, moved: false });
  const [open, setOpen] = useState<Plate | null>(null);
  const [zoomed, setZoomed] = useState(false);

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
    if (drag.current.moved) return;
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

  const by = (dir: number) => {
    const rail = railRef.current!, card = rail.firstElementChild as HTMLElement;
    rail.scrollBy({ left: dir * (card.offsetWidth + 24), behavior: prefersReducedMotion() ? "auto" : "smooth" });
  };

  return (
    <section className="plates" id="plates">
      <div className="wrap head">
        <h2>What we make</h2>
        <div className="arrows">
          <button onClick={() => by(-1)} aria-label="Previous exhibit"><svg viewBox="0 0 24 24"><path d="M15 4 7 12l8 8" /></svg></button>
          <button onClick={() => by(1)} aria-label="Next exhibit"><svg viewBox="0 0 24 24"><path d="m9 4 8 8-8 8" /></svg></button>
        </div>
      </div>

      <div
        className="rail"
        ref={railRef}
        onPointerDown={(e) => {
          if (e.pointerType !== "mouse") return;
          drag.current = { x: e.clientX, left: railRef.current!.scrollLeft, on: true, moved: false };
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d.on) return;
          if (!e.buttons) return void (d.on = false);
          if (Math.abs(e.clientX - d.x) > 6) {
            d.moved = true;
            railRef.current!.classList.add("dragging");
          }
          if (d.moved) railRef.current!.scrollLeft = d.left - (e.clientX - d.x);
        }}
        onPointerUp={() => {
          drag.current.on = false;
          railRef.current!.classList.remove("dragging");
        }}
        onPointerLeave={() => {
          drag.current.on = false;
          railRef.current!.classList.remove("dragging");
        }}
      >
        {plates.map((p) => (
          <article key={p.id}>
            <button className="thumb" onClick={() => show(p)} aria-label={`Open ${p.name}`}
              onKeyDown={() => (drag.current.moved = false)}>
              <img
                ref={(el) => {
                  thumbs.current[p.id] = el;
                }}
                src={p.thumb}
                alt={p.alt}
                loading="lazy"
                draggable={false}
              />
              {p.video && <span className="play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M7 4v16l13-8z" /></svg></span>}
            </button>
            <h3>{p.name}</h3>
            <p>{p.text}</p>
          </article>
        ))}
      </div>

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
              <button onClick={close}>Close</button>
            </div>
            {open.video ? (
              <div className="pane">
                <video src={open.video} poster={open.image} controls autoPlay muted playsInline style={{ viewTransitionName: "plate" }} />
              </div>
            ) : (
              <div className={zoomed ? "pane zoomed" : "pane"} ref={paneRef} onPointerMove={look}>
                <img src={open.image} alt={open.alt} onClick={toggleZoom} style={{ viewTransitionName: "plate" }} />
              </div>
            )}
            <small>{open.source}</small>
          </>
        )}
      </dialog>
    </section>
  );
}
