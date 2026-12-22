/** Square button with a rolling label. */
export function Btn({ href, label, type }: { href?: string; label: string; type?: "submit" }) {
  const inner = (
    <span className="roll">
      <span data-t={label}>{label}</span>
    </span>
  );
  return type ? (
    <button className="btn" type={type}>{inner}</button>
  ) : (
    <a className="btn" href={href}>{inner}</a>
  );
}
