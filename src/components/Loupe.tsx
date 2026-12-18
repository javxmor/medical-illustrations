import { useRef, useState } from "react";

const ZOOM = 2.6;

/** An image with a round magnifier that follows the pointer (or a finger on touch). */
export function LoupeImage({ src, alt }: { src: string; alt: string }) {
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
    <div className="loupe-wrap" onPointerMove={move} onPointerDown={move} onPointerLeave={() => setOn(false)}>
      <img src={src} alt={alt} loading="lazy" />
      <div
        className={on ? "loupe on" : "loupe"}
        ref={loupeRef}
        style={{ backgroundImage: `url(${src})` }}
        aria-hidden="true"
      />
    </div>
  );
}
