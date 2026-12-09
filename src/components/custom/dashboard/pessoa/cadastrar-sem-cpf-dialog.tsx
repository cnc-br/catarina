"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function CadastrarSemCpfDialog() {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button
          type="button"
          className="text-sm text-muted-foreground underline underline-offset-4 hover:text-primary"
        >
          Cadastrar sem CPF
        </button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Cadastrar pessoa sem CPF</DialogTitle>
          <DialogDescription>
            Escolha o tipo de cadastro que deseja realizar.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.push("/dashboard/bispos/novo")}
          >
            Bispo
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => router.push("/dashboard/presbiteros/novo")}
          >
            Padre (Presbítero)
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
