// Routeur minimal par adresses réelles (History API) : chaque page publique existe en HTML pré-rendu.
import { createContext, useContext, useEffect, useState, type MouseEvent, type ReactNode } from "react";

const CheminCtx = createContext("/");

export function RouterProvider({ initial, children }: { initial: string; children: ReactNode }) {
  const [chemin, setChemin] = useState(initial);
  useEffect(() => {
    const onPop = () => setChemin(window.location.pathname);
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);
  return <CheminCtx.Provider value={chemin}>{children}</CheminCtx.Provider>;
}

export const useChemin = () => useContext(CheminCtx);

export function naviguer(vers: string) {
  window.history.pushState(null, "", vers);
  window.dispatchEvent(new PopStateEvent("popstate"));
  window.scrollTo(0, 0);
}

/** Lien interne : vrai lien <a href> (marche sans JavaScript), navigation sans rechargement sinon. */
export function Lien({ vers, children, className }: { vers: string; children: ReactNode; className?: string }) {
  const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    naviguer(vers);
  };
  return (
    <a href={vers} onClick={onClick} className={className}>
      {children}
    </a>
  );
}
