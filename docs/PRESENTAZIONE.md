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
    H -->|Nuova cucinata| N[Ricette]
    N -->|Avanti| O[Orari]
    O -->|Calcola| RI[Riepilogo]
    H -->|Vedi l'ultima| RI
    RI -->|Iniziamo| P[Passo passo]
    H -->|Riprendi| P
    P -->|Fine| H
```

| Schermata | Indirizzo | Stato |
|---|---|---|
| Registrazione | `/registrazione` | fatta |
| Login | `/login` | fatta |
| Home | `/` | fatta |
| Nuova cucinata · ricette | `/nuova` | fatta |
| Nuova cucinata · orari | `/nuova/orari` | fatta |
| La mia cucinata · riepilogo | `/cucinata` | fatta |
| Passo passo | `/cucinata` | fatto (manca lo schermo sempre acceso) |

**7 schermate su 6 pagine**: riepilogo e passo passo sono la stessa pagina, `/cucinata`, che mostra l'uno o l'altro secondo lo stato della cucinata. Raggruppate per la demo sono 5: accesso, Home, Nuova cucinata (ricette e orari), riepilogo, passo passo. Tra ricette e orari i dati passano in `localStorage`; tra orari e riepilogo passano dal backend (la cucinata salvata).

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

## Una difficoltà: passare i dati tra due pagine
La Nuova cucinata è in due pagine: prima scelgo **cosa** cucinare, poi **per quando**. Ma lo stato di React (`useState`) è una scatolina che appartiene al componente: cambiando pagina il componente sparisce e la scatolina con lui. Le scelte non arrivano da sole alla seconda pagina.

Le strade possibili: salvarle nel backend come bozza (tabella e rotte nuove per dati che vivono un minuto), metterle nell'indirizzo, tenerle in un layout con il Context di React, oppure in `localStorage`. Ho scelto **`localStorage`**: è il cassetto del browser che uso già per il token, non tocca il backend e non porta cose nuove oltre a `JSON.stringify` e `JSON.parse`.

```mermaid
flowchart LR
    P1["/nuova: giorno e ricette (useState)"] -->|Avanti: salva| LS[(localStorage: scelte)]
    LS -->|all'apertura: legge| P2["/nuova/orari: orari (useState)"]
    P2 -->|Calcola: POST /cucinata| B[Backend]
```

**Un bug ostinato: la rotellina che restava accesa.** A volte, premendo "Avanti", compariva la rotellina del calcolo invece degli orari. Causa: con `cacheComponents` Next non toglie le pagine lasciate, le nasconde con il loro stato; la pagina degli orari era stata nascosta con "sto calcolando" ancora acceso. Soluzione: azzerare quello stato nell'effetto che riparte ogni volta che la pagina ricompare.

## Come parla il frontend con il backend
Un file solo, `app/api.js`: l'indirizzo del backend, il token, `accedi()` per il login e `chiama()` per le rotte protette (aggiunge l'header con il token e gestisce il 401). Il backend accetta le richieste del frontend grazie al **CORS** (`allow_origins=["http://localhost:3000"]`).

## Il colore
Palette scelta da me: sfondo blu notte, nuvolette blu, scritte panna, titoli senape, pulsanti salvia, selezioni azzurre, errori rosso corallo. Sta tutta in `app/globals.css`, nelle variabili di shadcn: i componenti non si toccano.

## Per la demo
- Registrarsi **prima** della demo con un utente nuovo (l'utente `anna` dei dati di esempio ha una password finta).
- Mostrare il telefono: F12 → "Dimensions" → un iPhone.
