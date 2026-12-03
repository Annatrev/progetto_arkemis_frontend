import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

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
