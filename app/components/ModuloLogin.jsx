"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { accedi, leggiToken } from "../api";

export default function ModuloLogin() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [errore, setErrore] = useState("");
  const [invio, setInvio] = useState(false);

  // se sono già dentro vado alla home
  useEffect(() => {
    setInvio(false);
    if (leggiToken()) {
      router.replace("/"); // replace sostituisce la pagine nella cronologia così non torni al login
    }
  }, [router]);

  async function entra(e) {
    e.preventDefault();
    setErrore("");
    setInvio(true);
    try {
      const risposta = await accedi(username, password);
      if (risposta.ok) {
        router.push("/");
        return;
      }
      if (risposta.status === 401) {
        const dati = await risposta.json();
        setErrore(dati.detail);
      } else {
        setErrore("Qualcosa è andato storto. Riprova tra qualche minuto.");
      }
    } catch {
      setErrore("Non riesco a collegarmi. Riprova tra qualche minuto.");
    }
    setInvio(false);
  }

  return (
    <Card className="w-full max-w-sm">
      <form onSubmit={entra}>
        <CardHeader>
          <CardTitle className="text-xl text-senape">Accedi</CardTitle>
          <CardDescription>
            Per organizzare la tua giornata in cucina
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4 py-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="username">Username</Label>
            <Input
              id="username"
              value={username}
              autoComplete="username"
              onChange={(e) => setUsername(e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              value={password}
              autoComplete="current-password"
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          {errore && (
            <Alert variant="destructive">
              <AlertDescription className="text-destructive">
                {errore}
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
        <CardFooter className="flex flex-col gap-3">
          <Button
            type="submit"
            size="lg"
            className="w-full"
            disabled={invio || !username || !password}
          >
            {invio ? "Un momento…" : "Accedi"}
          </Button>
          <p className="text-sm text-muted-foreground">
            Non hai un account?{" "}
            <Link href="/registrazione" className="text-foreground underline">
              Registrati
            </Link>
          </p>
        </CardFooter>
      </form>
    </Card>
  );
}
