import { useState, type FormEvent } from "react";
import { Btn } from "./Btn";
import { FORM_KEY, questions } from "@/lib/content";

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

const NOT_SENT = "It was not sent. Please check your connection and try again.";

export function Contact() {
  const [state, setState] = useState<"" | "sending" | "sent" | "failed">("");
  const said = { "": "", sending: "Sending…", sent: "Sent. We will reply to your email.", failed: NOT_SENT }[state];

  const send = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (state === "sending") return;
    const form = e.currentTarget;
    const data = new FormData(form);
    data.append("access_key", FORM_KEY);
    data.append("subject", `Quote request: ${data.get("need")}`);
    data.append("from_name", "Lamina website");
    setState("sending");
    try {
      const reply = await fetch("https://api.web3forms.com/submit", { method: "POST", body: data });
      const ok = reply.ok && (await reply.json()).success === true;
      setState(ok ? "sent" : "failed");
      if (ok) form.reset();
    } catch {
      setState("failed");
    }
  };

  return (
    <section className="contact" id="contact">
      <div className="wrap">
        <div>
          <h2>Have a trial coming up?</h2>
          <p>Tell us the date and the levels involved. We reply with a quote for that case.</p>
          <p>Please leave client names and medical records out of this form.</p>
        </div>
        <form onSubmit={send}>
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
          <label>Trial date or deadline<input name="deadline" /></label>
          <label>Spine levels<input name="levels" /></label>
          <input className="trap" type="checkbox" name="botcheck" tabIndex={-1} autoComplete="off" aria-hidden="true" />
          <div className="full send">
            <Btn type="submit" label="Request a quote" />
            <span role="status">{said}</span>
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
        <span>Lamina. Medical exhibits for trial.</span>
        <span>
          Samples use public research data only: SPIDER (van der Graaf et al., Scientific Data 2024) and NCI Imaging Data
          Commons, CC BY 4.0. 3D leg anatomy: Z-Anatomy, CC BY-SA 4.0, based on BodyParts3D, © The Database Center for
          Life Science, CC BY-SA 2.1 Japan.
        </span>
      </div>
    </footer>
  );
}
