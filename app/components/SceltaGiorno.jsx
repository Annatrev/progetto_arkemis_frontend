"use client";

import { useState } from "react";
import { it } from "react-day-picker/locale";
import { startOfToday } from "date-fns";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

export default function SceltaGiorno({ giorno, setGiorno }) {
  const [aperto, setAperto] = useState(false);

  function scegli(data) {
    setGiorno(data);
    setAperto(false);
  }

  return (
    <Popover open={aperto} onOpenChange={setAperto}>
      <PopoverTrigger
        render={
          <Button
            variant="outline"
            size="lg"
            className="w-full justify-start"
          />
        }
      >
        {giorno
          ? giorno.toLocaleDateString("it-IT", {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
            })
          : "Scegli il giorno"}
      </PopoverTrigger>
      <PopoverContent className="w-auto">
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
      </PopoverContent>
    </Popover>
  );
}
