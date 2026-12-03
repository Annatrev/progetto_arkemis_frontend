"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { chiama } from "../api";
import Riepilogo from "./Riepilogo";

export default function LaMiaCucinata() {
  const router = useRouter();
  const [cucinata, setCucinata] = useState(null);
  const [caricamento, setCaricamento] = useState(true);
  const [avvio, setAvvio] = useState(false);
  const [errore, setErrore] = useState("");

  useEffect(() => {
    async function carica() {
      try {
        const risposta = await chiama("/cucinata");
        if (risposta.ok) {
          setCucinata(await risposta.json());
        } else if (risposta.status === 404) {
          // non ho ancora una cucinata: torno alla home
          router.replace("/");
          return;
        } else if (risposta.status !== 401) {
          setErrore(
            "Non riesco a caricare la tua cucinata. Riprova tra qualche minuto.",
          );
        }
      } catch {
        setErrore("Non riesco a collegarmi. Riprova tra qualche minuto.");
      }
      setCaricamento(false);
    }
    carica();
  }, [router]);

  async function iniziamo() {
    setErrore("");
    setAvvio(true);
    try {
      const risposta = await chiama("/cucinata/inizia", { method: "POST" });
      if (risposta.ok) {
        setCucinata(await risposta.json());
      } else if (risposta.status !== 401) {
        setErrore("Qualcosa è andato storto. Riprova tra qualche minuto.");
      }
    } catch {
      setErrore("Non riesco a collegarmi. Riprova tra qualche minuto.");
    }
    setAvvio(false);
  }

  if (caricamento) {
    return <p className="text-muted-foreground">Un momento…</p>;
  }

  // il passo passo arriverà qui
  if (cucinata && cucinata.stato === "iniziata") {
    return (
      <div className="flex flex-col items-center gap-4 text-center">
        <h1 className="text-3xl font-semibold">
          Passo {cucinata.passo_corrente + 1} di {cucinata.piano.passi.length}
        </h1>
        <p className="text-muted-foreground">Il passo passo è in arrivo</p>
        <Link href="/" className="underline">
          Torna alla home
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {errore && (
        <Alert variant="destructive">
          <AlertDescription className="text-destructive">
            {errore}
          </AlertDescription>
        </Alert>
      )}
      {cucinata && (
        <Riepilogo cucinata={cucinata} iniziamo={iniziamo} avvio={avvio} />
      )}
    </div>
  );
}
