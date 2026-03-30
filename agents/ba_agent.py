from langchain_openai import ChatOpenAI
from langchain_core.messages import HumanMessage, SystemMessage
from state import GraphState

BA_SYSTEM_PROMPT = """Bạn là Business Analyst chuyên nghiệp.
Nhiệm vụ: Phân tích yêu cầu từ PO và tạo ra một bộ requirements chi tiết bao gồm:
1. Functional Requirements (FR) — các tính năng cụ thể
2. Non-Functional Requirements (NFR) — hiệu năng, UX, responsive
3. UI Components cần thiết
4. User Stories dạng "As a user, I want..."
Trả lời bằng tiếng Việt, format rõ ràng với đánh số."""

def ba_node(state: GraphState) -> GraphState:
    llm = ChatOpenAI(model="gpt-5.4-mini", max_completion_tokens=6000)
    print("\n📋 [BA] Đang phân tích requirements...")

    try:
        response = llm.invoke([
            SystemMessage(content=BA_SYSTEM_PROMPT),
            HumanMessage(content=f"Yêu cầu từ PO: {state['po_request']}")
        ])
    except Exception as e:
        print(f"[BA] LLM error: {e}")
        return {**state, "error": f"fatal: BA LLM error: {e}"}

    requirements = response.content
    print(f"[BA] Requirements ({len(requirements)} chars):\n{requirements[:300]}...")

    messages = state.get("messages", [])
    messages.append(f"[BA] Đã tạo requirements ({len(requirements)} chars)")

    return {**state, "requirements": requirements, "messages": messages, "error": None}