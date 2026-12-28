import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

// a picture the server refused, or that the connection dropped, is asked for again a few times
const tries = new WeakMap<HTMLImageElement, number>();
document.addEventListener("error", ({ target }) => {
  if (!(target instanceof HTMLImageElement) || target.src.startsWith("data:")) return;
  const n = tries.get(target) ?? 0;
  if (n > 2) return;
  tries.set(target, n + 1);
  window.setTimeout(() => (target.src = target.getAttribute("src")!), 3000 * 3 ** n);
}, true);

createRoot(document.getElementById("root")!).render(<App />);
