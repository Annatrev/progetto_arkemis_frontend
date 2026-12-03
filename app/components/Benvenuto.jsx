"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { chiama, leggiToken } from "../api";

// "2026-12-04" → "4/12"
function giornoItaliano(giorno) {
  const parti = giorno.split("-");
  return Number(parti[2]) + "/" + Number(parti[1]);
}

export default function Benvenuto() {
  const router = useRouter();
  const [nome, setNome] = useState("");
  const [cucinata, setCucinata] = useState(null);
  const [caricamento, setCaricamento] = useState(true);
  const [errore, setErrore] = useState("");

  useEffect(() => {
    async function carica() {
      if (!leggiToken()) {
        router.replace("/login");
        return;
      }
      try {
        const rispostaMe = await chiama("/me");
        if (!rispostaMe.ok) {
          return;
        }
        const io = await rispostaMe.json();
        setNome(io.nome);

        // 404 vuol dire che non ho ancora una cucinata
        const risposta = await chiama("/cucinata");
        if (risposta.ok) {
          setCucinata(await risposta.json());
        } else if (risposta.status !== 404) {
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

  if (caricamento) {
    return <p className="text-muted-foreground">Un momento…</p>;
  }

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle className="text-2xl text-senape">Ciao {nome}</CardTitle>
        <CardDescription>Cosa cuciniamo oggi?</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <Button
          size="lg"
          className="w-full"
          onClick={() => router.push("/nuova")}
        >
          Nuova cucinata
        </Button>
        {cucinata && cucinata.stato === "iniziata" && (
          <Button
            size="lg"
            className="w-full"
            onClick={() => router.push("/cucinata")}
          >
            Riprendi da dove avevi lasciato
          </Button>
        )}
        {cucinata && cucinata.stato !== "iniziata" && (
          <Button
            size="lg"
            variant="secondary"
            className="h-auto w-full flex-col py-2"
            onClick={() => router.push("/cucinata")}
          >
            Vedi l'ultima cucinata
            <span className="text-xs font-normal text-muted-foreground">
              Cucinata del {giornoItaliano(cucinata.giorno)}
            </span>
          </Button>
        )}

        {errore && (
          <Alert variant="destructive">
            <AlertDescription className="text-destructive">
              {errore}
            </AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
}
