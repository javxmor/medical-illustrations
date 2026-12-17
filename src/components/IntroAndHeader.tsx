import { useEffect, useRef, useState } from "react";
import { Btn } from "./Btn";
import { prefersReducedMotion } from "@/lib/motion";

type Mode = "light" | "dark";

/** Brand intro: the name builds, travels into the header, then the page opens. */
export function IntroAndHeader() {
  const markRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLAnchorElement>(null);
  const [introState, setIntroState] = useState<"in" | "out" | "gone">(() => (prefersReducedMotion() ? "gone" : "in"));
  const [mode, setMode] = useState<Mode>(() => {
    try {
      return (localStorage.getItem("lamina-mode") as Mode) || "light";
    } catch {
      return "light";
    }
  });
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    document.documentElement.dataset.mode = mode;
    try {
      localStorage.setItem("lamina-mode", mode);
    } catch {
      /* storage unavailable */
    }
  }, [mode]);

  useEffect(() => {
    const open = () => document.body.classList.add("ready");
    if (prefersReducedMotion()) {
      open();
      return;
    }
    const timers: number[] = [];
    timers.push(
      window.setTimeout(() => {
        const mark = markRef.current, logo = logoRef.current;
        if (mark && logo) {
          const a = mark.getBoundingClientRect(), b = logo.getBoundingClientRect();
          const k = b.height / a.height;
          mark.style.transition = "transform 1.1s cubic-bezier(.7,0,.2,1)";
          mark.style.transform = `translate(${b.left - a.left}px, ${b.top - a.top}px) scale(${k})`;
        }
        setIntroState("out");
        timers.push(window.setTimeout(open, 500));
        timers.push(window.setTimeout(() => setIntroState("gone"), 1150));
      }, 1900),
    );
    return () => timers.forEach(clearTimeout);
  }, []);

  useEffect(() => {
    let lastY = 0;
    const onScroll = () => {
      const y = window.scrollY;
      setHidden(y > 600 && y > lastY);
      lastY = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      {introState !== "gone" && (
        <div className={introState === "out" ? "intro out" : "intro"} aria-hidden="true">
          <div className="in">
            <div className="mark" ref={markRef}>
              <b className="bar" />
              <span className="w">
                {"Lamina".split("").map((c, i) => (
                  <span key={i} style={{ "--i": i } as React.CSSProperties}>
                    {c}
                  </span>
                ))}
              </span>
            </div>
            <p className="tag">Medical exhibits for the courtroom</p>
          </div>
        </div>
      )}

      <header id="hdr" className={hidden ? "hide" : undefined}>
        <div className="wrap">
          <a className={introState === "gone" ? "logo" : "logo ghost"} ref={logoRef} href="#top">
            <b />
            Lamina
          </a>
          <nav>
            <a className="link" href="#scan">How it works</a>
            <a className="link" href="#work">Exhibits</a>
            <a className="link" href="#privacy">Privacy</a>
            <a className="link" href="#faq">Questions</a>
          </nav>
          <button
            className="mode"
            aria-label="Switch light and dark"
            aria-pressed={mode === "dark"}
            onClick={() => setMode(mode === "dark" ? "light" : "dark")}
          >
            <b />
            <span>{mode === "dark" ? "Light" : "Dark"}</span>
          </button>
          <Btn href="#contact" label="Request a quote" />
        </div>
      </header>
    </>
  );
}
