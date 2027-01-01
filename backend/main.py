from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import os

app = FastAPI(title="PayrollIQ AI")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

class Question(BaseModel):
    question: str

@app.get("/")
def home():
    return {"message": "PayrollIQ AI backend running"}

@app.post("/ask")
def ask(q: Question):
    text = q.question.lower()
    policy_path = os.path.join(os.path.dirname(__file__), "..", "data", "hr_policy.txt")
    policy = open(policy_path, encoding="utf-8").read()
    for line in policy.splitlines():
        key = line.split(":")[0].lower()
        if any(word in text for word in key.split()):
            return {"answer": line, "source": "HR Policy"}
    return {"answer": "Sorry, I could not find this in HR policy. Please contact HR.", "source": "HR Policy"}