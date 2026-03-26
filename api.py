import os, json, asyncio
from dotenv import load_dotenv
load_dotenv()

from fastapi import FastAPI
from fastapi.responses import HTMLResponse, StreamingResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from graph import build_graph
from state import GraphState

app = FastAPI()
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

class PORequest(BaseModel):
    request: str

@app.get("/", response_class=HTMLResponse)
async def serve_ui():
    with open("ui.html", encoding="utf-8") as f:
        return f.read()

@app.post("/run")
async def run_workflow(body: PORequest):
    """Stream từng bước workflow về frontend dưới dạng SSE."""

    async def event_stream():
        graph = build_graph()
        initial_state: GraphState = {
            "po_request": body.request,
            "requirements": None,
            "code": None,
            "test_report": None,
            "test_passed": False,
            "iteration": 0,
            "messages": []
        }

        try:
            for step in graph.stream(initial_state):
                node_name = list(step.keys())[0]
                state = list(step.values())[0]

                # Gửi update về từng node
                payload = {
                    "node": node_name,
                    "iteration": state.get("iteration", 0),
                    "test_passed": state.get("test_passed", False),
                }

                # Gửi nội dung tương ứng từng node
                if node_name == "ba":
                    payload["content"] = state.get("requirements", "")
                elif node_name == "dev":
                    payload["content"] = state.get("code", "")
                elif node_name == "tester":
                    payload["content"] = state.get("test_report", "")
                else:
                    payload["content"] = ""

                yield f"data: {json.dumps(payload, ensure_ascii=False)}\n\n"
                await asyncio.sleep(0.1)

            # Signal hoàn thành
            yield f"data: {json.dumps({'node': 'done', 'test_passed': state.get('test_passed', False)})}\n\n"

        except Exception as e:
            yield f"data: {json.dumps({'node': 'error', 'content': str(e)})}\n\n"

    return StreamingResponse(event_stream(), media_type="text/event-stream")