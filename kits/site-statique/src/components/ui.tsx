// Briques d'interface communes. Un calque plein écran (fenêtre, confettis) passe par createPortal :
// un parent animé qui garde un transform devient sinon le repère des éléments position: fixed.
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { createPortal } from "react-dom";

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`card ${className}`}>{children}</div>;
}

export function Button({ className = "", ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      className={`rounded-2xl bg-accent px-5 py-3 font-semibold text-ink transition hover:brightness-110 active:scale-95 disabled:pointer-events-none disabled:opacity-40 ${className}`}
      {...props}
    />
  );
}

export function Overlay({ children, onClose }: { children: ReactNode; onClose: () => void }) {
  return createPortal(
    <div className="fixed inset-0 z-50 grid place-items-center bg-ink/80 p-4" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()}>{children}</div>
    </div>,
    document.body,
  );
}
