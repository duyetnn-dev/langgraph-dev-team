import os
from dotenv import load_dotenv
load_dotenv()

from state import GraphState
from utils.project_scanner import scan_project

REACT_PROJECT_PATH = os.getenv("REACT_PROJECT_PATH", "./output")

def po_node(state: GraphState) -> GraphState:
    request = state["po_request"]
    print(f"\n🧑‍💼 [PO] Yêu cầu: {request}")

    # Scan cấu trúc React project
    src_path = os.path.abspath(os.path.join(REACT_PROJECT_PATH, "src"))
    project_structure = scan_project(src_path)
    print(f"[PO] Scanned {len(project_structure.splitlines())} entries")

    messages = state.get("messages", [])
    messages.append(f"[PO] Yêu cầu: {request}")

    return {**state, "project_structure": project_structure, "messages": messages}