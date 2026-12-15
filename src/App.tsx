import { useCallback, useEffect, useRef, useState } from 'react';
import { soundscape } from './audio/coffeeAudio';
import { CoffeeJourney } from './screens/CoffeeJourney';
import { CoffeeQuiz } from './screens/CoffeeQuiz';
import { MainMenu } from './screens/MainMenu';
import { PalestineToIreland } from './screens/PalestineToIreland';
import { LanguageProvider } from './state/LanguageContext';

type RouteName = 'menu' | 'journey' | 'quiz' | 'adventure';

export function App() {
  return (
    <LanguageProvider>
      <AppRouter />
    </LanguageProvider>
  );
}

function AppRouter() {
  const [route, setRoute] = useState<RouteName>('menu');
  const [sessionId, setSessionId] = useState(1);
  const [isRouting, setIsRouting] = useState(false);
  const [routingProgress, setRoutingProgress] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  // Unlock Web Audio on first user interaction anywhere in the app
  useEffect(() => {
    const unlock = () => {
      soundscape.unlock();
    };
    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, []);

  const notifyPlayer = useCallback((message: string) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast(message);
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 2600);
  }, []);

  const navigate = useCallback((target: RouteName) => {
    if (isRouting) return;
    setIsRouting(true);
    setRoutingProgress(0);
    window.setTimeout(() => setRoutingProgress(1), 20);
    window.setTimeout(() => {
      soundscape.stopLoop();
      setRoute(target);
      setSessionId((id) => id + 1);
      setIsRouting(false);
      setRoutingProgress(0);
    }, 260);
  }, [isRouting]);

  if (route === 'journey') {
    return (
      <CoffeeJourney
        key={`journey-${sessionId}`}
        onGoHome={() => navigate('menu')}
        onReplay={() => navigate('journey')}
        toast={toast}
        onNotice={notifyPlayer}
        isRouting={isRouting}
        routingProgress={routingProgress}
      />
    );
  }

  if (route === 'quiz') {
    return (
      <CoffeeQuiz
        key={`quiz-${sessionId}`}
        onGoHome={() => navigate('menu')}
        onReplay={() => navigate('quiz')}
        toast={toast}
        onNotice={notifyPlayer}
        isRouting={isRouting}
        routingProgress={routingProgress}
      />
    );
  }

  if (route === 'adventure') {
    return (
      <PalestineToIreland
        key={`adventure-${sessionId}`}
        onGoHome={() => navigate('menu')}
        onReplay={() => navigate('adventure')}
        toast={toast}
        isRouting={isRouting}
        routingProgress={routingProgress}
      />
    );
  }

  return (
    <MainMenu
      onStartJourney={() => navigate('journey')}
      onStartQuiz={() => navigate('quiz')}
      onStartAdventure={() => navigate('adventure')}
      toast={toast}
      isRouting={isRouting}
      routingProgress={routingProgress}
    />
  );
}
export default App;
