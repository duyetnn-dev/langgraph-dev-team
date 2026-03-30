import os, json, re
from dotenv import load_dotenv
load_dotenv()

from langchain_openai import ChatOpenAI
from langchain_core.messages import HumanMessage, SystemMessage
from state import GraphState

REACT_PROJECT_PATH = os.getenv("REACT_PROJECT_PATH", "./output")

# ─────────────────────────────────────────────
# PROMPTS
# ─────────────────────────────────────────────

PROMPT_FEATURE_AND_TYPES = """Bạn là Senior Frontend Developer viết TypeScript.

NHIỆM VỤ: Phân tích requirements và trả về 3 phần theo đúng format sau, KHÔNG thêm bất kỳ text nào khác:

LINE_1: <tên thư mục feature, kebab-case, ví dụ: fittrack-pro>
LINE_2: <tên component Page, PascalCase, ví dụ: FitTrackPro>
LINE_3: ---TYPES---
<toàn bộ nội dung file .types.ts bắt đầu từ đây>

Quy tắc cho phần types:
- Dùng interface, không dùng type alias cho object shapes
- Không dùng `any`
- Export tất cả interface/type
- Không có markdown, không có giải thích"""

PROMPT_PAGE = """Bạn là Senior Frontend Developer.

TECH STACK:
- React 19 + TypeScript
- Ant Design v6
- Tailwind CSS v4 (không import '@tailwindcss/vite' trong component)
- react-router v7

PATH ALIASES (bắt buộc, KHÔNG dùng relative path):
- @pages → src/views/pages/
- @components → src/views/components/
- @store → src/store/
- @hooks → src/hooks/
- @types → src/types/
- @constants → src/constants/
- @utils → src/utils/

NHIỆM VỤ: Chỉ viết file Page component, KHÔNG viết gì khác.

QUY TẮC BẮT BUỘC:
1. Tên file: {FeatureName}Page.tsx
2. Phải có `export default {FeatureName}Page;` ở dòng CUỐI CÙNG
3. Không dùng `any`
4. Ant Design v6 API (không dùng v5 API)

OUTPUT: Chỉ trả về nội dung file TSX thuần (không markdown, không giải thích, không ```)."""

PROMPT_ROUTES = """Bạn là Senior Frontend Developer.

NHIỆM VỤ: Cập nhật routes.tsx bằng cách APPEND route mới, KHÔNG thay đổi gì khác.

QUY TẮC TUYỆT ĐỐI:
- KHÔNG xóa bất kỳ route nào đang có
- KHÔNG thêm BrowserRouter, Switch, Suspense
- KHÔNG thay đổi format/style của file gốc
- CHỈ thêm route mới vào routePrivate hoặc routeAuth theo pattern:
  {
    id: "TênPage",
    path: "/đường-dẫn",
    Component: lazy(
      () => import(/** webpackPrefetch: true */ "@pages/feature/TênPage")
    ),
    isProtected: true
  }

OUTPUT: Trả về TOÀN BỘ nội dung file routes.tsx sau khi đã thêm route mới.
Chỉ trả về code thuần (không markdown, không giải thích, không ```)."""

PROMPT_FIX_FILE = """Bạn là Senior Frontend Developer.

NHIỆM VỤ: Fix đúng file được chỉ định dựa theo bug report.

QUY TẮC:
- Giữ nguyên toàn bộ logic không liên quan đến bug
- Với Page file: đảm bảo dòng cuối là `export default XxxPage;`
- Không dùng `any`

OUTPUT: Chỉ trả về nội dung file đã fix (không markdown, không giải thích, không ```)."""


# ─────────────────────────────────────────────
# HELPERS
# ─────────────────────────────────────────────

def _llm() -> ChatOpenAI:
    return ChatOpenAI(
        model="gpt-5.4-mini",
        max_completion_tokens=16000,
    )

def _read_file(path: str) -> str:
    try:
        with open(path, encoding="utf-8") as f:
            return f.read()
    except FileNotFoundError:
        return ""

def _write_file(rel_path: str, content: str, project_root: str):
    full_path = os.path.join(project_root, rel_path)
    os.makedirs(os.path.dirname(full_path), exist_ok=True)
    with open(full_path, "w", encoding="utf-8") as f:
        f.write(content)
    print(f"  ✍️  {rel_path}")

