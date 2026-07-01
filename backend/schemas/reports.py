from pydantic import BaseModel
from typing import List

class ExtractedResume(BaseModel):
    name: str
    email: str
    skills: List[str]
    experience: List[str]
    projects: List[str]

class JobMatchReport(BaseModel):
    match_percentage: int
    matched_skills: List[str]
    missing_skills: List[str]
    resume_feedback: str
    keyword_suggestions: List[str]

class InterviewQuestion(BaseModel):
    id: int
    question: str
    core_concept: str
    expected_keywords: List[str]

class MockInterviewSession(BaseModel):
    candidate_name: str
    target_role: str
    questions: List[InterviewQuestion]

class AnswerEvaluationReport(BaseModel):
    transcription: str
    technical_accuracy_score: int
    correct_concepts_mentioned: List[str]
    missing_concepts: List[str]
    communication_feedback: str
    exemplary_answer: str