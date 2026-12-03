"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

// "2026-12-06" → "6/12"
function giornoItaliano(giorno) {
  const parti = giorno.split("-");
  return Number(parti[2]) + "/" + Number(parti[1]);
}

// i nomi delle ricette, presi dai passi, una volta sola e in ordine alfabetico
function nomiRicette(passi) {
  const nomi = [];
  passi.forEach((passo) => {
    passo.ricette.forEach((nome) => {
      if (!nomi.includes(nome)) {
        nomi.push(nome);
      }
    });
  });
  return nomi.sort();
}

export default function Riepilogo({ cucinata, iniziamo, avvio }) {
  const router = useRouter();
  const piano = cucinata.piano;
  const finita = cucinata.stato === "finita";

  return (
    <div className="flex flex-col gap-4">
      <Link href="/nuova" className="text-sm text-muted-foreground underline">
        ← Cambia ricette
      </Link>
      <h1 className="text-3xl font-semibold">La tua cucinata</h1>
      {/* <p className="text-muted-foreground">
        Cucinata del {giornoItaliano(cucinata.giorno)}
      </p> */}

      <Card>
        <CardHeader>
          <CardDescription>
            {finita ? "Era iniziata alle" : "Devi iniziare alle"}
          </CardDescription>
          <CardTitle className="text-5xl font-semibold text-senape">
            {piano.inizio}
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-1 text-base">
          <p>Finisci alle {piano.fine}</p>
          <p>Forno acceso {piano.indicatori.minuti_forno} minuti</p>
          {piano.indicatori.minuti_risparmiati > 0 && (
            <p>
              Hai risparmiato {piano.indicatori.minuti_risparmiati} minuti
              accorpando le preparazioni
            </p>
          )}
          <p>{piano.passi.length} passi</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-xl text-senape">Ricette</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-1 text-base">
          {nomiRicette(piano.passi).map((nome) => (
            <p key={nome}>{nome}</p>
          ))}
        </CardContent>
      </Card>

      {finita ? (
        <div className="flex flex-col gap-2">
          <p className="text-center text-senape">Questa cucinata è finita</p>
          <Button size="lg" className="w-full" onClick={() => router.push("/")}>
            Torna alla home
          </Button>
        </div>
      ) : (
        <Button
          size="lg"
          className="w-full"
          disabled={avvio}
          onClick={iniziamo}
        >
          Iniziamo
        </Button>
      )}
    </div>
  );
}
