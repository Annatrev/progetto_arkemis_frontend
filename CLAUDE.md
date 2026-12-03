# CLAUDE.md · frontend dell'organizzatore di giornate in cucina

@AGENTS.md

## Prima di tutto
- Il documento di riferimento è `../progetto_arkemis_backend/docs/frontend.md`: regole per il codice, schermate, API, errori. Le user stories sono in `../progetto_arkemis_backend/docs/USER_STORIES.md` (criteri [UI]).
- Il modello per lo stile è il corso: https://github.com/davelista/corso-coding-arkemis (giorni 14–16, per esempio `giorno-16/soluzioni/armadio-next`).

## Come lavoriamo
- **Passo passo, insieme**: componenti, file e modifiche si decidono con l'utente un pezzo alla volta. Niente codice prima dell'ok su quel pezzo.
- **Ogni spiegazione** del codice va in `docs/SPIEGAZIONI.md`, in un capitolo (con indice e glossario aggiornati). Le cose da mostrare alla demo in `docs/PRESENTAZIONE.md`.
- Il codice si scrive già formattato come Prettier (righe lunghe a capo, un attributo per riga).
- Solo strumenti del corso: `useState`, `useEffect`, `fetch`, `"use client"`. Niente librerie in più.
- Nomi in italiano, componenti piccoli, pochi commenti: il codice deve sembrare scritto da chi ha seguito il corso.
- Sii critico: se una richiesta ha un punto debole, dillo prima di eseguirla.

## Struttura
- `app/<rotta>/page.js`: le pagine (`/` la Home, `/login`, `/registrazione`, `/nuova`, `/cucinata`).
- `app/api.js`: l'indirizzo del backend, il token in `localStorage` (chiave `token`) e `chiama()` per le rotte con il token (con un 401 si torna al login).
- `app/components/`: i componenti nostri, esportati da `app/components/index.js` (una riga per componente).
- `components/ui/`: i pezzi di shadcn (`npx shadcn@latest add ...`), da non modificare a mano.
- `app/globals.css`: la palette nelle variabili di shadcn, con tema scuro fisso (`dark` su `<html>`):
  sfondo 14223A · Card ("nuvolette") 1C2D47 · scritte panna F3ECE1 · titoli senape E3A935 (`h1`, `h2` e la classe `text-senape`) · pulsanti salvia A3C48A · cose selezionate azzurro 7FA8F8 (`accent`, per esempio "alle"/"entro le") · errori rosso F07467 (`destructive`).

## Git
- `main` funziona sempre: si lavora su un branch e si passa da una pull request.
- Commit piccoli, messaggio in italiano al participio passato.
- Claude dice quando fare commit, push o PR e scrive i comandi; li lancia l'utente.

## Comandi
```bash
npm install
npm run dev      # http://localhost:3000 (il backend su http://127.0.0.1:8000)
```
