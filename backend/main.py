
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel

from api.qa import ask_question
from connectors.drive_sync import sync_drive


app = FastAPI(
    title="Nimbus Retail RAG API",
    description="Document-based question answering and Google Drive sync.",
    version="1.0.0"
)


class AskRequest(BaseModel):
    question: str


@app.get("/")
def root():
    return {
        "message": "Nimbus Retail RAG API is running."
    }


@app.post("/ask")
def ask(request: AskRequest):
    try:
        result = ask_question(request.question)
        return result
    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )


@app.post("/sync-drive")
def sync():
    try:
        result = sync_drive()
        return {
            "message": "Google Drive sync completed.",
            "result": result
        }
    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )
