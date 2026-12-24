import { useEffect } from "react";
import { RouterProvider, useChemin } from "./lib/router";
import { routePour } from "./routes";
import { Admin } from "./pages/Admin";
import { Contact } from "./pages/Contact";
import { Home } from "./pages/Home";
import { MentionsLegales } from "./pages/MentionsLegales";
import { Introuvable } from "./pages/Introuvable";
import { Cadre } from "./components/Cadre";

function Page() {
  const chemin = useChemin();
  const route = routePour(chemin);
  useEffect(() => {
    if (route) document.title = route.titre;
  }, [route]);
  switch (route?.chemin) {
    case "/":
      return <Home />;
    case "/contact/":
      return <Contact />;
    case "/mentions-legales/":
      return <MentionsLegales />;
    case "/admin/":
      return <Admin />;
    default:
      return <Introuvable />;
  }
}

export default function App({ chemin }: { chemin: string }) {
  return (
    <RouterProvider initial={chemin}>
      <Cadre>
        <Page />
      </Cadre>
    </RouterProvider>
  );
}
