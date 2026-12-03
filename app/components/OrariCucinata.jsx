"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Spinner } from "@/components/ui/spinner";
import { chiama } from "../api";
import OrarioRicetta from "./OrarioRicetta";

export default function OrariCucinata() {
  const router = useRouter();
  const [giorno, setGiorno] = useState("");
  const [ricette, setRicette] = useState([]);
  const [calcolo, setCalcolo] = useState(false);
  const [errore, setErrore] = useState("");

  // le scelte arrivano dalla pagina 1, attraverso localStorage
  // (parte ogni volta che la pagina compare, anche se Next l'aveva solo nascosta)
  useEffect(() => {
    setCalcolo(false);
    setErrore("");
    const testo = localStorage.getItem("scelte");
    if (!testo) {
      router.replace("/nuova");
      return;
    }
    const scelte = JSON.parse(testo);
    setGiorno(scelte.giorno);
    setRicette(
      scelte.ricette.map((ricetta) => ({
        ...ricetta,
        prontezza: "alle",
        ore: null,
        minuti: "00",
      })),
    );
  }, [router]);

  function cambiaRicetta(nuova) {
    setRicette(
      ricette.map((ricetta) => (ricetta.id === nuova.id ? nuova : ricetta)),
    );
  }

  const orariCompleti = ricette.every(
    (ricetta) => ricetta.ore && ricetta.minuti,
  );

  async function calcola() {
    setErrore("");
    setCalcolo(true);
    const corpo = {
      giorno: giorno,
      ricette: ricette.map((ricetta) => ({
        ricetta_id: ricetta.id,
        prontezza: ricetta.prontezza,
        ora: `${ricetta.ore}:${ricetta.minuti}`,
      })),
    };
    try {
      const risposta = await chiama("/cucinata", {
        method: "POST",
        body: JSON.stringify(corpo),
      });
      if (risposta.ok) {
        router.push("/cucinata");
        return;
      }
      if (
        risposta.status === 400 ||
        risposta.status === 404 ||
        risposta.status === 503
      ) {
        const dati = await risposta.json();
        setErrore(dati.detail);
      } else if (risposta.status !== 401) {
        setErrore("Qualcosa è andato storto. Riprova tra qualche minuto.");
      }
    } catch {
      setErrore("Non riesco a collegarmi. Riprova tra qualche minuto.");
    }
    setCalcolo(false);
  }

  // durante il calcolo c'è solo la rotellina, al centro dello schermo
  if (calcolo) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center gap-4 text-center">
        <Spinner className="size-10 text-primary" />
        <p className="text-lg">
          Calcolando il piano che ottimizza la tua cucinata
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <Link href="/nuova" className="text-sm text-muted-foreground underline">
        ← Indietro
      </Link>
      <h1 className="text-3xl font-semibold">Orari</h1>
      {giorno && (
        <p className="text-muted-foreground">
          Cucinata del {giorno.split("-").reverse().join("/")}
        </p>
      )}

      {ricette.map((ricetta) => (
        <OrarioRicetta
          key={ricetta.id}
          ricetta={ricetta}
          cambiaRicetta={cambiaRicetta}
        />
      ))}

      <div className="flex flex-col gap-1">
        <Button
          size="lg"
          className="w-full"
          disabled={ricette.length === 0 || !orariCompleti}
          onClick={calcola}
        >
          Calcola
        </Button>
        <p className="text-center text-xs text-senape">
          Se avevi una cucinata precedente verrà sovrascritta
        </p>
      </div>

      {errore && (
        <Alert variant="destructive">
          <AlertDescription className="text-destructive">
            {errore}
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}
