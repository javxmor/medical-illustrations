import { Btn } from "./Btn";

export function Hero() {
  return (
    <section className="hero">
      <div className="hero-copy panel">
        <h1>
          <span className="ln"><span>Make the injury</span></span>
          <span className="ln"><span><b>visible.</b></span></span>
        </h1>
        <p className="lede later">
          Trial boards and demand-letter illustrations traced on your client's own MRI, labeled in the radiologist's
          words, and prepared by a physician.
        </p>
        <div className="cta later">
          <Btn href="#contact" label="Request a quote" />
          <Btn href="#scan" label="See how it works" frame />
        </div>
      </div>
      <figure className="art panel" style={{ margin: 0 }}>
        <img
          src={`${import.meta.env.BASE_URL}img/spine.svg`}
          alt="Flat anatomical drawing of the lumbar spine traced from an MRI: vertebrae, discs, the nerve sac in yellow, and two discs bulging into the sac, marked in red"
        />
        <figcaption className="later">Traced from a public research MRI (SPIDER, CC BY 4.0)</figcaption>
      </figure>
    </section>
  );
}
