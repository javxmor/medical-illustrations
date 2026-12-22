import { Header } from "@/components/Header";
import { Story } from "@/components/Story";
import { Board } from "@/components/Board";
import { Cases } from "@/components/Cases";
import { Plates } from "@/components/Plates";
import { Contact, Faq, Footer, Privacy, Process } from "@/components/Sections";

export default function App() {
  return (
    <>
      <Header />
      <main>
        <Story />
        <Board />
        <Plates />
        <Cases />
        <Process />
        <Privacy />
        <Faq />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
