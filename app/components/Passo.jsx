import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
} from "@/components/ui/card";

export default function Passo({ cucinata, vai, finisci, attesa }) {
  const passi = cucinata.piano.passi;
  const numero = cucinata.passo_corrente;
  const passo = passi[numero];
  const prossimo = passi[numero + 1];
  const ultimo = numero === passi.length - 1;

  return (
    <div className="flex min-h-[80vh] flex-col gap-4 pb-28 text-center">
      <Link
        href="/"
        className="self-start text-sm text-muted-foreground underline"
      >
        ← Home
      </Link>
      <p className="text-muted-foreground">
        Passo {numero + 1} di {passi.length}
      </p>

      <div className="flex flex-1 flex-col justify-center gap-4">
        <Card>
          <CardHeader>
            <CardDescription className="text-base">
              {passo.durata_min > 0
                ? `${passo.inizio} – ${passo.fine} · ${passo.durata_min} minuti`
                : passo.inizio}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {passo.tipo === "accorpato" ? (
              <div className="flex flex-col">
                {passo.dettagli.map((dettaglio) => (
                  <p
                    key={dettaglio}
                    className="border-t py-2 text-xl font-semibold first:border-t-0 first:pt-0"
                  >
                    {dettaglio}
                  </p>
                ))}
              </div>
            ) : (
              <p className="text-2xl font-semibold">{passo.descrizione}</p>
            )}
            {passo.temperatura && (
              <p className="text-lg text-senape">
                Forno a {passo.temperatura} °C
              </p>
            )}
            <p className="text-accent">{passo.ricette.join(", ")}</p>
          </CardContent>
        </Card>

        {prossimo && (
          <Card size="sm">
            <CardContent className="text-sm text-muted-foreground">
              <p>Prossimo · {prossimo.inizio}</p>
              <p className="line-clamp-2">{prossimo.descrizione}</p>
            </CardContent>
          </Card>
        )}
      </div>

      {/* il footer: sempre in fondo allo schermo, nello stesso posto */}
      <div className="fixed inset-x-0 bottom-0 border-t bg-background">
        <div className="mx-auto flex w-full max-w-sm gap-3 p-4">
          <Button
            variant="outline"
            className="h-14 flex-1 text-lg"
            disabled={attesa || numero === 0}
            onClick={() => vai(numero - 1)}
          >
            Indietro
          </Button>
          <Button
            className="h-14 flex-[2] flex-col gap-0 text-lg"
            disabled={attesa}
            onClick={ultimo ? finisci : () => vai(numero + 1)}
          >
            {ultimo ? "Fine" : "Avanti"}
            {ultimo && (
              <span className="text-xs font-normal">torna alla home</span>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
