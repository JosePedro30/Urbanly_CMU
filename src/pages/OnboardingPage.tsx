import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ChevronRight, MapPin, Bell, Eye } from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';

const slides = [
  {
    id: 1,
    icon: MapPin,
    title: 'Reporta o que encontras',
    description: 'Encontraste um problema na tua cidade? Reporta-o facilmente com apenas alguns cliques.',
    color: 'bg-primary',
  },
  {
    id: 2,
    icon: Eye,
    title: 'Vê o que acontece',
    description: 'Acompanha as ocorrências reportadas na tua zona e vê o progresso da sua resolução.',
    color: 'bg-info',
  },
  {
    id: 3,
    icon: Bell,
    title: 'Uma cidade melhor',
    description: 'Junta-te à comunidade e ajuda a construir uma cidade mais limpa, segura e funcional.',
    color: 'bg-success',
  },
];

export default function OnboardingPage() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const navigate = useNavigate();
  const { completeOnboarding } = useAuthStore();

  const handleNext = () => {
    if (currentSlide < slides.length - 1) {
      setCurrentSlide(currentSlide + 1);
    } else {
      completeOnboarding();
      navigate('/login');
    }
  };

  const handleSkip = () => {
    completeOnboarding();
    navigate('/login');
  };

  const slide = slides[currentSlide];
  const Icon = slide.icon;

  return (
  <div className="min-h-screen bg-background flex flex-col w-full max-w-md sm:max-w-lg mx-auto px-4">
      
  <div className="flex justify-end pt-4">
        <Button 
          variant="ghost" 
          onClick={handleSkip}
          className="text-muted-foreground"
        >
          Saltar
        </Button>
      </div>

      
  <div className="flex-1 flex flex-col items-center justify-center px-2 text-center">
        
        <div className={`w-32 h-32 rounded-full ${slide.color} flex items-center justify-center mb-8 animate-scale-in`}>
          <Icon className="w-16 h-16 text-primary-foreground" />
        </div>

        
        <h1 className="text-2xl font-bold text-foreground mb-4 animate-fade-in">
          {slide.title}
        </h1>

        
        <p className="text-muted-foreground text-lg leading-relaxed animate-fade-in">
          {slide.description}
        </p>
      </div>

      
  <div className="pb-10 pt-6">
        
        <div className="flex justify-center gap-2 mb-8">
          {slides.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentSlide(index)}
              className={`w-2 h-2 rounded-full transition-all ${
                index === currentSlide 
                  ? 'w-8 bg-primary' 
                  : 'bg-muted'
              }`}
            />
          ))}
        </div>

        
        <Button 
          onClick={handleNext}
          className="w-full h-12 text-lg font-semibold"
          size="lg"
        >
          {currentSlide === slides.length - 1 ? 'Começar' : 'Seguinte'}
          <ChevronRight className="ml-2 h-5 w-5" />
        </Button>
      </div>
    </div>
  );
}
