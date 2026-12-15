"use client";

import { Check, ChevronsUpDown } from "lucide-react";

import { BASE_URL, cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useEffect, useState } from "react";

type ComboboxCasalProps = {
  conjuge: string;
  onSelect: (conjuge: number) => void;
};

interface IConjuge {
  id: number;
  nome: string;
}

export function ComboboxCasal({ conjuge, onSelect }: ComboboxCasalProps) {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("");
  const [selected, setSelected] = useState(0);
  const [conjuges, setConjuges] = useState<IConjuge[]>([]);
  const sexo = conjuge === "marido" ? "M" : "F";

  useEffect(() => {
    const fetchData = async () => {
      async function getConjuges() {
        const res = await fetch(
          `${BASE_URL}/api/ambrosio/pessoa/conjuge?sexo=${sexo}`
        );
        return res.json();
      }
      const data = await getConjuges();
      setConjuges(data);
    };
    fetchData();
  }, [sexo]);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-73.75"
        >
          {value
            ? conjuges.find((con) => con.nome === value)?.nome
            : `Cônjuge - ${conjuge}`}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-73.75 p-0">
        <Command>
          <CommandInput placeholder={`Carregando ${conjuge} ...`} />
          <CommandList>
            <CommandEmpty>Nenhum {conjuge} encontrado ...</CommandEmpty>
            <CommandGroup>
              {conjuges.map((con) => (
                <CommandItem
                  key={con.id}
                  value={con.nome}
                  onSelect={(currentValue) => {
                    setValue(currentValue === value ? "" : currentValue);
                    setOpen(false);
                    setSelected(con.id);
                    onSelect(con.id);
                  }}
                >
                  <Check
                    className={cn(
                      "mr-2 h-4 w-4",
                      value === con.nome ? "opacity-100" : "opacity-0"
                    )}
                  />
                  {con.nome}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
