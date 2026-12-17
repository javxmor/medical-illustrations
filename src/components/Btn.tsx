import type { ReactNode } from "react";

/** Square button with a rolling label. `frame` gives the viewfinder-corner secondary style. */
export function Btn({ href, label, frame, type }: { href?: string; label: string; frame?: boolean; type?: "submit" }) {
  const inner: ReactNode = (
    <>
      {frame && (
        <>
          <i />
          <i />
          <i />
          <i />
        </>
      )}
      <span className="roll">
        <span data-t={label}>{label}</span>
      </span>
    </>
  );
  const cls = frame ? "btn frame" : "btn";
  if (type) return <button className={cls} type={type}>{inner}</button>;
  return <a className={cls} href={href}>{inner}</a>;
}
