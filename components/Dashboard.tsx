import React, { useState, useRef } from 'react';
import { Card } from './ui/Card';
import { Button } from './ui/Button';
import { AgentConfig, CallLog, AgentLanguage } from '../types';
import { 
  LayoutDashboard, Phone, Calendar, Settings, Activity, Mic, 
  MoreHorizontal, Clock, CheckCircle2, XCircle, Play, Globe,
  Bell, Search, ArrowUpRight, ArrowDownRight, Users, PhoneMissed,
  RefreshCw, Link as LinkIcon, Sparkles, User, Plus,
  ChevronLeft, ChevronRight, X, FileText, UploadCloud,
  Save, Wand2, PlayCircle, PauseCircle, Loader2
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface DashboardProps {
  agentConfig: AgentConfig;
  onSettingsClick: () => void;
}

type DashboardView = 'overview' | 'calendar' | 'calls' | 'contacts' | 'setup';
type CalendarViewMode = 'day' | 'week' | 'month';

// Mock Data for Professional Look
const chartData = [
  { name: '00:00', calls: 0 },
  { name: '04:00', calls: 0 },
  { name: '08:00', calls: 12 },
  { name: '10:00', calls: 28 },
  { name: '12:00', calls: 18 },
  { name: '14:00', calls: 35 },
  { name: '16:00', calls: 22 },
  { name: '18:00', calls: 10 },
  { name: '20:00', calls: 4 },
  { name: '23:59', calls: 1 },
];

const recentLogs: CallLog[] = [
  { id: '1', caller: '+41 79 444 55 66', duration: '3m 12s', status: 'completed', sentiment: 'positive', timestamp: '14:32', summary: 'Terminverschiebung Dentalhygiene auf Di, 15:00.' },
  { id: '2', caller: '+41 44 202 33 11', duration: '0m 00s', status: 'missed', sentiment: 'neutral', timestamp: '14:15', summary: 'Anrufer hat vor Begrüssung aufgelegt.' },
  { id: '3', caller: '+41 76 333 99 88', duration: '1m 45s', status: 'completed', sentiment: 'neutral', timestamp: '13:55', summary: 'Frage nach Parkplätzen & Anreise.' },
  { id: '4', caller: '+41 78 111 22 33', duration: '5m 20s', status: 'completed', sentiment: 'negative', timestamp: '11:20', summary: 'Beschwerde über Rechnungsposten.' },
  { id: '5', caller: '+41 43 999 00 00', duration: '2m 10s', status: 'completed', sentiment: 'positive', timestamp: '09:45', summary: 'Neupatienten-Anfrage, Termin für Konsultation.' },
];

// Robust Date Helpers (Local Time)
const toDateString = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const getTodayString = () => toDateString(new Date());

const getFutureDateString = (daysToAdd: number) => {
  const d = new Date();
  d.setDate(d.getDate() + daysToAdd);
  return toDateString(d);
};

interface Appointment {
  id: number;
  date: string; // YYYY-MM-DD
  time: string;
  durationMin: number;
  patient: string;
  service: string;
  type: 'ai' | 'manual';
  status: 'confirmed' | 'pending';
  notes?: string;
}

const initialAppointments: Appointment[] = [
  // Today
  { id: 1, date: getTodayString(), time: '08:00', durationMin: 45, patient: 'Lara Meier', service: 'Dentalhygiene', type: 'manual', status: 'confirmed', notes: 'Privat versichert' },
  { id: 2, date: getTodayString(), time: '09:00', durationMin: 30, patient: 'Thomas Weber', service: 'Kontrolle', type: 'ai', status: 'confirmed' },
  { id: 3, date: getTodayString(), time: '10:15', durationMin: 60, patient: 'Sarah Schmid', service: 'Bleaching', type: 'ai', status: 'confirmed', notes: 'Neukundin' },
  { id: 4, date: getTodayString(), time: '13:00', durationMin: 45, patient: 'Michael Kuster', service: 'Dentalhygiene', type: 'manual', status: 'confirmed' },
  { id: 5, date: getTodayString(), time: '14:30', durationMin: 30, patient: 'Elena Rossi', service: 'Notfall (Schmerz)', type: 'ai', status: 'confirmed' },
  { id: 6, date: getTodayString(), time: '16:00', durationMin: 30, patient: 'Kevin Müller', service: 'Kontrolle', type: 'manual', status: 'pending' },
  // Tomorrow
  { id: 7, date: getFutureDateString(1), time: '09:30', durationMin: 45, patient: 'Hans Gerber', service: 'Dentalhygiene', type: 'ai', status: 'confirmed' },
  { id: 8, date: getFutureDateString(1), time: '11:00', durationMin: 30, patient: 'Maria Bernasconi', service: 'Kontrolle', type: 'manual', status: 'confirmed' },
  // +3 Days
  { id: 9, date: getFutureDateString(3), time: '14:00', durationMin: 60, patient: 'Peter Roth', service: 'Bleaching', type: 'ai', status: 'pending' },
];

export const Dashboard: React.FC<DashboardProps> = ({ agentConfig, onSettingsClick }) => {
  const [currentView, setCurrentView] = useState<DashboardView>('overview');
  const [calendarConnected, setCalendarConnected] = useState(true);
  const [calendarViewMode, setCalendarViewMode] = useState<CalendarViewMode>('day');
  
  // Appointment State
  const [appointments, setAppointments] = useState<Appointment[]>(initialAppointments);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newApptData, setNewApptData] = useState({
    date: getTodayString(),
    time: '09:00',
    patient: '',
    service: 'Kontrolle',
    duration: 30
  });

  // Agent Setup State
  const [setupConfig, setSetupConfig] = useState<AgentConfig>(agentConfig);
  const [activeVoice, setActiveVoice] = useState<string | null>('sarah');
  const [playingVoiceId, setPlayingVoiceId] = useState<string | null>(null);
  const [testMessage, setTestMessage] = useState('');
  const [chatHistory, setChatHistory] = useState<{role: 'user' | 'agent', text: string}[]>([
    {role: 'agent', text: `Grüezi! Ich bin ${agentConfig.name}, die Assistentin von ${agentConfig.businessName}. Wie kann ich Ihnen helfen?`}
  ]);

  const voices = [
    { id: 'sarah', name: 'Sarah (Swiss German)', gender: 'Female', premium: false },
    { id: 'lukas', name: 'Lukas (Swiss German)', gender: 'Male', premium: false },
    { id: 'sophie', name: 'Sophie (High German)', gender: 'Female', premium: true },
    { id: 'noah', name: 'Noah (English)', gender: 'Male', premium: true },
  ];

  const handleSlotClick = (date: string, time: string = '09:00') => {
    setNewApptData({
      date,
      time,
      patient: '',
      service: 'Kontrolle',
      duration: 30
    });
    setIsModalOpen(true);
  };

  const handleSaveAppointment = () => {
    if (!newApptData.patient) return; 
    const newAppt: Appointment = {
      id: Date.now(),
      date: newApptData.date,
      time: newApptData.time,
      durationMin: newApptData.duration,
      patient: newApptData.patient,
      service: newApptData.service,
      type: 'manual',
      status: 'confirmed'
    };
    setAppointments([...appointments, newAppt]);
    setIsModalOpen(false);
  };

  const handleSendMessage = () => {
    if (!testMessage.trim()) return;
    const newHistory = [...chatHistory, {role: 'user', text: testMessage} as const];
    setChatHistory(newHistory);
    setTestMessage('');
    
    // Simulating AI Response
    setTimeout(() => {
        setChatHistory(prev => [...prev, {
            role: 'agent', 
            text: "Das habe ich verstanden. Ich schaue kurz im Kalender nach... Ja, am Dienstag um 14:00 Uhr wäre noch ein Termin für eine Dentalhygiene frei. Passt Ihnen das?"
        }]);
    }, 1000);
  };

  const handlePlayVoiceSample = (voiceId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (playingVoiceId === voiceId) {
      setPlayingVoiceId(null);
      return;
    }
    setPlayingVoiceId(voiceId);
    
    // In a real application, this would call:
    // POST https://api.elevenlabs.io/v1/text-to-speech/{voiceId}
    // with body: { "text": "Grüezi, ich bin der neue AI Agent", "model_id": "eleven_multilingual_v2" }
    // For this demo, we simulate playback delay.
    console.log(`[ElevenLabs] Playing sample for voice ${voiceId}: "Grüezi, ich bin der neue AI Agent"`);
    
    setTimeout(() => {
      setPlayingVoiceId(null);
    }, 3000);
  };

  const renderAgentSetup = () => (
    <div className="space-y-6 animate-in fade-in duration-500">
       {/* Header */}
       <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Agent Konfiguration</h1>
            <p className="text-slate-500 mt-1">Definieren Sie Persönlichkeit, Sprache und Wissen Ihres AI Agents.</p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" className="gap-2">
              <RefreshCw className="w-4 h-4" /> Zurücksetzen
            </Button>
            <Button className="gap-2 bg-emerald-600 hover:bg-emerald-700 border-emerald-600">
              <Save className="w-4 h-4" /> Änderungen speichern
            </Button>
          </div>
       </div>

       <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          
          {/* Left Column: Settings */}
          <div className="xl:col-span-2 space-y-6">
             
             {/* Identity Card */}
             <Card title="Identität & Stimme">
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1.5">Name des Agents</label>
                      <input 
                        type="text" 
                        value={setupConfig.name} 
                        onChange={(e) => setSetupConfig({...setupConfig, name: e.target.value})}
                        className="w-full p-2.5 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-swiss-red/20 focus:border-swiss-red"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1.5">Hauptsprache</label>
                      <select 
                        value={setupConfig.language}
                        onChange={(e) => setSetupConfig({...setupConfig, language: e.target.value as AgentLanguage})}
                        className="w-full p-2.5 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-swiss-red/20 focus:border-swiss-red"
                      >
                         {Object.values(AgentLanguage).map(l => (
                           <option key={l} value={l}>{l}</option>
                         ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-3">Stimme auswählen (ElevenLabs)</label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                       {voices.map(voice => (
                         <div 
                           key={voice.id} 
                           className={`relative border rounded-lg p-3 flex items-center justify-between cursor-pointer transition-all hover:shadow-sm ${
                             activeVoice === voice.id ? 'border-swiss-red bg-red-50 ring-1 ring-swiss-red' : 'border-slate-200 bg-white hover:border-slate-300'
                           }`}
                           onClick={() => setActiveVoice(voice.id)}
                         >
                            <div className="flex items-center gap-3">
                               <div className={`w-8 h-8 rounded-full flex items-center justify-center ${activeVoice === voice.id ? 'bg-white text-swiss-red' : 'bg-slate-100 text-slate-500'}`}>
                                 <User className="w-4 h-4" />
                               </div>
                               <div>
                                 <div className="text-sm font-bold text-slate-900">{voice.name}</div>
                                 <div className="text-xs text-slate-500">{voice.gender} • {voice.premium ? 'Premium' : 'Standard'}</div>
                               </div>
                            </div>
                            <button 
                              onClick={(e) => handlePlayVoiceSample(voice.id, e)}
                              className={`transition-colors ${playingVoiceId === voice.id ? 'text-swiss-red' : 'text-slate-400 hover:text-swiss-red'}`}
                              title="Stimme testen"
                            >
                               {playingVoiceId === voice.id ? (
                                 <PauseCircle className="w-6 h-6 animate-pulse" />
                               ) : (
                                 <PlayCircle className="w-6 h-6" />
                               )}
                            </button>
                         </div>
                       ))}
                    </div>
                  </div>
                </div>
             </Card>

             {/* Persona Card */}
             <Card 
                title={
                   <div className="flex justify-between items-center w-full">
                     <span>Verhalten & Instruktion</span>
                     <Button variant="ghost" size="sm" className="text-xs text-swiss-red hover:bg-red-50 gap-1 h-7">
                        <Wand2 className="w-3 h-3" /> Mit AI optimieren
                     </Button>
                   </div>
                }
             >
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">System Prompt</label>
                    <textarea 
                      value={setupConfig.personaDescription}
                      onChange={(e) => setSetupConfig({...setupConfig, personaDescription: e.target.value})}
                      className="w-full p-3 border border-slate-300 rounded-lg text-sm h-32 focus:ring-2 focus:ring-swiss-red/20 focus:border-swiss-red leading-relaxed"
                      placeholder="Beschreiben Sie hier detailliert, wie sich der Agent verhalten soll..."
                    />
                    <p className="text-xs text-slate-500 mt-1.5 flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-amber-500" />
                      Tipp: Erwähnen Sie spezifische Begrüssungsformeln oder wie mit schwierigen Kunden umgegangen werden soll.
                    </p>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                     <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                        <span className="text-xs font-semibold text-slate-500 uppercase">Tonalität</span>
                        <div className="mt-2 flex gap-2">
                           <span className="px-2 py-1 bg-white border border-slate-200 rounded text-xs font-medium shadow-sm text-slate-700">Professionell</span>
                           <span className="px-2 py-1 bg-white border border-slate-200 rounded text-xs font-medium shadow-sm text-slate-700">Freundlich</span>
                        </div>
                     </div>
                     <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                        <span className="text-xs font-semibold text-slate-500 uppercase">Geschwindigkeit</span>
                        <div className="mt-2 flex items-center gap-2">
                           <span className="text-xs text-slate-400">Langsam</span>
                           <div className="flex-1 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                              <div className="w-2/3 h-full bg-slate-400 rounded-full"></div>
                           </div>
                           <span className="text-xs text-slate-400">Schnell</span>
                        </div>
                     </div>
                  </div>
                </div>
             </Card>
             
             {/* Knowledge Base Card */}
             <Card title="Wissensdatenbank (RAG)" description="Laden Sie Dokumente hoch, damit der Agent Fragen zu Preisen oder Services beantworten kann.">
                <div className="space-y-4">
                   <div className="border-2 border-dashed border-slate-300 rounded-xl p-6 text-center hover:bg-slate-50 transition-colors cursor-pointer group">
                      <div className="w-12 h-12 bg-blue-50 text-blue-500 rounded-full flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
                        <UploadCloud className="w-6 h-6" />
                      </div>
                      <h4 className="text-sm font-semibold text-slate-900">Datei hochladen</h4>
                      <p className="text-xs text-slate-500 mt-1">PDF, TXT oder DOCX (max. 10MB)</p>
                   </div>

                   <div className="space-y-2">
                      <div className="flex items-center justify-between p-3 bg-white border border-slate-200 rounded-lg">
                         <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-red-100 text-red-600 rounded flex items-center justify-center">
                               <FileText className="w-4 h-4" />
                            </div>
                            <div>
                               <div className="text-sm font-medium text-slate-900">Preisliste_2024.pdf</div>
                               <div className="text-xs text-slate-500">145 KB • Hochgeladen vor 2 Tagen</div>
                            </div>
                         </div>
                         <Button variant="ghost" size="sm" className="text-slate-400 hover:text-red-600">
                            <X className="w-4 h-4" />
                         </Button>
                      </div>
                      <div className="flex items-center justify-between p-3 bg-white border border-slate-200 rounded-lg">
                         <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-blue-100 text-blue-600 rounded flex items-center justify-center">
                               <FileText className="w-4 h-4" />
                            </div>
                            <div>
                               <div className="text-sm font-medium text-slate-900">Praxis_Infos_Anfahrt.pdf</div>
                               <div className="text-xs text-slate-500">2.1 MB • Hochgeladen vor 1 Woche</div>
                            </div>
                         </div>
                         <Button variant="ghost" size="sm" className="text-slate-400 hover:text-red-600">
                            <X className="w-4 h-4" />
                         </Button>
                      </div>
                   </div>
                </div>
             </Card>
          </div>

          {/* Right Column: Test Playground */}
          <div className="space-y-6">
             <Card 
               title="Test Simulator" 
               className="h-full flex flex-col min-h-[600px]"
               description="Testen Sie den Agenten direkt hier im Browser."
             >
                <div className="flex flex-col h-full -m-2">
                   <div className="flex-1 bg-slate-50 rounded-lg border border-slate-200 p-4 overflow-y-auto space-y-4 mb-4">
                      {chatHistory.map((msg, idx) => (
                        <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                           <div className={`${msg.role === 'user' ? 'bg-slate-800 text-white rounded-tr-none' : 'bg-white border border-slate-200 text-slate-800 rounded-tl-none'} px-4 py-2 rounded-2xl text-sm max-w-[80%] shadow-sm`}>
                              {msg.role === 'agent' && <span className="text-[10px] text-swiss-red font-bold block mb-1">Agent {setupConfig.name}</span>}
                              {msg.text}
                           </div>
                        </div>
                      ))}
                   </div>

                   {/* Controls */}
                   <div className="border-t border-slate-200 pt-4">
                      <div className="flex gap-2 mb-3">
                         <input 
                           type="text" 
                           value={testMessage}
                           onChange={(e) => setTestMessage(e.target.value)}
                           onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                           placeholder="Nachricht schreiben..." 
                           className="flex-1 p-2 border border-slate-300 rounded-md text-sm focus:ring-2 focus:ring-slate-200 focus:border-slate-400"
                         />
                         <Button size="sm" className="bg-slate-900" onClick={handleSendMessage}>Senden</Button>
                      </div>
                      
                      <div className="flex items-center justify-between p-3 bg-slate-100 rounded-lg border border-slate-200">
                         <div className="flex items-center gap-3">
                            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                            <span className="text-xs font-semibold text-slate-600">Voice Mode Ready</span>
                         </div>
                         <Button variant="ghost" size="sm" className="bg-white border border-slate-200 shadow-sm text-swiss-red hover:bg-red-50 rounded-full w-10 h-10 p-0 flex items-center justify-center">
                            <Mic className="w-5 h-5" />
                         </Button>
                      </div>
                   </div>
                </div>
             </Card>
          </div>
       </div>
    </div>
  );

  const renderCalendarContent = () => {
    // ---------------- DAY VIEW ----------------
    if (calendarViewMode === 'day') {
      const dayAppointments = appointments.filter(a => a.date === getTodayString());
      return (
        <div className="relative mt-4 space-y-1">
          {/* Timeline Background */}
          <div className="absolute left-14 top-0 bottom-0 w-px bg-slate-100 z-0"></div>
          
          {['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00'].map((time) => {
            const appt = dayAppointments.find(a => a.time.startsWith(time.split(':')[0]));
            
            return (
              <div key={time} className="flex group min-h-[80px] relative z-10">
                <div className="w-14 text-xs font-mono text-slate-400 pt-2">{time}</div>
                <div className="flex-1 border-t border-slate-50 relative p-1">
                  {appt ? (
                    <div className={`p-3 rounded-lg border shadow-sm transition-all hover:shadow-md cursor-pointer
                      ${appt.type === 'ai' 
                        ? 'bg-red-50 border-red-100 hover:border-red-200' 
                        : 'bg-white border-slate-200 hover:border-slate-300 border-l-4 border-l-slate-400'
                      }`}>
                      <div className="flex justify-between items-start">
                        <div>
                          <span className="text-xs font-bold text-slate-700 block mb-0.5">
                            {appt.time} - {parseInt(appt.time.split(':')[0])}:{parseInt(appt.time.split(':')[1]) + appt.durationMin} ({appt.durationMin} min)
                          </span>
                          <h4 className="font-semibold text-slate-900 text-sm">{appt.patient}</h4>
                          <div className="flex items-center gap-2 mt-1">
                             <span className="text-xs text-slate-600 flex items-center gap-1">
                               <Activity className="w-3 h-3 text-slate-400" /> {appt.service}
                             </span>
                             {appt.type === 'ai' && (
                                <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[9px] font-bold bg-white text-swiss-red border border-red-100 shadow-sm">
                                  <Sparkles className="w-2.5 h-2.5" /> AI
                                </span>
                             )}
                          </div>
                        </div>
                        <div className="text-right">
                           {appt.status === 'confirmed' 
                             ? <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                             : <Clock className="w-4 h-4 text-amber-500" />
                           }
                        </div>
                      </div>
                    </div>
                  ) : (
                    // Free Slot Indicator
                    <div 
                      onClick={() => handleSlotClick(getTodayString(), time)}
                      className="h-full rounded-lg border border-dashed border-slate-200 hover:bg-slate-50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                    >
                       <span className="text-xs font-medium text-slate-400 flex items-center gap-1">
                         <Plus className="w-3 h-3" /> Termin hinzufügen
                       </span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      );
    }

    // ---------------- WEEK VIEW ----------------
    if (calendarViewMode === 'week') {
      const today = new Date();
      // Calculate Monday of current week
      const currentDay = today.getDay(); // 0=Sun, 1=Mon...
      const diffToMon = currentDay === 0 ? -6 : 1 - currentDay;
      
      const weekDates: Date[] = [];
      for(let i=0; i<5; i++) {
        const d = new Date(today);
        d.setDate(today.getDate() + diffToMon + i);
        weekDates.push(d);
      }
      
      const weekDayNames = ['Mo', 'Di', 'Mi', 'Do', 'Fr'];

      return (
        <div className="mt-4">
          <div className="grid grid-cols-5 gap-2 mb-2">
            {weekDates.map((d, i) => {
               const isToday = toDateString(d) === getTodayString();
               return (
                <div key={i} className={`text-center py-2 text-sm rounded-t-lg border-b-2 ${isToday ? 'bg-slate-50 border-swiss-red text-swiss-red font-bold' : 'text-slate-500 border-transparent'}`}>
                  <div className="text-xs uppercase opacity-70">{weekDayNames[i]}</div>
                  <div>{d.getDate()}.{d.getMonth()+1}.</div>
                </div>
               );
            })}
          </div>
          <div className="grid grid-cols-5 gap-2 min-h-[500px] bg-slate-50/30 p-2 rounded-lg border border-slate-100">
             {weekDates.map((dateObj) => {
                const dateStr = toDateString(dateObj);
                const daysAppts = appointments.filter(a => a.date === dateStr);
                
                return (
                  <div key={dateStr} className="space-y-2">
                     {daysAppts.length > 0 ? (
                       daysAppts.map(appt => (
                         <div key={appt.id} className={`p-2 rounded border text-xs shadow-sm cursor-pointer transition-all hover:scale-[1.02] ${
                           appt.type === 'ai' 
                             ? 'bg-red-50 border-red-100 text-slate-800 ring-1 ring-red-100' 
                             : 'bg-white border-slate-200 text-slate-600'
                         }`}>
                           <div className="font-bold flex justify-between items-start mb-1">
                             <span>{appt.time}</span>
                             {appt.type === 'ai' && <Sparkles className="w-3 h-3 text-swiss-red" />}
                           </div>
                           <div className="font-medium truncate leading-tight">{appt.patient}</div>
                           <div className="truncate text-slate-400 text-[10px] mt-0.5">{appt.service}</div>
                         </div>
                       ))
                     ) : null}
                     {/* Visual filler for empty slots */}
                     <div 
                       onClick={() => handleSlotClick(dateStr, '09:00')}
                       className="h-full border border-dashed border-slate-200/50 rounded flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity min-h-[50px] cursor-pointer"
                     >
                         <Plus className="w-4 h-4 text-slate-300" />
                     </div>
                  </div>
                )
             })}
          </div>
        </div>
      );
    }

    // ---------------- MONTH VIEW ----------------
    if (calendarViewMode === 'month') {
      const today = new Date();
      const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
      const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1).getDay(); // 0 Sun, 1 Mon
      // Adjust for Monday start: Mon=0, Sun=6
      const startOffset = firstDayOfMonth === 0 ? 6 : firstDayOfMonth - 1;
      
      const days = Array.from({length: daysInMonth}, (_, i) => i + 1);
      const emptyStart = Array.from({length: startOffset}, (_, i) => i);

      return (
         <div className="mt-4">
           {/* Header */}
           <div className="grid grid-cols-7 text-center mb-2">
             {['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].map(d => (
               <div key={d} className="text-xs font-semibold text-slate-400 uppercase">{d}</div>
             ))}
           </div>
           
           <div className="grid grid-cols-7 auto-rows-fr gap-px bg-slate-200 border border-slate-200 rounded-lg overflow-hidden">
             {emptyStart.map(i => <div key={`empty-${i}`} className="bg-slate-50 min-h-[100px]"></div>)}
             
             {days.map(day => {
               // Construct date string YYYY-MM-DD
               const d = new Date(today.getFullYear(), today.getMonth(), day);
               const dateString = toDateString(d);

               const isToday = dateString === getTodayString();
               const dayAppts = appointments.filter(a => a.date === dateString);

               return (
                 <div key={day} className={`bg-white min-h-[100px] p-2 relative hover:bg-slate-50 transition-colors ${isToday ? 'bg-blue-50/30' : ''}`}>
                   <span className={`text-xs font-medium w-6 h-6 flex items-center justify-center rounded-full mb-1 ${isToday ? 'bg-swiss-red text-white' : 'text-slate-500'}`}>
                     {day}
                   </span>
                   
                   <div className="space-y-1">
                     {dayAppts.slice(0, 3).map(appt => (
                       <div key={appt.id} className={`text-[10px] px-1.5 py-0.5 rounded truncate border ${
                         appt.type === 'ai' 
                           ? 'bg-red-50 border-red-100 text-red-900 font-medium' 
                           : 'bg-slate-100 border-slate-200 text-slate-600'
                       }`}>
                         {appt.time} {appt.patient}
                       </div>
                     ))}
                     {dayAppts.length > 3 && (
                       <span className="text-[9px] text-slate-400 pl-1">+ {dayAppts.length - 3} more</span>
                     )}
                   </div>
                 </div>
               );
             })}
           </div>
         </div>
      );
    }
  };

  const renderOverview = () => (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Welcome & Time Range */}
      <div className="flex flex-col md:flex-row justify-between items-end md:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Guten Tag, Dr. Müller</h1>
            <p className="text-slate-500 mt-1">Hier ist der aktuelle Status Ihres Voice Agents für heute.</p>
          </div>
          <div className="flex bg-white rounded-lg border border-slate-200 p-1">
            {['1H', '24H', '7D', '30D'].map((range, i) => (
              <button 
                key={range}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${i === 1 ? 'bg-slate-100 text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
              >
                {range}
              </button>
            ))}
          </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          label="Gesamtanrufe" 
          value="124" 
          trend="+12%" 
          trendUp={true} 
          icon={Phone}
          iconColor="text-blue-600"
          bgColor="bg-blue-50"
        />
        <StatCard 
          label="Termine gebucht" 
          value="18" 
          trend="+5%" 
          trendUp={true} 
          icon={Calendar}
          iconColor="text-green-600"
          bgColor="bg-green-50"
        />
        <StatCard 
          label="Verpasste Anrufe" 
          value="3" 
          trend="-2%" 
          trendUp={true}
          icon={PhoneMissed}
          iconColor="text-swiss-red"
          bgColor="bg-red-50"
        />
        <StatCard 
          label="Durchschn. Dauer" 
          value="2m 14s" 
          trend="+0.5%" 
          trendUp={false}
          icon={Clock}
          iconColor="text-purple-600"
          bgColor="bg-purple-50"
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        
        {/* Left Column (Calendar, Chart & Logs) */}
        <div className="xl:col-span-2 space-y-8">
          
          {/* Calendar View */}
          <Card 
              title={
                <div className="flex items-center gap-4">
                  <div className="flex bg-slate-100 rounded-md p-0.5">
                     <button 
                       onClick={() => setCalendarViewMode('day')}
                       className={`px-3 py-1 text-xs font-medium rounded transition-all ${calendarViewMode === 'day' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                     >Tag</button>
                     <button 
                       onClick={() => setCalendarViewMode('week')}
                       className={`px-3 py-1 text-xs font-medium rounded transition-all ${calendarViewMode === 'week' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                     >Woche</button>
                     <button 
                       onClick={() => setCalendarViewMode('month')}
                       className={`px-3 py-1 text-xs font-medium rounded transition-all ${calendarViewMode === 'month' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                     >Monat</button>
                  </div>
                  <span className="h-4 w-px bg-slate-300"></span>
                  <div className="flex items-center gap-2">
                     <button className="p-1 hover:bg-slate-100 rounded-full text-slate-500"><ChevronLeft className="w-4 h-4" /></button>
                     <span className="text-sm font-medium text-slate-900 min-w-[100px] text-center">
                       {calendarViewMode === 'day' && 'Heute'}
                       {calendarViewMode === 'week' && 'Diese Woche'}
                       {calendarViewMode === 'month' && new Date().toLocaleDateString('de-CH', { month: 'long', year: 'numeric' })}
                     </span>
                     <button className="p-1 hover:bg-slate-100 rounded-full text-slate-500"><ChevronRight className="w-4 h-4" /></button>
                  </div>
                </div>
              } 
              action={
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    {calendarConnected ? (
                      <div className="flex items-center gap-2 px-2 py-1 rounded-md bg-emerald-50 border border-emerald-100 text-emerald-700 text-xs font-medium">
                        <span className="relative flex h-2 w-2">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                        </span>
                        Google Calendar
                        <button 
                            onClick={(e) => { e.stopPropagation(); setCalendarConnected(false); }} 
                            className="ml-1 p-0.5 hover:bg-emerald-200 rounded text-emerald-800 transition-colors"
                            title="Verbindung trennen"
                        >
                            <XCircle className="w-3 h-3" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                         <div className="flex items-center gap-2 px-2 py-1 rounded-md bg-slate-100 border border-slate-200 text-slate-500 text-xs font-medium">
                            <div className="w-2 h-2 rounded-full bg-slate-400"></div>
                            Offline
                         </div>
                         <Button variant="ghost" size="sm" onClick={() => setCalendarConnected(true)} className="text-xs h-7 px-2 text-blue-600 hover:text-blue-700 hover:bg-blue-50">
                            Verbinden
                         </Button>
                      </div>
                    )}
                  </div>

                  <div className="w-px h-4 bg-slate-200 hidden sm:block"></div>

                  <div className="hidden sm:flex gap-2 text-[10px] font-medium text-slate-500 uppercase tracking-wider">
                    <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-swiss-red"></div> AI Booked</span>
                    <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-slate-300"></div> Manual</span>
                  </div>
                </div>
              }
            >
               {calendarConnected ? renderCalendarContent() : (
                 <div className="border-2 border-dashed border-slate-200 rounded-xl h-64 flex flex-col items-center justify-center text-center p-8 bg-slate-50/50">
                    <p className="text-slate-500 text-sm mb-4">Kalender nicht verbunden</p>
                    <Button size="sm" onClick={() => setCalendarConnected(true)}>Verbinden</Button>
                 </div>
               )}
          </Card>

          {/* Activity Chart */}
          <Card title="Anrufvolumen (Live)" className="min-h-[400px]">
            <div className="h-[320px] w-full mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorCalls" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#DA291C" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="#DA291C" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                  <XAxis 
                    dataKey="name" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{fill: '#94A3B8', fontSize: 12}} 
                    dy={10} 
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{fill: '#94A3B8', fontSize: 12}} 
                  />
                  <Tooltip 
                    contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}} 
                    itemStyle={{color: '#1e293b', fontWeight: 600}}
                    cursor={{stroke: '#CBD5E1', strokeWidth: 1, strokeDasharray: '4 4'}}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="calls" 
                    stroke="#DA291C" 
                    strokeWidth={2} 
                    fillOpacity={1} 
                    fill="url(#colorCalls)" 
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>

          {/* Recent Logs Table */}
          <Card 
            title="Letzte Anrufe" 
            action={<Button variant="ghost" size="sm" className="text-swiss-red hover:bg-red-50">Alle ansehen</Button>}
          >
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-slate-500 uppercase bg-slate-50/50 border-b border-slate-100">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 font-semibold">Anrufer</th>
                    <th className="px-4 py-3 font-semibold w-1/3">Intention & Summary</th>
                    <th className="px-4 py-3 font-semibold">Dauer</th>
                    <th className="px-4 py-3 font-semibold text-right">Zeit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {recentLogs.map(log => (
                    <tr key={log.id} className="hover:bg-slate-50 transition-colors group">
                      <td className="px-4 py-4">
                          <StatusBadge status={log.status} />
                      </td>
                      <td className="px-4 py-4">
                        <div className="font-medium text-slate-900">{log.caller}</div>
                        <div className="text-xs text-slate-400">Zürich, Schweiz</div>
                      </td>
                      <td className="px-4 py-4">
                        <p className="text-slate-700 truncate max-w-xs">{log.summary}</p>
                        <div className="flex gap-2 mt-1">
                          {log.sentiment === 'negative' && <span className="text-[10px] bg-red-100 text-red-700 px-1.5 py-0.5 rounded border border-red-200">Beschwerde</span>}
                          {log.summary.includes('Termin') && <span className="text-[10px] bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded border border-blue-200">Booking</span>}
                        </div>
                      </td>
                      <td className="px-4 py-4 text-slate-500 font-mono text-xs">{log.duration}</td>
                      <td className="px-4 py-4 text-right">
                          <span className="text-slate-500">{log.timestamp}</span>
                          <button className="ml-2 p-1 text-slate-300 hover:text-slate-600 opacity-0 group-hover:opacity-100 transition-all">
                            <MoreHorizontal className="w-4 h-4" />
                          </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>

        {/* Right Column (Agent & System) */}
        <div className="space-y-6">
          
          {/* Pro Agent Card */}
          <div className="rounded-2xl bg-slate-900 text-white p-6 shadow-xl relative overflow-hidden">
              {/* Abstract Background Shapes */}
              <div className="absolute top-0 right-0 w-64 h-64 bg-swiss-red/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>
              <div className="absolute bottom-0 left-0 w-32 h-32 bg-blue-500/10 rounded-full blur-2xl -ml-10 -mb-10 pointer-events-none"></div>

              <div className="relative z-10 flex justify-between items-start mb-6">
                <div className="flex gap-4">
                  <div className="relative">
                    <div className="w-14 h-14 rounded-full bg-slate-800 border-2 border-slate-700 flex items-center justify-center shadow-lg">
                      <Mic className="w-6 h-6 text-swiss-red" />
                    </div>
                    <div className="absolute bottom-0 right-0 w-4 h-4 bg-emerald-500 border-2 border-slate-900 rounded-full animate-pulse"></div>
                  </div>
                  <div>
                    <h3 className="font-bold text-lg">{agentConfig.name}</h3>
                    <div className="flex items-center gap-2 text-slate-400 text-xs mt-0.5">
                      <Globe className="w-3 h-3" />
                      <span>{agentConfig.language}</span>
                    </div>
                  </div>
                </div>
                <div className="flex flex-col items-end">
                  <span className="text-emerald-400 text-xs font-bold uppercase tracking-wider mb-1">Active</span>
                  <span className="text-slate-500 text-[10px] font-mono">ID: 8392-AB</span>
                </div>
              </div>

              <div className="relative z-10 bg-slate-800/50 rounded-xl p-4 border border-slate-700/50 backdrop-blur-sm mb-6">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-xs uppercase text-slate-400 font-semibold tracking-wider">Aktuelle Persona</span>
                  <Button variant="ghost" size="sm" className="h-auto p-0 text-swiss-red text-xs hover:bg-transparent hover:text-red-400">Editieren</Button>
                </div>
                <p className="text-sm text-slate-300 italic leading-relaxed">
                  "{agentConfig.personaDescription}"
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 relative z-10">
                <div className="bg-slate-800 p-3 rounded-lg border border-slate-700">
                  <div className="text-[10px] text-slate-500 uppercase mb-1">Branche</div>
                  <div className="font-medium text-sm">{agentConfig.industry}</div>
                </div>
                <div className="bg-slate-800 p-3 rounded-lg border border-slate-700">
                  <div className="text-[10px] text-slate-500 uppercase mb-1">Nummer</div>
                  <div className="font-medium text-sm font-mono">+41 44 123...</div>
                </div>
              </div>

              <div className="mt-6 pt-6 border-t border-slate-800 relative z-10">
                <Button onClick={onSettingsClick} className="w-full bg-swiss-red hover:bg-red-700 text-white border-none shadow-lg shadow-red-900/20">
                  Konfiguration öffnen
                </Button>
              </div>
          </div>

          {/* Quick Actions */}
          <Card title="Quick Actions">
            <div className="space-y-2">
                <QuickActionButton icon={Calendar} label="Öffnungszeiten anpassen" onClick={() => setCurrentView('calendar')} />
                <QuickActionButton icon={Phone} label="Nummer portieren" />
                <QuickActionButton icon={Mic} label="Stimme klonen (ElevenLabs)" />
                <QuickActionButton icon={Settings} label="Webhook überprüfen" />
            </div>
          </Card>

          {/* System Health Compact */}
          <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm">
            <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">System Health</h4>
            <div className="space-y-3">
              <HealthItem label="Twilio Gateway" status="ok" />
              <HealthItem label="Google Calendar Sync" status="ok" />
              <HealthItem label="ElevenLabs TTS" status="ok" />
              <HealthItem label="Supabase DB" status="ok" />
            </div>
          </div>

        </div>
      </div>
    </div>
  );

  const renderCalendar = () => (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Kalender & Termine</h1>
          <p className="text-slate-500 mt-1">Verwalten Sie Ihre Verfügbarkeiten und Buchungen.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex bg-white rounded-lg border border-slate-200 p-1">
             <button 
               onClick={() => setCalendarViewMode('day')}
               className={`px-3 py-1.5 text-sm font-medium rounded-md transition-all ${calendarViewMode === 'day' ? 'bg-slate-100 text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
             >Tag</button>
             <button 
               onClick={() => setCalendarViewMode('week')}
               className={`px-3 py-1.5 text-sm font-medium rounded-md transition-all ${calendarViewMode === 'week' ? 'bg-slate-100 text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
             >Woche</button>
             <button 
               onClick={() => setCalendarViewMode('month')}
               className={`px-3 py-1.5 text-sm font-medium rounded-md transition-all ${calendarViewMode === 'month' ? 'bg-slate-100 text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
             >Monat</button>
          </div>
          <Button onClick={() => setIsModalOpen(true)} className="gap-2">
            <Plus className="w-4 h-4" /> Neuer Termin
          </Button>
        </div>
      </div>

      <Card className="min-h-[600px] p-0 overflow-hidden" action={
         <div className="flex items-center gap-2 text-[10px] font-medium text-slate-500 uppercase tracking-wider mr-6">
            <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-swiss-red"></div> AI Booked</span>
            <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-slate-300"></div> Manual</span>
         </div>
      }>
         <div className="p-6">
            {renderCalendarContent()}
         </div>
      </Card>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 flex font-sans text-slate-900">
      
      {/* Sidebar Navigation */}
      <aside className="w-64 bg-slate-900 text-white flex flex-col fixed inset-y-0 left-0 z-50">
        <div className="h-16 flex items-center gap-3 px-6 border-b border-slate-800">
           <div className="bg-swiss-red w-7 h-7 rounded-md flex items-center justify-center text-white font-bold text-sm shadow-red-glow">+</div>
           <span className="font-bold text-lg tracking-tight">AIDevelo.ai</span>
        </div>
        
        <div className="p-4 space-y-1 flex-1 overflow-y-auto">
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 px-3 mt-2">Operations</div>
          <NavItem icon={LayoutDashboard} label="Übersicht" active={currentView === 'overview'} onClick={() => setCurrentView('overview')} />
          <NavItem icon={Phone} label="Anrufprotokoll" active={currentView === 'calls'} onClick={() => setCurrentView('calls')} />
          <NavItem icon={Calendar} label="Termine" active={currentView === 'calendar'} onClick={() => setCurrentView('calendar')} />
          <NavItem icon={Users} label="Kontakte" active={currentView === 'contacts'} onClick={() => setCurrentView('contacts')} />
          
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 px-3 mt-6">Konfiguration</div>
          <NavItem icon={Mic} label="Agent Setup" active={currentView === 'setup'} onClick={() => setCurrentView('setup')} />
          <NavItem icon={Settings} label="Einstellungen" onClick={onSettingsClick} />
        </div>

        <div className="p-4 border-t border-slate-800 bg-slate-900/50">
           <div className="flex items-center gap-3">
             <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-swiss-red to-orange-500 flex items-center justify-center text-xs font-bold text-white shadow-lg">
               ZD
             </div>
             <div className="flex-1 overflow-hidden">
               <p className="font-medium text-sm truncate">{agentConfig.businessName}</p>
               <p className="text-xs text-slate-400">Pro Plan • Zürich</p>
             </div>
             <Settings className="w-4 h-4 text-slate-500 hover:text-white cursor-pointer transition-colors" />
           </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 ml-64 flex flex-col min-w-0">
        
        {/* Top Header */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 sticky top-0 z-40 shadow-sm">
          <div className="flex items-center gap-4 text-slate-500">
             <span className="text-sm font-medium text-slate-900">Dashboard</span>
             <span className="text-slate-300">/</span>
             <span className="text-sm">
               {currentView === 'overview' && 'Tagesübersicht'}
               {currentView === 'calendar' && 'Kalender & Termine'}
               {currentView === 'calls' && 'Anrufprotokoll'}
               {currentView === 'contacts' && 'Patientenkartei'}
               {currentView === 'setup' && 'Agent Konfiguration'}
             </span>
          </div>

          <div className="flex items-center gap-6">
            <div className="relative hidden md:block">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input 
                type="text" 
                placeholder="Suche..." 
                className="pl-9 pr-4 py-1.5 text-sm bg-slate-100 border-transparent rounded-full focus:bg-white focus:ring-2 focus:ring-slate-200 transition-all w-64"
              />
            </div>
            <div className="relative">
              <Bell className="w-5 h-5 text-slate-500 hover:text-slate-700 cursor-pointer" />
              <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-swiss-red rounded-full border-2 border-white"></span>
            </div>
            <div className="w-px h-6 bg-slate-200"></div>
            <Button size="sm" className="gap-2 bg-slate-900 hover:bg-slate-800">
              <Play className="w-3.5 h-3.5" /> Test Anruf
            </Button>
          </div>
        </header>

        {/* Dashboard Content */}
        <div className="p-8 max-w-[1600px] mx-auto w-full">
           {currentView === 'overview' && renderOverview()}
           {currentView === 'calendar' && renderCalendar()}
           {currentView === 'setup' && renderAgentSetup()}
           {/* Placeholder for other views */}
           {(currentView !== 'overview' && currentView !== 'calendar' && currentView !== 'setup') && (
             <div className="flex flex-col items-center justify-center h-[50vh] text-slate-400">
               <Settings className="w-12 h-12 mb-4 opacity-20" />
               <p>Diese Ansicht ist in dieser Demo noch nicht implementiert.</p>
               <Button variant="outline" className="mt-4" onClick={() => setCurrentView('overview')}>Zurück zur Übersicht</Button>
             </div>
           )}
        </div>
      </main>

      {/* Manual Appointment Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-[100] flex items-center justify-center backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full overflow-hidden border border-slate-200">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h3 className="font-bold text-lg text-slate-900">Neuen Termin eintragen</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Datum & Zeit</label>
                <div className="flex gap-2">
                  <input type="date" value={newApptData.date} onChange={e => setNewApptData({...newApptData, date: e.target.value})} className="flex-1 p-2 border border-slate-300 rounded text-sm" />
                  <input type="time" value={newApptData.time} onChange={e => setNewApptData({...newApptData, time: e.target.value})} className="w-24 p-2 border border-slate-300 rounded text-sm" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Patient</label>
                <input type="text" placeholder="Name des Patienten" value={newApptData.patient} onChange={e => setNewApptData({...newApptData, patient: e.target.value})} className="w-full p-2 border border-slate-300 rounded text-sm" autoFocus />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Service</label>
                  <select value={newApptData.service} onChange={e => setNewApptData({...newApptData, service: e.target.value})} className="w-full p-2 border border-slate-300 rounded text-sm">
                    <option value="Dentalhygiene">Dentalhygiene</option>
                    <option value="Kontrolle">Kontrolle</option>
                    <option value="Bleaching">Bleaching</option>
                    <option value="Notfall">Notfall</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Dauer</label>
                  <select value={newApptData.duration} onChange={e => setNewApptData({...newApptData, duration: parseInt(e.target.value)})} className="w-full p-2 border border-slate-300 rounded text-sm">
                    <option value={15}>15 Min</option>
                    <option value={30}>30 Min</option>
                    <option value={45}>45 Min</option>
                    <option value={60}>60 Min</option>
                  </select>
                </div>
              </div>
            </div>
            <div className="px-6 py-4 bg-slate-50 flex justify-end gap-2">
              <Button variant="ghost" onClick={() => setIsModalOpen(false)}>Abbrechen</Button>
              <Button onClick={handleSaveAppointment}>Speichern</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Sub-Components for cleaner code

const NavItem = ({ icon: Icon, label, active, onClick }: { icon: any, label: string, active?: boolean, onClick?: () => void }) => (
  <button 
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm transition-all duration-200 group ${
      active 
        ? 'bg-swiss-red text-white font-medium shadow-md shadow-red-900/20' 
        : 'text-slate-400 hover:bg-slate-800 hover:text-white'
    }`}
  >
    <Icon className={`w-4 h-4 ${active ? 'text-white' : 'text-slate-500 group-hover:text-white'}`} />
    {label}
  </button>
);

const ServiceItem = ({ name, duration, price }: { name: string, duration: string, price: string }) => (
  <div className="flex justify-between items-center p-2 hover:bg-slate-50 rounded border border-transparent hover:border-slate-100 transition-colors">
    <div className="flex flex-col">
      <span className="text-sm font-medium text-slate-900">{name}</span>
      <span className="text-xs text-slate-400">{duration}</span>
    </div>
    <span className="text-xs font-mono font-medium text-slate-600">{price}</span>
  </div>
);

const StatCard = ({ label, value, trend, trendUp, icon: Icon, iconColor, bgColor }: any) => (
  <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
    <div className="flex justify-between items-start mb-4">
      <div className={`w-10 h-10 rounded-lg ${bgColor} flex items-center justify-center`}>
        <Icon className={`w-5 h-5 ${iconColor}`} />
      </div>
      <div className={`flex items-center text-xs font-medium px-2 py-1 rounded-full ${trendUp ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
        {trendUp ? <ArrowUpRight className="w-3 h-3 mr-1" /> : <ArrowDownRight className="w-3 h-3 mr-1" />}
        {trend}
      </div>
    </div>
    <div>
      <p className="text-slate-500 text-xs uppercase font-semibold tracking-wider">{label}</p>
      <p className="text-2xl font-bold text-slate-900 mt-1">{value}</p>
    </div>
  </div>
);

const StatusBadge = ({ status }: { status: string }) => {
  const styles = {
    completed: "bg-emerald-100 text-emerald-800 border-emerald-200",
    missed: "bg-red-100 text-red-800 border-red-200",
    voicemail: "bg-amber-100 text-amber-800 border-amber-200"
  };
  const labels = {
    completed: "Erfolg",
    missed: "Verpasst",
    voicemail: "Voicemail"
  };
  // @ts-ignore
  const style = styles[status] || styles.completed;
  // @ts-ignore
  const label = labels[status] || status;

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${style}`}>
      {status === 'completed' && <CheckCircle2 className="w-3 h-3 mr-1" />}
      {status === 'missed' && <XCircle className="w-3 h-3 mr-1" />}
      {label}
    </span>
  );
};

const QuickActionButton = ({ icon: Icon, label, onClick }: any) => (
  <button onClick={onClick} className="w-full flex items-center justify-between p-2 rounded hover:bg-slate-50 text-sm text-slate-600 group transition-colors">
    <div className="flex items-center gap-3">
      <Icon className="w-4 h-4 text-slate-400 group-hover:text-swiss-red transition-colors" />
      <span>{label}</span>
    </div>
    <ArrowUpRight className="w-3 h-3 text-slate-300 opacity-0 group-hover:opacity-100 transition-all" />
  </button>
);

const HealthItem = ({ label, status }: { label: string, status: 'ok' | 'error' }) => (
  <div className="flex items-center justify-between text-sm">
    <div className="flex items-center gap-2 text-slate-600">
      <div className={`w-1.5 h-1.5 rounded-full ${status === 'ok' ? 'bg-emerald-500' : 'bg-red-500'}`}></div>
      {label}
    </div>
    <span className="text-xs font-mono text-emerald-600 font-medium">OK</span>
  </div>
);