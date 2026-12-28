import { useRef } from "react";
import { useViewer } from "./Viewer";
import { plates } from "@/lib/content";
import { prefersReducedMotion } from "@/lib/motion";

/** Sideways rail of exhibits. A click grows the plate into a full-screen viewer with zoom. */
export function Plates() {
  const railRef = useRef<HTMLDivElement>(null);
  const drag = useRef({ x: 0, left: 0, on: false, moved: false });
  const { show, viewer, thumbRef } = useViewer();

  const by = (dir: number) => {
    const rail = railRef.current!, card = rail.firstElementChild as HTMLElement;
    rail.scrollBy({ left: dir * (card.offsetWidth + 24), behavior: prefersReducedMotion() ? "auto" : "smooth" });
  };

  return (
    <section className="plates" id="plates" data-tone="white">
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
            <button className={p.id === "symptoms" ? "thumb whole" : "thumb"} onClick={() => drag.current.moved || show(p)} aria-label={`Open ${p.name}`}
              onKeyDown={() => (drag.current.moved = false)}>
              <img
                ref={thumbRef(p.id)}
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

      {viewer}
    </section>
  );
}
