import { Scene } from './components/3d/Scene';
import { IntroOverlay } from './components/ui/IntroOverlay';
import { TourSelector } from './components/ui/TourSelector';
import { TourPanel } from './components/ui/TourPanel';
import { LanguageToggle } from './components/ui/LanguageToggle';
import { HelpHint } from './components/ui/HelpHint';
import './App.css';

function App() {
  return (
    <div className="app">
      {/* 3D Scene */}
      <Scene />
      
      {/* UI Overlays */}
      <IntroOverlay />
      <TourSelector />
      <TourPanel />
      <LanguageToggle />
      <HelpHint />
    </div>
  );
}

export default App;
