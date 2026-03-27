import os, json
from langchain_openai import ChatOpenAI
from langchain_core.messages import HumanMessage, SystemMessage
from state import GraphState

REACT_PROJECT_PATH = os.getenv("REACT_PROJECT_PATH", "./output")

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

def _read_generated_files(files: dict, project_root: str) -> dict:
    """
    [MỚI] Đọc nội dung file thực tế từ disk thay vì dùng in-memory content bị cắt.
    Trả về dict {path: content} với đủ context để review.
    """
    result = {}
    for rel_path in files.keys():
        full_path = os.path.join(project_root, rel_path)
        try:
            with open(full_path, encoding="utf-8") as f:
                content = f.read()
            # Giữ tối đa 1200 ký tự — đủ để Tester đánh giá structure + imports
            result[rel_path] = content[:1200] + ("..." if len(content) > 1200 else "")
        except FileNotFoundError:
            result[rel_path] = "[FILE NOT FOUND ON DISK]"
    return result

def tester_node(state: GraphState) -> GraphState:
    iteration = state.get("iteration", 0)
    print(f"\n🧪 [Tester] Kiểm thử lần {iteration + 1}...")

    llm = ChatOpenAI(model="gpt-5.4-nano", max_completion_tokens=4000)
    project_root = os.path.abspath(REACT_PROJECT_PATH)

    files = state.get("generated_files") or {}
    files_content = _read_generated_files(files, project_root)

    try:
        response = llm.invoke([
            SystemMessage(content=TESTER_SYSTEM_PROMPT),
            HumanMessage(content=f"""
REQUIREMENTS: {state.get('requirements','')[:800]}

FILES ({len(files)} files):
{json.dumps(files_content, ensure_ascii=False, indent=2)}
"""),
        ])
    except Exception as e:
        print(f"[Tester] LLM error: {e}")
        return {**state, "error": f"Tester LLM error: {e}"}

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