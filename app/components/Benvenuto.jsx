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

// "2026-12-06" → "06/12/2026"
function giornoItaliano(giorno) {
  return giorno.split("-").reverse().join("/");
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
          setErrore("Non riesco a caricare la tua cucinata. Riprova tra qualche minuto.");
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
        <CardTitle className="text-2xl text-senape">Ciao, {nome}</CardTitle>
        <CardDescription>Cosa cuciniamo oggi?</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {cucinata && cucinata.stato === "iniziata" && (
          <Button size="lg" className="w-full" onClick={() => router.push("/cucinata")}>
            Riprendi da dove avevi lasciato
          </Button>
        )}
        {cucinata && cucinata.stato !== "iniziata" && (
          <Button size="lg" variant="secondary" className="w-full" onClick={() => router.push("/cucinata")}>
            Vedi l'ultima cucinata
          </Button>
        )}
        {cucinata && (
          <p className="text-center text-sm text-muted-foreground">
            Cucinata del {giornoItaliano(cucinata.giorno)}
          </p>
        )}
        <Button size="lg" className="w-full" onClick={() => router.push("/nuova")}>
          Nuova cucinata
        </Button>
        {errore && (
          <Alert variant="destructive">
            <AlertDescription className="text-destructive">{errore}</AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
}
