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
  /** a second board, shown behind a switch in the viewer; label names the first one there */
  label?: string;
  second?: { label: string; image: string; alt: string; source: string };
};

const plate = (file: string, thumb = `plates/${file}-c.webp`) => ({ image: asset(`plates/${file}.webp`), thumb: asset(thumb) });

/** These studies come without a report, so the finding on the plate is sample wording. */
const idc = (study: string) =>
  `Public MRI, NCI Imaging Data Commons ${study}, CC BY 4.0. Sample finding, written for this example.`;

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
    id: "animation",
    name: "3D animation",
    text: "From the scan to the leg in under forty seconds, for a courtroom screen or a mediation.",
    source:
      "Bones, discs and sac built from SPIDER study 44, CC BY 4.0. Side, disc layers, herniation and nerve roots drawn for explanation. Leg: Z-Anatomy, CC BY-SA 4.0.",
    alt: "Still from the animation: the L5-S1 disc cut open in 3D, its core pressing on the S1 nerve root",
    image: asset("plates/animation.webp"),
    thumb: asset("plates/animation-c.webp"),
    video: asset("film/sample.mp4"),
  },
  {
    id: "cross-section",
    name: "Cross-section",
    text: "The disc cut across, pressing on the nerve sac, with the muscles and vessels around it.",
    source: idc("MSB-02291"),
    alt: "Cross-section of a lumbar MRI in color, with a close-up of the L5-S1 disc pressing on the nerve sac",
    ...plate("cross-section-disc"),
  },
  {
    id: "symptoms",
    name: "MRI to symptoms",
    text: "Links the disc to the nerve it reaches, where that nerve is felt, and what the records say.",
    source:
      "Public MRI, SPIDER study 120, CC BY 4.0. Side, symptoms, sources and dates are illustrative, not from a real patient. 3D anatomy: Z-Anatomy, CC BY-SA 4.0.",
    alt: "Board in four columns: MRI finding at L5-S1, the left S1 nerve root, the skin area it serves, and matching entries from the records",
    ...plate("symptoms"),
  },
];

/** Shown whole in a section of its own; the viewer also holds a second case. */
export const behind: Plate = {
  id: "narrowed-canal",
  name: "Narrowed canal",
  text: "Thick ligaments close in on the nerve sac from both sides, a cause that a side view can miss. The cross-section shows it at a glance.",
  source: idc("AP-E7LJ"),
  alt: "Cross-section of a lumbar MRI in color, with a close-up of the ligaments narrowing the nerve sac from behind at L4-L5",
  ...plate("cross-section-ligament"),
  label: "L4-L5",
  second: {
    label: "L3-L4",
    image: asset("plates/cross-section-ligament-l3.webp"),
    alt: "The same kind of narrowing in another public MRI, at L3-L4",
    source: idc("MSB-05206"),
  },
};

/** film: path without its ending; "-lite" is for slow connections, "-s" is the upright version for phones. */
export type Feel = { name: string; film: string; alt: string };

export const feels: Feel[] = [
  {
    name: "Low back",
    film: asset("film/step"),
    alt: "Animation: a patient walks while the L5-S1 disc pushes out and traps the left S1 nerve; pain runs from the low back to the foot at every step, and the foot starts to fail",
  },
  {
    name: "Low back, both legs",
    film: asset("film/sac"),
    alt: "Animation: a patient walks while the L3-L4 disc pushes in and flattens the thecal sac; pain runs down both legs at every step, until the patient stops and leans on the thighs",
  },
  {
    name: "Neck",
    film: asset("film/cord"),
    alt: "Animation: a patient walks holding a cup while the C5-C6 disc pushes out and presses the spinal cord; the hand drops the cup, then the walk becomes unsteady",
  },
];

export type Case = Plate & { level: string; finding: string; crop: string };

