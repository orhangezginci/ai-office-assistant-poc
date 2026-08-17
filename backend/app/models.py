from enum import Enum
from typing import List, Dict, Any, Optional
from pydantic import BaseModel

class Intent(str, Enum):
    WATER_DAMAGE = "water_damage"
    HEATING_FAILURE = "heating_failure"
    APPOINTMENT_REQUEST = "appointment_request"
    MOLD_DAMAGE = "mold_damage"
    GENERAL_INQUIRY = "general_inquiry"

class Urgency(str, Enum):
    CRITICAL = "critical"
    HIGH = "high"
    NORMAL = "normal"
    LOW = "low"

class AnalysisResult(BaseModel):
    caller: str
    property: str
    unit: str
    intent: Intent
    urgency: Urgency
    confidence: float
    summary: str
    recommended_action: str

class Case(BaseModel):
    id: str
    status: str
    analysis: AnalysisResult
    kb_context: Optional[Dict[str, Any]] = None
    rule_evaluation: Dict[str, Any]
    audit_trail: List[str]
    transcript: Optional[str] = ""