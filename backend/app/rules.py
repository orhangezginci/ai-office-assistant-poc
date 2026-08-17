from .models import Intent, Urgency

class RuleEngine:
    @staticmethod
    def evaluate(intent: Intent, urgency: Urgency) -> dict:
        if intent == Intent.WATER_DAMAGE and urgency == Urgency.CRITICAL:
            return {
                "requires_human_approval": True,
                "target": "Technischer Bereitschaftsdienst",
                "action_label": "Bereitschaftsdienst kontaktieren"
            }
        elif intent == Intent.HEATING_FAILURE:
            return {
                "requires_human_approval": True,
                "target": "Technik-Team",
                "action_label": "Techniker beauftragen"
            }
        return {
            "requires_human_approval": False,
            "target": "Standard-Postfach",
            "action_label": "Ticket im ERP anlegen"
        }