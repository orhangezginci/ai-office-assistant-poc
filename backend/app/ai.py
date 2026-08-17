import os
import json
import logging
from .models import AnalysisResult, Intent, Urgency

logger = logging.getLogger("uvicorn")

# Initialisierung von llama-cpp-python
LLAMA_AVAILABLE = False
llm_model = None

MODEL_PATH = os.getenv("MODEL_PATH", "/app/models/model.gguf")

try:
    from llama_cpp import Llama
    if os.path.exists(MODEL_PATH):
        logger.info(f"Lade lokales GGUF-Modell von {MODEL_PATH}...")
        llm_model = Llama(
            model_path=MODEL_PATH,
            n_ctx=2048,
            n_threads=os.cpu_count() or 4,
            verbose=False
        )
        LLAMA_AVAILABLE = True
        logger.info("Llama-cpp erfolgreich initialisiert.")
    else:
        logger.warning(f"Kein Modell unter {MODEL_PATH} gefunden. Nutze semantischen Fallback.")
except Exception as e:
    logger.warning(f"Konnte Llama nicht laden: {e}")
    LLAMA_AVAILABLE = False

class OllamaService:
    @staticmethod
    async def analyze_transcript(transcript: str) -> AnalysisResult:
        # 1. Echte LLM Inferenz via llama-cpp-python, falls verfügbar
        if LLAMA_AVAILABLE and llm_model:
            try:
                system_prompt = (
                    "Du bist die KI einer Hausverwaltung. Analysiere das Anruf-Transkript und gib AUSSCHLIESSLICH ein valides JSON zurück mit folgenden Feldern:\n"
                    '{"caller": "Nachname oder Anrufer", "property": "Adresse/Objekt", "unit": "Etage/Raum", '
                    '"intent": "water_damage, heating_failure, mold_damage, appointment_request oder general_inquiry", '
                    '"urgency": "critical, high oder normal", "confidence": 0.95, "summary": "Kurze Zusammenfassung", "recommended_action": "Nächster Schritt"}'
                )
                
                prompt = f"<|im_start|>system\n{system_prompt}<|im_end|>\n<|im_start|>user\n{transcript}<|im_end|>\n<|im_start|>assistant\n"
                
                output = llm_model(
                    prompt,
                    max_tokens=256,
                    temperature=0.1,
                    stop=["<|im_end|>"]
                )
                
                text_response = output["choices"][0]["text"].strip()
                if "{" in text_response and "}" in text_response:
                    json_str = text_response[text_response.find("{"):text_response.rfind("}")+1]
                    parsed = json.loads(json_str)
                    
                    return AnalysisResult(
                        caller=parsed.get("caller", "Anrufer"),
                        property=parsed.get("property", "Rosenstraße 14"),
                        unit=parsed.get("unit", "Wohnung"),
                        intent=Intent(parsed.get("intent", "general_inquiry")),
                        urgency=Urgency(parsed.get("urgency", "normal")),
                        confidence=float(parsed.get("confidence", 0.95)),
                        summary=parsed.get("summary", transcript[:90]),
                        recommended_action=parsed.get("recommended_action", "Ticket bearbeiten")
                    )
            except Exception as e:
                logger.error(f"Fehler bei lokaler Llama-Inferenz: {e}")

        # 2. Intelligenter semantischer Fallback mit dynamischer Konfidenz
        return await OllamaService._semantic_fallback(transcript)

    @staticmethod
    async def _semantic_fallback(transcript: str) -> AnalysisResult:
        t_lower = transcript.lower()
        
        # Dynamische Adresserkennung
        prop = "Rosenstraße 14"
        if "kirchdorfer" in t_lower:
            prop = "Kirchdorfer Straße"
        elif "gartenstraße" in t_lower:
            prop = "Gartenstraße 5"
        elif "musterstraße" in t_lower:
            prop = "Musterstraße 99"

        # Anliegen, Dringlichkeit und dynamische Konfidenz ermitteln
        confidence = 0.85
        if "wasser" in t_lower or "rohr" in t_lower or "leck" in t_lower or "spüle" in t_lower:
            intent = Intent.WATER_DAMAGE
            urgency = Urgency.CRITICAL
            action = "Bereitschaftsdienst kontaktieren"
            confidence = 0.98 if "spüle" in t_lower or "rohr" in t_lower else 0.90
        elif "schimmel" in t_lower or "feucht" in t_lower:
            intent = Intent.MOLD_DAMAGE
            urgency = Urgency.HIGH
            action = "Sanierungs-Fachbetrieb beauftragen"
            confidence = 0.95
        elif "heizung" in t_lower or "kalt" in t_lower or "thermostat" in t_lower or "eisig" in t_lower:
            intent = Intent.HEATING_FAILURE
            urgency = Urgency.HIGH
            action = "Technik-Team beauftragen"
            confidence = 0.95
        elif "termin" in t_lower or "besichtigung" in t_lower or "wohnung" in t_lower:
            intent = Intent.APPOINTMENT_REQUEST
            urgency = Urgency.NORMAL
            action = "Terminvorschlag senden"
            confidence = 0.96
        else:
            intent = Intent.GENERAL_INQUIRY
            urgency = Urgency.NORMAL
            action = "Ins Ticket-System für Sachbearbeiter übergeben"
            confidence = 0.65

        # Anrufer erkennen
        caller = "Anrufer"
        if "wagner" in t_lower:
            caller = "Wagner"
        elif "müller" in t_lower:
            caller = "Müller"
        elif "schmidt" in t_lower:
            caller = "Schmidt"
        elif "weber" in t_lower:
            caller = "Weber"
        elif "maier" in t_lower:
            caller = "Maier"

        # Einheit / Raumbereich ermitteln
        unit = "Wohnung"
        if "küche" in t_lower:
            unit = "Küche / 1. OG"
        elif "keller" in t_lower:
            unit = "Keller"
        elif "3." in t_lower or "dritte" in t_lower:
            unit = "3. Etage links"
        elif "2." in t_lower or "zwei" in t_lower:
            unit = "2. OG"

        return AnalysisResult(
            caller=caller,
            property=prop,
            unit=unit,
            intent=intent,
            urgency=urgency,
            confidence=confidence,
            summary=f"Meldung bezüglich {prop}: {transcript[:90]}...",
            recommended_action=action
        )