from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import os

app = FastAPI(title="PayrollIQ AI")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

class Question(BaseModel):
    question: str

def load_policy():
    path = os.path.join(os.path.dirname(__file__), "..", "data", "hr_policy.txt")
    lines = [l.strip() for l in open(path, encoding="utf-8") if l.strip()]
    return lines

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
    return {"answer": lines[best], "source": "HR Policy", "score": float(scores[best])}