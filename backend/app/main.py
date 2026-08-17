import uuid
from typing import List, Dict, Any
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from .models import AnalysisResult, Case, Intent, Urgency
from .ai import OllamaService
from .knowledge import KnowledgeBaseService
from .rules import RuleEngine

app = FastAPI(title="Office Assistant POC", version="1.0.0")

# CORS für das Frontend zulassen
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# In-Memory Store für den POC
CASES_DB: Dict[str, Dict[str, Any]] = {}

@app.get("/health")
def health():
    return {"status": "ok"}

@app.post("/api/v1/calls/simulate", response_model=Case)
async def simulate_call(payload: dict):
    """
    Simuliert einen eingehenden Anruf mit einem vordefinierten oder übergebenen Transkript.
    Triggert den kompletten Workflow: Transkript -> LLM-Analyse -> RAG -> Rules -> Case Creation.
    """
    transcript = payload.get(
        "transcript", 
        "Guten Abend, hier ist Müller aus der Rosenstraße 14, dritte Etage links. "
        "Unter meiner Spüle läuft seit ungefähr einer halben Stunde Wasser heraus und ich weiß nicht, wo ich das abstellen kann."
    )
    
    audit_trail = []
    audit_trail.append("CallReceived")
    audit_trail.append("TranscriptCreated")

    # 1. KI-Analyse (LLM / Fallback)
    analysis = await OllamaService.analyze_transcript(transcript)
    audit_trail.append("IntentClassified")

    # 2. Knowledge Base / RAG Lookup
    kb_data = KnowledgeBaseService.search_context(analysis.property)
    audit_trail.append("KnowledgeRetrieved")

    # 3. Emergency / Urgency Check
    if analysis.urgency == Urgency.CRITICAL:
        audit_trail.append("EmergencyDetected")

    # 4. Business Rules anwenden mit robustem Fallback
    rule_result = RuleEngine.evaluate(analysis.intent, analysis.urgency)
    if not isinstance(rule_result, dict):
        rule_result = {
            "requires_human_approval": True,
            "target": "Bereitschaftsdienst",
            "action_label": "Manuell prüfen"
        }
    
    # POC-Anpassung: IMMER manuelle Freigabe für das gesamte Ticket erzwingen
    rule_result["requires_human_approval"] = True
    
    # 5. Case / Ticket erstellen
    case_id = f"CASE-{str(uuid.uuid4())[:6].upper()}"
    status = "Pending Approval"  # Konsequent im Status für manuelle Freigabe halten
    
    audit_trail.append("CaseCreated")
    audit_trail.append("EscalationRecommended")

    if rule_result.get("requires_human_approval", True):
        audit_trail.append("HumanApprovalRequested")

    case_data = {
        "id": case_id,
        "status": status,
        "analysis": analysis.dict(),
        "kb_context": kb_data,
        "rule_evaluation": rule_result,
        "audit_trail": audit_trail,
        "transcript": transcript
    }

    CASES_DB[case_id] = case_data
    return case_data

@app.post("/api/v1/cases/{case_id}/approve", response_model=Case)
def approve_case(case_id: str):
    """
    Human-in-the-Loop Freigabe für Eskalationen.
    """
    if case_id not in CASES_DB:
        raise HTTPException(status_code=404, detail="Case not found")
    
    case = CASES_DB[case_id]
    case["status"] = "Escalation Approved & Notification Triggered"
    case["audit_trail"].append("EmergencyEscalationApproved")
    case["audit_trail"].append("NotificationTriggered")
    
    return case

@app.get("/api/v1/cases", response_model=List[dict])
def list_cases():
    return list(CASES_DB.values())