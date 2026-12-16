import { ParteEtapaEnum } from "neocatecumenal";
import { z } from "zod";

export const etapaFormSchema = z.object({
  descricao: z
    .string()
    .trim()
    .min(1, { message: "Descrição é obrigatória." })
    .max(50, { message: "Descrição não pode ter mais de 50 caracteres." }),
  parteEtapa: z.enum(ParteEtapaEnum),
});

export type EtapaFormValues = z.infer<typeof etapaFormSchema>;

export const partesEtapaOptions = [
  { value: ParteEtapaEnum.PRE_CATECUMENATO, label: "Pré-catecumenato" },
  { value: ParteEtapaEnum.CATECUMENATO, label: "Catecumenato" },
  { value: ParteEtapaEnum.ELEICAO, label: "Eleição" },
] as const;

export function rotuloParteEtapa(parte?: string): string | null {
  const option = partesEtapaOptions.find((item) => item.value === parte);
  return option?.label ?? null;
}
