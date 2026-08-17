from typing import Dict, Any, Optional

# Die echten, im System hinterlegten Immobilien-Masterdaten
KNOWLEDGE_BASE = {
    "rosenstraße 14": {
        "property": "Rosenstraße 14",
        "units": ["3. OG links", "3. OG rechts", "2. OG", "1. OG"],
        "caretaker": "Thomas Weber (Tel: 0170-1234567)",
        "management": "Müller Immobilien",
        "business_hours": "08:00–17:00 Uhr",
        "emergency_service": "Technischer Bereitschaftsdienst (Notfall-Hotline: 0800-9876543)",
        "notes": "Bei Wasserschaden sofort Hauptabsperrhahn im Keller (Bereich B) schließen.",
        "verified": True
    },
    "kirchdorfer straße": {
        "property": "Kirchdorfer Straße",
        "units": ["Wohnung EG", "Wohnung 1. OG"],
        "caretaker": "Michael Schmidt (Tel: 0178-9876543)",
        "management": "Kirchdorf Verwaltung",
        "business_hours": "09:00–16:00 Uhr",
        "emergency_service": "Sanitär & Bau GmbH (Notfall-Hotline: 0800-1122334)",
        "notes": "Bei Schimmelbildung Feuchtigkeitsmessung protokollieren.",
        "verified": True
    }
}

class KnowledgeBaseService:
    @staticmethod
    def search_context(property_query: str) -> Dict[str, Any]:
        if not property_query:
            return {
                "property": "Keine Adresse erkannt",
                "caretaker": "Nicht zugeordnet",
                "emergency_service": "Nicht zugeordnet",
                "notes": "Bitte Adresse im Call manuell prüfen.",
                "verified": False
            }
            
        # Normalisierung für den Abgleich
        query_clean = property_query.lower().replace("str.", "straße").replace("str", "straße").strip()
        
        for key, data in KNOWLEDGE_BASE.items():
            if key in query_clean or query_clean in key:
                return data
        
        # Falls die Adresse NICHT im System hinterlegt ist:
        return {
            "property": f"{property_query} (⚠️ Nicht im System gefunden)",
            "caretaker": "Kein Hausmeister zugewiesen",
            "emergency_service": "Zentrale Notfall-Zentrale (Tel: 0800-000000)",
            "notes": "Achtung: Objektadresse konnte keinem Stammdatensatz zugeordnet werden!",
            "verified": False
        }