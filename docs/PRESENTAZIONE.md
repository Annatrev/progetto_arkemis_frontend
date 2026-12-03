# Organizzatore di giornate in cucina · il frontend
> Traccia per la presentazione (parte frontend) · aggiornata al 03/12/2026 · si aggiorna man mano che il progetto avanza.
> Il progetto in generale, il database e l'ottimizzatore sono in `../progetto_arkemis_backend/docs/PRESENTAZIONE.md`.

## Lo stack
Next.js (App Router, JavaScript) · Tailwind · shadcn · `fetch` verso il backend FastAPI su `http://127.0.0.1:8000`.

## Le schermate

```mermaid
flowchart LR
    R[Registrazione] --> H[Home]
    L[Login] --> H
    R <-->|link| L
    H -->|Nuova cucinata| N[Nuova cucinata]
    H -->|Riprendi / Vedi l'ultima| C[La mia cucinata: passo passo]
    N -->|Calcola| C
    C -->|Fine| H
```

| Schermata | Indirizzo | Stato |
|---|---|---|
| Registrazione | `/registrazione` | fatta |
| Login | `/login` | fatta |
| Home | `/` | fatta |
| Nuova cucinata | `/nuova` | in arrivo |
| Passo passo | `/cucinata` | in arrivo |

**Una scelta mia: la Home.** All'inizio il piano era "niente home, dopo il login si va alla Nuova cucinata". L'ho cambiato: dalla Home scegli tu se fare una nuova cucinata o riprendere l'ultima ("Riprendi" se è a metà, "Vedi l'ultima cucinata" se è pianificata o finita).

## Il login, passo per passo

```mermaid
sequenceDiagram
    participant U as Io
    participant F as Frontend (browser)
    participant B as Backend (FastAPI)
    U->>F: username e password, "Accedi"
    F->>B: POST /login
    B-->>F: 200 {access_token} (oppure 401)
    F->>F: salva il token in localStorage
    F->>B: GET /me e GET /cucinata, con Authorization: Bearer token
    B-->>F: il mio nome e la mia cucinata
    F-->>U: Home: "Ciao, Anna" e i pulsanti
```

- La **password** non resta nel browser: va al backend, che la confronta con l'hash argon2.
- Il **token** dura 18 ore (una giornata di cucina) e sta in `localStorage`, così resta anche se chiudo la scheda.
- **Qualsiasi 401** (token scaduto o falso) → il frontend cancella il token e torna al login.

## Come parla il frontend con il backend
Un file solo, `app/api.js`: l'indirizzo del backend, il token, `accedi()` per il login e `chiama()` per le rotte protette (aggiunge l'header con il token e gestisce il 401). Il backend accetta le richieste del frontend grazie al **CORS** (`allow_origins=["http://localhost:3000"]`).

## Il colore
Palette scelta da me: sfondo blu notte, nuvolette blu, scritte panna, titoli senape, pulsanti salvia, selezioni azzurre, errori rosso corallo. Sta tutta in `app/globals.css`, nelle variabili di shadcn: i componenti non si toccano.

## Per la demo
- Registrarsi **prima** della demo con un utente nuovo (l'utente `anna` dei dati di esempio ha una password finta).
- Mostrare il telefono: F12 → "Dimensions" → un iPhone.
