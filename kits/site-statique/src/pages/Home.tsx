import { Button, Card } from "../components/ui";
import { go } from "../lib/router";

export default function Home() {
  return (
    <Card>
      <h1 className="text-2xl font-bold">__NOM__</h1>
      <p className="mt-2 text-muted">Point de départ du projet : remplacer cette page.</p>
      <Button className="mt-4" onClick={() => go("a-propos")}>
        À propos
      </Button>
    </Card>
  );
}
