const img = (name: string) => `${import.meta.env.BASE_URL}img/${name}`;

export type Exhibit = {
  use: string;
  name: string;
  description: string;
  format: string;
  image: string;
  alt: string;
  light?: boolean;
};

export const exhibits: Exhibit[] = [
  {
    use: "For trial",
    name: "Trial board",
    description:
      "The real slice beside the colorized illustration, with findings set large enough to read from the jury box.",
    format: "30 × 40 in, print-ready file",
    image: img("board.jpg"),
    alt: "Sample trial board",
  },
  {
    use: "For trial or mediation",
    name: "Colorized slice",
    description:
      "The MRI itself with bone, disc, sac and nerves each in one color, and the injury in red.",
    format: "For boards, binders and slides",
    image: img("mri_color.jpg"),
    alt: "Colorized sagittal MRI slice",
  },
  {
    use: "For trial or mediation",
    name: "Concordance board",
    description:
      "Links the MRI finding to the nerve root it reaches, where that nerve is felt, and the symptoms already charted in the records.",
    format: "30 × 40 in, print-ready file",
    image: img("concordance.jpg"),
    alt: "Sample concordance board from the MRI finding to the symptoms",
  },
  {
    use: "For demand letters",
    name: "Anatomical drawing",
    description:
      "A clean drawing of the spine traced from the scan, which an adjuster understands in five seconds.",
    format: "Letter size, PDF and PNG",
    image: img("spine.svg"),
    alt: "Flat anatomical drawing of the lumbar spine",
    light: true,
  },
];

export const questions: [string, string][] = [
  [
    "Is the illustration an interpretation of the MRI?",
    "No. The outlines follow the anatomy visible on the slice, and every finding is copied from the reading radiologist's report. We add color so a lay audience can see what the report already says.",
  ],
  [
    "Who prepares the exhibits?",
    "A physician prepares each case and checks every label against the report before you receive the proof.",
  ],
  [
    "How do you protect my client's records?",
    "Real cases are processed on one local workstation, with identifiers removed on arrival. Nothing goes to a cloud service or an outside AI tool. We offer a Business Associate Agreement and can show your IT team the full data path on a live call, using public sample scans.",
  ],
  [
    "Can we print it with our usual vendor?",
    "Yes. We deliver a print-ready file sized for a 30 by 40 inch board, so your firm keeps using the print shop it already trusts.",
  ],
  [
    "What does it cost?",
    "We quote per case, depending on the number of levels and views. Send the trial date and the report and we reply with a quote.",
  ],
];

export const steps: [string, string][] = [
  ["Send the study", "The MRI images and the radiologist's report, the same way your firm already shares medical records."],
  ["We trace", "The anatomy is traced on the key slices and colored for a lay audience."],
  ["Physician review", "A physician checks every label against the report."],
  ["You approve", "You review the proof. We deliver the print-ready file."],
];
