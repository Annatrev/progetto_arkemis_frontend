# SPIEGAZIONI — il codice del frontend, passo passo

> Le spiegazioni che vediamo insieme mentre scriviamo il codice, divise per capitolo. Da rileggere quando ho dubbi.
> Riferimenti del corso: libro [React e Next.js](https://code-to-code.davidelista.com/libri/react) (soprattutto "I dati dall'API"), `giorno-15` e `giorno-16/soluzioni/armadio-next`.
> Le regole delle schermate e le API sono in `../progetto_arkemis_backend/docs/frontend.md`.

## Indice
1. [Il progetto di partenza](#1-il-progetto-di-partenza)
2. [I colori: la palette in `globals.css`](#2-i-colori-la-palette-in-globalscss)
3. [`layout.js`: lingua, titolo, tema scuro](#3-layoutjs-lingua-titolo-tema-scuro)
4. [shadcn: i pezzi in `components/ui/` e come si personalizzano](#4-shadcn-i-pezzi-in-componentsui-e-come-si-personalizzano)
5. [Le pagine: una cartella per ogni indirizzo](#5-le-pagine-una-cartella-per-ogni-indirizzo)
6. [`api.js`: parlare con il backend](#6-apijs-parlare-con-il-backend)
7. [Il login (`ModuloLogin.jsx`)](#7-il-login-modulologinjsx)
8. [La registrazione (`ModuloRegistrazione.jsx`)](#8-la-registrazione-moduloregistrazionejsx)
9. [La Home (`Benvenuto.jsx`)](#9-la-home-benvenutojsx)
10. [I messaggi di errore](#10-i-messaggi-di-errore)
11. [Nuova cucinata: la pagina e il giorno (`SceltaGiorno.jsx`)](#11-nuova-cucinata-la-pagina-e-il-giorno-sceltagiornojsx)
12. [`useState` e il cambio di pagina: le scelte passano agli orari](#12-usestate-e-il-cambio-di-pagina-le-scelte-passano-agli-orari)
13. [Nuova cucinata, pagina 1: le ricette e "Avanti"](#13-nuova-cucinata-pagina-1-le-ricette-e-avanti)
14. [Nuova cucinata, pagina 2: gli orari e "Calcola"](#14-nuova-cucinata-pagina-2-gli-orari-e-calcola)
15. [La mia cucinata: il riepilogo e "Iniziamo"](#15-la-mia-cucinata-il-riepilogo-e-iniziamo)
16. [La rotellina che restava accesa: Next nasconde le pagine](#16-la-rotellina-che-restava-accesa-next-nasconde-le-pagine)

Glossario veloce in fondo.

---

## 1. Il progetto di partenza

Il progetto è nato come al giorno 16:

```bash
npx create-next-app@latest progetto-arkemis-frontend --js --tailwind --no-eslint --app
npx shadcn@latest init -d
```

- `create-next-app` crea il progetto Next.js: `app/` (le pagine), `public/` (immagini), `package.json` (le librerie), `next.config.mjs`.
- `shadcn init` prepara shadcn: `components.json` (dove mettere i pezzi), `lib/utils.js`, `components/ui/button.jsx` e le variabili dei colori in `app/globals.css`.
- **Non serve un venv**: è una cosa di Python. In Node le librerie stanno in `node_modules/`, dentro il progetto, e si installano con `npm install` leggendo `package.json`.

Cosa abbiamo tolto del template: il contenuto di `app/page.js` (la pagina di benvenuto di Next) e i 5 svg di esempio in `public/` (`file.svg`, `globe.svg`, `next.svg`, `vercel.svg`, `window.svg`).

Poi abbiamo aggiunto i pezzi di shadcn che servono a Login e Registrazione:

```bash
npx shadcn@latest add card input label alert
```

`npx` scarica ed esegue shadcn senza installarlo per sempre. Gli altri pezzi si aggiungono quando arriva la schermata che li usa.

---

## 2. I colori: la palette in `globals.css`

**L'idea:** i componenti di shadcn non hanno colori scritti a mano. Usano **nomi di variabili**: `bg-card` vuol dire "lo sfondo delle card", `bg-primary` "il colore dei pulsanti principali". Il valore di ogni variabile è scritto una volta sola in `app/globals.css`. Cambiando lì, cambia tutta l'app.

La nostra palette e il ruolo di ogni colore:

| Colore | Variabile | Dove si vede |
|---|---|---|
| `#14223A` blu notte | `--background` | lo sfondo della pagina |
| `#1C2D47` blu | `--card` | le nuvolette (Card) |
| `#F3ECE1` panna | `--foreground`, `--card-foreground` | le scritte; quelle secondarie al 70% (`--muted-foreground`) |
| `#E3A935` senape | `--color-senape` | i titoli grandi |
| `#A3C48A` salvia | `--primary`, `--ring` | i pulsanti e il bordo del campo in cui scrivo |
| `#7FA8F8` azzurro | `--accent` | le cose selezionate (per esempio "alle" / "entro le") |
| `#F07467` rosso corallo | `--destructive` | gli errori |

```css
:root {
  --background: #14223a;
  --card: #1c2d47;
  --primary: #a3c48a;
  --destructive: #f07467;
  /* ... */
}
```

**I titoli in senape.** Il senape non è un ruolo di shadcn, quindi l'abbiamo aggiunto noi come colore di Tailwind, dentro `@theme inline`:

```css
--color-senape: #e3a935;
```

Così esiste la classe `text-senape`. In più, nella parte `@layer base`, gli `h1` e gli `h2` diventano senape da soli:

```css
h1,
h2 {
  @apply text-senape;
}
```

`CardTitle` non è un `h1` (è un `div`), quindi lì la classe si scrive a mano: `<CardTitle className="text-senape">`.

**Una correzione.** `shadcn init` aveva lasciato `--font-sans: var(--font-sans);`: una variabile che punta a sé stessa, quindi il font Geist non veniva mai usato. Ora è `--font-sans: var(--font-geist-sans);`, la variabile che crea `layout.js`.

---

## 3. `layout.js`: lingua, titolo, tema scuro

`app/layout.js` è la **cornice** di tutte le pagine: ogni `page.js` finisce al posto di `{children}`.

```js
export const metadata = {
  title: "Organizzatore di giornate in cucina",
  description: "Scegli le ricette e gli orari, l'app ti guida passo passo",
};
```

- **`title`** non si vede nella pagina: è il testo sulla **linguetta della scheda** del browser, e il nome nei preferiti, nella cronologia e sull'iPhone quando aggiungi l'app alla schermata Home. Prima c'era "Create Next App".
- **`description`** è il riassunto per i motori di ricerca e le anteprime dei link (per esempio su WhatsApp). In locale conta poco, ma prima c'era "Generated by create next app".

```js
<html lang="it" className={`${geistSans.variable} ${geistMono.variable} dark h-full antialiased`}>
```

- **`lang="it"`**: dice al browser che la pagina è in italiano (per la lettura ad alta voce, il correttore, la traduzione automatica che non parte).
- **`dark`**: i componenti di shadcn hanno stili diversi per lo sfondo scuro, scritti come `dark:...` (per esempio l'input ha `dark:bg-input/30`, uno sfondo leggermente chiaro). Si attivano solo se c'è la classe `dark` su `<html>`. Il nostro sfondo è sempre scuro, quindi la mettiamo fissa.

---

## 4. shadcn: i pezzi in `components/ui/` e come si personalizzano

**Due cartelle diverse**, come nel corso:
- `components/ui/` (fuori da `app`): i pezzi di shadcn. Li mette lì `npx shadcn add`, perché è scritto in `components.json` (`"ui": "@/components/ui"`). **Non li modifichiamo**.
- `app/components/`: i componenti scritti da noi (`ModuloLogin.jsx`, …), esportati da `app/components/index.js`, una riga per componente.

**Come si personalizza un pezzo di shadcn senza toccarlo:**
1. **I colori** arrivano dalle variabili di `globals.css` (capitolo 2).
2. **Classi Tailwind in più** quando lo uso: ogni pezzo accetta `className`, che si somma ai suoi stili di base. Come in `Armadio.jsx` del corso: `<Card className="w-full max-w-sm">`.

Le classi aggiunte nel Login:

| Dove | Classe | Cosa fa |
|---|---|---|
| `<Card>` | `w-full max-w-sm` | larga quanto lo schermo, ma non più di un telefono (24rem) |
| `<CardTitle>` | `text-xl text-senape` | titolo più grande e senape (la base è piccola e panna) |
| `<CardContent>` | `flex flex-col gap-4 py-4` | i campi uno sotto l'altro, con spazio tra loro |
| `<CardFooter>` | `flex flex-col gap-3` | pulsante e link uno sotto l'altro |
| `<Button>` | `w-full`, `size="lg"` | largo quanto la card, più alto (facile da toccare) |

**Il pezzo `Alert`** ha la variante `destructive` (rossa) per gli errori: `<Alert variant="destructive">`.

---

## 5. Le pagine: una cartella per ogni indirizzo

Nell'App Router di Next **ogni cartella dentro `app/` è un indirizzo**, e il file `page.js` dentro la cartella è la pagina:

```
app/
  page.js                 → http://localhost:3000/        la Home
  login/page.js           → /login
  registrazione/page.js   → /registrazione
  nuova/page.js           → /nuova      (per ora "In arrivo")
  cucinata/page.js        → /cucinata   (per ora "In arrivo")
```

Ogni `page.js` è corto: mette il componente al centro dello schermo. La logica sta nei componenti, come nel corso (`page.js` importa `Armadio` da `./components`).

```js
import { ModuloLogin } from "../components";

export default function Login() {
  return (
    <main className="grid flex-1 place-items-center p-6">
      <ModuloLogin />
    </main>
  );
}
```

- `../components` perché `login/page.js` è una cartella più in basso di `app/components/`.
- `grid place-items-center`: il contenuto al centro, in orizzontale e in verticale. `flex-1`: `<main>` prende tutta l'altezza rimasta (il `<body>` di `layout.js` è `flex flex-col`). `p-6`: un po' di margine dai bordi del telefono.

**Per cambiare pagina:**
- con un **link** su cui si clicca: `<Link href="/registrazione">` di `next/link` (libro React, capitolo 1);
- **da codice**, dopo un'azione (per esempio dopo il login): `useRouter` di `next/navigation`. Il corso non lo mostra; è il modo di Next, dalla stessa libreria di `Link`.

```js
const router = useRouter();
router.push("/");     // vai alla Home
router.replace("/");  // vai alla Home, sostituendo la pagina nella cronologia
```

`replace` serve quando non voglio che "indietro" mi riporti qui (per esempio al login quando sono già dentro).

---

## 6. `api.js`: parlare con il backend

`app/api.js` è un file JavaScript normale, scritto a mano. Raccoglie in un posto solo quello che serve a tutti i componenti per parlare con il backend: l'indirizzo, il token, il login. Ogni pezzo ha `export`, così gli altri file lo importano:

```js
import { accedi, leggiToken } from "../api";
```

### L'indirizzo

```js
export const API = "http://127.0.0.1:8000";
```
Come nel capitolo "I dati dall'API" del corso (`const API = "http://localhost:8000"`).

### Il token in `localStorage`

```js
export function salvaToken(token) {
  localStorage.setItem("token", token);
}
export function leggiToken() {
  return localStorage.getItem("token");
}
export function togliToken() {
  localStorage.removeItem("token");
}
```

- `localStorage` è un **cassetto del browser** riservato al nostro sito. Resta pieno anche se chiudo la scheda o ricarico la pagina. `"token"` è l'etichetta del posto nel cassetto.
- `getItem` restituisce `null` se il cassetto è vuoto.
- **Perché qui.** Il corso non dice dove salvare il token nel browser (con Postman lo mette in una variabile, `biglietto`). Le alternative: in `useState` sparirebbe a ogni ricarica; in `sessionStorage` sparirebbe chiudendo la scheda, a metà cucinata.
- **Il limite.** Uno script malevolo nella pagina potrebbe leggerlo. Più sicuro sarebbe un cookie `httpOnly`, che però richiede modifiche al backend. Per un progetto in locale va bene.
- Per **uscire a mano** (non c'è ancora il logout): F12 → Console → `localStorage.removeItem("token")` e ricaricare.

### `accedi`: il login

```js
export async function accedi(username, password) {
  const risposta = await fetch(`${API}/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  if (risposta.ok) {
    const dati = await risposta.json();
    salvaToken(dati.access_token);
  }
  return risposta;
}
```

1. `fetch` manda `POST /login`, come l'esempio `aggiungi` del corso. `JSON.stringify` trasforma l'oggetto nel testo JSON che FastAPI si aspetta.
2. `risposta.ok` è `true` se il codice è tra 200 e 299.
3. Se il login è riuscito, `risposta.json()` legge `{"access_token": "...", "token_type": "bearer"}` e il token va nel cassetto.
4. La funzione restituisce la risposta a chi l'ha chiamata, che decide cosa mostrare.

La usano sia il Login sia la Registrazione (che dopo essersi registrata entra subito): per questo sta qui e non dentro un componente.

### `chiama`: le rotte protette

```js
export async function chiama(percorso, opzioni = {}) {
  const risposta = await fetch(`${API}${percorso}`, {
    ...opzioni,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${leggiToken()}`,
    },
  });
  if (risposta.status === 401) {
    togliToken();
    window.location.href = "/login";
  }
  return risposta;
}
```

- `percorso`: la parte dopo l'indirizzo, per esempio `"/me"`.
- `opzioni = {}`: il resto della richiesta (per esempio `method: "POST"` e `body`). Se non lo passo, è un oggetto vuoto.
- `...opzioni` copia dentro tutte le opzioni ricevute (la stessa sintassi `...` di `[...turni, nuovo]` nel corso).
- `Authorization: Bearer <token>`: l'header che il backend legge con `HTTPBearer` (in Postman: Authorization → Bearer Token).
- **Con un 401** (token scaduto dopo 18 ore, o non valido) cancello il token e torno al login: è la regola "qualsiasi 401 → login" di `frontend.md`. Qui uso `window.location.href` e non `useRouter`, perché `useRouter` funziona solo dentro un componente.

---

## 7. Il login (`ModuloLogin.jsx`)

```js
"use client";
```
Il componente usa stato, clic e `localStorage`, che esistono solo nel browser: `"use client"` lo dice a Next (libro React).

### Lo stato

```js
const router = useRouter();
const [username, setUsername] = useState("");
const [password, setPassword] = useState("");
const [errore, setErrore] = useState("");
const [invio, setInvio] = useState(false);
```
I due campi, il messaggio di errore (vuoto = nessun errore) e `invio`, che vale `true` mentre aspetto il backend.

### `useEffect`: se sono già dentro, vado alla Home

```js
useEffect(() => {
  if (leggiToken()) {
    router.replace("/");
  }
}, [router]);
```

- `useEffect` esegue il codice **dopo** che il componente è comparso. Serve perché `localStorage` c'è solo nel browser: Next prepara la pagina anche sul server, dove il cassetto non esiste.
- Se c'è un token, sono già dentro: `replace` mi porta alla Home senza lasciare il login nella cronologia.
- `[router]`: le cose da cui dipende l'effetto. `router` non cambia, quindi l'effetto parte una volta sola, come con `[]` nel corso. Lo scrivo perché ESLint chiede di elencare quello che si usa dentro (README del giorno 16).

### `async function entra(e)`: il clic su "Accedi"

`async` permette di usare `await` ("aspetta la risposta prima di andare avanti").

```js
e.preventDefault();
```
I campi sono dentro un `<form onSubmit={entra}>`, così si può inviare anche con Invio. Un form normalmente ricarica la pagina: questa riga lo impedisce.

```js
setErrore("");
setInvio(true);
```
Cancello l'errore vecchio e segno che sto inviando: il pulsante ha `disabled={invio || !username || !password}` e mostra "Un momento…", così non si clicca due volte (e non si clicca con i campi vuoti).

```js
try {
  const risposta = await accedi(username, password);
  if (risposta.ok) {
    router.push("/");
    return;
  }
```
`try` = "prova": se qualcosa si rompe si salta al `catch`. Se il login è riuscito, il token è già salvato da `accedi`: vado alla Home. `return` esce subito, così il pulsante resta disattivato mentre la pagina cambia.

```js
  if (risposta.status === 401) {
    const dati = await risposta.json();
    setErrore(dati.detail);
  } else {
    setErrore("Qualcosa è andato storto. Riprova tra qualche minuto.");
  }
```
Con un 401 il backend manda `{"detail": "Username o password sbagliati"}`: mostro quel testo. Per qualsiasi altro codice, un messaggio generico.

```js
} catch {
  setErrore("Non riesco a collegarmi. Riprova tra qualche minuto.");
}
setInvio(false);
```
Al `catch` si arriva quando `fetch` non riceve nessuna risposta (backend spento, CORS, o un 500: vedi capitolo 10). Alla fine riattivo il pulsante per riprovare.

### Il disegno

```jsx
{errore && (
  <Alert variant="destructive">
    <AlertDescription className="text-destructive">{errore}</AlertDescription>
  </Alert>
)}
```
`{errore && ...}`: l'Alert compare solo se `errore` non è vuoto (libro React, "Liste e condizioni").

---

## 8. La registrazione (`ModuloRegistrazione.jsx`)

Stessa struttura del login (stato, `useEffect` per chi è già dentro, `async function`, `try/catch`), con tre differenze.

### 1. I controlli prima dell'invio

```js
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
```

- Sono gli **stessi controlli del backend** (`UtenteNuovo` in `main.py`: `min_length`, `max_length`). Li ripeto qui per dire subito all'utente cosa non va, senza aspettare un 422 che sarebbe una lista difficile da mostrare.
- `errori` è un oggetto con un messaggio per ogni campo sbagliato. Se è vuoto, va tutto bene.
- `nome.trim()` toglie gli spazi all'inizio e alla fine: un nome fatto solo di spazi conta come vuoto.

Nell'invio:

```js
const nuoviErrori = controlla(username, nome, password);
setErrori(nuoviErrori);
if (Object.keys(nuoviErrori).length > 0) {
  return;
}
```
`Object.keys` dà l'elenco dei campi con un errore: se ce n'è almeno uno, non mando niente.

### 2. L'errore sotto il campo

```jsx
<Input id="username" aria-invalid={!!errori.username} ... />
{errori.username && <p className="text-sm text-destructive">{errori.username}</p>}
```
- `aria-invalid`: il pezzo `Input` di shadcn, quando vale `true`, ha già il bordo rosso. `!!` trasforma il testo dell'errore in `true`/`false`.
- Sotto, il messaggio in rosso, come chiede `frontend.md`.

### 3. Il 409 e il login automatico

```js
const risposta = await fetch(`${API}/utenti`, { method: "POST", ... });
if (risposta.ok) {
  const login = await accedi(username, password);
  if (login.ok) {
    router.push("/");
    return;
  }
  setErrore("Il tuo account è pronto: ora accedi.");
} else if (risposta.status === 409) {
  const dati = await risposta.json();
  setErrori({ username: dati.detail });
}
```
- La registrazione non è protetta, quindi uso `fetch` normale e non `chiama`.
- **Registrazione riuscita (201)**: il backend restituisce l'utente ma non un token. Faccio subito il login con gli stessi dati (`accedi`), come chiede US01, e vado alla Home.
- **409 "Username già in uso"**: il messaggio va sotto il campo username.

---

## 9. La Home (`Benvenuto.jsx`)

Il componente si chiama `Benvenuto` e non `Home` perché `Home` è già il nome della funzione in `app/page.js`.

### Cosa mostra

| La mia cucinata è… | Pulsante | Dove porta |
|---|---|---|
| `iniziata` | "Riprendi da dove avevi lasciato" | `/cucinata`, al passo salvato |
| `pianificata` o `finita` | "Vedi l'ultima cucinata" | `/cucinata`, alla schermata d'inizio (senza "Iniziamo" se è finita) |
| non ce l'ho (404) | nessuno | |

"Nuova cucinata" c'è sempre. Sotto il pulsante della cucinata, il suo giorno.

### Il caricamento, in `useEffect`

```js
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
```

- La funzione `async` sta **dentro** `useEffect` e poi la chiamo (`carica()`): è lo schema del capitolo "I dati dall'API". Si fa così perché la funzione passata a `useEffect` non può essere `async` lei stessa.
- **Senza token** vado al login.
- `chiama("/me")` mi dà `{"id", "username", "nome"}` per scrivere "Ciao, <nome>". Se risponde 401, `chiama` mi ha già mandato al login, e qui mi fermo (`return`).
- `chiama("/cucinata")`: se c'è, la salvo nello stato; **404** vuol dire "non hai ancora una cucinata", che non è un errore.
- `caricamento` vale `true` finché non ho le risposte: intanto mostro "Un momento…".

### I pulsanti

```jsx
{cucinata && cucinata.stato === "iniziata" && (
  <Button onClick={() => router.push("/cucinata")}>Riprendi da dove avevi lasciato</Button>
)}
{cucinata && cucinata.stato !== "iniziata" && (
  <Button variant="secondary" onClick={() => router.push("/cucinata")}>Vedi l'ultima cucinata</Button>
)}
```
- `cucinata && ...`: se `cucinata` è `null` (non ce l'ho), non mostro niente.
- `variant="secondary"`: "Vedi l'ultima cucinata" ha un colore diverso dal verde, così si distingue da "Nuova cucinata".

### Il giorno

```js
// "2026-12-04" → "4/12"
function giornoItaliano(giorno) {
  const parti = giorno.split("-");
  return Number(parti[2]) + "/" + Number(parti[1]);
}
```
`split("-")` spezza il testo in `["2026", "12", "04"]`. Prendo il giorno (`parti[2]`) e il mese (`parti[1]`); `Number` li trasforma in numeri, così `"04"` diventa `4` (senza lo zero davanti). L'anno non serve: la cucinata è sempre vicina.

La data sta **dentro** il pulsante "Vedi l'ultima cucinata", sotto la scritta, più piccola:

```jsx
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
```
- `flex-col`: le due scritte una sotto l'altra (di base il pulsante le affianca).
- `h-auto py-2`: con `size="lg"` il pulsante ha un'altezza fissa, troppo bassa per due righe; così si allarga quanto serve.
- `text-xs font-normal text-muted-foreground`: la data più piccola del testo del pulsante (che è `text-sm`), non in grassetto e un po' più tenue.

---

## 10. I messaggi di errore

I messaggi sono **per chi usa l'app**, non per chi scrive il codice: niente "API", niente codici come "errore 500".

| Quando | Messaggio |
|---|---|
| il backend non risponde (`catch`) | "Non riesco a collegarmi. Riprova tra qualche minuto." |
| un codice inatteso | "Qualcosa è andato storto. Riprova tra qualche minuto." |
| la Home non riesce a leggere la cucinata | "Non riesco a caricare la tua cucinata. Riprova tra qualche minuto." |
| registrata ma il login automatico non riesce | "Il tuo account è pronto: ora accedi." |
| 401 al login, 409 alla registrazione | il `detail` del backend, così com'è |

**Perché con `anna` compare "Non riesco a collegarmi".** Nella cucinata di esempio `anna` ha come password `'hash-di-prova'`, che non è un hash vero. Al login la libreria delle password non lo riconosce e il backend va in errore (**500**). Su un 500 FastAPI non aggiunge le intestazioni CORS, quindi il browser blocca la risposta e `fetch` finisce nel `catch`. Con un utente registrato dall'app il login funziona. Per la demo: registrarsi prima.

---

## 11. Nuova cucinata: la pagina e il giorno (`SceltaGiorno.jsx`)

### Le decisioni prese insieme
- **Due nuvolette**: una per il giorno, una per le ricette.
- **Tutte le ricette in una lista**, senza categorie.
- **Scorre tutta la pagina** (non solo la lista): sul telefono è il comportamento normale; le nuvolette fanno solo da contenitore. Se scendere fino a "Calcola" diventa scomodo, si può attaccare il pulsante in fondo con `sticky bottom-0`.
- **Il giorno con il Date Picker di shadcn** (Calendar + Popover), non con il campo data del browser: si colora con la palette ed è uguale su tutti i telefoni.

### Il campo data del browser e il Date Picker: la differenza
- `<Input type="date">` è il pezzo **Input** di shadcn: shadcn disegna solo la casella, la finestra che si apre (la rotella su iPhone, il calendarietto su Chrome) la decide il telefono e non si colora.
- Il **Date Picker** di shadcn è il pezzo **Calendar** dentro un **Popover** (una finestrella che si apre sotto un pulsante). Il calendario lo disegna shadcn: colori nostri.

### Cosa ha installato `npx shadcn add calendar popover`

| | Cosa | Perché |
|---|---|---|
| file | `components/ui/popover.jsx` | la finestrella |
| file | `components/ui/calendar.jsx` | il calendario |
| libreria | `react-day-picker` (v10) | il lavoro vero del calendario: mesi, settimane, giorni cliccabili |
| libreria | `date-fns` | i conti con le date (la usa `react-day-picker`, e noi per "oggi") |

Sono librerie in più, ma le porta shadcn con il suo componente: il Calendar di shadcn è costruito su `react-day-picker`. Prima di installare abbiamo guardato i file con `npx shadcn@latest add calendar popover --dry-run` (mostra cosa farebbe, senza scrivere niente; con `--view <file>` mostra il codice).

### Dove sta lo stato
Il giorno scelto serve quando si preme "Calcola", quindi lo tiene il **padre**, `NuovaCucinata.jsx`, e lo passa al figlio come props (giorno 16 del corso: "lo stato sale nel padre"):

```jsx
const [giorno, setGiorno] = useState();
...
<SceltaGiorno giorno={giorno} setGiorno={setGiorno} />
```

`useState()` senza niente vuol dire che all'inizio il giorno è `undefined`: non è ancora scelto.

### Il componente, pezzo per pezzo

```jsx
const [aperto, setAperto] = useState(false);

function scegli(data) {
  setGiorno(data);
  setAperto(false);
}
```
`aperto` ricorda se la finestrella è aperta. Il Popover saprebbe gestirlo da solo, ma noi vogliamo **chiuderla appena scegli un giorno**: per questo lo stato lo teniamo noi. `scegli` passa il giorno al padre e chiude.

```jsx
<Popover open={aperto} onOpenChange={setAperto}>
```
`open` dice al Popover se è aperto; `onOpenChange={setAperto}` lascia che si apra (tocco il pulsante) o si chiuda (tocco fuori) da solo, aggiornando il nostro stato.

```jsx
<PopoverTrigger
  render={
    <Button variant="outline" size="lg" className="w-full justify-start" />
  }
>
```
- `PopoverTrigger` è la cosa da toccare per aprire. Con `render={<Button … />}` usa **il nostro Button** di shadcn invece di un pulsante grezzo.
- `variant="outline"`: con il bordo e senza verde, così sembra un campo da compilare. Il verde resta per "Calcola", che è l'azione.
- `size="lg" w-full`: alto e largo quanto la nuvoletta. `justify-start`: il testo a sinistra, come in un campo.

```jsx
{giorno
  ? giorno.toLocaleDateString("it-IT", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    })
  : "Scegli il giorno"}
```
`condizione ? A : B` vuol dire "se c'è la condizione A, altrimenti B". `toLocaleDateString("it-IT", …)` scrive la data in italiano per esteso: "sabato 6 dicembre 2026".

```jsx
<PopoverContent className="w-auto">
```
Di base la finestrella è larga `w-72` (288 punti): troppo poco per le caselle grandi. `w-auto` la fa larga quanto il calendario.

```jsx
<Calendar
  mode="single"
  required
  selected={giorno}
  onSelect={scegli}
  locale={it}
  disabled={(data) => data < startOfToday()}
  className="[--cell-size:--spacing(11)]"
  classNames={{ today: "text-senape font-semibold" }}
/>
```
- `mode="single"`: si sceglie un giorno solo (il Calendar sa anche sceglierne tanti o un intervallo).
- `required`: senza, toccando di nuovo il giorno scelto lo si toglie.
- `selected` / `onSelect`: quale giorno è scelto (in **verde**, `bg-primary`, come i pulsanti) e cosa fare quando ne tocco uno.
- `locale={it}` (da `react-day-picker/locale`): mesi e giorni in italiano, settimana che inizia di lunedì.
- `disabled`: una funzione che il calendario chiama per ogni giorno; se restituisce `true`, il giorno è sbiadito e non si tocca. `startOfToday()` di `date-fns` è oggi a mezzanotte: i giorni prima sono disattivati, oggi no. (Vedi sotto perché non `new Date()`.)
- `className="[--cell-size:--spacing(11)]"`: le caselle da 28 a **44 punti**, la misura minima consigliata da Apple per il dito. 7 colonne × 44 = 308 punti: ci stanno nel telefono.
- `classNames={{ today: "text-senape font-semibold" }}`: il numero di oggi in senape. Sostituisce lo stile di base di "oggi", che aveva lo sfondo `bg-muted`: da noi è lo stesso blu della finestrella, quindi oggi non si vedeva.

**Non abbiamo toccato `calendar.jsx` né `popover.jsx`**: tutte le modifiche sono props e classi passate quando li usiamo.

### Perché non `new Date()`: una regola di Next 16
Con `{ before: new Date() }` la build si fermava:

```
Error: Route "/nuova": Next.js encountered the unstable value `new Date()` in a Client Component.
```

Nel nostro `next.config.mjs` c'è `cacheComponents: true`: Next **prepara le pagine in anticipo**, durante la build, anche quelle con `"use client"`. Un `new Date()` scritto direttamente nel componente verrebbe calcolato in quel momento e "congelato" nella pagina, così "oggi" sarebbe il giorno della build. Next lo blocca.

La guida di Next propone una funzione nuova (`io()`), fuori dal corso. Più semplice: passare a `disabled` una **funzione**. Il calendario la chiama solo quando è davvero disegnato, cioè quando apro la finestrella, nel browser. Così la data si chiede al momento giusto.

### Per dopo: dalla data al testo per il backend
Il Calendar dà un **oggetto data** di JavaScript; il backend vuole il testo `"2026-12-06"`. Lo convertiremo all'invio, senza `toISOString()`: quel metodo usa l'ora di Londra (UTC), e un giorno scelto a mezzanotte in Italia diventerebbe il giorno prima.

---

## 12. `useState` e il cambio di pagina: le scelte passano agli orari

**La decisione (consiglio del docente):** la Nuova cucinata è fatta di **due pagine**. Su `/nuova` scelgo il giorno e le ricette; su `/nuova/orari`, per ogni ricetta scelta, "alle"/"entro le" e l'orario. Il problema: come arrivano giorno e ricette dalla prima pagina alla seconda?

### Cos'è davvero `useState`
Un componente è una **funzione che disegna** un pezzo di schermo. Ogni volta che qualcosa cambia, React **la richiama da capo** per ridisegnare. Una variabile normale (`let numero = 0`) ripartirebbe ogni volta da capo e si dimenticherebbe tutto.

```jsx
const [numero, setNumero] = useState(0);
```

`useState(0)` chiede a React: "tienimi tu una **scatolina**, che parte da 0". React la conserva **fuori dalla funzione**, così al ridisegno ha ancora il valore giusto.
- `numero`: cosa c'è adesso nella scatolina;
- `setNumero(…)`: cambia il valore **e** fa ridisegnare il componente.

Esempio nel Login: scrivo "a" → `onChange` chiama `setUsername("a")` → React mette "a" nella scatolina e ridisegna → il campo mostra `value={username}`, cioè "a".

### Quanto dura la scatolina
La scatolina **appartiene al componente**: solo quel componente la vede. La pagina 2 ha i suoi componenti, con le **loro** scatoline: non può leggere quelle della pagina 1. Come una lavagnetta lasciata nella stanza di prima.

**Una correzione (vedi capitolo 16).** All'inizio avevo scritto che, cambiando pagina, React butta via le scatoline. Con il nostro `cacheComponents: true` non è sempre così: Next **nasconde** le pagine visitate di recente e ne **conserva lo stato**, per rimostrarle uguali se ci torni. Le scatoline della pagina 1 quindi possono restare in vita, ma **restano comunque sue**: la pagina 2 non le vede. Se poi ricarico la pagina, o Next ha già scartato quella pagina, spariscono davvero.

Per questo le scelte della pagina 1 non arrivano da sole alla pagina 2: vanno copiate in un posto che **non appartiene a nessun componente**. È lo stesso motivo per cui il token sta in `localStorage`: deve sopravvivere passando dal Login alla Home.

### Dove si possono mettere: le strade possibili

| Dove stanno le scelte | Come funziona | Cose nuove rispetto al corso | Ricaricando la pagina 2 | Backend |
|---|---|---|---|---|
| **`localStorage`** (scelta) | "Avanti" salva, la pagina 2 rilegge in `useEffect` | `JSON.stringify` / `JSON.parse` | restano | niente |
| Indirizzo | `/nuova/orari?giorno=2026-12-06&ricette=1,12`, letto con `useSearchParams` | `useSearchParams`, `<Suspense>` (per `cacheComponents`) | restano | niente, ma serve `GET /ricette` per i nomi |
| Layout e Context | `app/nuova/layout.js` resta sullo schermo cambiando pagina, e la sua scatolina con lui | Context di React (`createContext`, `useContext`) | si perdono | niente |
| Bozza nel backend | `POST` per salvare giorno e ricette, `GET` nella pagina 2, poi `POST /cucinata` | niente nel frontend | restano (anche su un altro dispositivo) | tabella o colonne nuove, 2–3 rotte, test |
| Una pagina in due tappe | `useState("ricette")` / `"orari"` e `&&` per mostrare un blocco o l'altro | niente | si torna alla prima tappa | niente |

Perché **non la bozza nel backend**: oggi c'è una sola rotta, `POST /cucinata`, che vuole tutto insieme e calcola subito; non sa salvare una cucinata a metà. Servirebbero schema, rotte, test e documenti per dati che vivono un minuto. L'unico vantaggio (cambiare dispositivo mentre scelgo le ricette) è un caso raro; la cucinata **calcolata** invece è già nel backend.

Con due pagine, `localStorage` è la strada con meno cose nuove: è il cassetto che uso già per il token.

### Cosa salviamo, e quando
Al clic su "Avanti", con la chiave `"scelte"`:

```json
{
  "giorno": "2026-12-06",
  "ricette": [
    { "id": 1, "nome": "Polenta" },
    { "id": 12, "nome": "Patate al forno" }
  ]
}
```

- **id e nome** di ogni ricetta: la pagina 2 ha già i nomi da mostrare, senza chiederli al backend.
- **il giorno come testo `"2026-12-06"`**, il formato che vuole il backend. Il controllo "non prima di oggi" lo fa già il calendario quando scelgo; dopo, il giorno serve solo per dire di che giorno è la cucinata. Così la conversione si fa una volta sola, su "Avanti".
- `localStorage` tiene solo testo: `JSON.stringify` trasforma l'oggetto in testo (come nel `body` di `fetch`), `JSON.parse` fa il contrario.

### Le regole semplici che abbiamo scelto
- **"Avanti" è disattivato** finché mancano il giorno o almeno una ricetta.
- **Tornando indietro le scelte si rifanno**: la pagina 1 non rilegge `localStorage`. (Se Next aveva solo nascosto la pagina 1, la ritrovo com'era, con le spunte: vedi capitolo 16. Non è garantito, quindi non ci contiamo.)
- **Non cancelliamo mai `"scelte"`**: ogni "Avanti" le **sovrascrive** con quelle nuove, e la pagina 2 ci arriva solo da "Avanti", quindi legge sempre le ultime. Se apro `/nuova/orari` senza scelte salvate, torno a `/nuova`.

---

## 13. Nuova cucinata, pagina 1: le ricette e "Avanti"

Installato con `npx shadcn@latest add checkbox` → `components/ui/checkbox.jsx` (nessuna libreria nuova). File toccati: `NuovaCucinata.jsx` (il padre, con lo stato), `ListaRicette.jsx` (nuovo, la lista), `app/nuova/orari/page.js` (per ora un segnaposto).

### Lo stato del padre (`NuovaCucinata.jsx`)

```jsx
const [giorno, setGiorno] = useState();
const [ricette, setRicette] = useState([]);
const [scelte, setScelte] = useState([]);
const [caricamento, setCaricamento] = useState(true);
const [errore, setErrore] = useState("");
```
- `giorno`: il giorno scelto nel calendario (all'inizio nessuno).
- `ricette`: **tutte** le ricette, arrivate dal backend (all'inizio una lista vuota).
- `scelte`: solo quelle **spuntate**, come `{ id, nome }`: è proprio quello che salveremo.
- `caricamento` ed `errore`: come nella Home.

### Le ricette dal backend

```jsx
useEffect(() => {
  async function carica() {
    try {
      const risposta = await chiama("/ricette");
      if (risposta.ok) {
        setRicette(await risposta.json());
      } else if (risposta.status !== 401) {
        setErrore("Non riesco a caricare le ricette. Riprova tra qualche minuto.");
      }
    } catch {
      setErrore("Non riesco a collegarmi. Riprova tra qualche minuto.");
    }
    setCaricamento(false);
  }
  carica();
}, []);
```
Lo stesso schema della Home e del capitolo "I dati dall'API": una funzione `async` dentro `useEffect`, chiamata subito. `GET /ricette` è protetta, quindi uso `chiama`, che manda il token; con un 401 (`chiama` mi ha già mandato al login) non mostro errori. Le ricette arrivano già in ordine alfabetico. `[]`: si caricano una volta sola, all'apertura.

### Spuntare e togliere una ricetta

```jsx
function cambiaScelta(ricetta, spuntata) {
  if (spuntata) {
    setScelte([...scelte, { id: ricetta.id, nome: ricetta.nome }]);
  } else {
    setScelte(scelte.filter((scelta) => scelta.id !== ricetta.id));
  }
}
```
- **Spunto**: `[...scelte, nuova]` crea una lista nuova con tutte le scelte di prima più questa (come `[...turni, nuovo]` nel corso). Prendo solo `id` e `nome`: le porzioni non servono.
- **Tolgo la spunta**: `filter` crea una lista nuova con tutte le scelte **tranne** quella con questo `id`.
- In tutti e due i casi passo a `setScelte` una lista **nuova**: in React lo stato non si modifica sul posto, si sostituisce (libro React, "Liste nello stato e form").

### La lista (`ListaRicette.jsx`)

```jsx
export default function ListaRicette({ ricette, scelte, cambiaScelta }) {
  return (
    <div className="flex flex-col">
      {ricette.map((ricetta) => (
        <Label
          key={ricetta.id}
          className="border-b py-3 text-base font-normal last:border-b-0"
        >
          <Checkbox
            checked={scelte.some((scelta) => scelta.id === ricetta.id)}
            onCheckedChange={(spuntata) => cambiaScelta(ricetta, spuntata)}
          />
          {ricetta.nome}
        </Label>
      ))}
    </div>
  );
}
```
- Riceve tutto come **props** dal padre: le ricette da mostrare, le scelte e la funzione per cambiarle. Non ha stato suo.
- `ricette.map(...)`: una riga per ricetta; `key={ricetta.id}` serve a React per riconoscere le righe (libro React, "Liste e condizioni").
- **Toccare tutta la riga**: la `Checkbox` sta **dentro** la sua `Label`. In HTML, toccando un'etichetta si attiva la casella che contiene: nessun codice in più.
- `checked={scelte.some(...)}`: `some` risponde "c'è almeno una scelta con questo `id`?", quindi la casella è spuntata se la ricetta è tra le scelte.
- `onCheckedChange={(spuntata) => ...}`: la Checkbox (di Base UI, sotto shadcn) chiama questa funzione con `true` quando la spunto e `false` quando la tolgo.
- Le classi: `py-3` dà altezza alla riga (più facile da toccare), `text-base font-normal` scrive il nome normale e un po' più grande (la Label di base è piccola e in grassetto), `border-b` mette una linea sotto ogni riga, `last:border-b-0` la toglie all'ultima.
- La casella spuntata è **verde** (`bg-primary`): la lasciamo com'è, poi vediamo.

### "Avanti"

```jsx
<Button
  size="lg"
  className="w-full"
  disabled={!giorno || scelte.length === 0}
  onClick={avanti}
>
  Avanti
</Button>
```
Disattivato se manca il giorno (`!giorno`) **o** (`||`) non c'è nessuna ricetta scelta.

```jsx
function avanti() {
  const daSalvare = {
    giorno: format(giorno, "yyyy-MM-dd"),
    ricette: scelte,
  };
  localStorage.setItem("scelte", JSON.stringify(daSalvare));
  router.push("/nuova/orari");
}
```
1. **Il giorno diventa testo** con `format` di `date-fns` (già installata con il Calendar): `"yyyy-MM-dd"` vuol dire anno a 4 cifre, mese e giorno a 2, cioè `"2026-12-06"`, il formato del backend. `format` usa il fuso orario italiano; `toISOString()` invece userebbe l'ora di Londra e un giorno scelto a mezzanotte diventerebbe quello prima.
2. **Salvo** in `localStorage` con la chiave `"scelte"`, trasformando l'oggetto in testo con `JSON.stringify`.
3. **Vado** alla pagina degli orari.

### Vederlo nel browser
F12 → scheda **Application** (o "Applicazione") → **Local Storage** → `http://localhost:3000`: dopo "Avanti" ci sono `token` e `scelte`, con il testo salvato.

---

## 14. Nuova cucinata, pagina 2: gli orari e "Calcola"

Installato con `npx shadcn@latest add toggle-group select spinner` → `toggle.jsx`, `toggle-group.jsx`, `select.jsx`, `spinner.jsx` in `components/ui/` (nessuna libreria nuova). File nuovi: `OrariCucinata.jsx` (il padre), `OrarioRicetta.jsx` (la nuvoletta di una ricetta); `app/nuova/orari/page.js` non è più un segnaposto.

### Le decisioni prese insieme
1. **Una nuvoletta per ricetta**, con il nome come titolo.
2. **"alle"** già scelto, e uno dei due c'è **sempre**.
3. **Orario con due Select** (ore e minuti): le ore vuote all'inizio, i minuti già a `"00"` (si possono cambiare); "Calcola" disattivato finché manca un'ora.
4. **"← Indietro"** torna a `/nuova` (le scelte si rifanno).
5. **Niente finestra di conferma**: sotto "Calcola" la scritta piccola, in senape come un avviso, "Se avevi una cucinata precedente verrà sovrascritta".
6. Durante il calcolo **sullo schermo c'è solo** lo **Spinner** di shadcn, al centro, con "Calcolando il piano che ottimizza la tua cucinata".
7. Gli **errori** sono i messaggi del backend (`detail`), in un Alert rosso; gli orari restano compilati.
8. Se riesce, si va a `/cucinata`.

### Lo stato del padre (`OrariCucinata.jsx`)

```jsx
const [giorno, setGiorno] = useState("");
const [ricette, setRicette] = useState([]);
const [calcolo, setCalcolo] = useState(false);
const [errore, setErrore] = useState("");
```
`ricette` qui non sono tutte le ricette, ma **quelle scelte**, ognuna con le sue risposte: `{ id, nome, prontezza, ore, minuti }`. `calcolo` vale `true` mentre il backend calcola.

### Rileggere le scelte da `localStorage`

```jsx
useEffect(() => {
  setCalcolo(false);
  setErrore("");
  const testo = localStorage.getItem("scelte");
  if (!testo) {
    router.replace("/nuova");
    return;
  }
  const scelte = JSON.parse(testo);
  setGiorno(scelte.giorno);
  setRicette(
    scelte.ricette.map((ricetta) => ({
      ...ricetta,
      prontezza: "alle",
      ore: null,
      minuti: "00",
    })),
  );
}, [router]);
```
- In `useEffect` perché `localStorage` c'è solo nel browser (capitolo 7).
- `setCalcolo(false)` e `setErrore("")` in cima: ogni volta che la pagina compare riparto senza rotellina e senza errori vecchi (capitolo 16).
- Se non c'è niente (sono arrivata qui senza passare da "Avanti"), torno a `/nuova`.
- `JSON.parse` ritrasforma il testo nell'oggetto `{ giorno, ricette }`.
- A ogni ricetta (`{ id, nome }`) aggiungo le risposte di partenza: `...ricetta` copia `id` e `nome`, poi `prontezza: "alle"` (già scelto), `ore` vuote (`null`: nessun valore) e `minuti: "00"`, il caso più comune.

### Cambiare la risposta di una ricetta

```jsx
function cambiaRicetta(nuova) {
  setRicette(
    ricette.map((ricetta) => (ricetta.id === nuova.id ? nuova : ricetta)),
  );
}
```
Il figlio mi passa la ricetta **già cambiata** (`nuova`). `map` crea una lista nuova: dove l'`id` è lo stesso metto `nuova`, le altre restano com'erano. Come per le scelte della pagina 1, lo stato si sostituisce, non si modifica.

### La nuvoletta di una ricetta (`OrarioRicetta.jsx`)
Riceve `ricetta` e `cambiaRicetta` come props, e non ha stato suo.

**"alle" / "entro le" con il Toggle Group**

```jsx
function cambiaProntezza(valori) {
  if (valori.length > 0) {
    cambiaRicetta({ ...ricetta, prontezza: valori[0] });
  }
}
...
<ToggleGroup
  variant="outline"
  value={[ricetta.prontezza]}
  onValueChange={cambiaProntezza}
  className="w-full"
>
  <ToggleGroupItem
    value="alle"
    className="h-11 flex-1 aria-pressed:bg-accent aria-pressed:text-accent-foreground"
  >
    alle
  </ToggleGroupItem>
  <ToggleGroupItem value="entro_le" className="…">entro le</ToggleGroupItem>
</ToggleGroup>
```
- Il Toggle Group di Base UI (sotto shadcn) lavora con una **lista** di valori, perché sa anche tenerne attivi più di uno. Per questo gli passo `[ricetta.prontezza]` (una lista con un solo valore) e ricevo `valori`, una lista.
- **Mai vuoto**: se tocco di nuovo quello già attivo, il Toggle Group lo spegnerebbe e mi manderebbe una lista vuota. `if (valori.length > 0)` la ignora: resta quello di prima.
- `{ ...ricetta, prontezza: valori[0] }`: una copia della ricetta con solo `prontezza` cambiata.
- `value="entro_le"`, con il trattino basso: è il valore che vuole il backend; sul pulsante scrivo "entro le".
- **L'azzurro**: di base shadcn colora il pulsante attivo con `aria-pressed:bg-muted`, che da noi è lo stesso blu della nuvoletta. `aria-pressed:bg-accent aria-pressed:text-accent-foreground` lo sostituisce con l'azzurro e il testo blu notte. (`aria-pressed:` vuol dire "quando il pulsante è premuto".) Il nostro `className` vince perché la funzione `cn` di shadcn toglie la classe di base quando ne passo una dello stesso tipo.
- `h-11 flex-1`: alti 44 punti (per il dito) e larghi metà ciascuno.

**L'orario con due Select**

```jsx
const ORE = ["00", "01", … "23"];
const MINUTI = ["00", "15", "30", "45"];
...
<Select
  value={ricetta.ore}
  onValueChange={(valore) => cambiaRicetta({ ...ricetta, ore: valore })}
>
  <SelectTrigger className="flex-1 data-[size=default]:h-11">
    <SelectValue placeholder="ore" />
  </SelectTrigger>
  <SelectContent>
    {ORE.map((ora) => (
      <SelectItem key={ora} value={ora}>
        {ora}
      </SelectItem>
    ))}
  </SelectContent>
</Select>
```
- `ORE` e `MINUTI` sono scritti a mano: sono pochi, e con i minuti a passi di 15 il backend è contento.
- `Select` tiene il valore (`ricetta.ore`) e mi avvisa quando cambia (`onValueChange`).
- `SelectTrigger` è la casella da toccare; `SelectValue` mostra il valore scelto, o `placeholder="ore"` se è vuoto.
- `SelectContent` è la tendina, con un `SelectItem` per ogni ora (lo stesso `map` della lista delle ricette).
- `data-[size=default]:h-11`: shadcn fissa l'altezza con `data-[size=default]:h-8` (32 punti); scrivendo la stessa regola con `h-11` la porto a 44.
- La voce su cui passo con il dito si colora di azzurro da sola (`focus:bg-accent`): è già la nostra regola delle cose selezionate.

### "Calcola"

```jsx
const orariCompleti = ricette.every(
  (ricetta) => ricetta.ore && ricetta.minuti,
);
...
disabled={ricette.length === 0 || !orariCompleti}
```
`every` risponde "tutte le ricette hanno ore **e** minuti?". Il pulsante è disattivato se non ci sono ricette o se manca un orario. Durante il calcolo il pulsante non si vede proprio (vedi sotto), quindi non si può premere due volte.

```jsx
async function calcola() {
  setErrore("");
  setCalcolo(true);
  const corpo = {
    giorno: giorno,
    ricette: ricette.map((ricetta) => ({
      ricetta_id: ricetta.id,
      prontezza: ricetta.prontezza,
      ora: `${ricetta.ore}:${ricetta.minuti}`,
    })),
  };
```
Preparo il corpo **nella forma che vuole il backend** (`frontend.md`, "Il corpo di `POST /cucinata`"): il giorno così com'è (è già testo), e per ogni ricetta `ricetta_id`, `prontezza` e `ora` come `"20:00"` (le ore e i minuti uniti con i due punti, con il template string `` `${…}` ``). Il nome non serve al backend: era solo da mostrare.

```jsx
  try {
    const risposta = await chiama("/cucinata", {
      method: "POST",
      body: JSON.stringify(corpo),
    });
    if (risposta.ok) {
      router.push("/cucinata");
      return;
    }
```
`POST /cucinata` è protetta: uso `chiama`, che aggiunge il token. Qui servono le `opzioni` di `chiama` (capitolo 6): `method` e `body`. Se va bene (201), vado alla mia cucinata.

```jsx
    if (
      risposta.status === 400 ||
      risposta.status === 404 ||
      risposta.status === 503
    ) {
      const dati = await risposta.json();
      setErrore(dati.detail);
    } else if (risposta.status !== 401) {
      setErrore("Qualcosa è andato storto. Riprova tra qualche minuto.");
    }
  } catch {
    setErrore("Non riesco a collegarmi. Riprova tra qualche minuto.");
  }
  setCalcolo(false);
}
```
- **400, 404, 503**: il backend manda un messaggio chiaro (per esempio "Con questi orari le ricette non ci stanno: sposta un orario o togli una ricetta."): lo mostro così com'è, come "Username o password sbagliati" nel Login.
- **401**: `chiama` mi ha già mandato al login.
- Altri codici (per esempio 422): messaggio generico.
- Alla fine `setCalcolo(false)` fa tornare la pagina con le nuvolette. Gli orari **restano compilati**: sono nello stato del componente, che non è mai stato tolto dallo schermo.

### L'attesa: solo la rotellina, al centro

```jsx
if (calcolo) {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center gap-4 text-center">
      <Spinner className="size-10 text-primary" />
      <p className="text-lg">
        Calcolando il piano che ottimizza la tua cucinata
      </p>
    </div>
  );
}
```
- Mentre `calcolo` è `true`, il componente **restituisce solo questo** e il resto (nuvolette, pulsante) non viene disegnato. È lo stesso trucco di "Un momento…" nella Home (capitolo 9): un `return` anticipato.
- Il calcolo può durare fino a 20 secondi: è l'unica cosa sullo schermo, quindi non si tocca niente per sbaglio.
- `min-h-[70vh]`: alto almeno il 70% dello schermo (`vh` = altezza dello schermo), così `justify-center` lo mette circa a metà. `items-center` lo centra in orizzontale.
- Lo **Spinner** di shadcn è un'icona che gira (`animate-spin`); `size-10` la fa grande (40 punti) e `text-primary` verde salvia.
- Le nuvolette spariscono dallo schermo ma **lo stato no**: il componente è sempre lo stesso, ha solo disegnato un'altra cosa. Per questo, con un errore, gli orari tornano compilati.

### La scritta sulla sovrascrittura

```jsx
<p className="text-center text-xs text-senape">
  Se avevi una cucinata precedente verrà sovrascritta
</p>
```
Sempre visibile sotto "Calcola", piccola (`text-xs`) e in **senape** perché è un avviso. Pulsante e scritta stanno in un loro `<div className="flex flex-col gap-1">`: così tra loro c'è poco spazio (`gap-1`, 4 punti) invece dello spazio tra le nuvolette (`gap-4`), e la scritta sembra attaccata al pulsante. Al posto di una finestra di conferma: più semplice, e non serve chiedere al backend se ho già una cucinata.

**La rotellina "che c'è sempre".** Se in basso a sinistra c'è un cerchietto con la **N** che a volte gira, è l'indicatore di Next.js: compare solo con `npm run dev` e dice che Next sta preparando la pagina. Non fa parte dell'app e chi la usa non lo vede.

### Il giorno in alto
`giorno.split("-").reverse().join("/")` trasforma `"2026-12-06"` in `"06/12/2026"`, come nella Home (capitolo 9).

---

## 15. La mia cucinata: il riepilogo e "Iniziamo"

Pagina `/cucinata`. File: `LaMiaCucinata.jsx` (il padre: carica la cucinata e decide cosa mostrare), `Riepilogo.jsx` (le due nuvolette e il pulsante). Nessun componente shadcn nuovo.

### Le decisioni prese insieme
- **Due nuvolette**: una con gli orari (**inizio in grande**, fine, minuti di forno, minuti risparmiati, numero dei passi), una con le **ricette**.
- **Niente "Ciao, <nome>"** (così non serve chiamare `GET /me`) e **niente data**: il titolo è "La tua cucinata".
- In alto **"← Cambia ricette"**, che torna a `/nuova` (non alla Home): dal riepilogo, se il piano non mi convince, rifaccio le scelte.

### Cosa mostra, secondo lo stato

| Stato della cucinata | Cosa si vede |
|---|---|
| `pianificata` | il riepilogo e **"Iniziamo"** |
| `finita` | lo stesso riepilogo, con "Era iniziata alle"; al posto di "Iniziamo" la scritta "Questa cucinata è finita" e "Torna alla home" |
| `iniziata` | per ora un segnaposto "Passo 1 di 61": il passo passo è la prossima schermata |
| nessuna (404) | si torna alla Home |

### Il padre (`LaMiaCucinata.jsx`)

```jsx
const [cucinata, setCucinata] = useState(null);
const [caricamento, setCaricamento] = useState(true);
const [avvio, setAvvio] = useState(false);
const [errore, setErrore] = useState("");
```
`avvio` vale `true` mentre aspetto la risposta a "Iniziamo" (il pulsante si disattiva).

Il caricamento è lo schema solito (`useEffect` con una funzione `async`, `chiama("/cucinata")`). Una cosa nuova: con **404** ("Non hai ancora una cucinata") non mostro un errore, ma torno alla Home con `router.replace("/")`, perché qui non c'è niente da vedere.

```jsx
async function iniziamo() {
  setErrore("");
  setAvvio(true);
  try {
    const risposta = await chiama("/cucinata/inizia", { method: "POST" });
    if (risposta.ok) {
      setCucinata(await risposta.json());
    } else if (risposta.status !== 401) {
      setErrore("Qualcosa è andato storto. Riprova tra qualche minuto.");
    }
  } catch {
    setErrore("Non riesco a collegarmi. Riprova tra qualche minuto.");
  }
  setAvvio(false);
}
```
- `POST /cucinata/inizia` non ha corpo: basta il token per sapere di chi è la cucinata.
- Il backend risponde con la cucinata **aggiornata** (`stato: "iniziata"`, `passo_corrente: 0`). La metto nello stato con `setCucinata`: React ridisegna e, siccome ora è `iniziata`, mostra il passo invece del riepilogo. Non serve cambiare pagina.

```jsx
if (caricamento) {
  return <p className="text-muted-foreground">Un momento…</p>;
}
if (cucinata && cucinata.stato === "iniziata") {
  return ( … "Passo {cucinata.passo_corrente + 1} di {cucinata.piano.passi.length}" … );
}
return ( … <Riepilogo cucinata={cucinata} iniziamo={iniziamo} avvio={avvio} /> … );
```
Tre `return` in fila: il primo che vale vince. `passo_corrente` parte da 0, quindi per le persone aggiungo 1.

### Il riepilogo (`Riepilogo.jsx`)
Riceve `cucinata`, la funzione `iniziamo` e `avvio` come props.

**Le ricette**: la cucinata non ha un elenco delle ricette, ma ogni passo dice per quali ricette è (`passo.ricette`). Le raccolgo:

```jsx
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
```
Per ogni passo, per ogni nome: se non è già nella lista (`!nomi.includes(nome)`), lo aggiungo. Alla fine `sort()` li mette in ordine alfabetico. Qui uso `push`, che modifica la lista: va bene perché `nomi` è una variabile normale della funzione, non lo stato di React.

**La nuvoletta degli orari**:

```jsx
<CardDescription>
  {finita ? "Era iniziata alle" : "Devi iniziare alle"}
</CardDescription>
<CardTitle className="text-5xl font-semibold text-senape">
  {piano.inizio}
</CardTitle>
```
L'ora di inizio è la cosa più importante: `text-5xl` la fa grande (48 punti), in senape. Sopra, la frase piccola cambia se la cucinata è finita.

```jsx
{piano.indicatori.minuti_risparmiati > 0 && (
  <p>Hai risparmiato {piano.indicatori.minuti_risparmiati} minuti accorpando le preparazioni</p>
)}
```
I minuti risparmiati compaiono solo se ce ne sono: "Hai risparmiato 0 minuti" sarebbe strano. Sono il tempo guadagnato facendo insieme la stessa preparazione per più ricette (per esempio pelare la zucca per due ricette): fanno vedere a cosa serve l'ottimizzatore.

**In fondo**:

```jsx
{finita ? ( …"Questa cucinata è finita"… "Torna alla home"… ) : ( <Button … disabled={avvio} onClick={iniziamo}>Iniziamo</Button> )}
```
`condizione ? A : B`: con una cucinata finita non c'è "Iniziamo", perché il backend non sa ricominciarla (decisione del 03/12).

### Un errore utile: `"use client"`
La prima build si è fermata:

```
Error: You're importing a module that depends on `useRouter` into a React Server Component module.
```

`Riepilogo.jsx` usa `useRouter` (per "Torna alla home"), ma non aveva `"use client"` in cima. Le pagine (`page.js`) per Next sono componenti "del server"; un componente che usa cose del browser (stato, clic, `useRouter`) deve dirlo con `"use client"`. `ListaRicette.jsx` e `OrarioRicetta.jsx` non ce l'hanno e funzionano: non usano hook, e vengono usati solo da componenti che sono già `"use client"`. `Riepilogo` invece usa un hook lui stesso.

---

## 16. La rotellina che restava accesa: Next nasconde le pagine

### Il problema
A volte, premendo "Avanti" dalla scelta delle ricette, invece degli orari compariva la rotellina "Calcolando il piano…", e restava lì.

### La causa
Nel nostro `next.config.mjs` c'è `cacheComponents: true`. Con questa opzione Next, quando cambio pagina, **non toglie la pagina vecchia**: la **nasconde** (con il componente `<Activity>` di React) e ne **conserva lo stato**. Se ci torno, la rimostra com'era. Lo fa per qualche pagina visitata di recente; le più vecchie le scarta. È scritto nella guida di Next 16 (`node_modules/next/dist/docs/…/cacheComponents.md`, "Navigation with Activity"):

> Component state is preserved when navigating between routes … Effects are cleaned up when a route is hidden, and recreated when it becomes visible again

Quindi:
1. premo "Calcola": `setCalcolo(true)`, compare la rotellina;
2. il calcolo riesce: `router.push("/cucinata")` e `return`, **senza** rimettere `calcolo` a `false` (tanto cambiavo pagina);
3. Next **nasconde** la pagina degli orari con `calcolo` ancora `true`;
4. nuova cucinata, "Avanti": Next **rimostra** la pagina nascosta, con la rotellina accesa.

"A volte" perché dipende da quali pagine Next tiene ancora nascoste.

### La soluzione
La frase della guida dice anche: gli **effetti** (`useEffect`) si fermano quando la pagina viene nascosta e **ripartono quando ricompare**. Allora metto la pulizia nell'effetto che già c'era:

```jsx
useEffect(() => {
  setCalcolo(false);
  setErrore("");
  const testo = localStorage.getItem("scelte");
  ...
}, [router]);
```

Ogni volta che la pagina degli orari compare (nuova o rimostrata): niente rotellina, niente errore vecchio, e le scelte rilette da `localStorage` (quindi quelle nuove).

Lo stesso rischio c'era nel **Login** e nella **Registrazione**: dopo un accesso riuscito `invio` restava `true` ("Un momento…", pulsante disattivato). Anche lì, nell'effetto che parte all'apertura, `setInvio(false)`.

### La regola da ricordare
Con `cacheComponents`, **una pagina può ricomparire con lo stato di quando l'ho lasciata**. Se uno stato va "azzerato" ogni volta che la pagina si apre, lo azzero in `useEffect`.

Un effetto collaterale, questa volta comodo: tornando da "Orari" a "Ricette" (o da "Cambia ricette"), a volte ritrovo il giorno e le spunte di prima. Non è garantito, quindi non ci contiamo (capitolo 12).

---

## Glossario

- **App Router**: il modo di Next di fare le pagine: una cartella in `app/` per ogni indirizzo, con dentro `page.js`.
- **`async` / `await`**: `async` davanti a una funzione permette di usare `await` dentro; `await` aspetta una risposta (per esempio di `fetch`) prima di andare avanti.
- **`catch`**: la parte di `try/catch` che parte quando qualcosa si rompe (per `fetch`: nessuna risposta).
- **CORS**: la regola del browser per cui una pagina (`localhost:3000`) può leggere le risposte di un altro indirizzo (`127.0.0.1:8000`) solo se il backend lo permette.
- **`localStorage`**: il cassetto del browser per il nostro sito; resta pieno anche chiudendo la scheda.
- **`cacheComponents`**: opzione di `next.config.mjs`; Next prepara le pagine in anticipo (quindi valori che cambiano, come `new Date()`, non si calcolano direttamente nel componente) e, cambiando pagina, nasconde le pagine recenti conservandone lo stato.
- **Date Picker**: in shadcn, il Calendar dentro un Popover.
- **`metadata`**: titolo e descrizione della pagina, che Next mette nell'intestazione HTML (non si vedono nella pagina).
- **Popover**: una finestrella che si apre sotto un pulsante (`PopoverTrigger`) e si chiude toccando fuori.
- **Placeholder**: il testo grigio che un campo vuoto mostra al posto del valore ("ore", "minuti").
- **Props**: i dati che un componente padre passa a un figlio, come `giorno` e `setGiorno` a `SceltaGiorno`.
- **Select**: un menu a tendina di shadcn (`Select`, `SelectTrigger`, `SelectValue`, `SelectContent`, `SelectItem`).
- **Spinner**: l'icona che gira mentre si aspetta.
- **Toggle Group**: in shadcn, pulsanti affiancati di cui uno (o più) è premuto; noi ne teniamo sempre uno solo.
- **`router.push` / `router.replace`**: cambiare pagina da codice; `replace` non lascia la pagina vecchia nella cronologia.
- **shadcn**: una raccolta di componenti che si copiano nel progetto (`components/ui/`) e si personalizzano con le variabili dei colori e con `className`.
- **Token**: il "biglietto" che il backend dà al login (dura 18 ore) e che il frontend manda in ogni richiesta protetta nell'header `Authorization: Bearer <token>`.
- **`JSON.stringify` / `JSON.parse`**: da oggetto a testo e da testo a oggetto; servono perché `localStorage` (e il `body` di `fetch`) tiene solo testo.
- **`useEffect`**: esegue codice dopo che il componente è comparso; con `[]` (o dipendenze che non cambiano) una volta sola.
- **`useState`**: una "scatolina" che React tiene per il componente tra un ridisegno e l'altro; sparisce quando il componente viene tolto dallo schermo (per esempio cambiando pagina).
- **`useRouter`**: il pezzo di Next per cambiare pagina da codice (`next/navigation`).
- **`"use client"`**: dice a Next che il componente gira nel browser (stato, clic, `localStorage`).