def _clean_response(raw: str) -> str:
    """Loại bỏ markdown code fence nếu model vẫn trả về."""
    text = raw.strip()
    if text.startswith("```"):
        lines = text.split("\n")
        end = -1 if lines[-1].strip() == "```" else len(lines)
        text = "\n".join(lines[1:end]).strip()
    return text

def _validate_tsx(content: str, filename: str) -> list[str]:
    """Kiểm tra file TSX — trả về list lỗi (rỗng = OK)."""
    errors = []
    open_braces = content.count("{") - content.count("}")
    if open_braces > 3:
        errors.append(f"Brace không cân bằng (+{open_braces}) — file có thể bị cắt")
    if "Page.tsx" in filename and "export default" not in content:
        errors.append("Thiếu 'export default'")
    return errors

def _call_llm(system: str, user: str) -> str | None:
    """Gọi LLM với error handling. Trả về None nếu lỗi."""
    try:
        response = _llm().invoke([
            SystemMessage(content=system),
            HumanMessage(content=user),
        ])
        return _clean_response(response.content)
    except Exception as e:
        print(f"  [Dev] LLM error: {e}")
        return None

def _filter_bug_for_file(test_report: str, rel_path: str) -> str:
    """
    [MỚI] Lọc chỉ lấy phần bug report liên quan đến file đang fix.
    Tránh gửi toàn bộ report (có thể chứa bugs của file khác)
    khiến model bị nhiễu và sửa sai chỗ.
    """
    lines = test_report.splitlines()
    relevant = []
    capture = False
    filename = os.path.basename(rel_path)

    for line in lines:
        if rel_path in line or filename in line:
            capture = True
        elif capture and line.strip().startswith("[FILE:") and rel_path not in line:
            capture = False

        if capture:
            relevant.append(line)

    return "\n".join(relevant) if relevant else test_report


# ─────────────────────────────────────────────
# GENERATION: lần đầu (iteration == 0)
# ─────────────────────────────────────────────

def _generate_initial(state: GraphState, project_root: str) -> tuple[dict, list[str]]:
    """
    Sinh code lần đầu.
    [OPT] Gộp Bước 1 (feature name) + Bước 2 (types) thành 1 lần gọi LLM
    để tiết kiệm 1 API call mà không mất chất lượng.
    """
    requirements = state["requirements"]
    project_structure = state.get("project_structure", "")
    current_routes = _read_file(os.path.join(project_root, "src/routes/routes.tsx"))
    new_files = {}
    errors = []

    print("  [Dev] Xác định feature name + sinh types...")
    raw = _call_llm(
        system=PROMPT_FEATURE_AND_TYPES,
        user=f"Requirements:\n{requirements}"
    )

    if not raw:
        return {}, ["fatal: Không thể gọi LLM để sinh types"]

    lines = raw.splitlines()
    feature_dir  = lines[0].strip() if len(lines) > 0 else "generated-feature"
    feature_name = lines[1].strip() if len(lines) > 1 else "GeneratedFeature"

    types_content = ""
    if "---TYPES---" in raw:
        types_content = raw.split("---TYPES---", 1)[1].strip()
    elif len(lines) > 2:
        # Fallback: từ dòng 3 trở đi
        types_content = "\n".join(lines[2:]).strip()

    print(f"  [Dev] Feature: {feature_dir} / {feature_name}Page")

    types_path = f"src/types/{feature_dir}.types.ts"
    page_path  = f"src/views/pages/{feature_dir}/{feature_name}Page.tsx"

    if types_content:
        new_files[types_path] = types_content
        _write_file(types_path, types_content, project_root)
    else:
        errors.append(f"warning: Không sinh được {types_path}")

    # ── Bước 3: Sinh Page component ──
    print(f"  [Dev] Sinh {page_path}...")
    page_prompt  = PROMPT_PAGE.replace("{FeatureName}", feature_name)
    page_content = _call_llm(
        system=page_prompt,
        user=f"""Requirements:
{requirements}

Cấu trúc project hiện tại:
{project_structure}

Types đã sinh (import từ @types/{feature_dir}.types):
{types_content or '(không có)'}

Tên file: {feature_name}Page.tsx
Dòng cuối bắt buộc: export default {feature_name}Page;"""
    )

    if not page_content:
        errors.append(f"fatal: Không sinh được {page_path}")
    else:
        page_errors = _validate_tsx(page_content, page_path)
        if "Thiếu 'export default'" in "\n".join(page_errors):
            page_content += f"\n\nexport default {feature_name}Page;\n"
            page_errors = _validate_tsx(page_content, page_path)

        if page_errors:
            errors.append(f"warning: {'; '.join(page_errors)} — {page_path}")

        new_files[page_path] = page_content
        _write_file(page_path, page_content, project_root)

    # ── Bước 4: Cập nhật routes.tsx ──
    print("  [Dev] Cập nhật routes.tsx...")
    routes_content = _call_llm(
        system=PROMPT_ROUTES,
        user=f"""Feature cần thêm route:
- feature_dir: {feature_dir}
- PageName: {feature_name}Page
- path gợi ý: /{feature_dir}

File routes.tsx hiện tại:
{current_routes}"""
    )

    if not routes_content:
        errors.append("fatal: Không cập nhật được routes.tsx")
    else:
        new_files["src/routes/routes.tsx"] = routes_content
        _write_file("src/routes/routes.tsx", routes_content, project_root)

    return new_files, errors


