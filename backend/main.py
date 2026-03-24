from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI(title="Grameen AI Health Triage")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

# ── Expanded training data (mirrors Databricks notebook) ──────────────────────
TRAINING_DATA = [
    # Original curated set
    ("fever headache", "medium"),
    ("chest pain breathlessness", "high"),
    ("cold cough", "low"),
    ("vomiting dehydration", "medium"),
    ("severe chest pain", "high"),
    ("mild fever", "low"),
    ("body pain weakness", "medium"),
    ("dizziness fatigue", "medium"),
    ("high fever chills", "high"),
    ("runny nose sneezing", "low"),
    ("nausea stomach pain", "medium"),
    ("shortness of breath", "high"),
    ("joint pain swelling", "medium"),
    ("persistent cough blood", "high"),
    ("headache blurred vision", "medium"),
    ("fever rash", "medium"),
    ("sore throat mild fever", "low"),
    ("extreme fatigue weight loss", "high"),
    ("abdominal pain diarrhea", "medium"),
    ("back pain stiffness", "low"),
    # Extended set
    ("unconscious unresponsive", "high"),
    ("stroke paralysis face drooping", "high"),
    ("heart attack arm pain sweating", "high"),
    ("severe allergic reaction swelling", "high"),
    ("difficulty breathing wheezing", "high"),
    ("blood in urine", "high"),
    ("coughing blood hemoptysis", "high"),
    ("seizure convulsion", "high"),
    ("severe head injury", "high"),
    ("diabetic emergency low sugar", "high"),
    ("fever body ache sweating", "medium"),
    ("migraine light sensitivity", "medium"),
    ("urinary tract infection burning", "medium"),
    ("ear pain discharge", "medium"),
    ("eye redness pain", "medium"),
    ("skin rash itching", "medium"),
    ("muscle cramps spasms", "medium"),
    ("anxiety chest tightness", "medium"),
    ("indigestion bloating", "medium"),
    ("constipation stomach pain", "medium"),
    ("toothache jaw pain", "medium"),
    ("knee pain difficulty walking", "medium"),
    ("shoulder pain stiffness", "medium"),
    ("bukhar sar dard", "medium"),
    ("pet dard ulti", "medium"),
    ("sans lena mushkil", "high"),
    ("seene mein dard", "high"),
    ("kamzori thakan", "medium"),
    ("naak behna chheenk", "low"),
    ("gala dard halka bukhar", "low"),
    ("common cold sneezing", "low"),
    ("mild headache", "low"),
    ("minor cut bruise", "low"),
    ("insect bite mild swelling", "low"),
    ("dry cough no fever", "low"),
    ("mild stomach upset", "low"),
    ("eye strain headache", "low"),
    ("mild back pain", "low"),
    ("fatigue tiredness", "low"),
    ("mild skin irritation", "low"),
]

# ── Medicine demand data (avg predicted demand per week) ─────────────────────
MEDICINE_DEMAND = {
    "paracetamol": 123,
    "crocin":       93,
    "ibuprofen":    83,
    "aspirin":      73,
    "amoxicillin":  65,
    "cetirizine":   53,
    "ORS":         140,
    "insulin":      45,
    "antacid":     110,
}

# ── Severity → recommended medicines ─────────────────────────────────────────
SEVERITY_MEDICINES = {
    "high":   ["paracetamol", "ibuprofen", "amoxicillin", "ORS"],
    "medium": ["paracetamol", "crocin", "antacid", "cetirizine"],
    "low":    ["crocin", "cetirizine", "antacid"],
}

# ── Keyword-based classifier (simulates trained PySpark LogisticRegression) ───
HIGH_KW = [
    "chest pain", "breathlessness", "shortness of breath", "severe", "high fever",
    "chills", "unconscious", "unresponsive", "stroke", "paralysis", "seizure",
    "convulsion", "heart attack", "coughing blood", "blood in urine", "hemoptysis",
    "extreme fatigue", "weight loss", "persistent cough blood", "blurred vision",
    "difficulty breathing", "wheezing", "allergic reaction", "diabetic emergency",
    "sans lena mushkil", "seene mein dard", "head injury",
]
MEDIUM_KW = [
    "fever", "headache", "vomiting", "dehydration", "body pain", "weakness",
    "dizziness", "fatigue", "nausea", "stomach pain", "joint pain", "swelling",
    "rash", "migraine", "urinary", "burning", "ear pain", "eye redness",
    "muscle cramps", "anxiety", "indigestion", "bloating", "constipation",
    "toothache", "knee pain", "shoulder pain", "bukhar", "sar dard", "pet dard",
    "ulti", "kamzori", "thakan", "abdominal", "diarrhea", "back pain stiffness",
]

def classify(symptoms: str) -> str:
    t = symptoms.lower()
    for kw in HIGH_KW:
        if kw in t:
            return "high"
    for kw in MEDIUM_KW:
        if kw in t:
            return "medium"
    return "low"

# ── API ───────────────────────────────────────────────────────────────────────
class SymptomRequest(BaseModel):
    symptoms: str

@app.post("/predict")
def predict(req: SymptomRequest):
    severity = classify(req.symptoms)
    medicines = [
        {"name": m, "predicted_demand": MEDICINE_DEMAND[m]}
        for m in SEVERITY_MEDICINES[severity]
    ]
    return {"symptoms": req.symptoms, "severity": severity, "medicines": medicines}

@app.get("/data/stats")
def stats():
    from collections import Counter
    counts = Counter(s for _, s in TRAINING_DATA)
    return {"total_samples": len(TRAINING_DATA), "distribution": dict(counts)}

@app.get("/")
def root():
    return {"status": "Grameen AI Health Triage API running", "samples": len(TRAINING_DATA)}
