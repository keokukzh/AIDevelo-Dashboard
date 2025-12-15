import React from 'react';
import { Button } from './ui/Button';
import { Phone, Calendar, BarChart3, Globe, ShieldCheck, Check } from 'lucide-react';

interface LandingPageProps {
  onStart: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onStart }) => {
  return (
    <div className="min-h-screen flex flex-col font-sans">
      {/* Navbar */}
      <nav className="border-b border-slate-200 bg-white/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-swiss-red w-8 h-8 rounded flex items-center justify-center text-white font-bold text-lg">+</div>
            <span className="text-xl font-bold tracking-tight">AIDevelo.ai</span>
          </div>
          <div className="hidden md:flex items-center gap-6">
            <a href="#features" className="text-sm font-medium text-slate-600 hover:text-swiss-red">Features</a>
            <a href="#pricing" className="text-sm font-medium text-slate-600 hover:text-swiss-red">Preise</a>
            <Button variant="secondary" size="sm" onClick={onStart}>Login</Button>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-24 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-50 text-swiss-red text-sm font-medium mb-6">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-swiss-red"></span>
          </span>
          Jetzt live in der ganzen Schweiz
        </div>
        <h1 className="text-4xl md:text-6xl font-bold text-slate-900 tracking-tight mb-6">
          Der 24/7 AI Telefonassistent <br/>für <span className="text-swiss-red">Schweizer KMU</span>.
        </h1>
        <p className="text-xl text-slate-600 max-w-2xl mx-auto mb-10 leading-relaxed">
          Verpassen Sie keine Anrufe mehr. Unser AI Agent nimmt ab, vereinbart Termine und integriert sich nahtlos in Ihren Kalender – auf Schwiizerdütsch & Hochdeutsch.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Button size="lg" onClick={onStart} className="w-full sm:w-auto">
            Jetzt kostenlos starten
          </Button>
          <Button variant="outline" size="lg" className="w-full sm:w-auto">
            Demo Anruf anhören
          </Button>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-20 bg-slate-50 border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-200">
              <div className="w-12 h-12 bg-red-50 rounded-lg flex items-center justify-center mb-6">
                <Globe className="text-swiss-red w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold mb-3">Schweizer Präzision</h3>
              <p className="text-slate-600">Versteht und spricht Dialekt oder Hochdeutsch. Lokalisiert für Schweizer Bedürfnisse.</p>
            </div>
            <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-200">
              <div className="w-12 h-12 bg-red-50 rounded-lg flex items-center justify-center mb-6">
                <Calendar className="text-swiss-red w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold mb-3">Smarte Buchungen</h3>
              <p className="text-slate-600">Direkte Integration in Google Calendar oder Ihr CRM. Kein Doppelbuchen mehr.</p>
            </div>
            <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-200">
              <div className="w-12 h-12 bg-red-50 rounded-lg flex items-center justify-center mb-6">
                <Phone className="text-swiss-red w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold mb-3">Eigene Nummer</h3>
              <p className="text-slate-600">Nutzen Sie eine CH-Nummer von uns oder portieren Sie Ihre bestehende Festnetznummer.</p>
            </div>
          </div>
        </div>
      </section>

       {/* Pricing */}
      <section id="pricing" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center mb-12">Einfache Preisgestaltung</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            
            {/* Basic */}
            <div className="border border-slate-200 rounded-xl p-8 hover:shadow-lg transition-shadow">
              <h3 className="text-lg font-medium text-slate-500">Starter</h3>
              <div className="mt-4 flex items-baseline">
                <span className="text-4xl font-bold tracking-tight text-slate-900">CHF 49</span>
                <span className="ml-1 text-xl font-semibold text-slate-500">/mtl.</span>
              </div>
              <ul className="mt-6 space-y-4">
                <li className="flex gap-3"><Check className="w-5 h-5 text-green-500" /> 1 AI Agent</li>
                <li className="flex gap-3"><Check className="w-5 h-5 text-green-500" /> 100 Min. inkl.</li>
                <li className="flex gap-3"><Check className="w-5 h-5 text-green-500" /> Kalender Sync</li>
              </ul>
              <Button variant="outline" className="w-full mt-8" onClick={onStart}>Wählen</Button>
            </div>

            {/* Pro - Highlighted */}
            <div className="border-2 border-swiss-red rounded-xl p-8 shadow-xl relative">
              <div className="absolute top-0 right-0 -mt-3 mr-3 px-3 py-1 bg-swiss-red text-white text-xs font-bold rounded-full uppercase">
                Bestseller
              </div>
              <h3 className="text-lg font-medium text-swiss-red">Business</h3>
              <div className="mt-4 flex items-baseline">
                <span className="text-4xl font-bold tracking-tight text-slate-900">CHF 99</span>
                <span className="ml-1 text-xl font-semibold text-slate-500">/mtl.</span>
              </div>
              <ul className="mt-6 space-y-4">
                <li className="flex gap-3"><Check className="w-5 h-5 text-swiss-red" /> Alles in Starter</li>
                <li className="flex gap-3"><Check className="w-5 h-5 text-swiss-red" /> 500 Min. inkl.</li>
                <li className="flex gap-3"><Check className="w-5 h-5 text-swiss-red" /> Custom Knowledge Base</li>
                <li className="flex gap-3"><Check className="w-5 h-5 text-swiss-red" /> Analytics Dashboard</li>
              </ul>
              <Button variant="primary" className="w-full mt-8" onClick={onStart}>Jetzt starten</Button>
            </div>

             {/* Enterprise */}
             <div className="border border-slate-200 rounded-xl p-8 hover:shadow-lg transition-shadow">
              <h3 className="text-lg font-medium text-slate-500">Enterprise</h3>
              <div className="mt-4 flex items-baseline">
                <span className="text-4xl font-bold tracking-tight text-slate-900">Custom</span>
              </div>
              <ul className="mt-6 space-y-4">
                <li className="flex gap-3"><Check className="w-5 h-5 text-slate-400" /> Unlimitiert Agents</li>
                <li className="flex gap-3"><Check className="w-5 h-5 text-slate-400" /> Voice Cloning</li>
                <li className="flex gap-3"><Check className="w-5 h-5 text-slate-400" /> White Label</li>
              </ul>
              <Button variant="outline" className="w-full mt-8" onClick={onStart}>Kontaktieren</Button>
            </div>

          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-12 px-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center">
          <div className="flex items-center gap-2 mb-4 md:mb-0">
            <div className="bg-swiss-red w-6 h-6 rounded flex items-center justify-center text-white font-bold text-xs">+</div>
            <span className="text-white font-bold">AIDevelo.ai</span>
          </div>
          <div className="text-sm">
            &copy; 2024 AIDevelo Switzerland AG. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
};