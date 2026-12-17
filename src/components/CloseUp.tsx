export function CloseUp() {
  return (
    <section className="close">
      <div className="wrap">
        <div className="zoom rise">
          <img
            src={`${import.meta.env.BASE_URL}img/closeup.svg`}
            alt="Close-up drawing of two lumbar discs bulging backward and touching the yellow nerve sac, with a red glow where they touch"
            loading="lazy"
          />
        </div>
        <div className="rise">
          <h2>
            The contact is <b>the case.</b>
          </h2>
          <p className="sub">A juror should see the disc pressing on the nerve sac without a word of explanation.</p>
          <ul className="points">
            <li><i style={{ background: "#C9DDEA" }} /><span>The disc keeps its own color where it bulges out.</span></li>
            <li><i style={{ background: "#F6DE8A" }} /><span>The nerve sac is drawn in yellow, exactly where it sits on the scan.</span></li>
            <li><i style={{ background: "var(--hit)" }} /><span>Red marks only the spot where the two touch.</span></li>
          </ul>
        </div>
      </div>
    </section>
  );
}
