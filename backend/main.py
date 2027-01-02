from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import os, requests

app = FastAPI(title="PayrollIQ AI")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

class Question(BaseModel):
    question: str

def load_policy():
    path = os.path.join(os.path.dirname(__file__), "..", "data", "hr_policy.txt")
    return [l.strip() for l in open(path, encoding="utf-8") if l.strip()]

def generate(question, context):
    key = os.getenv("GEMINI_API_KEY")
    if not key:
        return context
    prompt = f"Answer using only this HR policy. Be short and friendly.\nPolicy: {context}\nQuestion: {question}"
    for model in ["gemini-3.8-flash", "gemini-3.8-flash-lite", "gemini-2.5-flash"]:
        try:
            url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
            r = requests.post(url, params={"key": key}, json={"contents": [{"parts": [{"text": prompt}]}]}, timeout=30)
            data = r.json()
            if "candidates" in data:
                return data["candidates"][0]["content"]["parts"][0]["text"]
        except Exception:
            pass
    return context

@app.get("/")
def home():
    return {"message": "PayrollIQ AI backend running"}

@app.post("/ask")
def ask(q: Question):
    lines = load_policy()
    vectorizer = TfidfVectorizer()
    matrix = vectorizer.fit_transform(lines + [q.question])
    scores = cosine_similarity(matrix[-1], matrix[:-1])[0]
    best = scores.argmax()
    if scores[best] < 0.15:
        return {"answer": "Sorry, I could not find this in HR policy. Please contact HR.", "source": "HR Policy", "score": float(scores[best])}
    context = lines[best]
    return {"answer": generate(q.question, context), "source": context, "score": float(scores[best])}