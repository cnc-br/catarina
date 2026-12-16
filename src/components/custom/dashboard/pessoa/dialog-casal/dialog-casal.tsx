import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { ComboboxCasal } from "./dialog-casal-combobox";
import { useState } from "react";
import { BASE_URL } from "@/lib/utils";
import { useToast } from "@/components/ui/use-toast";

type DialogProps = {
  sexo: string;
  pessoaId: number;
  onConjugeVinculado?: () => void;
};

export function DialogPessoaCasada({
  sexo,
  pessoaId,
  onConjugeVinculado,
}: DialogProps) {
  const { toast } = useToast();
  const conjuge = sexo === "MASCULINO" ? "esposa" : "marido";

  const [selectedConjuge, setSelectedConjuge] = useState<number>(0);
  const [vinculado, setVinculado] = useState<boolean>(false);

  const handleSelectConjuge = (conjuge: number) => {
    setSelectedConjuge(conjuge);
  };

  const vincularConjuge = async (conjugeId: number) => {
    setVinculado(true);

    const response = await fetch(`${BASE_URL}/api/ambrosio/pessoa/conjuge`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        pessoaId,
        conjugeId,
      }),
    });

    const result = await response.json();

    if (response.ok) {
      toast({
        title: `Casal foi vinculado!`,
        variant: "default",
        description: `${conjuge} vinculado com sucesso.`,
      });
      onConjugeVinculado?.();
    } else {
      setVinculado(false);
      toast({
        title: `Casal não foi vinculado!`,
        variant: "destructive",
        description: `Erro: ${result.message}`,
      });
    }
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button onClick={() => setVinculado(false)} variant="outline">
          Vincular {conjuge}
        </Button>
      </DialogTrigger>
      <DialogContent className="">
        <DialogHeader>
          <DialogTitle>Vincular {conjuge}</DialogTitle>
          <DialogDescription className="">
            <span className="font-semibold text-amber-600">Atenção:</span> a
            listagem é baseada no sexo e estado civil. Caso o nome não aparecer,
            verifique se o cônjuge foi cadastrado corretamente.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="name" className="text-right">
              {conjuge.toUpperCase()}
            </Label>
            <ComboboxCasal
              conjuge={conjuge}
              onSelect={handleSelectConjuge}
            />
          </div>
        </div>
        <DialogFooter>
          <Button
            variant={vinculado ? "default" : "secondary"}
            onClick={() => vincularConjuge(selectedConjuge)}
          >
            {vinculado ? "Casal vinculado!" : `Vicular ${conjuge}`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
