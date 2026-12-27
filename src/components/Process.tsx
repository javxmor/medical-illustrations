import { useEffect, useRef, useState } from "react";
import { asset, steps } from "@/lib/content";

/** Vertebra names over the picture, in % of its frame. */
const labels: [string, number, number][] = [["L4", 28, 23], ["L5", 29, 57], ["S1", 52.5, 77.5]];

/** One picture that advances with the steps: scan, traced, labeled, printed. */
export function Process() {
  const listRef = useRef<HTMLOListElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(Number((e.target as HTMLElement).dataset.i))),
      { rootMargin: window.innerWidth < 900 ? "-74% 0px -25% 0px" : "-50% 0px -49% 0px" },
    );
    listRef.current!.querySelectorAll("li").forEach((li) => io.observe(li));
    return () => io.disconnect();
  }, []);

  return (
    <section className="process" id="process" data-tone="sky">
      <div className="wrap">
        <h2>Four steps, one proof you approve.</h2>
        <div className="making" data-step={active}>
          <div className="easel" aria-hidden="true">
            <div className="work">
              <img src={asset("img/step-1.webp")} alt="" loading="lazy" />
              <img className="paint" src={asset("img/step-3.webp")} alt="" loading="lazy" />
              <img className="trace" src={asset("img/step-2.webp")} alt="" loading="lazy" />
              {labels.map(([name, x, y]) => (
                <b key={name} style={{ left: `${x}%`, top: `${y}%` }}>{name}</b>
              ))}
            </div>
            <img className="proof" src={asset("plates/three-steps-m.webp")} alt="" loading="lazy" />
          </div>
          <ol ref={listRef}>
            {steps.map(([title, text], i) => (
              <li key={title} data-i={i} data-on={active === i}>
                <span>{i + 1}</span>
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
