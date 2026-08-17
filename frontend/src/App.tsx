import React, { useState } from 'react';
import { PhoneCall, CheckCircle2, ShieldAlert, Cpu, Database, Activity } from 'lucide-react';

const SCENARIOS = [
  {
    key: "water_damage",
    label: "Wasserschaden (Kritisch)",
    transcript: "Guten Abend, hier ist Müller aus der Rosenstraße 14, dritte Etage links. Unter meiner Spüle läuft seit ungefähr einer halben Stunde Wasser heraus und ich weiß nicht, wo ich das abstellen kann."
  },
  {
    key: "heating",
    label: "Heizungsausfall (Hoch)",
    transcript: "Hallo, Schmidt hier aus der Rosenstraße 14, 2. OG. Die Heizung ist komplett kalt und es wird langsam eisig in der Wohnung."
  },
  {
    key: "appointment",
    label: "Besichtigung (Normal)",
    transcript: "Guten Tag, Weber mein Name. Ich würde gerne einen Besichtigungstermin für die freie Wohnung in der Rosenstraße 14 vereinbaren."
  }
];

export default function App() {
  const [currentCase, setCurrentCase] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'workflow' | 'cases'>('workflow');
  const [allCases, setAllCases] = useState<any[]>([]);
  const [customText, setCustomText] = useState("");

  const runSimulation = async (transcript: string) => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:8000/api/v1/calls/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transcript })
      });
      const data = await response.json();
      setCurrentCase(data);
      
      const casesRes = await fetch('http://localhost:8000/api/v1/cases');
      const casesData = await casesRes.json();
      setAllCases(casesData);
    } catch (err) {
      console.error("Backend Verbindung fehlgeschlagen:", err);
      alert("Fehler bei der Verbindung zum Backend. Läuft FastAPI?");
    } finally {
      setLoading(false);
    }
  };

  const approveCase = async (caseId: string) => {
    try {
      const response = await fetch(`http://localhost:8000/api/v1/cases/${caseId}/approve`, {
        method: 'POST'
      });
      const data = await response.json();
      setCurrentCase(data);
    } catch (err) {
      console.error("Freigabe fehlgeschlagen:", err);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b px-8 py-4 flex items-center justify-between shadow-xs">
        <div className="flex items-center gap-3">
          <div className="bg-blue-600 p-2 rounded-xl text-white">
            <Cpu className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight">AI Office Assistant — POC</h1>
            <p className="text-xs text-slate-500">From conversation to actionable case (Privacy-First Local AI)</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => setActiveTab('workflow')}
            className={`px-4 py-2 text-sm font-medium rounded-lg transition ${activeTab === 'workflow' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}
          >
            Live Workflow
          </button>
          <button 
            onClick={() => setActiveTab('cases')}
            className={`px-4 py-2 text-sm font-medium rounded-lg transition ${activeTab === 'cases' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}
          >
            Alle Tickets ({allCases.length})
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-8 max-w-7xl mx-auto w-full">
        {activeTab === 'workflow' ? (
          <div className="space-y-8">
            {/* Action Bar / Demo Triggers & Freitext */}
            <div className="bg-white rounded-2xl border p-6 shadow-xs space-y-6">
              <div>
                <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-4 flex items-center gap-2">
                  <PhoneCall className="w-4 h-4 text-blue-600" /> 1. Vordefinierte Demo-Anrufe simulieren
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {SCENARIOS.map((s) => (
                    <button
                      key={s.key}
                      onClick={() => runSimulation(s.transcript)}
                      disabled={loading}
                      className="flex flex-col items-start p-4 rounded-xl border border-slate-200 hover:border-blue-500 hover:bg-blue-50/30 transition text-left group cursor-pointer"
                    >
                      <span className="font-semibold text-slate-800 group-hover:text-blue-600">{s.label}</span>
                      <span className="text-xs text-slate-500 mt-1 line-clamp-2">"{s.transcript}"</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Freitext-Eingabe für Live-Analysen & Adress-Helper */}
              <div className="border-t pt-6">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-2">
                    <Cpu className="w-4 h-4 text-blue-600" /> 2. Oder eigenen Anruftext frei eingeben (Live-Analyse)
                  </h2>
                  
                  {/* Demo-Adressen Helper Popover (Fügt nur die Adresse ein) */}
                  <div className="relative group">
                    <button
                      type="button"
                      className="text-xs text-blue-600 hover:text-blue-800 font-medium bg-blue-50 hover:bg-blue-100 px-3 py-1 rounded-lg transition flex items-center gap-1 cursor-pointer"
                    >
                      💡 Verfügbare Demo-Adressen einfügen
                    </button>
                    
                    <div className="absolute right-0 mt-2 w-72 bg-white border border-slate-200 rounded-xl shadow-lg p-2 hidden group-hover:block z-20 text-xs space-y-1">
                      <p className="font-semibold text-slate-700 px-2 py-1 border-b">Stammdaten-Adressen:</p>
                      <div 
                        onClick={() => setCustomText("Rosenstraße 14")}
                        className="p-2 hover:bg-blue-50 hover:text-blue-700 rounded cursor-pointer transition font-medium"
                      >
                        Rosenstraße 14 <span className="text-slate-400 font-normal block text-[10px]">Hausmeister: Thomas Weber</span>
                      </div>
                      <div 
                        onClick={() => setCustomText("Kirchdorfer Straße")}
                        className="p-2 hover:bg-blue-50 hover:text-blue-700 rounded cursor-pointer transition font-medium"
                      >
                        Kirchdorfer Straße <span className="text-slate-400 font-normal block text-[10px]">Hausmeister: Michael Schmidt</span>
                      </div>
                      <div 
                        onClick={() => setCustomText("Musterstraße 99")}
                        className="p-2 hover:bg-amber-50 hover:text-amber-700 rounded cursor-pointer transition font-medium border-t pt-1 text-amber-600"
                      >
                        Musterstraße 99 <span className="text-slate-400 font-normal block text-[10px]">Unbekannt (Testet RAG-Fallback)</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex gap-3">
                  <input
                    type="text"
                    value={customText}
                    onChange={(e) => setCustomText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && customText.trim() && !loading) {
                        runSimulation(customText);
                      }
                    }}
                    placeholder="Z.B. 'Hier ruft Frau Wagner aus der Kirchdorfer Str. an, in der Küche gibt es Schimmel...'"
                    className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-hidden focus:border-blue-500 bg-slate-50"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (customText.trim()) {
                        runSimulation(customText);
                      }
                    }}
                    disabled={loading || !customText.trim()}
                    className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-xl text-sm transition shadow disabled:opacity-50 cursor-pointer"
                  >
                    Analyse starten
                  </button>
                </div>
              </div>
            </div>

            {loading && (
              <div className="flex flex-col items-center justify-center py-16 bg-white rounded-2xl border">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600 mb-4"></div>
                <p className="text-sm font-medium text-slate-600">Verarbeite Anruf: ASR → LLM Intent Extraction → RAG Lookup...</p>
              </div>
            )}

            {currentCase && !loading && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Spalte 1: Transkript & Knowledge Base */}
                <div className="space-y-6">
                  <div className="bg-white rounded-2xl border p-6 shadow-xs">
                    <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-3">Live Transkript</h3>
                    <blockquote className="border-l-4 border-blue-600 pl-4 py-1 text-slate-700 italic text-sm">
                      "{currentCase.transcript}"
                    </blockquote>
                  </div>

                  <div className="bg-white rounded-2xl border p-6 shadow-xs">
                    <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                      <Database className="w-4 h-4 text-blue-600" /> Knowledge Base / RAG Context
                    </h3>
                    <div className="space-y-2 text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border">
                      <div><strong>Objekt:</strong> {currentCase.kb_context?.property}</div>
                      <div><strong>Hausmeister:</strong> {currentCase.kb_context?.caretaker}</div>
                      <div><strong>Notdienst:</strong> {currentCase.kb_context?.emergency_service}</div>
                      <div><strong>Hinweis:</strong> {currentCase.kb_context?.notes}</div>
                    </div>
                  </div>
                </div>

                {/* Spalte 2: KI-Analyse & Human-in-the-Loop */}
                <div className="space-y-6">
                  <div className="bg-white rounded-2xl border p-6 shadow-xs">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-base font-bold text-slate-800">Ticket {currentCase.id}</h3>
                      <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${currentCase.analysis?.urgency === 'critical' ? 'bg-red-100 text-red-700' : currentCase.analysis?.urgency === 'high' ? 'bg-amber-100 text-amber-700' : 'bg-blue-100 text-blue-700'}`}>
                        {currentCase.analysis?.urgency?.toUpperCase() || 'NORMAL'}
                      </span>
                    </div>

                    <div className="space-y-3 text-sm">
                      <div><span className="text-slate-400 text-xs block">Anrufer</span> <span className="font-medium">{currentCase.analysis?.caller}</span></div>
                      <div><span className="text-slate-400 text-xs block">Objekt / Einheit</span> <span className="font-medium">{currentCase.analysis?.property} ({currentCase.analysis?.unit})</span></div>
                      <div><span className="text-slate-400 text-xs block">Erkanntes Anliegen</span> <span className="font-medium">{currentCase.analysis?.intent}</span></div>
                      <div><span className="text-slate-400 text-xs block">Confidence</span> <span className="font-medium">{currentCase.analysis?.confidence ? (currentCase.analysis.confidence * 100).toFixed(0) + '%' : '-'}</span></div>
                      <div><span className="text-slate-400 text-xs block">AI Summary</span> <p className="text-slate-700 mt-0.5">{currentCase.analysis?.summary}</p></div>
                    </div>
                  </div>

                  {/* Human in the Loop Box */}
                  <div className={`rounded-2xl border p-6 shadow-xs ${currentCase.rule_evaluation?.requires_human_approval ? 'bg-amber-50/50 border-amber-200' : 'bg-emerald-50/50 border-emerald-200'}`}>
                    <h3 className="text-sm font-semibold uppercase tracking-wider flex items-center gap-2 mb-2">
                      <ShieldAlert className={`w-4 h-4 ${currentCase.rule_evaluation?.requires_human_approval ? 'text-amber-600' : 'text-emerald-600'}`} />
                      Human-in-the-Loop Freigabe
                    </h3>
                    <p className="text-xs text-slate-600 mb-4">
                      Empfohlene Aktion: <strong className="text-slate-800">{currentCase.analysis?.recommended_action}</strong>
                    </p>

                    {currentCase.rule_evaluation?.requires_human_approval && (
                      <div>
                        <button
                          onClick={() => approveCase(currentCase.id)}
                          disabled={currentCase.status?.includes("Freigegeben") || currentCase.status?.includes("Approved")}
                          className="w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-xl text-sm shadow transition disabled:bg-emerald-600 flex items-center justify-center gap-2 cursor-pointer"
                        >
                          {currentCase.status?.includes("Freigegeben") || currentCase.status?.includes("Approved") ? 
                            <><CheckCircle2 className="w-4 h-4"/> Freigegeben & Aktion ausgeführt</> : 
                            "Ticket freigeben & bestätigen"}
                        </button>
                      </div>
                    )}
                    <div className="mt-3 text-xs text-slate-500">Status: <strong>{currentCase.status}</strong></div>
                  </div>
                </div>

                {/* Spalte 3: Audit Trail & Timeline */}
                <div className="bg-white rounded-2xl border p-6 shadow-xs">
                  <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-4 flex items-center gap-2">
                    <Activity className="w-4 h-4 text-blue-600" /> Audit Trail / Timeline
                  </h3>
                  <div className="space-y-4 relative before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
                    {currentCase.audit_trail?.map((evt: string, idx: number) => (
                      <div key={idx} className="flex items-start gap-3 relative pl-6">
                        <div className="absolute left-1.5 top-1.5 w-2.5 h-2.5 rounded-full bg-blue-600 ring-4 ring-white"></div>
                        <div>
                          <p className="text-sm font-semibold text-slate-800">{evt}</p>
                          <p className="text-xs text-slate-400">Automatisch verarbeitet</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            )}
          </div>
        ) : (
          <div className="bg-white rounded-2xl border p-6 shadow-xs">
            <h2 className="text-lg font-bold mb-4">Alle erfassten Tickets</h2>
            {allCases.length === 0 ? (
              <p className="text-sm text-slate-500">Noch keine Tickets erfasst. Führe im Live Workflow eine Simulation aus.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b bg-slate-50 text-slate-500">
                    <tr>
                      <th className="p-3">ID</th>
                      <th className="p-3">Anrufer</th>
                      <th className="p-3">Objekt</th>
                      <th className="p-3">Intent</th>
                      <th className="p-3">Dringlichkeit</th>
                      <th className="p-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {allCases.map((c) => (
                      <tr key={c.id} className="hover:bg-slate-50/50">
                        <td className="p-3 font-semibold">{c.id}</td>
                        <td className="p-3">{c.analysis?.caller}</td>
                        <td className="p-3">{c.analysis?.property} ({c.analysis?.unit})</td>
                        <td className="p-3">{c.analysis?.intent}</td>
                        <td className="p-3">
                          <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${c.analysis?.urgency === 'critical' ? 'bg-red-100 text-red-700' : c.analysis?.urgency === 'high' ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-700'}`}>
                            {c.analysis?.urgency}
                          </span>
                        </td>
                        <td className="p-3 text-xs font-medium text-slate-600">{c.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}