import { useRoute } from "./lib/router";
import About from "./pages/About";
import Home from "./pages/Home";

// Un seul paquet JS, sans import() dynamique : sinon `npm run build:fichier` ne peut pas tout intégrer.
export default function App() {
  const [page] = useRoute();
  return <main className="mx-auto max-w-3xl p-4">{page === "a-propos" ? <About /> : <Home />}</main>;
}
