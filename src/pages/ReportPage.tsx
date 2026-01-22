import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { useOccurrencesStore } from '@/stores/occurrencesStore';
import { useAuthStore } from '@/stores/authStore';
import { ACHIEVEMENTS, toBadge } from '@/data/achievements';
import { OccurrenceCategory, OccurrenceLocation, categoryLabels, locationLabels } from '@/types';
import { Camera, MapPin, Check, Loader2, Crosshair } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useGeolocation } from '@/hooks/useGeolocation';

const categories: OccurrenceCategory[] = ['buraco', 'iluminacao', 'lixo', 'graffiti', 'sinalizacao', 'arvore', 'outro'];
const locations: OccurrenceLocation[] = ['rua', 'jardim', 'parque', 'praca', 'outro'];

export default function ReportPage() {
  const navigate = useNavigate();
  const { addOccurrence } = useOccurrencesStore();
  const { user, unlockBadge } = useAuthStore();
  const { toast } = useToast();
  const geo = useGeolocation();

  const imageInputRef = useRef<HTMLInputElement | null>(null);

  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [formData, setFormData] = useState({
    category: '' as OccurrenceCategory | '',
    location: '' as OccurrenceLocation | '',
    title: '',
    description: '',
    address: '',
    images: [] as string[],
    lat: '',
    lng: '',
  });

  const handleUseCurrentLocation = () => {
    if (geo.status !== 'success' || !geo.position) {
      toast({
        title: 'Localização indisponível',
        description: 'Não consegui obter a tua localização. Podes introduzir latitude/longitude manualmente.',
        variant: 'destructive',
      });
      return;
    }

    setFormData(prev => ({
      ...prev,
      lat: geo.position.lat.toFixed(6),
      lng: geo.position.lng.toFixed(6),
    }));

    toast({
      title: 'Localização aplicada',
      description: 'Usei a tua localização atual para este reporte.',
    });
  };

  const handleCategorySelect = (category: OccurrenceCategory) => {
    setFormData(prev => ({ ...prev, category }));
    setStep(2);
  };

  const handleLocationSelect = (location: OccurrenceLocation) => {
    setFormData(prev => ({ ...prev, location }));
    setStep(3);
  };

  const handleImageUploadClick = () => {
    imageInputRef.current?.click();
  };

  const handleImageFilesSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;

    const validFiles = files.filter((f) => f.type.startsWith('image/'));
    if (validFiles.length === 0) {
      toast({
        title: 'Ficheiro inválido',
        description: 'Escolhe imagens (PNG/JPG/WebP).',
        variant: 'destructive',
      });
      return;
    }

    const maxFiles = 4;
    const remainingSlots = Math.max(0, maxFiles - formData.images.length);
    const toRead = validFiles.slice(0, remainingSlots);
    if (toRead.length === 0) {
      toast({
        title: 'Limite de fotos',
        description: `Máximo: ${maxFiles} fotos.`,
        variant: 'destructive',
      });
      return;
    }

    const maxBytes = 2_000_000; // 2MB
    const oversized = toRead.find((f) => f.size > maxBytes);
    if (oversized) {
      toast({
        title: 'Imagem demasiado grande',
        description: 'Tamanho máximo por imagem: 2MB.',
        variant: 'destructive',
      });
      return;
    }

    Promise.all(
      toRead.map(
        (file) =>
          new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => {
              const result = typeof reader.result === 'string' ? reader.result : null;
              if (!result) reject(new Error('Could not read image'));
              else resolve(result);
            };
            reader.onerror = () => reject(new Error('Could not read image'));
            reader.readAsDataURL(file);
          })
      )
    )
      .then((dataUrls) => {
        setFormData((prev) => ({ ...prev, images: [...prev.images, ...dataUrls] }));
        toast({
          title: 'Foto(s) adicionada(s)',
          description: `${dataUrls.length} imagem(ns) carregada(s) com sucesso.`,
        });
      })
      .catch(() => {
        toast({
          title: 'Erro ao carregar imagem',
          description: 'Tenta novamente.',
          variant: 'destructive',
        });
      })
      .finally(() => {
        if (imageInputRef.current) imageInputRef.current.value = '';
      });
  };

  const handleSubmit = async () => {
    if (!formData.category || !formData.location || !formData.title || !formData.description) {
      toast({
        title: 'Campos em falta',
        description: 'Por favor preenche todos os campos obrigatórios.',
        variant: 'destructive',
      });
      return;
    }

    const parsedLat = formData.lat ? Number(formData.lat) : undefined;
    const parsedLng = formData.lng ? Number(formData.lng) : undefined;
    const hasManualCoords = Number.isFinite(parsedLat) && Number.isFinite(parsedLng);

    const coords = hasManualCoords
      ? { lat: parsedLat as number, lng: parsedLng as number }
      : geo.status === 'success'
        ? { lat: geo.position.lat, lng: geo.position.lng }
        : null;
    if (!coords) {
      toast({
        title: 'Localização em falta',
        description: 'Indica uma localização (latitude/longitude) ou usa a localização atual.',
        variant: 'destructive',
      });
      return;
    }

    setIsSubmitting(true);
    await new Promise(resolve => setTimeout(resolve, 1500));

    addOccurrence({
      title: formData.title,
      description: formData.description,
      category: formData.category as OccurrenceCategory,
      status: 'pendente',
      location: formData.location as OccurrenceLocation,
      address: formData.address || 'Localização atual',
      coordinates: coords,
      images: formData.images,
      userId: user?.id || '1',
    });

    setIsSubmitting(false);
    
    toast({
      title: 'Reporte enviado!',
      description: 'A tua ocorrência foi registada com sucesso.',
    });
    try {
      if (user) {
        const my = useOccurrencesStore.getState().getOccurrencesByUser(user.id);
        const totalReports = my.length;
        const lighting = my.filter(o => o.category === 'iluminacao').length;
        const trash = my.filter(o => o.category === 'lixo').length;

        const defFirst = ACHIEVEMENTS.find(a => a.id === 'first_report');
        if (defFirst && totalReports >= 1) unlockBadge(toBadge(defFirst, new Date()));

        const defTen = ACHIEVEMENTS.find(a => a.id === 'ten_reports');
        if (defTen && totalReports >= 10) unlockBadge(toBadge(defTen, new Date()));

        const defFifty = ACHIEVEMENTS.find(a => a.id === 'fifty_reports');
        if (defFifty && totalReports >= 50) unlockBadge(toBadge(defFifty, new Date()));

        const defLighting = ACHIEVEMENTS.find(a => a.id === 'five_lighting');
        if (defLighting && lighting >= 5) unlockBadge(toBadge(defLighting, new Date()));

        const defTrash = ACHIEVEMENTS.find(a => a.id === 'five_trash');
        if (defTrash && trash >= 5) unlockBadge(toBadge(defTrash, new Date()));
      }
    } catch {
    }

    navigate('/list');
  };

  return (
    <AppLayout title="Reportar Problema" showBack showLogo={false} showNav={false}>
      <div className="p-4 space-y-6">
        
        <div className="flex items-center gap-2">
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              className={`flex-1 h-1 rounded-full transition-colors ${
                s <= step ? 'bg-primary' : 'bg-muted'
              }`}
            />
          ))}
        </div>

        
        {step === 1 && (
          <div className="space-y-4 animate-fade-in">
            <h2 className="text-lg font-semibold text-foreground">
              Qual é o tipo de problema?
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {categories.map((category) => (
                <Card
                  key={category}
                  className={`cursor-pointer transition-all hover:border-primary ${
                    formData.category === category ? 'border-primary bg-primary/10' : ''
                  }`}
                  onClick={() => handleCategorySelect(category)}
                >
                  <CardContent className="p-4 text-center">
                    <span className="font-medium text-foreground">
                      {categoryLabels[category]}
                    </span>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        
        {step === 2 && (
          <div className="space-y-4 animate-fade-in">
            <h2 className="text-lg font-semibold text-foreground">
              Onde está o problema?
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {locations.map((location) => (
                <Card
                  key={location}
                  className={`cursor-pointer transition-all hover:border-primary ${
                    formData.location === location ? 'border-primary bg-primary/10' : ''
                  }`}
                  onClick={() => handleLocationSelect(location)}
                >
                  <CardContent className="p-4 text-center">
                    <span className="font-medium text-foreground">
                      {locationLabels[location]}
                    </span>
                  </CardContent>
                </Card>
              ))}
            </div>
            
            <Button 
              variant="outline" 
              onClick={() => setStep(1)}
              className="w-full"
            >
              Voltar
            </Button>
          </div>
        )}

        
        {step === 3 && (
          <div className="space-y-4 animate-fade-in">
            <h2 className="text-lg font-semibold text-foreground">
              Detalhes do problema
            </h2>

            
            <div className="space-y-2">
              <Label>Fotografias</Label>
              <div className="flex gap-3 overflow-x-auto pb-2">
                {formData.images.map((img, index) => (
                  <div key={index} className="w-20 h-20 rounded-lg overflow-hidden flex-shrink-0">
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </div>
                ))}
                <input
                  ref={imageInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={handleImageFilesSelected}
                />
                <button
                  type="button"
                  onClick={handleImageUploadClick}
                  className="w-20 h-20 rounded-lg border-2 border-dashed border-muted-foreground/50 flex items-center justify-center flex-shrink-0 hover:border-primary transition-colors"
                >
                  <Camera className="h-6 w-6 text-muted-foreground" />
                </button>
              </div>
              <p className="text-xs text-muted-foreground">Opcional. Máximo 4 fotos (até 2MB cada).</p>
            </div>

            
            <div className="space-y-2">
              <Label htmlFor="title">Título *</Label>
              <Input
                id="title"
                placeholder="Ex: Buraco na estrada"
                value={formData.title}
                onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                className="bg-input"
              />
            </div>

            
            <div className="space-y-2">
              <Label htmlFor="description">Descrição *</Label>
              <Textarea
                id="description"
                placeholder="Descreve o problema em detalhe..."
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                className="bg-input min-h-[100px]"
              />
            </div>

            
            <div className="space-y-2">
              <Label htmlFor="address">Morada (opcional)</Label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="address"
                  placeholder="Ou usa a localização atual"
                  value={formData.address}
                  onChange={(e) => setFormData(prev => ({ ...prev, address: e.target.value }))}
                  className="pl-10 bg-input"
                />
              </div>
            </div>

            
            <div className="space-y-2">
              <Label>Localização (latitude/longitude)</Label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input
                  inputMode="decimal"
                  placeholder="Latitude (ex: 41.352500)"
                  value={formData.lat}
                  onChange={(e) => setFormData(prev => ({ ...prev, lat: e.target.value }))}
                  className="bg-input"
                />
                <Input
                  inputMode="decimal"
                  placeholder="Longitude (ex: -8.743000)"
                  value={formData.lng}
                  onChange={(e) => setFormData(prev => ({ ...prev, lng: e.target.value }))}
                  className="bg-input"
                />
              </div>
              <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={handleUseCurrentLocation}
              >
                <Crosshair className="mr-2 h-4 w-4" />
                Usar localização atual
              </Button>
              <p className="text-xs text-muted-foreground">
                Dica: se não souberes as coordenadas, podes usar “Usar localização atual”.
              </p>
            </div>

            
            <div className="flex gap-2">
              <span className="px-3 py-1 rounded-full bg-secondary text-sm">
                {categoryLabels[formData.category as OccurrenceCategory]}
              </span>
              <span className="px-3 py-1 rounded-full bg-secondary text-sm">
                {locationLabels[formData.location as OccurrenceLocation]}
              </span>
            </div>

            
            <div className="flex gap-3 pt-4">
              <Button 
                variant="outline" 
                onClick={() => setStep(2)}
                className="flex-1"
              >
                Voltar
              </Button>
              <Button 
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="flex-1"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    A enviar...
                  </>
                ) : (
                  <>
                    <Check className="mr-2 h-4 w-4" />
                    Enviar
                  </>
                )}
              </Button>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
