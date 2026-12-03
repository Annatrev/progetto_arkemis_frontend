"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { chiama } from "../api";
import ListaRicette from "./ListaRicette";
import SceltaGiorno from "./SceltaGiorno";

export default function NuovaCucinata() {
  const router = useRouter();
  const [giorno, setGiorno] = useState();
  const [ricette, setRicette] = useState([]);
  const [scelte, setScelte] = useState([]);
  const [caricamento, setCaricamento] = useState(true);
  const [errore, setErrore] = useState("");

  useEffect(() => {
    async function carica() {
      try {
        const risposta = await chiama("/ricette");
        if (risposta.ok) {
          setRicette(await risposta.json());
        } else if (risposta.status !== 401) {
          setErrore(
            "Non riesco a caricare le ricette. Riprova tra qualche minuto.",
          );
        }
      } catch {
        setErrore("Non riesco a collegarmi. Riprova tra qualche minuto.");
      }
      setCaricamento(false);
    }
    carica();
  }, []);

  function cambiaScelta(ricetta, spuntata) {
    if (spuntata) {
      setScelte([...scelte, { id: ricetta.id, nome: ricetta.nome }]);
    } else {
      setScelte(scelte.filter((scelta) => scelta.id !== ricetta.id));
    }
  }

  function avanti() {
    const daSalvare = {
      giorno: format(giorno, "yyyy-MM-dd"),
      ricette: scelte,
    };
    localStorage.setItem("scelte", JSON.stringify(daSalvare));
    router.push("/nuova/orari");
  }

  return (
    <div className="flex flex-col gap-4">
      <Link href="/" className="text-sm text-muted-foreground underline">
        ← Torna alla home
      </Link>
      <h1 className="text-3xl font-semibold">Nuova cucinata</h1>

      <Card>
        <CardHeader>
          <CardTitle className="text-xl text-senape">Giorno</CardTitle>
        </CardHeader>
        <CardContent>
          <SceltaGiorno giorno={giorno} setGiorno={setGiorno} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-xl text-senape">Ricette</CardTitle>
          <CardDescription>Scegli cosa cucinare</CardDescription>
        </CardHeader>
        <CardContent>
          {caricamento && <p className="text-muted-foreground">Un momento…</p>}
          {errore && (
            <Alert variant="destructive">
              <AlertDescription className="text-destructive">
                {errore}
              </AlertDescription>
            </Alert>
          )}
          <ListaRicette
            ricette={ricette}
            scelte={scelte}
            cambiaScelta={cambiaScelta}
          />
        </CardContent>
      </Card>

      <Button
        size="lg"
        className="w-full"
        disabled={!giorno || scelte.length === 0}
        onClick={avanti}
      >
        Avanti
      </Button>
    </div>
  );
}