const caseOf = (study: number, level: string, finding: string, side?: string, root?: string): Case => ({
  id: `case-${study}`,
  level,
  finding,
  name: level,
  text: finding,
  source: `Public MRI, SPIDER study ${study}, CC BY 4.0. Findings reproduce the dataset's grading.`,
  alt: `Three-step board for a public MRI with disc herniation at ${level}`,
  image: asset(`cases/${study}.webp`),
  thumb: asset(`cases/${study}-crop.webp`),
  crop: asset(`cases/${study}-crop.webp`),
  label: "Injury",
  second: root
    ? {
        label: "Symptoms",
        image: asset(`cases/${study}-symptoms.webp`),
        alt: `Board linking the ${level} herniation to the ${side} ${root} nerve root, its skin area and sample records`,
        source: `Public MRI, SPIDER study ${study}, CC BY 4.0. Side, symptoms, sources and dates are illustrative, not from a real patient. 3D anatomy: Z-Anatomy, CC BY-SA 4.0.`,
      }
    : undefined,
});

/** Approved cases from the 0.2.2 gallery. Symptom boards only where the usual root for that level is shown. */
export const cases: Case[] = [
  caseOf(106, "L3-L4", "Disc herniation, disc space narrowing", "right", "L4"),
  caseOf(12, "L4-L5", "Disc herniation, disc space narrowing"),
  caseOf(57, "L4-L5", "Disc herniation"),
  caseOf(98, "L4-L5 and L5-S1", "Two disc herniations", "right", "S1"),
  caseOf(89, "L5-S1", "Disc herniation, disc space narrowing", "right", "S1"),
  caseOf(120, "L5-S1", "Disc herniation, disc space narrowing", "left", "S1"),
  caseOf(75, "L5-S1", "Disc herniation, disc space narrowing"),
  caseOf(45, "L5-S1", "Disc herniation, disc space narrowing"),
];

export const steps: [string, string][] = [
  ["Send the study", "The MRI and the radiologist's report, the way your firm already shares records."],
  ["We draw", "Our software outlines the anatomy on the key slices and colors it for people who have never read a scan."],
  ["We check", "Every label is reviewed against the MRI and the report before you see it."],
  ["You approve", "You review a proof. Then you get the file, ready to print."],
];

export const questions: [string, string][] = [
  [
    "Is the illustration an interpretation of the MRI?",
    "It shows a jury what the radiologist already reported. The outlines follow the anatomy on the slice, and every finding is copied from the report.",
  ],
  [
    "Who prepares the exhibits?",
    "Our software draws them from your client's MRI. We check every exhibit against the MRI and the radiologist's report before you receive the proof.",
  ],
  [
    "What kind of neural networks do you use?",
    "We use trained, non-generative neural networks that run locally, on our own workstation. They outline the anatomy on your client's scan and never create or alter the MRI. The findings come from the radiologist's report, and we check every exhibit.",
  ],
  [
    "What can my expert point to?",
    "The original MRI beside the color on the three-step board, findings copied from the radiologist's report, and a published method with full references.",
  ],
  [
    "How do you protect my client's records?",
    "Your client's study is processed on one local workstation, with identifiers removed on arrival. Nothing goes to a cloud service or an outside processing tool. We offer a Business Associate Agreement and can show your IT team the full data path on a live call, using public sample scans.",
  ],
  [
    "Can we print it with our usual vendor?",
    "The file is sized for a 30 by 40 inch board, so your firm keeps the print shop it already trusts.",
  ],
  ["What does it cost?", "Each case gets its own quote, based on the number of levels and views. Tell us yours and we will price it."],
];

export type Paper = { cite: string; journal: string; issue: string; doi: string };

/** The method behind the published models we use. Its authors did not test our software or our exhibits. */
export const method: Paper = {
  cite: "Isensee F, et al. nnU-Net: a self-configuring method for deep learning-based biomedical image segmentation.",
  journal: "Nature Methods",
  issue: "2021;18(2):203-211",
  doi: "10.1038/s41592-020-01008-z",
};

/** Published research that used one of those models. It did not test our software or our exhibits. */
export const study: Paper = {
  cite: "Connolly JA, et al. Structural Remodeling of the Lumbar Spine Following Non-Surgical Spinal Decompression: An Automated MRI Study.",
  journal: "Journal of Functional Morphology and Kinesiology",
  issue: "2026;11(4)",
  doi: "10.3390/jfmk11040390",
};

/** Public key of the form service (web3forms.com). It stands in for the address that gets the quote requests. */
export const FORM_KEY = "d3da7337-1618-4e1d-9325-953325e38964";
