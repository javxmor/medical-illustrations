import { useRef, useState } from "react";

const ZOOM = 2.6;

/** The 30 × 40 trial board with dimension lines and a loupe that follows the pointer. */
export function Board() {
  const loupeRef = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);

  const move = (e: React.PointerEvent<HTMLDivElement>) => {
    const lp = loupeRef.current;
    if (!lp) return;
    const g = e.currentTarget.getBoundingClientRect(), x = e.clientX - g.left, y = e.clientY - g.top;
    if (x < 0 || y < 0 || x > g.width || y > g.height) return setOn(false);
    const r = lp.offsetWidth / 2;
    lp.style.left = `${x}px`;
    lp.style.top = `${y}px`;
    lp.style.backgroundSize = `${g.width * ZOOM}px ${g.height * ZOOM}px`;
    lp.style.backgroundPosition = `${r - x * ZOOM}px ${r - y * ZOOM}px`;
    setOn(true);
  };

  return (
    <section id="board">
      <div className="wrap">
        <div className="real-head">
          <h2 className="rise">
            Readable from <b>the jury box.</b>
          </h2>
          <p className="sub rise">
            A trial board is 30 by 40 inches. Move over the board to look closer, the way a juror would walk up to it.
          </p>
        </div>
        <div className="dims rise">
          <span className="dw" aria-hidden="true"><i>40 in</i></span>
          <span className="dh" aria-hidden="true"><i>30 in</i></span>
          <div className="loupe-wrap" onPointerMove={move} onPointerDown={move} onPointerLeave={() => setOn(false)}>
            <img
              src={`${import.meta.env.BASE_URL}img/board.jpg`}
              alt="Sample trial board: the unaltered sagittal MRI slice on the left with the findings, and the same slice colorized and labeled on the right"
              loading="lazy"
            />
            <div className={on ? "loupe on" : "loupe"} ref={loupeRef} aria-hidden="true" />
          </div>
        </div>
      </div>
    </section>
  );
}
