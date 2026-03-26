from langgraph.graph import StateGraph, END
from state import GraphState
from agents.po_agent import po_node
from agents.ba_agent import ba_node
from agents.dev_agent import dev_node
from agents.tester_agent import tester_node

MAX_ITERATIONS = 3  # Giới hạn vòng lặp fix bug

def should_continue(state: GraphState) -> str:
    """Router: quyết định sau Tester thì đi đâu tiếp."""
    if state.get("test_passed"):
        return "end"
    elif state.get("iteration", 0) >= MAX_ITERATIONS:
        print(f"\n⚠️ Đã đạt giới hạn {MAX_ITERATIONS} lần fix. Dừng lại.")
        return "end"
    else:
        return "fix"  # Quay lại Dev để fix

def build_graph() -> StateGraph:
    graph = StateGraph(GraphState)

    # Thêm các nodes
    graph.add_node("po", po_node)
    graph.add_node("ba", ba_node)
    graph.add_node("dev", dev_node)
    graph.add_node("tester", tester_node)

    # Luồng tuyến tính
    graph.set_entry_point("po")
    graph.add_edge("po", "ba")
    graph.add_edge("ba", "dev")
    graph.add_edge("dev", "tester")

    # Conditional edge: Tester -> END hoặc -> Dev (fix)
    graph.add_conditional_edges(
        "tester",
        should_continue,
        {
            "end": END,
            "fix": "dev"   # Vòng lặp fix bug
        }
    )

    return graph.compile()