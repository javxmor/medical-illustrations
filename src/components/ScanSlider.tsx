import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "@/lib/motion";

/** MRI vs exhibit comparison. It wipes once by itself the first time it is seen. */
export function ScanSlider() {
  const boxRef = useRef<HTMLDivElement>(null);
  const touched = useRef(false);
  const [x, setX] = useState(100);
  const [nudge, setNudge] = useState(false);

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    let raf = 0;
    const sweep = () => {
      if (prefersReducedMotion()) return setX(50);
      const t0 = performance.now() + 400, dur = 2200;
      const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
      const tick = (now: number) => {
        if (touched.current) return;
        const t = Math.min(1, Math.max(0, (now - t0) / dur));
        setX(100 - ease(t) * 62);
        if (t < 1) raf = requestAnimationFrame(tick);
        else setNudge(true);
      };
      raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(
      (es) => {
        if (es[0].isIntersecting) {
          sweep();
          io.disconnect();
        }
      },
      { threshold: 0.55 },
    );
    io.observe(box);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || !e.buttons) return;
    touched.current = true;
    const g = e.currentTarget.getBoundingClientRect();
    setX(Math.max(0, Math.min(100, ((e.clientX - g.left) / g.width) * 100)));
  };

  return (
    <section id="scan" className="scan">
      <div className="wrap">
        <div className="rise">
          <h2>
            The jury sees grey. <b>Show them the injury.</b>
          </h2>
          <p className="sub" style={{ marginBottom: 0 }}>
            Every exhibit starts from the slice the radiologist read. Drag the line to watch the scan become the exhibit.
          </p>
        </div>
        <div className="rise">
          <div
            className={nudge ? "box nudge" : "box"}
            ref={boxRef}
            style={{ "--x": `${x}%` } as React.CSSProperties}
            onPointerMove={onPointerMove}
          >
            <img src={`${import.meta.env.BASE_URL}img/mri_raw.jpg`} alt="Sagittal lumbar MRI as the radiologist sees it" loading="lazy" />
            <img
              className="top"
              src={`${import.meta.env.BASE_URL}img/mri_color.jpg`}
              alt="The same slice with vertebrae, discs, nerve sac and two disc herniations colored"
              loading="lazy"
            />
            <div className="bar" />
            <span className="tag l">The MRI</span>
            <span className="tag r">The exhibit</span>
            <input
              type="range"
              min={0}
              max={100}
              value={x}
              aria-label="Compare the MRI with the exhibit"
              onChange={(e) => {
                touched.current = true;
                setX(Number(e.target.value));
              }}
            />
            <div className="grip" aria-hidden="true">
              <i />
              <i />
              <i />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
