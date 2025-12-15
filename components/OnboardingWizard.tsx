import React, { useState } from 'react';
import { Button } from './ui/Button';
import { Card } from './ui/Card';
import { AgentConfig, AgentLanguage } from '../types';
import { generateAgentPersona } from '../services/geminiService';
import { User, Phone, Calendar, PlayCircle, CheckCircle, Wand2 } from 'lucide-react';

interface WizardProps {
  onComplete: (config: AgentConfig) => void;
}

const steps = [
  { id: 1, name: 'Business & Persona', icon: User },
  { id: 2, name: 'Telefonnummer', icon: Phone },
  { id: 3, name: 'Kalender', icon: Calendar },
  { id: 4, name: 'Test Call', icon: PlayCircle },
];

export const OnboardingWizard: React.FC<WizardProps> = ({ onComplete }) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [config, setConfig] = useState<AgentConfig>({
    name: 'Anna',
    businessName: '',
    industry: 'Coiffeur',
    language: AgentLanguage.SWISS_GERMAN,
    personaDescription: '',
  });

  const handleNext = () => {
    if (currentStep < steps.length + 1) { // +1 for summary
      setCurrentStep(prev => prev + 1);
    } else {
      onComplete(config);
    }
  };

  const handleGeneratePersona = async () => {
    if (!config.businessName) return;
    setIsLoading(true);
    const desc = await generateAgentPersona(config.businessName, config.industry, config.language);
    setConfig(prev => ({ ...prev, personaDescription: desc }));
    setIsLoading(false);
  };

  const renderStep1 = () => (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Wie soll Ihr Agent heissen?</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Name des Agents</label>
          <input 
            type="text" 
            className="w-full p-2 border border-slate-300 rounded-md"
            value={config.name}
            onChange={(e) => setConfig({...config, name: e.target.value})}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Geschäftsname</label>
          <input 
            type="text" 
            className="w-full p-2 border border-slate-300 rounded-md"
            value={config.businessName}
            onChange={(e) => setConfig({...config, businessName: e.target.value})}
            placeholder="z.B. Salon Müller"
          />
        </div>
        <div>
           <label className="block text-sm font-medium text-slate-700 mb-1">Branche</label>
           <select 
             className="w-full p-2 border border-slate-300 rounded-md"
             value={config.industry}
             onChange={(e) => setConfig({...config, industry: e.target.value})}
           >
             <option value="Coiffeur">Coiffeur / Salon</option>
             <option value="Restaurant">Restaurant</option>
             <option value="Garage">Garage / KFZ</option>
             <option value="Physio">Physiotherapie</option>
           </select>
        </div>
        <div>
           <label className="block text-sm font-medium text-slate-700 mb-1">Sprache</label>
           <select 
             className="w-full p-2 border border-slate-300 rounded-md"
             value={config.language}
             onChange={(e) => setConfig({...config, language: e.target.value as AgentLanguage})}
           >
             {Object.values(AgentLanguage).map(l => (
               <option key={l} value={l}>{l}</option>
             ))}
           </select>
        </div>
      </div>

      <div>
        <div className="flex justify-between items-center mb-1">
          <label className="block text-sm font-medium text-slate-700">Persona Instruktion</label>
          <button 
            onClick={handleGeneratePersona}
            disabled={!config.businessName || isLoading}
            className="text-xs flex items-center gap-1 text-swiss-red font-medium hover:underline disabled:opacity-50"
          >
            <Wand2 className="w-3 h-3" />
            Mit AI generieren
          </button>
        </div>
        <textarea 
          className="w-full p-2 border border-slate-300 rounded-md h-24 text-sm"
          value={config.personaDescription}
          onChange={(e) => setConfig({...config, personaDescription: e.target.value})}
          placeholder="Beschreiben Sie, wie der Agent sich verhalten soll..."
        />
        {isLoading && <p className="text-xs text-slate-500 mt-1 animate-pulse">Gemini generiert Persona...</p>}
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div className="space-y-6 text-center py-8">
      <div className="bg-blue-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
        <Phone className="w-8 h-8 text-blue-600" />
      </div>
      <h2 className="text-2xl font-bold">Telefonnummer einrichten</h2>
      <p className="text-slate-600 max-w-md mx-auto">
        Wählen Sie eine neue Schweizer Nummer (+41) oder leiten Sie Ihre bestehende Nummer um.
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-lg mx-auto mt-6">
        <div className="border border-swiss-red bg-red-50 p-4 rounded-lg cursor-pointer ring-2 ring-swiss-red">
          <h4 className="font-bold text-slate-900">Neue Nummer</h4>
          <p className="text-sm text-slate-600">+41 44 123 45 67</p>
          <span className="text-xs text-swiss-red font-medium mt-2 block">Ausgewählt</span>
        </div>
        <div className="border border-slate-200 p-4 rounded-lg opacity-60 cursor-not-allowed">
          <h4 className="font-bold text-slate-900">Portierung</h4>
          <p className="text-sm text-slate-600">Vorhandene nutzen</p>
          <span className="text-xs text-slate-400 font-medium mt-2 block">Demnächst</span>
        </div>
      </div>
    </div>
  );

  const renderStep3 = () => (
    <div className="space-y-6 text-center py-8">
      <div className="bg-green-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
        <Calendar className="w-8 h-8 text-green-600" />
      </div>
      <h2 className="text-2xl font-bold">Kalender verbinden</h2>
      <p className="text-slate-600 max-w-md mx-auto">
        Verbinden Sie Google Calendar, damit der Agent freie Termine finden und buchen kann.
      </p>
      <Button variant="outline" className="mt-4 gap-2">
        <img src="https://upload.wikimedia.org/wikipedia/commons/a/a5/Google_Calendar_icon_%282020%29.svg" alt="GCal" className="w-5 h-5" />
        Google Calendar verbinden
      </Button>
    </div>
  );

  const renderStep4 = () => (
    <div className="space-y-6 text-center py-8">
      <div className="bg-purple-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
        <PlayCircle className="w-8 h-8 text-purple-600" />
      </div>
      <h2 className="text-2xl font-bold">Testen Sie {config.name}</h2>
      <p className="text-slate-600 max-w-md mx-auto">
        Rufen Sie die Testnummer an, um zu hören, wie {config.name} auf Ihre Anfragen reagiert.
      </p>
      <div className="bg-slate-100 p-4 rounded-lg inline-block text-xl font-mono font-bold tracking-wider text-slate-800">
        +41 44 999 88 77
      </div>
      <p className="text-xs text-slate-500">Pin: 1234</p>
    </div>
  );

  const renderSummary = () => (
    <div className="space-y-6 text-center py-8">
      <div className="bg-swiss-red w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 text-white shadow-lg">
        <CheckCircle className="w-10 h-10" />
      </div>
      <h2 className="text-3xl font-bold">Alles bereit!</h2>
      <p className="text-slate-600 max-w-md mx-auto mb-8">
        {config.businessName} ist nun eingerichtet. Ihr Agent {config.name} wartet auf den ersten echten Anruf.
      </p>
      
      <div className="bg-white border border-slate-200 rounded-lg p-6 max-w-md mx-auto text-left space-y-3 mb-8">
        <div className="flex justify-between border-b border-slate-100 pb-2">
          <span className="text-slate-500">Agent Name</span>
          <span className="font-medium">{config.name}</span>
        </div>
        <div className="flex justify-between border-b border-slate-100 pb-2">
          <span className="text-slate-500">Nummer</span>
          <span className="font-medium">+41 44 123 45 67</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-500">Sprache</span>
          <span className="font-medium">{config.language}</span>
        </div>
      </div>

      <Button size="lg" onClick={() => onComplete(config)} className="w-full max-w-xs">
        Zum Dashboard
      </Button>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
      {/* Step Indicators */}
      {currentStep <= steps.length && (
        <div className="flex items-center gap-4 mb-8">
          {steps.map((s) => (
            <div key={s.id} className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-colors ${
                currentStep >= s.id ? 'bg-swiss-red text-white' : 'bg-white border border-slate-300 text-slate-400'
              }`}>
                {s.id}
              </div>
              <span className={`text-sm font-medium hidden md:block ${currentStep >= s.id ? 'text-slate-900' : 'text-slate-400'}`}>
                {s.name}
              </span>
              {s.id !== steps.length && <div className="w-8 h-px bg-slate-300 hidden md:block" />}
            </div>
          ))}
        </div>
      )}

      <Card className="w-full max-w-2xl min-h-[400px]">
        {currentStep === 1 && renderStep1()}
        {currentStep === 2 && renderStep2()}
        {currentStep === 3 && renderStep3()}
        {currentStep === 4 && renderStep4()}
        {currentStep === 5 && renderSummary()}

        {currentStep <= steps.length && (
          <div className="mt-8 flex justify-between pt-6 border-t border-slate-100">
            <Button 
              variant="ghost" 
              onClick={() => setCurrentStep(prev => Math.max(1, prev - 1))}
              disabled={currentStep === 1}
            >
              Zurück
            </Button>
            <Button onClick={handleNext} disabled={currentStep === 1 && !config.businessName}>
              {currentStep === steps.length ? 'Abschliessen' : 'Weiter'}
            </Button>
          </div>
        )}
      </Card>
    </div>
  );
};