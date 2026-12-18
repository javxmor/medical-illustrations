import { useEffect } from "react";
import { IntroAndHeader } from "@/components/IntroAndHeader";
import { Hero } from "@/components/Hero";
import { ScanSlider } from "@/components/ScanSlider";
import { CloseUp } from "@/components/CloseUp";
import { Board } from "@/components/Board";
import { Concordance } from "@/components/Concordance";
import { Exhibits } from "@/components/Exhibits";
import { Contact, Faq, Footer, Privacy, Process } from "@/components/Sections";

export default function App() {
  // reveal on scroll: elements marked .rise (and the steps and close-up) get .on once seen
  useEffect(() => {
    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("on");
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.15 },
    );
    document.querySelectorAll(".rise, #steps, #chain, .zoom").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <>
      <IntroAndHeader />
      <main id="top">
        <Hero />
        <ScanSlider />
        <CloseUp />
        <Board />
        <Concordance />
        <Exhibits />
        <Process />
        <Privacy />
        <Faq />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
