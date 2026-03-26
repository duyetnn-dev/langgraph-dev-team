from state import GraphState

def po_node(state: GraphState) -> GraphState:
    request = state["po_request"]
    print(f"\n🧑‍💼 [PO] Yêu cầu: {request}")

    messages = state.get("messages", [])
    messages.append(f"[PO] Yêu cầu: {request}")

    return {**state, "messages": messages}