"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { chiama } from "../api";
import Passo from "./Passo";
import Riepilogo from "./Riepilogo";

export default function LaMiaCucinata() {
  const router = useRouter();
  const [cucinata, setCucinata] = useState(null);
  const [caricamento, setCaricamento] = useState(true);
  const [avvio, setAvvio] = useState(false);
  const [attesa, setAttesa] = useState(false);
  const [errore, setErrore] = useState("");

  // parte ogni volta che la pagina compare, anche se Next l'aveva solo nascosta
  useEffect(() => {
    async function carica() {
      setAvvio(false);
      setAttesa(false);
      setErrore("");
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

  // Avanti e Indietro: salvo il nuovo passo nel backend
  async function vai(numero) {
    setErrore("");
    setAttesa(true);
    try {
      const risposta = await chiama("/cucinata/passo", {
        method: "PATCH",
        body: JSON.stringify({ passo_corrente: numero }),
      });
      if (risposta.ok) {
        setCucinata(await risposta.json());
      } else if (risposta.status !== 401) {
        setErrore("Qualcosa è andato storto. Riprova tra qualche minuto.");
      }
    } catch {
      setErrore("Non riesco a collegarmi. Riprova tra qualche minuto.");
    }
    setAttesa(false);
  }

  async function finisci() {
    setErrore("");
    setAttesa(true);
    try {
      const risposta = await chiama("/cucinata/fine", { method: "POST" });
      if (risposta.ok) {
        router.push("/");
        return;
      }
      if (risposta.status !== 401) {
        setErrore("Qualcosa è andato storto. Riprova tra qualche minuto.");
      }
    } catch {
      setErrore("Non riesco a collegarmi. Riprova tra qualche minuto.");
    }
    setAttesa(false);
  }

  if (caricamento) {
    return <p className="text-muted-foreground">Un momento…</p>;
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
      {cucinata && cucinata.stato === "iniziata" && (
        <Passo
          cucinata={cucinata}
          vai={vai}
          finisci={finisci}
          attesa={attesa}
        />
      )}
      {cucinata && cucinata.stato !== "iniziata" && (
        <Riepilogo cucinata={cucinata} iniziamo={iniziamo} avvio={avvio} />
      )}
    </div>
  );
}
