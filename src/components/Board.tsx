import { LoupeImage } from "./Loupe";

/** The 30 × 40 trial board with dimension lines and a loupe that follows the pointer. */
export function Board() {
  return (
    <section id="board">
      <div className="wrap">
        <div className="real-head">
          <h2 className="rise">
            Readable from <b>the jury box.</b>
          </h2>
          <p className="sub rise">
            A trial board is 30 by 40 inches. Move over the board to look closer, the way a juror would walk up to it.
          </p>
        </div>
        <div className="dims rise">
          <span className="dw" aria-hidden="true"><i>40 in</i></span>
          <span className="dh" aria-hidden="true"><i>30 in</i></span>
          <LoupeImage src={`${import.meta.env.BASE_URL}img/board.jpg`} alt="Sample trial board: the unaltered sagittal MRI slice on the left with the findings, and the same slice colorized and labeled on the right" />
        </div>
      </div>
    </section>
  );
}
