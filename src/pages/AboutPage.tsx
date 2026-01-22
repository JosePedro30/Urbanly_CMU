import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MapPin, ShieldCheck, Sparkles } from 'lucide-react';

export default function AboutPage() {
  return (
    <AppLayout title="Acerca" showBack showLogo={false} showNav={false} showNotifications>
      <div className="p-4 space-y-4">
        <Card>
          <CardContent className="p-5 space-y-3">
            <div className="flex items-center gap-2">
              <Badge variant="secondary">Urbanly</Badge>
              <span className="text-xs text-muted-foreground">Projeto académico</span>
            </div>

            <h1 className="text-lg font-bold text-foreground">Uma forma simples de reportar problemas na cidade</h1>

            <p className="text-sm text-muted-foreground leading-relaxed">
              O Urbanly é uma plataforma onde podes <span className="text-foreground font-medium">criar reportes</span> de
              ocorrências (ex.: buracos, lixo, iluminação, sinalização), ver tudo no <span className="text-foreground font-medium">mapa</span>,
              acompanhar o estado e ajudar a comunidade a manter a cidade mais organizada.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              <div className="rounded-lg border bg-card p-3">
                <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                  <MapPin className="h-4 w-4 text-primary" />
                  Mapa real
                </div>
                <div className="text-xs text-muted-foreground mt-1">Vê ocorrências perto de ti com localização atual.</div>
              </div>

              <div className="rounded-lg border bg-card p-3">
                <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                  <ShieldCheck className="h-4 w-4 text-primary" />
                  Estado e validação
                </div>
                <div className="text-xs text-muted-foreground mt-1">Valida resoluções e ajuda a manter a informação atual.</div>
              </div>

              <div className="rounded-lg border bg-card p-3">
                <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                  <Sparkles className="h-4 w-4 text-primary" />
                  Conquistas
                </div>
                <div className="text-xs text-muted-foreground mt-1">Ganha conquistas ao participar (reportar e validar).</div>
              </div>
            </div>

            <div className="text-xs text-muted-foreground">
              Nota: os dados (conta, reportes e definições) são guardados localmente no teu dispositivo.
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
