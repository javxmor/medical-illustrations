import { useState } from "react";
import { Btn } from "./Btn";
import { questions, steps } from "@/lib/content";

export function Process() {
  return (
    <section className="process" id="process">
      <div className="wrap">
        <h2>Four steps, one proof you approve.</h2>
        <ol>
          {steps.map(([title, text], i) => (
            <li key={title}>
              <span>{i + 1}</span>
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function Privacy() {
  return (
    <section className="privacy" id="privacy">
      <div className="wrap">
        <h2>Your client's scan never leaves one computer.</h2>
        <div className="path" role="img" aria-label="Your firm sends the study to one local workstation, which returns the finished exhibit to your firm">
          <span>Your firm</span>
          <i />
          <span className="here">One local workstation</span>
          <i />
          <span>Your firm</span>
        </div>
        <div className="cols">
          <p>
            Identifiers are removed on arrival. Tracing, review and export all happen offline, on that one machine. No
            cloud storage, no outside AI service and no subcontractor receives your client's images.
          </p>
          <p>
            We offer a Business Associate Agreement to every firm, and we will walk your IT team through the data path on
            a live call.
          </p>
        </div>
      </div>
    </section>
  );
}

export function Faq() {
  return (
    <section className="faq" id="faq">
      <div className="wrap">
        <h2>What attorneys ask</h2>
        <div>
          {questions.map(([q, a]) => (
            <details key={q} name="faq">
              <summary>{q}<i aria-hidden="true" /></summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Contact() {
  const [sent, setSent] = useState("");
  return (
    <section className="contact" id="contact">
      <div className="wrap">
        <div>
          <h2>Have a trial coming up?</h2>
          <p>Tell us the date and the levels involved. We reply with a quote for that case.</p>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            // TODO: connect to a form backend before launch
            setSent("This form is not connected yet, so nothing was sent.");
          }}
        >
          <label>Name<input name="name" autoComplete="name" required /></label>
          <label>Firm<input name="firm" autoComplete="organization" /></label>
          <label>Email<input name="email" type="email" autoComplete="email" required /></label>
          <label>
            What you need
            <select name="need">
              <option>Trial board</option>
              <option>Demand-letter plate</option>
              <option>3D animation</option>
              <option>Not sure yet</option>
            </select>
          </label>
          <label className="full">Trial date or deadline<input name="deadline" /></label>
          <div className="full send">
            <Btn type="submit" label="Request a quote" />
            <span role="status">{sent}</span>
          </div>
        </form>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer>
      <div className="wrap">
        <span>Lamina is a working name.</span>
        <span>
          Samples use public research data only: SPIDER (van der Graaf et al., Scientific Data 2024) and NCI Imaging Data
          Commons, CC BY 4.0. 3D leg anatomy: Z-Anatomy, CC BY-SA 4.0, based on BodyParts3D, © The Database Center for
          Life Science, CC BY-SA 2.1 Japan.
        </span>
      </div>
    </footer>
  );
}
