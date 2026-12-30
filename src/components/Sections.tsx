import { useState, type FormEvent } from "react";
import { Btn } from "./Btn";
import { FORM_KEY, method, questions, study, type Paper } from "@/lib/content";

const Cite = ({ paper }: { paper: Paper }) => (
  <p>
    {paper.cite} <em>{paper.journal}</em>, {paper.issue}.{" "}
    <a href={`https://doi.org/${paper.doi}`} target="_blank" rel="noreferrer">doi.org/{paper.doi}</a>
  </p>
);

export function Method() {
  return (
    <section className="method" id="method" data-tone="white">
      <div className="wrap">
        <h2>Built to be checked</h2>
        <div className="says">
          <p>
            Every exhibit starts from your client's own MRI, not a stock spine. Non-generative neural networks outline
            the anatomy.
          </p>
          <p>We check each one against the MRI and the radiologist's report before you see it.</p>
        </div>
        <div className="notes">
          <div>
            <h3>A published, peer-reviewed method</h3>
            <p>
              The non-generative neural networks that outline the spine are built on nnU-Net, published in Nature Methods.
              They trace what is on the scan. They never generate an image.
            </p>
            <Cite paper={method} />
          </div>
          <div>
            <h3>Used in spine research</h3>
            <p>
              Researchers used a model from the same family to measure the lumbar spine on MRI. Full references are
              available to counsel.
            </p>
            <Cite paper={study} />
          </div>
          <div>
            <h3>Our own ligament model</h3>
            <p>
              Thick ligaments can squeeze the nerve sac from behind. We trained our own neural network (U-Net) to outline
              them. It learned from public MRIs of 424 patients, including 34 whose outlines we checked by hand.
            </p>
          </div>
          <div>
            <h3>Ready for your expert</h3>
            <p>
              The radiologist's report supplies the finding. The exhibit shows it and adds no diagnosis of its own. On
              the three-step board the original MRI sits beside the color, so your expert can check every outline.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Privacy() {
  return (
    <section className="privacy" id="privacy" data-tone="lilac">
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
            Identifiers are removed on arrival. Drawing, review and export all happen offline, on that one machine. No
            cloud storage, no outside processing service and no subcontractor receives your client's images.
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
    <section className="faq" id="faq" data-tone="white">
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
    data.append("from_name", "Midline Exhibits website");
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
    <section className="contact" id="contact" data-tone="blue">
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
        <span>Midline Exhibits. Medical exhibits for trial.</span>
        <span>
          Samples use public research data only: SPIDER (van der Graaf et al., Scientific Data 2024) and NCI Imaging Data
          Commons, CC BY 4.0. 3D leg anatomy: Z-Anatomy, CC BY-SA 4.0, based on BodyParts3D, © The Database Center for
          Life Science, CC BY-SA 2.1 Japan. The ligament model was trained on NCI Imaging Data Commons and on the
          Medical Lumbar Spine 3D Axial MRI Dataset (Kwon et al., Mendeley Data 2026, doi.org/10.17632/wjxkrkxhb8.1;
          Scientific Data 2026, doi.org/10.1038/s41597-026-07138-x), CC BY 4.0, with ligament outlines added by us.
        </span>
      </div>
    </footer>
  );
}
