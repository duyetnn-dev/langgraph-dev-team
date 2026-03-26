from langchain_openai import ChatOpenAI
from langchain_core.messages import HumanMessage, SystemMessage
from state import GraphState


DEV_SYSTEM_PROMPT = """Bạn là Senior Frontend Developer.
Nhiệm vụ: Dựa trên requirements, viết code landing page hoàn chỉnh.
Yêu cầu kỹ thuật:
- React + TypeScript (.tsx)
- Tailwind CSS (utility classes only, không dùng custom CSS)
- Responsive design (mobile-first)
- Clean, readable code với comments
- Export default component
Trả về DUY NHẤT code tsx hoàn chỉnh trong một code block, không giải thích thêm."""

DEV_FIX_PROMPT = """Bạn là Senior Frontend Developer.
Nhiệm vụ: Fix các lỗi được báo cáo bởi Tester.
Giữ nguyên toàn bộ tính năng, chỉ sửa những gì bị lỗi.
Trả về code đã fix hoàn chỉnh trong một code block."""

def dev_node(state: GraphState) -> GraphState:
    llm = ChatOpenAI(model="gpt-4o", temperature=0.2)

    iteration = state.get("iteration", 0)
    print(f"\n💻 [Dev] Đang viết code (lần {iteration + 1})...")

    if iteration == 0:
        # Lần đầu: sinh code từ requirements
        prompt = f"Requirements:\n{state['requirements']}"
        system = DEV_SYSTEM_PROMPT
    else:
        # Fix bug từ tester report
        prompt = f"""Code hiện tại:
{state['code']}

Lỗi từ Tester:
{state['test_report']}"""
        system = DEV_FIX_PROMPT

    response = llm.invoke([
        SystemMessage(content=system),
        HumanMessage(content=prompt)
    ])

    code = response.content
    # Trích xuất code block nếu có
    if "```" in code:
        parts = code.split("```")
        for part in parts:
            if part.startswith("tsx") or part.startswith("typescript"):
                code = part.split("\n", 1)[1] if "\n" in part else part
                break

    print(f"[Dev] Đã sinh code ({len(code)} chars)")

    messages = state.get("messages", [])
    messages.append(f"[Dev] Đã viết code lần {iteration + 1}")

    return {**state, "code": code, "messages": messages}