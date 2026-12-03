import PageSubtitle from "@/components/custom/dashboard/page-subtitle";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { estadosCivilOptions } from "@/lib/utils";
import { CheckCircle2, HeartHandshake } from "lucide-react";

export default function EstadoCivilPage() {
  return (
    <div className="space-y-6">
      <PageSubtitle
        title="Estado Civil"
        subTitle="Estados civis disponiveis para as pessoas do Caminho"
      />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <HeartHandshake className="h-5 w-5" />
            Estados Civis
          </CardTitle>
          <CardDescription>
            Opcoes de estado civil
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {estadosCivilOptions.map((estadoCivil, index) => (
              <div
                key={estadoCivil.value}
                className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <Badge variant="outline" className="min-w-8 justify-center">
                    {index + 1}
                  </Badge>
                  <p className="text-base font-semibold leading-tight md:text-lg">
                    {estadoCivil.label}
                  </p>
                </div>
                <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="text-center text-sm text-muted-foreground">
        Total de {estadosCivilOptions.length} estados civis disponiveis
      </div>
    </div>
  );
}
