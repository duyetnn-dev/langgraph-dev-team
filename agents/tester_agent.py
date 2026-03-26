import json
from langchain_openai import ChatOpenAI
from langchain_core.messages import HumanMessage, SystemMessage
from state import GraphState

TESTER_SYSTEM_PROMPT = """Bạn là QA Engineer chuyên React 19 + TypeScript + Ant Design v6.

[STRUCTURE CHECK]
- Page file đặt tên đúng {Name}Page.tsx? Default export?
- Import dùng path aliases (@pages, @store, @hooks...)? Không có relative path?
- KHÔNG có index.tsx?
- routes.tsx đã được cập nhật với lazy import mới?

[CODE QUALITY]
- TypeScript không dùng any?
- Ant Design v6 API đúng không? (v6 có breaking changes so với v5)
- Tailwind v4 syntax đúng không?

[REQUIREMENTS]
- Tất cả yêu cầu BA đã implement?

Kết thúc bắt buộc bằng:
VERDICT: PASS
hoặc
VERDICT: FAIL
Kèm bug cụ thể: [FILE: src/...] mô tả lỗi"""

def tester_node(state: GraphState) -> GraphState:
    iteration = state.get("iteration", 0)
    print(f"\n🧪 [Tester] Kiểm thử lần {iteration + 1}...")

    llm = ChatOpenAI(model="gpt-4o", temperature=0.1, max_tokens=1000)

    files = state.get("generated_files") or {}
    files_summary = {
        path: {"lines": len(c.split("\n")), "content": c[:400] + "..."}
        for path, c in files.items()
    }

    response = llm.invoke([
        SystemMessage(content=TESTER_SYSTEM_PROMPT),
        HumanMessage(content=f"""
REQUIREMENTS: {state.get('requirements','')[:500]}

FILES ({len(files)} files):
{json.dumps(files_summary, ensure_ascii=False, indent=2)}
"""),
    ])

    report = response.content
    test_passed = "VERDICT: PASS" in report
    print(f"[Tester] {'✅ PASS' if test_passed else '❌ FAIL'}")

    messages = state.get("messages", [])
    messages.append(f"[Tester] {'PASS' if test_passed else 'FAIL'} lần {iteration+1}")

    return {
        **state,
        "test_report": report,
        "test_passed": test_passed,
        "iteration": iteration + 1,
        "messages": messages,
    }