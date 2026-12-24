import { Card } from "../components/ui";
import { actions, useStore } from "../lib/store";

export default function About() {
  // Sélecteur sûr : on lit la valeur stockée, sans créer d'objet
  const sound = useStore((s) => s.settings.sound);
  return (
    <Card>
      <h1 className="text-2xl font-bold">À propos</h1>
      <label className="mt-4 flex items-center gap-2">
        <input type="checkbox" checked={sound} onChange={actions.toggleSound} />
        Sons
      </label>
    </Card>
  );
}
