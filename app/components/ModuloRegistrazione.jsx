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
import { API, accedi, leggiToken } from "../api";

// gli stessi controlli del backend
function controlla(username, nome, password) {
  const errori = {};
  if (username.length < 3 || username.length > 30) {
    errori.username = "Lo username va da 3 a 30 caratteri";
  }
  if (nome.trim() === "") {
    errori.nome = "Scrivi il tuo nome";
  }
  if (password.length < 8) {
    errori.password = "La password deve avere almeno 8 caratteri";
  }
  return errori;
}

export default function ModuloRegistrazione() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [nome, setNome] = useState("");
  const [password, setPassword] = useState("");
  const [errori, setErrori] = useState({});
  const [errore, setErrore] = useState("");
  const [invio, setInvio] = useState(false);

  // se sono già dentro vado alla home
  useEffect(() => {
    setInvio(false);
    if (leggiToken()) {
      router.replace("/");
    }
  }, [router]);

  async function registrati(e) {
    e.preventDefault();
    setErrore("");
    const nuoviErrori = controlla(username, nome, password);
    setErrori(nuoviErrori);
    if (Object.keys(nuoviErrori).length > 0) {
      return;
    }

    setInvio(true);
    try {
      const risposta = await fetch(`${API}/utenti`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, nome, password }),
      });
      if (risposta.ok) {
        // registrata: entro subito con gli stessi dati
        const login = await accedi(username, password);
        if (login.ok) {
          router.push("/");
          return;
        }
        setErrore("Il tuo account è pronto: ora accedi.");
      } else if (risposta.status === 409) {
        const dati = await risposta.json();
        setErrori({ username: dati.detail });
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
      <form onSubmit={registrati}>
        <CardHeader>
          <CardTitle className="text-xl text-senape">Registrati</CardTitle>
          <CardDescription>Crea il tuo account per salvare la cucinata</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4 py-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="username">Username</Label>
            <Input id="username" value={username} autoComplete="username"
              aria-invalid={!!errori.username}
              onChange={(e) => setUsername(e.target.value)} />
            {errori.username && <p className="text-sm text-destructive">{errori.username}</p>}
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="nome">Nome</Label>
            <Input id="nome" value={nome} autoComplete="given-name"
              aria-invalid={!!errori.nome}
              onChange={(e) => setNome(e.target.value)} />
            {errori.nome && <p className="text-sm text-destructive">{errori.nome}</p>}
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="password">Password</Label>
            <Input id="password" type="password" value={password} autoComplete="new-password"
              aria-invalid={!!errori.password}
              onChange={(e) => setPassword(e.target.value)} />
            {errori.password && <p className="text-sm text-destructive">{errori.password}</p>}
          </div>
          {errore && (
            <Alert variant="destructive">
              <AlertDescription className="text-destructive">{errore}</AlertDescription>
            </Alert>
          )}
        </CardContent>
        <CardFooter className="flex flex-col gap-3">
          <Button type="submit" size="lg" className="w-full" disabled={invio}>
            {invio ? "Un momento…" : "Registrati"}
          </Button>
          <p className="text-sm text-muted-foreground">
            Hai già un account?{" "}
            <Link href="/login" className="text-foreground underline">Accedi</Link>
          </p>
        </CardFooter>
      </form>
    </Card>
  );
}
