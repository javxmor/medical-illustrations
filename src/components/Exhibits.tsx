import { useEffect, useRef, useState } from "react";
import { exhibits } from "@/lib/content";
import { prefersReducedMotion } from "@/lib/motion";

/** "What we make": a 3D drum picker driven by page scroll while the section is pinned. */
export function Exhibits() {
  const pickRef = useRef<HTMLElement>(null);
  const rowRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const detailRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const n = exhibits.length;

  const range = () => (pickRef.current ? pickRef.current.offsetHeight - window.innerHeight : 1);

  useEffect(() => {
    const draw = () => {
      const pick = pickRef.current;
      if (!pick) return;
      const p = Math.min(1, Math.max(0, -pick.getBoundingClientRect().top / range()));
      const pos = p * (n - 1);
      rowRefs.current.forEach((row, i) => {
        if (!row) return;
        const d = i - pos, a = Math.abs(d);
        row.style.transform = `translateY(${d * 66}px) rotateX(${-d * 22}deg)`;
        row.style.opacity = String(Math.max(0, 1 - a * 0.55));
        row.tabIndex = a < 0.5 ? 0 : -1;
      });
      setActive(Math.round(pos));
    };
    window.addEventListener("scroll", draw, { passive: true });
    window.addEventListener("resize", draw);
    draw();
    return () => {
      window.removeEventListener("scroll", draw);
      window.removeEventListener("resize", draw);
    };
  }, [n]);

  // replay the small swap animation on the description each time the choice changes
  useEffect(() => {
    const d = detailRef.current;
    if (!d) return;
    d.classList.remove("swap");
    void d.offsetWidth;
    d.classList.add("swap");
  }, [active]);

  const go = (i: number) => {
    const pick = pickRef.current;
    if (!pick) return;
    const top = pick.getBoundingClientRect().top + window.scrollY + (range() * i) / (n - 1) + 2;
    window.scrollTo({ top, behavior: prefersReducedMotion() ? "auto" : "smooth" });
  };

  const onKey = (e: React.KeyboardEvent) => {
    const d = ({ ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 } as Record<string, number>)[e.key];
    if (!d) return;
    e.preventDefault();
    const next = Math.max(0, Math.min(n - 1, active + d));
    go(next);
    rowRefs.current[next]?.focus({ preventScroll: true });
  };

  const ex = exhibits[active];

  return (
    <section id="work" className="pick" ref={pickRef} style={{ "--n": n } as React.CSSProperties}>
      <div className="pin">
        <div className="panel pl">
          <h2>What we make</h2>
          <div className="drum" role="listbox" aria-label="Exhibits" onKeyDown={onKey}>
            {exhibits.map((e, i) => (
              <button
                key={e.name}
                className="row"
                role="option"
                aria-selected={i === active}
                ref={(el) => (rowRefs.current[i] = el)}
                onClick={() => go(i)}
              >
                <small>{e.use}</small>
                <span>{e.name}</span>
              </button>
            ))}
          </div>
          <div className="detail" ref={detailRef}>
            <p>{ex.description}</p>
            <small>{ex.format}</small>
          </div>
          <span className="count" aria-hidden="true">
            {active + 1} / {n}
          </span>
        </div>
        <div className="panel pr" aria-live="polite">
          {exhibits.map((e, i) => (
            <img
              key={e.name}
              src={e.image}
              alt={e.alt}
              loading="lazy"
              className={[e.light ? "light" : "", i === active ? "on" : ""].join(" ").trim() || undefined}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
