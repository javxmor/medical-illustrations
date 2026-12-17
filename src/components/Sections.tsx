import { useState } from "react";
import { Btn } from "./Btn";
import { questions, steps } from "@/lib/content";

export function Process() {
  return (
    <section id="process">
      <div className="wrap">
        <h2 className="rise">From MRI <b>to courtroom.</b></h2>
        <p className="sub rise">You send the study and the report. You approve a proof before anything is final.</p>
        <div className="steps" id="steps">
          {steps.map(([title, text]) => (
            <div className="step" key={title}>
              <span className="fill" />
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Privacy() {
  return (
    <section className="privacy" id="privacy">
      <div className="wrap">
        <h2 className="rise">Your client's scan never leaves <b>one computer.</b></h2>
        <p className="sub rise">
          We process every real case on a single local workstation. No cloud service, no outside AI service, no
          subcontractor ever receives your client's images.
        </p>
        <div className="flow rise">
          <div className="node"><h3>Your firm</h3><p>Sends the MRI and report.</p></div>
          <div className="arrow" aria-hidden="true"><i /></div>
          <div className="node me">
            <h3>Local workstation</h3>
            <p>Identifiers removed on arrival. Tracing, review and export, all offline.</p>
          </div>
          <div className="arrow" aria-hidden="true"><i /></div>
          <div className="node"><h3>Your firm</h3><p>Receives the exhibit file.</p></div>
        </div>
        <p className="never rise">
          <em>Never receives your client's images:</em>
          <span>Cloud storage</span>
          <span>Outside AI services</span>
          <span>Subcontractors</span>
        </p>
        <p className="baa rise">
          We offer a Business Associate Agreement to every firm, and we will walk your IT team through the whole data
          path on a live call.
        </p>
      </div>
    </section>
  );
}

export function Faq() {
  return (
    <section className="faq" id="faq">
      <div className="wrap">
        <h2 className="rise">What attorneys <b>ask us.</b></h2>
        <div className="rise">
          {questions.map(([q, a]) => (
            <details key={q}>
              <summary>{q}</summary>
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
          <h2>Have a trial <b>coming up?</b></h2>
          <p className="sub">Tell us the date and the levels involved. We reply with a quote per case.</p>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            // TODO: connect to a form backend (for example Lovable Cloud / Supabase) before launch
            setSent("This is a design proposal, so nothing was sent.");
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
              <option>Both</option>
            </select>
          </label>
          <label>Trial date or deadline<input name="deadline" /></label>
          <div className="send">
            <Btn type="submit" label="Request a quote" />
            <span className="sent" role="status">{sent}</span>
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
        <span>Lamina is a working name. Design proposal A, version 5, December 2026.</span>
        <span>Sample images: SPIDER dataset (van der Graaf et al., Scientific Data 2024), CC BY 4.0.</span>
      </div>
    </footer>
  );
}
