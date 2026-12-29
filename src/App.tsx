import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { Story } from "@/components/Story";
import { Board } from "@/components/Board";
import { Behind } from "@/components/Behind";
import { Feels } from "@/components/Feels";
import { Cases } from "@/components/Cases";
import { Plates } from "@/components/Plates";
import { Contact, Faq, Footer, Method, Privacy } from "@/components/Sections";
import { Process } from "@/components/Process";
import { Spine } from "@/components/Spine";

export default function App() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <Story />
        <Board />
        <Feels />
        <Plates />
        <Behind />
        <Cases />
        <Process />
        <Method />
        <Privacy />
        <Faq />
        <Spine />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
