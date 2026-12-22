export const asset = (path: string) => `${import.meta.env.BASE_URL}${path}`;

/** Colors of the plates' own key. The whole site takes its palette from here. */
export const key = [
  { name: "Bone", color: "#CDBEA2" },
  { name: "Disc, outer ring", color: "#3A6BB0" },
  { name: "Disc core", color: "#E09A7E" },
  { name: "Nerve sac", color: "#B1B0F3" },
  { name: "Nerve roots", color: "#EFC869" },
  { name: "Compressed", color: "#DC1F28" },
];

export type Plate = {
  id: string;
  name: string;
  text: string;
  /** what the sample is made of; always shown next to it */
  source: string;
  alt: string;
  image: string;
  thumb: string;
  video?: string;
};

const plate = (file: string) => ({ image: asset(`plates/${file}.webp`), thumb: asset(`plates/${file}-s.webp`) });

export const plates: Plate[] = [
  {
    id: "three-steps",
    name: "Three-step board",
    text: "The untouched MRI, the same image in color, and a close-up of the injured level.",
    source: "Public MRI, SPIDER study 10, CC BY 4.0. Findings reproduce the dataset's grading.",
    alt: "Board in three steps: unaltered sagittal MRI, the same image colorized, and a close-up of two herniated discs pressing on the nerve sac",
    ...plate("three-steps-10"),
  },
  {
    id: "symptoms",
    name: "MRI to symptoms",
    text: "Links the disc to the nerve it reaches, where that nerve is felt, and what the records say.",
    source:
      "Public MRI, SPIDER study 44, CC BY 4.0. Side, symptoms, sources and dates are illustrative, not from a real patient. 3D anatomy: Z-Anatomy, CC BY-SA 4.0.",
    alt: "Board in four columns: MRI finding at L5-S1, the left S1 nerve root, the skin area it serves, and matching entries from the records",
    ...plate("symptoms"),
  },
  {
    id: "cross-section",
    name: "Cross-section",
    text: "The same disc seen from above, with the muscles and vessels around it.",
    source:
      "Public MRI, NCI Imaging Data Commons MSB-02291, CC BY 4.0. No radiology report is published for it; the level was marked by hand for this sample.",
    alt: "Axial MRI slice in color, with a close-up of the L5-S1 disc pressing on the nerve sac",
    ...plate("cross-section"),
  },
  {
    id: "animation",
    name: "3D animation",
    text: "Thirty-six seconds, from the scan to the leg, for a courtroom screen or a mediation.",
    source:
      "Built from SPIDER study 44, CC BY 4.0. Side and record entries are illustrative. Leg anatomy: Z-Anatomy, CC BY-SA 4.0.",
    alt: "Still from the animation: a 3D lumbar spine growing out of the MRI slice",
    image: asset("plates/animation.webp"),
    thumb: asset("plates/animation.webp"),
    video: asset("film/sample.mp4"),
  },
];

export const steps: [string, string][] = [
  ["Send the study", "The MRI and the radiologist's report, the way your firm already shares records."],
  ["We trace", "Anatomy is traced on the key slices and colored for people who have never read a scan."],
  ["Physician review", "A physician checks every label against the report."],
  ["You approve", "You review a proof. Then you get the print-ready file."],
];

export const questions: [string, string][] = [
  [
    "Is the illustration an interpretation of the MRI?",
    "No. The outlines follow the anatomy visible on the slice, and every finding is copied from the reading radiologist's report. Color lets a lay audience see what the report already says.",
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
    "Yes. The file is sized for a 30 by 40 inch board, so your firm keeps the print shop it already trusts.",
  ],
  ["What does it cost?", "We quote per case, depending on the number of levels and views."],
];
