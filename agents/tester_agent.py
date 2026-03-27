import os, json, math
from langchain_openai import ChatOpenAI
from langchain_core.messages import HumanMessage, SystemMessage
from state import GraphState

REACT_PROJECT_PATH = os.getenv("REACT_PROJECT_PATH", "./output")

# Token budget cho Tester output:
# - Tester cần viết nhận xét cho từng file + VERDICT
# - Ước tính: mỗi 1000 token input code → cần ~150 token output để review
# - Clamp trong khoảng [1500, 8000] để tránh quá rẻ tiền hoặc quá đắt
_TOKENS_PER_1K_CODE  = 150
_MIN_TOKENS          = 1500
_MAX_TOKENS          = 12000

def _calc_max_completion_tokens(total_chars: int) -> int:
    """
    Tính max_completion_tokens động dựa trên tổng kích thước code Dev sinh ra.

    Công thức:
      code_tokens ≈ total_chars / 4       (1 token ~ 4 ký tự)
      needed      = code_tokens / 1000 * _TOKENS_PER_1K_CODE
      result      = clamp(needed, MIN, MAX) làm tròn lên bội số 500

    Ví dụ — FitTrackPro (~21 000 ký tự):
      code_tokens ≈ 5 250
      needed      ≈ 788  → clamp lên _MIN = 1 500 → kết quả: 1500

    Ví dụ — project lớn (~60 000 ký tự):
      code_tokens ≈ 15 000
      needed      ≈ 2 250 → làm tròn lên 2500  → kết quả: 2500
    """
    code_tokens = total_chars / 4
    needed      = (code_tokens / 1000) * _TOKENS_PER_1K_CODE
    clamped     = max(_MIN_TOKENS, min(_MAX_TOKENS, needed))
    return math.ceil(clamped / 500) * 500   # bội số 500

TESTER_SYSTEM_PROMPT = """Bạn là QA Engineer chuyên React 19 + TypeScript + Ant Design v6.

[STRUCTURE CHECK]
- Page file đặt tên đúng {Name}Page.tsx? Default export ở dòng cuối?
- Import dùng path aliases (@pages, @store, @hooks...)? Không có relative path?
- KHÔNG có index.tsx?
- routes.tsx đã được cập nhật với lazy import mới?

[CODE QUALITY]
- TypeScript không dùng `any`?
- Ant Design v6 API đúng không? (v6 có breaking changes so với v5)
- Tailwind v4 syntax đúng không? (không import @tailwindcss/vite trong component)

[REQUIREMENTS]
- Tất cả yêu cầu BA đã implement đủ?

Khi báo lỗi, PHẢI ghi đúng format:
[FILE: src/đường/dẫn/file.tsx] mô tả lỗi cụ thể

Kết thúc bắt buộc bằng một trong hai:
VERDICT: PASS
VERDICT: FAIL"""


def _read_files_from_disk(files: dict, project_root: str) -> dict:
    """
    Đọc TOÀN BỘ nội dung file từ disk — không cắt, không truncate.

    Lý do không cắt:
    - File lớn nhất thực tế (~18KB / ~4600 tokens) vẫn nằm trong context
      limit 128k của gpt-5.4-nano.
    - Cắt file sinh ra artifact "... [N ký tự bị bỏ qua] ..." khiến Tester
      báo false-negative "file bị cắt" dù file trên disk hoàn toàn hợp lệ.
    - `export default` nằm ở CUỐI file — nếu cắt phần giữa+cuối thì
      Tester không thấy và luôn FAIL.

    Chỉ giới hạn nếu tổng tất cả files vượt 80k ký tự (~20k tokens):
    khi đó mới cắt từng file theo tỉ lệ, nhưng vẫn giữ 2000 ký tự cuối.
    """
    result = {}
    total_chars = sum(
        os.path.getsize(os.path.join(project_root, p))
        for p in files.keys()
        if os.path.exists(os.path.join(project_root, p))
    )
    # Nếu tổng < 80k ký tự (~20k tokens): đọc full tất cả
    read_full = total_chars < 80_000

    for rel_path in files.keys():
        full_path = os.path.join(project_root, rel_path)
        try:
            with open(full_path, encoding="utf-8") as f:
                content = f.read()
            char_count = len(content)

            if read_full:
                # Đọc toàn bộ — đây là path thông thường
                result[rel_path] = content
            else:
                # Fallback khi project quá lớn:
                # Giữ 60% đầu + 2000 cuối để luôn thấy export default
                keep_head = max(3000, int(char_count * 0.6))
                if char_count > keep_head + 2000:
                    result[rel_path] = content[:keep_head] + content[-2000:]
                else:
                    result[rel_path] = content

            print(f"  [Tester] Đọc {rel_path} ({char_count} ký tự, full={read_full})")
        except FileNotFoundError:
            result[rel_path] = "[FILE NOT FOUND ON DISK — Dev chưa ghi file này]"
            print(f"  [Tester] ⚠️ Không tìm thấy: {rel_path}")
    return result


def tester_node(state: GraphState) -> GraphState:
    iteration = state.get("iteration", 0)
    print(f"\n🧪 [Tester] Kiểm thử lần {iteration + 1}...")

    project_root = os.path.abspath(REACT_PROJECT_PATH)
    files = state.get("generated_files") or {}

    if not files:
        print("[Tester] Không có file nào để test")
        messages = state.get("messages", [])
        messages.append(f"[Tester] FAIL lần {iteration+1} — không có file")
        return {
            **state,
            "test_report": "VERDICT: FAIL\n[FILE: ?] Không có file nào được sinh ra.",
            "test_passed": False,
            "iteration": iteration + 1,
            "messages": messages,
        }

    # Đọc file từ disk trước — cần total_chars để tính token budget
    files_content = _read_files_from_disk(files, project_root)

    # Tính tổng ký tự thực tế của code đã đọc được
    total_chars = sum(len(c) for c in files_content.values())
    max_tokens  = _calc_max_completion_tokens(total_chars)
    print(f"  [Tester] Tổng code: {total_chars} ký tự → max_completion_tokens={max_tokens}")

    llm = ChatOpenAI(
        model="gpt-5.4-nano",
        max_completion_tokens=max_tokens,
    )

    try:
        response = llm.invoke([
            SystemMessage(content=TESTER_SYSTEM_PROMPT),
            HumanMessage(content=f"""REQUIREMENTS:
{state.get('requirements', '')[:1000]}

FILES CẦN REVIEW ({len(files)} files):
{json.dumps(files_content, ensure_ascii=False, indent=2)}
"""),
        ])
    except Exception as e:
        print(f"[Tester] LLM error: {e}")
        return {**state, "error": f"Tester LLM error: {e}"}

    report = response.content
    test_passed = "VERDICT: PASS" in report

    print(f"[Tester] {'✅ PASS' if test_passed else '❌ FAIL'}")
    if not test_passed:
        # In ra bug report ngắn gọn để dễ debug
        bug_lines = [l for l in report.splitlines() if "[FILE:" in l or "VERDICT" in l]
        for line in bug_lines[:5]:
            print(f"  {line}")

    messages = state.get("messages", [])
    messages.append(f"[Tester] {'PASS' if test_passed else 'FAIL'} lần {iteration+1}")

    return {
        **state,
        "test_report": report,
        "test_passed": test_passed,
        "iteration": iteration + 1,
        "messages": messages,
    }