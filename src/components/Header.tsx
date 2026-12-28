import { useEffect, useRef, useState } from "react";
import { Btn } from "./Btn";
import { Logo } from "./Logo";
import { prefersReducedMotion } from "@/lib/motion";

const seen = () => {
  try {
    return sessionStorage.getItem("midline-intro") === "1";
  } catch {
    return false;
  }
};

/** Brand intro (once per visit): the line grows, the name opens from it, travels into the header, then the page opens. */
export function Header() {
  const markRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLElement>(null);
  const logoRef = useRef<HTMLAnchorElement>(null);
  // a page that already took long to arrive goes straight to its content
  const [intro, setIntro] = useState<"in" | "out" | "gone">(() =>
    prefersReducedMotion() || seen() || window.scrollY > 40 || window.location.hash || performance.now() > 2500 ? "gone" : "in",
  );
  const [hidden, setHidden] = useState(false);
  const [tone, setTone] = useState("sky");
  const [solid, setSolid] = useState(false);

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
      const story = document.getElementById("story")!;
      const past = y > story.offsetTop + story.offsetHeight - innerHeight + 40;
      // it steps aside while words pass under it, and stays while the story is pinned
      const pinned = y >= story.offsetTop - 40 && !past;
      if (y !== last) setHidden(!pinned && y > 40 && y > last);
      last = y;
      // it takes the color of the section under it
      let under = "sky";
      document.querySelectorAll<HTMLElement>("[data-tone]").forEach((el) => {
        if (el !== barRef.current && el.getBoundingClientRect().top <= 40) under = el.dataset.tone!;
      });
      setTone(under);
      setSolid(past || (y > 40 && !pinned));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("tone", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("tone", onScroll);
    };
  }, []);

  return (
    <>
      {intro !== "gone" && (
        <div className={`intro ${intro}`} aria-hidden="true">
          <div className="mark" ref={markRef}>
            <Logo />
          </div>
        </div>
      )}
      <header ref={barRef} className={[hidden && "hide", solid && "solid"].filter(Boolean).join(" ")} data-tone={tone}>
        <a className={intro === "gone" ? "logo" : "logo ghost"} ref={logoRef} href="#top">
          <Logo />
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
