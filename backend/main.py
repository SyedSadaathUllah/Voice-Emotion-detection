from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from transformers import pipeline
import shutil
import os
import uuid

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

mood_detection = pipeline(
    "text-classification",
    model="j-hartmann/emotion-english-distilroberta-base"
)

speech_to_text = pipeline(
    "automatic-speech-recognition",
    model="openai/whisper-small"
)


class TextRequest(BaseModel):
    text: str


@app.post("/predict")
async def predict_emotion(file: UploadFile = File(...)):

    temp_filename = f"temp_{uuid.uuid4()}.wav"

    try:
        with open(temp_filename, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)

        transcription = speech_to_text(temp_filename, return_timestamps=True)
        text = transcription["text"]

        result = mood_detection(text)

        return {
            "filename": file.filename,
            "transcription": text,
            "emotion": result[0]["label"],
            "confidence": result[0]["score"]
        }

    finally:
        if os.path.exists(temp_filename):
            os.remove(temp_filename)

@app.post("/predict-text")
async def predict_text(data: TextRequest):

    result = mood_detection(data.text)

    return {
        "text": data.text,
        "emotion": result[0]["label"],
        "confidence": result[0]["score"]
    }