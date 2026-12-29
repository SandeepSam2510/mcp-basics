import json
import logging
import os

from dotenv import load_dotenv

load_dotenv()

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse

from agent import ChatRequest, ChatResponse, run_turn
from evaluation import evaluate_agent

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="Restaurant Assistant API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=os.getenv("CORS_ORIGINS", "*").split(","),
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.post("/chat", response_model=ChatResponse)
async def chat(req: ChatRequest):
    return await run_turn(req)


@app.post("/chat/stream")
async def chat_stream(req: ChatRequest):
    """Jev answers (event "jev"), streamed as one NDJSON line."""

    def line(event: dict) -> str:
        return json.dumps(event) + chr(10)

    async def events():
        turn = await run_turn(req)
        yield line({"type": "jev", "jev": turn.jev, "state": turn.state})

    return StreamingResponse(events(), media_type="application/x-ndjson")


@app.post("/evaluate")
async def evaluate(judge: bool = True, scenario: list[str] | None = None):
    """Run the scripted evaluation scenarios against the agent and return scores."""
    return await evaluate_agent(use_judge=judge, names=scenario)


@app.get("/health")
async def health():
    return {"status": "ok"}
