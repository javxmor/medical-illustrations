import { LoupeImage } from "./Loupe";

const chain: [string, string][] = [
  ["The MRI finding", "L5-S1 disc herniation, in the radiologist's words."],
  ["The nerve it reaches", "The left S1 root, shown where it leaves the spine."],
  ["Where that nerve is felt", "The S1 skin area and muscles, on a 3D leg."],
  ["In the records", "Each charted symptom, exam finding and EMG result, with its source."],
];

/** The concordance board: injury on the MRI, nerve root, dermatome, and the chart, on one board. */
export function Concordance() {
  return (
    <section id="concordance" className="conc">
      <div className="wrap">
        <div className="real-head">
          <h2 className="rise">
            From the scan <b>to the symptoms.</b>
          </h2>
          <p className="sub rise">
            One board follows the injury from the MRI to the nerve it reaches, to where that nerve is felt, to what your
            client's records already say.
          </p>
        </div>
        <div className="rise">
          <LoupeImage
            src={`${import.meta.env.BASE_URL}img/concordance.jpg`}
            alt="Sample concordance board in four columns: the MRI finding at L5-S1, the left S1 nerve root on a 3D pelvis, the S1 skin area on a 3D leg, and the matching symptoms from the records"
          />
        </div>
        <ol className="chain" id="chain">
          {chain.map(([t, d], i) => (
            <li key={t} style={{ "--i": i } as React.CSSProperties}>
              <h3>{t}</h3>
              <p>{d}</p>
            </li>
          ))}
        </ol>
        <p className="note">
          Sample board made from a public research MRI (SPIDER study 44, CC BY 4.0). The side, symptoms, sources and dates
          on it are illustrative and do not come from a real patient. 3D anatomy: Z-Anatomy (CC BY-SA 4.0), based on
          BodyParts3D, © The Database Center for Life Science (CC BY-SA 2.1 Japan).
        </p>
      </div>
    </section>
  );
}
