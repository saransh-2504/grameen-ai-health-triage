<div align="center">

# 🏥 Grameen AI Health Triage
### AI-Powered Symptom Severity Detection + Medicine Demand Predictor

[![Python](https://img.shields.io/badge/Python-3.10+-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://python.org)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.100+-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![React](https://img.shields.io/badge/React-18+-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev)
[![Databricks](https://img.shields.io/badge/Databricks-ML-FF3621?style=for-the-badge&logo=databricks&logoColor=white)](https://databricks.com)
[![Three.js](https://img.shields.io/badge/Three.js-3D_UI-000000?style=for-the-badge&logo=three.js&logoColor=white)](https://threejs.org)

> Built for rural healthcare — predicts symptom severity (Low / Medium / High) and forecasts medicine demand using a PySpark ML pipeline trained on Databricks.

![Demo Preview](https://img.shields.io/badge/Status-Hackathon_Ready-00ff96?style=for-the-badge)

</div>

---

## 📌 Table of Contents

- [Overview](#-overview)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [How It Works](#-how-it-works)
- [Dataset](#-dataset)
- [Local Setup](#-local-setup)
- [API Reference](#-api-reference)
- [Deployment](#-deployment)
- [Screenshots](#-screenshots)

---

## 🌍 Overview

**Grameen AI Health Triage** is a full-stack AI application designed to assist rural healthcare workers and patients in quickly assessing symptom severity and predicting medicine demand.

The core ML model is built and trained on **Databricks** using **Apache PySpark's MLlib** — a production-grade distributed ML framework. The model takes free-text symptom input (English or Hindi/Indic) and classifies it into three severity levels: **Low**, **Medium**, or **High**.

A secondary AI feature predicts **weekly medicine demand** for common drugs based on the diagnosed severity, helping rural clinics manage their inventory proactively.

---

## ✨ Features

| Feature | Description |
|---|---|
| 🤖 **NLP Symptom Classifier** | PySpark ML pipeline: Tokenizer → HashingTF → StringIndexer → Logistic Regression |
| 🌐 **Bilingual Input** | Supports English and Hindi/Indic symptoms (e.g. `bukhar sar dard`) |
| 📊 **Medicine Demand Predictor** | Aggregates historical demand data to forecast weekly medicine needs |
| ⚡ **FastAPI Backend** | REST API with `/predict` endpoint, CORS-enabled, production-ready |
| 🎨 **3D Immersive UI** | React + Three.js with DNA helix, particle field, and glassmorphism design |
| 📱 **Responsive Design** | Works on desktop and mobile |
| 🚀 **One-click Deploy** | Backend on Render, Frontend on Vercel |

---

## 🛠 Tech Stack

### Data Engineering & AI (Databricks)
- **Apache Spark / PySpark** — distributed data processing
- **Delta Tables** — managed storage (serverless-compatible, no DBFS paths)
- **PySpark MLlib** — ML pipeline with `Tokenizer`, `HashingTF (numFeatures=1000)`, `StringIndexer`, `LogisticRegression`

### Backend
- **FastAPI** — async Python REST API
- **Uvicorn** — ASGI server
- **Pydantic** — request/response validation

### Frontend
- **React 18** + **TypeScript** — component-based UI
- **Three.js** + **@react-three/fiber** + **@react-three/drei** — 3D background (DNA helix, particle starfield, floating orbs)
- **Tailwind CSS v4** — utility-first styling
- **Axios** — HTTP client for API calls
- **Vite** — build tool

---

## 📁 Project Structure

```
grameen-ai-health-triage/
│
├── Grameen_AI_Health_Triage.py     # Databricks notebook (PySpark ML pipeline)
│
├── backend/
│   ├── main.py                     # FastAPI app — /predict endpoint
│   └── requirements.txt            # Python dependencies
│
├── frontend/
│   ├── src/
│   │   ├── App.tsx                 # Main UI — input, results, medicine cards
│   │   ├── main.tsx                # React entry point
│   │   ├── index.css               # Global styles + animations
│   │   └── components/
│   │       └── ParticleBackground.tsx  # Three.js 3D scene
│   ├── index.html
│   ├── vite.config.ts
│   ├── tsconfig.json
│   └── .env                        # VITE_API_URL (set before deploy)
│
└── README.md
```

---

## 🧠 How It Works

### 1. Data Engineering (Databricks)

```python
# Raw symptom data loaded into a PySpark DataFrame
data = [("fever headache", "medium"), ("chest pain breathlessness", "high"), ...]
df = spark.createDataFrame(data, ["symptoms", "severity"])

# Persisted as a managed Delta Table
df.write.format("delta").mode("overwrite").saveAsTable("health_data")
```

### 2. ML Pipeline (PySpark MLlib)

```
Raw Text → Tokenizer → HashingTF (1000 features) → StringIndexer → LogisticRegression
```

```python
pipeline = Pipeline(stages=[tokenizer, hashingTF, indexer, lr])
model = pipeline.fit(df)

# Dynamic label mapping (not hardcoded)
label_order = model.stages[2].labels   # e.g. ['low', 'medium', 'high']
```

### 3. Severity Prediction

```python
test = spark.createDataFrame([("bukhar sar dard",)], ["symptoms"])
prediction = model.transform(test)
# → severity_level: "medium"
```

### 4. Medicine Demand Prediction

```python
# Historical demand aggregated per medicine
prediction_med = med_df.groupBy("medicine").agg(avg("demand").alias("predicted_demand"))
# → paracetamol: 123 units/week, ORS: 140 units/week, ...
```

### 5. FastAPI Simulates the Trained Model

The backend replicates the trained PySpark classifier logic using keyword-based rules (same training data), so the app runs without a live Databricks connection — perfect for demos and hackathons.

---

## 📊 Dataset

### Symptom Training Data — 113 samples

| Severity | Count | Examples |
|---|---|---|
| 🔴 High | ~40 | chest pain breathlessness, seizure convulsion, stroke paralysis, sans lena mushkil |
| 🟡 Medium | ~40 | fever headache, nausea stomach pain, bukhar sar dard, joint pain swelling |
| 🟢 Low | ~33 | cold cough, mild fever, runny nose sneezing, gala dard halka bukhar |

### Medicine Demand Data — 54 records (9 medicines × 6 readings)

| Medicine | Avg Predicted Demand |
|---|---|
| ORS | 140 units/week |
| Paracetamol | 123 units/week |
| Antacid | 110 units/week |
| Crocin | 93 units/week |
| Ibuprofen | 83 units/week |
| Aspirin | 73 units/week |
| Amoxicillin | 65 units/week |
| Cetirizine | 53 units/week |
| Insulin | 45 units/week |

---

## 🚀 Local Setup

### Prerequisites

- Python 3.10+
- Node.js 18+
- npm

### 1. Clone the repo

```bash
git clone https://github.com/saransh-2504/grameen-ai-health-triage.git
cd grameen-ai-health-triage
```

### 2. Start the Backend

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload
```

Backend runs at → `http://localhost:8000`

Verify: open `http://localhost:8000/docs` for the interactive Swagger UI.

### 3. Start the Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at → `http://localhost:5173`

> Make sure `frontend/.env` has:
> ```
> VITE_API_URL=http://localhost:8000
> ```

---

## 📡 API Reference

### `POST /predict`

Predicts symptom severity and returns recommended medicines with demand forecast.

**Request**
```json
{
  "symptoms": "fever headache body pain"
}
```

**Response**
```json
{
  "symptoms": "fever headache body pain",
  "severity": "medium",
  "medicines": [
    { "name": "paracetamol", "predicted_demand": 123 },
    { "name": "crocin",      "predicted_demand": 93  },
    { "name": "antacid",     "predicted_demand": 110 },
    { "name": "cetirizine",  "predicted_demand": 53  }
  ]
}
```

**Severity values:** `"low"` | `"medium"` | `"high"`

---

### `GET /data/stats`

Returns training dataset distribution.

**Response**
```json
{
  "total_samples": 113,
  "distribution": { "high": 40, "medium": 40, "low": 33 }
}
```

---

### `GET /`

Health check.

```json
{ "status": "Grameen AI Health Triage API running", "samples": 113 }
```

---

## ☁️ Deployment

### Backend → Render (Free)

1. Push this repo to GitHub
2. Go to [render.com](https://render.com) → **New Web Service**
3. Connect your GitHub repo, set root directory to `backend`
4. **Build command:** `pip install -r requirements.txt`
5. **Start command:** `uvicorn main:app --host 0.0.0.0 --port $PORT`
6. Deploy → copy the URL (e.g. `https://grameen-api.onrender.com`)

### Frontend → Vercel (Free)

1. Go to [vercel.com](https://vercel.com) → **New Project** → Import repo
2. Set **Root Directory** to `frontend`
3. Add **Environment Variable:**
   ```
   VITE_API_URL = https://grameen-api.onrender.com
   ```
4. Click **Deploy** — done in ~60 seconds

---

## 🏆 Hackathon Context

This project was built for a hackathon focused on **AI for rural healthcare in India**.

**Problem:** Rural healthcare workers lack tools to quickly triage patients and manage medicine inventory.

**Solution:** A lightweight AI system that:
1. Takes symptom input in natural language (English or Hindi)
2. Instantly classifies severity using a trained ML model
3. Recommends medicines and predicts weekly demand for inventory planning

**Impact:** Helps frontline health workers (ASHAs, ANMs) make faster, data-driven decisions without needing medical expertise.

---

## 👨‍💻 Author

**Saransh** — [@saransh-2504](https://github.com/saransh-2504)

---

<div align="center">
  <sub>Built with ❤️ using Databricks · PySpark · FastAPI · React · Three.js</sub>
</div>
