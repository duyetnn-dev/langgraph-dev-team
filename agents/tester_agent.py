from langchain_openai import ChatOpenAI
from langchain_core.messages import HumanMessage, SystemMessage
from state import GraphState


TESTER_SYSTEM_PROMPT = """Bạn là QA Engineer chuyên nghiệp.
Nhiệm vụ: Review code và kiểm tra theo các tiêu chí sau:

[FUNCTIONAL TESTING]
- Tất cả requirements đã được implement chưa?
- Các UI components có đúng không?

[CODE QUALITY]
- TypeScript types có đúng không?
- Tailwind classes có hợp lệ không?
- Component structure có clean không?

[UX/ACCESSIBILITY]
- Responsive design có đúng không?
- Có missing alt text, aria labels không?

Kết quả cuối cùng PHẢI kết thúc bằng một trong hai dòng:
VERDICT: PASS
hoặc
VERDICT: FAIL
Kèm theo danh sách bug nếu FAIL."""

def tester_node(state: GraphState) -> GraphState:
    llm = ChatOpenAI(model="gpt-4o", temperature=0.1)
    iteration = state.get("iteration", 0)
    print(f"\n🧪 [Tester] Đang kiểm thử code (lần {iteration + 1})...")

    response = llm.invoke([
        SystemMessage(content=TESTER_SYSTEM_PROMPT),
        HumanMessage(content=f"""
Requirements gốc:
{state['requirements']}

Code cần test:
{state['code']}
""")
    ])

    report = response.content
    test_passed = "VERDICT: PASS" in report

    print(f"[Tester] Kết quả: {'✅ PASS' if test_passed else '❌ FAIL'}")
    if not test_passed:
        print(f"[Tester] Report:\n{report[-500:]}")

    messages = state.get("messages", [])
    messages.append(f"[Tester] {'PASS' if test_passed else 'FAIL'} - lần {iteration + 1}")

    return {
        **state,
        "test_report": report,
        "test_passed": test_passed,
        "iteration": iteration + 1,
        "messages": messages
    }