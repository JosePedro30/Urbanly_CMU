import { useParams, useNavigate } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { CategoryBadge, StatusBadge } from '@/components/ui/CategoryBadge';
import { useOccurrencesStore } from '@/stores/occurrencesStore';
import { useAuthStore } from '@/stores/authStore';
import { locationLabels } from '@/types';
import { MapPin, Calendar, Clock, Share2, Navigation, Check } from 'lucide-react';
import { format } from 'date-fns';
import { pt } from 'date-fns/locale';
import { useToast } from '@/hooks/use-toast';
import { ACHIEVEMENTS, toBadge } from '@/data/achievements';

export default function OccurrenceDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getOccurrenceById, updateOccurrence } = useOccurrencesStore();
  const { user, unlockBadge } = useAuthStore();
  const { toast } = useToast();

  const occurrence = getOccurrenceById(id || '');

  if (!occurrence) {
    return (
      <AppLayout title="Ocorrência" showBack showLogo={false} showNav={false}>
        <div className="p-4 text-center py-12">
          <p className="text-muted-foreground">Ocorrência não encontrada</p>
          <Button variant="outline" onClick={() => navigate('/list')} className="mt-4">
            Voltar à lista
          </Button>
        </div>
      </AppLayout>
    );
  }

  const handleShare = () => {
    toast({
      title: 'Link copiado!',
      description: 'O link foi copiado para a área de transferência.',
    });
  };

  const handleGetDirections = () => {
    const { lat, lng } = occurrence.coordinates;
    toast({
      title: 'Abrir navegação',
      description: 'A redirecionar para o mapa...',
    });

    navigate(`/map?lat=${encodeURIComponent(lat)}&lng=${encodeURIComponent(lng)}&id=${encodeURIComponent(occurrence.id)}`);
  };

  const handleValidate = () => {
    if (!occurrence) return;

    updateOccurrence(occurrence.id, { status: 'resolvido' });
    try {
      if (user) {
        const def = ACHIEVEMENTS.find(a => a.id === 'first_validated');
        if (def) unlockBadge(toBadge(def, new Date()));
      }
    } catch {
    }

    toast({
      title: 'Ocorrência validada',
      description: 'Obrigado pelo teu contributo! A ocorrência foi marcada como resolvida.',
    });
  };

  return (
    <AppLayout title="Detalhes" showBack showLogo={false} showNav={false}>
      <div className="pb-6">
        
        {occurrence.images[0] && (
          <div className="aspect-video bg-muted">
            <img
              src={occurrence.images[0]}
              alt={occurrence.title}
              className="w-full h-full object-cover"
            />
          </div>
        )}

        <div className="p-4 space-y-4">
          
          <div className="space-y-3">
            <div className="flex items-start justify-between gap-3">
              <h1 className="text-xl font-bold text-foreground">
                {occurrence.title}
              </h1>
              <StatusBadge status={occurrence.status} size="md" />
            </div>
            
            <div className="flex items-center gap-2">
              <CategoryBadge category={occurrence.category} size="md" />
              <span className="px-3 py-1 rounded-full bg-secondary text-sm">
                {locationLabels[occurrence.location]}
              </span>
            </div>
          </div>

          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-foreground">Localização</p>
                  <p className="text-sm text-muted-foreground">{occurrence.address}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          
          <Card>
            <CardContent className="p-4 space-y-3">
              <div className="flex items-center gap-3">
                <Calendar className="h-5 w-5 text-primary" />
                <div>
                  <p className="text-sm text-muted-foreground">Reportado em</p>
                  <p className="font-medium text-foreground">
                    {format(new Date(occurrence.createdAt), "d 'de' MMMM 'de' yyyy", { locale: pt })}
                  </p>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <Clock className="h-5 w-5 text-info" />
                <div>
                  <p className="text-sm text-muted-foreground">Última atualização</p>
                  <p className="font-medium text-foreground">
                    {format(new Date(occurrence.updatedAt), "d 'de' MMMM 'de' yyyy", { locale: pt })}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          
          <Card>
            <CardContent className="p-4">
              <h2 className="font-semibold text-foreground mb-2">Descrição</h2>
              <p className="text-muted-foreground leading-relaxed">
                {occurrence.description}
              </p>
            </CardContent>
          </Card>

          
          {occurrence.images.length > 1 && (
            <div className="space-y-2">
              <h2 className="font-semibold text-foreground">Mais fotos</h2>
              <div className="flex gap-3 overflow-x-auto pb-2">
                {occurrence.images.slice(1).map((img, index) => (
                  <div key={index} className="w-24 h-24 rounded-lg overflow-hidden flex-shrink-0">
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>
            </div>
          )}

          
          <div className="grid grid-cols-3 gap-3 pt-2">
            <Button variant="outline" onClick={handleValidate} className="flex-col h-auto py-3">
              <Check className="h-5 w-5 mb-1" />
              <span className="text-xs">Validar</span>
            </Button>
            <Button variant="outline" onClick={handleShare} className="flex-col h-auto py-3">
              <Share2 className="h-5 w-5 mb-1" />
              <span className="text-xs">Partilhar</span>
            </Button>
            <Button variant="outline" onClick={handleGetDirections} className="flex-col h-auto py-3">
              <Navigation className="h-5 w-5 mb-1" />
              <span className="text-xs">Rota</span>
            </Button>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