# ─────────────────────────────────────────────
# FIX: lần lặp tiếp theo (iteration > 0)
# ─────────────────────────────────────────────

def _fix_files(state: GraphState, project_root: str) -> tuple[dict, list[str]]:
    """
    Chỉ fix những file Tester báo lỗi.
    [OPT] Lọc bug report theo từng file trước khi gửi cho LLM.
    """
    test_report = state.get("test_report", "")
    all_files   = state.get("generated_files") or {}
    new_files   = {}
    errors      = []

    mentioned_files = re.findall(r'\[FILE:\s*(src/[^\]]+)\]', test_report)
    files_to_fix    = list(set(mentioned_files)) if mentioned_files else list(all_files.keys())
    print(f"  [Dev] Cần fix {len(files_to_fix)} file(s): {files_to_fix}")

    for rel_path in files_to_fix:
        print(f"  [Dev] Fixing {rel_path}...")
        current_content = _read_file(os.path.join(project_root, rel_path)) or \
                          all_files.get(rel_path, "(file không tồn tại)")

        relevant_bugs = _filter_bug_for_file(test_report, rel_path)

        fixed = _call_llm(
            system=PROMPT_FIX_FILE,
            user=f"""File cần fix: {rel_path}

Nội dung hiện tại:
{current_content}

Bug report (chỉ phần liên quan đến file này):
{relevant_bugs}

Fix đúng lỗi của file này."""
        )

        if not fixed:
            errors.append(f"fatal: Không fix được {rel_path}")
            continue

        if rel_path.endswith((".tsx", ".ts")):
            tsx_errors = _validate_tsx(fixed, rel_path)
            if "Thiếu 'export default'" in "\n".join(tsx_errors):
                component_name = os.path.basename(rel_path).replace(".tsx", "")
                fixed += f"\n\nexport default {component_name};\n"
                tsx_errors = _validate_tsx(fixed, rel_path)
            if tsx_errors:
                errors.append(f"warning: {'; '.join(tsx_errors)} — {rel_path}")

        new_files[rel_path] = fixed
        _write_file(rel_path, fixed, project_root)

    return new_files, errors


# ─────────────────────────────────────────────
# NODE CHÍNH
# ─────────────────────────────────────────────

def dev_node(state: GraphState) -> GraphState:
    iteration = state.get("iteration", 0)
    print(f"\n💻 [Dev] Đang viết code (lần {iteration + 1})...")

    project_root = os.path.abspath(REACT_PROJECT_PATH)

    if iteration == 0:
        new_files, errors = _generate_initial(state, project_root)
    else:
        new_files, errors = _fix_files(state, project_root)

    all_files = {**(state.get("generated_files") or {}), **new_files}
    written   = list(new_files.keys())
    print(f"  [Dev] Hoàn thành {len(written)} file(s)")

    messages = state.get("messages", [])
    messages.append(f"[Dev] Lần {iteration+1}: {', '.join(written[:5])}")

    fatal_errors   = [e for e in errors if e.startswith("fatal:")]
    warning_errors = [e for e in errors if e.startswith("warning:")]

    if fatal_errors:
        error_msg = "; ".join(fatal_errors)
        print(f"  [Dev] ❌ Fatal: {error_msg}")
    elif warning_errors:
        error_msg = "; ".join(warning_errors)   # graph.py sẽ không dừng với warning
        print(f"  [Dev] ⚠️ Warning: {error_msg}")
    else:
        error_msg = None

    return {
        **state,
        "code": json.dumps(all_files, ensure_ascii=False, indent=2),
        "generated_files": all_files,
        "messages": messages,
        "error": error_msg,
    }