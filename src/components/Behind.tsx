import { useViewer } from "./Viewer";
import { behind } from "@/lib/content";

/** One finished cross-section, whole and as large as the screen allows. */
export function Behind() {
  const { show, viewer, thumbRef } = useViewer();
  return (
    <section className="behind" id="narrowed-canal" data-tone="green">
      <button onClick={() => show(behind)} aria-label={`Open the board: ${behind.name}`}>
        <img ref={thumbRef(behind.id)} src={behind.image} width={2400} height={1800} loading="lazy" decoding="async" alt={behind.alt} />
      </button>
      <div>
        <h2>Pressed from behind.</h2>
        <p>{behind.text}</p>
        <img src={behind.thumb} width={1080} height={1320} loading="lazy" decoding="async" alt="" />
        <small>{behind.source}</small>
      </div>
      {viewer}
    </section>
  );
}
