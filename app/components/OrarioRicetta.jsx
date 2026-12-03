import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const ORE = [
  "00", "01", "02", "03", "04", "05", "06", "07", "08", "09", "10", "11",
  "12", "13", "14", "15", "16", "17", "18", "19", "20", "21", "22", "23",
];
const MINUTI = ["00", "15", "30", "45"];

export default function OrarioRicetta({ ricetta, cambiaRicetta }) {
  function cambiaProntezza(valori) {
    // toccando di nuovo quello scelto la lista arriva vuota: lo ignoro
    if (valori.length > 0) {
      cambiaRicetta({ ...ricetta, prontezza: valori[0] });
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl text-senape">{ricetta.nome}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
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
          <ToggleGroupItem
            value="entro_le"
            className="h-11 flex-1 aria-pressed:bg-accent aria-pressed:text-accent-foreground"
          >
            entro le
          </ToggleGroupItem>
        </ToggleGroup>

        <div className="flex items-center gap-2">
          <Select
            value={ricetta.ore}
            onValueChange={(valore) =>
              cambiaRicetta({ ...ricetta, ore: valore })
            }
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
          <span className="text-xl">:</span>
          <Select
            value={ricetta.minuti}
            onValueChange={(valore) =>
              cambiaRicetta({ ...ricetta, minuti: valore })
            }
          >
            <SelectTrigger className="flex-1 data-[size=default]:h-11">
              <SelectValue placeholder="minuti" />
            </SelectTrigger>
            <SelectContent>
              {MINUTI.map((minuto) => (
                <SelectItem key={minuto} value={minuto}>
                  {minuto}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </CardContent>
    </Card>
  );
}
