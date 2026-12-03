import Link from "next/link";

export default function Cucinata() {
  return (
    <main className="grid flex-1 place-items-center p-6">
      <div className="flex flex-col items-center gap-4">
        <h1 className="text-3xl font-semibold">La tua cucinata</h1>
        <p className="text-muted-foreground">In arrivo</p>
        <Link href="/" className="underline">Torna alla home</Link>
      </div>
    </main>
  );
}
