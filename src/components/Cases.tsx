import { useState } from "react";
import { cases } from "@/lib/content";
import { useViewer } from "./Viewer";

/** Eight public studies side by side. The one under the pointer opens up; a click shows its board. */
export function Cases() {
  const [active, setActive] = useState(3);
  const { show, viewer, thumbRef } = useViewer();
  return (
    <section className="cases" id="cases" data-tone="blue">
      <div className="wrap head">
        <h2>No two spines are the same drawing.</h2>
        <p>Eight public MRIs, each colored on its own slice. Open one to see its board.</p>
      </div>
      <div className="strips">
        {cases.map((c, i) => (
          <button
            key={c.id}
            data-on={active === i}
            onPointerEnter={() => setActive(i)}
            onFocus={() => setActive(i)}
            onClick={() => show(c)}
            aria-label={`${c.level}: ${c.finding}. Open the board`}
          >
            <span className="shot">
              <img ref={thumbRef(c.id)} src={c.crop} alt="" loading="lazy" />
            </span>
            <span className="label">
              <strong>{c.level}</strong>
              <span>{c.finding}</span>
            </span>
          </button>
        ))}
      </div>
      {viewer}
    </section>
  );
}
