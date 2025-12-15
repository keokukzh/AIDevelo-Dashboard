import React, { useState } from 'react';
import { Dashboard } from './components/Dashboard';
import { AgentConfig, AgentLanguage } from './types';

function App() {
  // Hardcoded "Pro" state for immediate dashboard visualization
  const [agentConfig] = useState<AgentConfig>({
    name: 'Sarah',
    businessName: 'Zürich Dental Esthetics',
    industry: 'Medizin',
    language: AgentLanguage.SWISS_GERMAN,
    personaDescription: 'Professionelle, empathische Praxisassistentin. Sie ist effizient bei der Terminfindung, diskret bei Patientenfragen und spricht ein gehobenes Züridütsch.'
  });

  const handleSettingsClick = () => {
    console.log("Settings clicked (Mock)");
  };

  return (
    <Dashboard 
      agentConfig={agentConfig} 
      onSettingsClick={handleSettingsClick}
    />
  );
}

export default App;