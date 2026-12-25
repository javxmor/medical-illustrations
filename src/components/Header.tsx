import { useEffect, useRef, useState } from "react";
import { Btn } from "./Btn";
import { prefersReducedMotion } from "@/lib/motion";

const seen = () => {
  try {
    return sessionStorage.getItem("midline-intro") === "1";
  } catch {
    return false;
  }
};

/** Brand intro (once per visit): the name builds, travels into the header, then the page opens. */
export function Header() {
  const markRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLAnchorElement>(null);
  const [intro, setIntro] = useState<"in" | "out" | "gone">(() =>
    prefersReducedMotion() || seen() || window.scrollY > 40 || window.location.hash ? "gone" : "in",
  );
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const open = () => document.body.classList.add("ready");
    if (intro === "gone") return open();
    const timers: number[] = [];
    timers.push(
      window.setTimeout(() => {
        const mark = markRef.current, logo = logoRef.current;
        if (mark && logo) {
          const a = mark.getBoundingClientRect(), b = logo.getBoundingClientRect();
          mark.style.transform = `translate(${b.left - a.left}px, ${b.top - a.top}px) scale(${b.height / a.height})`;
        }
        setIntro("out");
        try {
          sessionStorage.setItem("midline-intro", "1");
        } catch {
          /* storage unavailable */
        }
        timers.push(window.setTimeout(open, 350));
        timers.push(window.setTimeout(() => setIntro("gone"), 950));
      }, 1350),
    );
    return () => timers.forEach(clearTimeout);
    // runs once: the intro state only moves forward
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // steps aside while reading down past the story, comes back on the way up
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      const story = document.getElementById("top")?.offsetHeight ?? 0;
      setHidden(y > story - 200 && y > last);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      {intro !== "gone" && (
        <div className={`intro ${intro}`} aria-hidden="true">
          <div className="mark" ref={markRef}>
            <b />
            <span>
              {[..."Midline", "\u00a0", ..."Exhibits"].map((c, i) => (
                <i key={i} className={i > 7 ? "thin" : undefined} style={{ "--i": i } as React.CSSProperties}>{c}</i>
              ))}
            </span>
          </div>
        </div>
      )}
      <header className={hidden ? "hide" : undefined}>
        <a className={intro === "gone" ? "logo" : "logo ghost"} ref={logoRef} href="#top">
          <b />
          <span>Midline<em> Exhibits</em></span>
        </a>
        <nav>
          <a href="#plates">Exhibits</a>
          <a href="#process">Process</a>
          <a href="#privacy">Privacy</a>
          <a href="#faq">Questions</a>
        </nav>
        <Btn href="#contact" label="Request a quote" />
      </header>
    </>
  );
}
