import os, json
from dotenv import load_dotenv
load_dotenv()

from langchain_openai import ChatOpenAI
from langchain_core.messages import HumanMessage, SystemMessage
from state import GraphState

REACT_PROJECT_PATH = os.getenv("REACT_PROJECT_PATH", "./output")

# ─────────────────────────────────────────────
# PROMPTS — mỗi file có prompt riêng, ngắn gọn
# để model tập trung 100% vào 1 nhiệm vụ
# ─────────────────────────────────────────────

PROMPT_TYPES = """Bạn là Senior Frontend Developer viết TypeScript.

NHIỆM VỤ: Chỉ viết file types, KHÔNG viết gì khác.

QUY TẮC:
- Dùng interface, không dùng type alias cho object shapes
- Không dùng `any`
- Export tất cả các interface/type

OUTPUT: Chỉ trả về nội dung file TypeScript thuần (không markdown, không giải thích, không ```).
File phải bắt đầu bằng dòng đầu tiên là code, không có preamble."""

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

OUTPUT: Chỉ trả về nội dung file TSX thuần (không markdown, không giải thích, không ```).
File PHẢI kết thúc bằng đúng một dòng: export default {FeatureName}Page;"""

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

def _llm():
    """Khởi tạo LLM. Dùng max_completion_tokens cho reasoning model."""
    return ChatOpenAI(
        model="gpt-5.4-mini",
        max_completion_tokens=16000,   # reasoning model dùng param này, không phải max_tokens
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
    """Loại bỏ markdown code fence nếu model vẫn trả về dù đã dặn không."""
    text = raw.strip()
    if text.startswith("```"):
        lines = text.split("\n")
        end = -1 if lines[-1].strip() == "```" else len(lines)
        text = "\n".join(lines[1:end]).strip()
    return text

def _validate_tsx(content: str, filename: str) -> list[str]:
    """Kiểm tra file TSX trước khi ghi — trả về list lỗi (rỗng = OK)."""
    errors = []
    open_braces = content.count("{") - content.count("}")
    if open_braces > 3:
        errors.append(f"Brace không cân bằng (+{open_braces}) — file có thể bị cắt")
    if "Page.tsx" in filename and "export default" not in content:
        errors.append("Thiếu 'export default' — file Page bắt buộc phải có")
    return errors

def _call_llm(system: str, user: str) -> str | None:
    """Gọi LLM với error handling. Trả về None nếu lỗi."""
    try:
        llm = _llm()
        response = llm.invoke([
            SystemMessage(content=system),
            HumanMessage(content=user),
        ])
        return _clean_response(response.content)
    except Exception as e:
        print(f"  [Dev] LLM error: {e}")
        return None

def _extract_feature_name(requirements: str) -> str:
    """Lấy feature name từ requirements để đặt tên file."""
    # Model sẽ tự xác định tên phù hợp, đây chỉ là fallback
    return "generated-feature"


# ─────────────────────────────────────────────
# GENERATION: lần đầu (iteration == 0)
# Tách 3 lần gọi riêng biệt: types → page → routes
# ─────────────────────────────────────────────

def _generate_initial(state: GraphState, project_root: str) -> tuple[dict, list[str]]:
    """
    Sinh code lần đầu theo thứ tự: types → page → routes.
    Mỗi file gọi LLM 1 lần riêng biệt để tránh JSON bị cắt.
    Trả về (files_dict, errors_list).
    """
    requirements = state["requirements"]
    project_structure = state.get("project_structure", "")
    current_routes = _read_file(os.path.join(project_root, "src/routes/routes.tsx"))
    new_files = {}
    errors = []

    # ── Bước 1: Hỏi model tên feature (ngắn, 1 lần gọi riêng) ──
    print("  [Dev] Xác định feature name...")
    feature_raw = _call_llm(
        system="Bạn là developer. Đọc requirements và trả về đúng 2 dòng:\nDòng 1: tên thư mục feature (kebab-case, ví dụ: fittrack-pro)\nDòng 2: tên component Page (PascalCase, ví dụ: FitTrackPro)\nChỉ 2 dòng đó, không gì thêm.",
        user=f"Requirements:\n{requirements[:1000]}"
    )

    if not feature_raw:
        return {}, ["Không thể xác định feature name"]

    lines = [l.strip() for l in feature_raw.strip().splitlines() if l.strip()]
    feature_dir = lines[0] if len(lines) >= 1 else "generated-feature"
    feature_name = lines[1] if len(lines) >= 2 else "GeneratedFeature"
    print(f"  [Dev] Feature: {feature_dir} / {feature_name}Page")

    types_path = f"src/types/{feature_dir}.types.ts"
    page_path = f"src/views/pages/{feature_dir}/{feature_name}Page.tsx"

    # ── Bước 2: Sinh types ──
    print(f"  [Dev] Sinh {types_path}...")
    types_content = _call_llm(
        system=PROMPT_TYPES,
        user=f"Requirements:\n{requirements}\n\nSinh types cho feature '{feature_name}'."
    )

    if not types_content:
        errors.append(f"Lỗi khi sinh {types_path}")
    else:
        new_files[types_path] = types_content
        _write_file(types_path, types_content, project_root)

    # ── Bước 3: Sinh Page component ──
    print(f"  [Dev] Sinh {page_path}...")
    page_prompt = PROMPT_PAGE.replace("{FeatureName}", feature_name)
    page_content = _call_llm(
        system=page_prompt,
        user=f"""Requirements:\n{requirements}

Cấu trúc project hiện tại:\n{project_structure}

Types đã sinh (import từ @types/{feature_dir}.types):\n{types_content or '(không có)'}

Tên file: {feature_name}Page.tsx
Dòng cuối bắt buộc: export default {feature_name}Page;"""
    )

    if not page_content:
        errors.append(f"Lỗi khi sinh {page_path}")
    else:
        # Validate trước khi ghi
        page_errors = _validate_tsx(page_content, page_path)
        if page_errors:
            # Thử sửa tự động: thêm export default nếu thiếu
            if "Thiếu 'export default'" in "\n".join(page_errors):
                page_content += f"\n\nexport default {feature_name}Page;\n"
                page_errors = _validate_tsx(page_content, page_path)

        if page_errors:
            errors.extend(page_errors)
            print(f"  [Dev] ⚠️ Validation lỗi: {page_errors}")
        else:
            new_files[page_path] = page_content
            _write_file(page_path, page_content, project_root)

    # ── Bước 4: Cập nhật routes.tsx ──
    print(f"  [Dev] Cập nhật routes.tsx...")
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
        errors.append("Lỗi khi cập nhật routes.tsx")
    else:
        new_files["src/routes/routes.tsx"] = routes_content
        _write_file("src/routes/routes.tsx", routes_content, project_root)

    return new_files, errors


# ─────────────────────────────────────────────
# FIX: lần lặp tiếp theo (iteration > 0)
# Chỉ fix những file Tester báo lỗi
# ─────────────────────────────────────────────

def _fix_files(state: GraphState, project_root: str) -> tuple[dict, list[str]]:
    """
    Đọc bug report, xác định file nào cần fix, gọi LLM 1 lần / file.
    Chỉ ghi đè file bị lỗi, giữ nguyên file OK.
    """
    test_report = state.get("test_report", "")
    all_files = state.get("generated_files") or {}
    new_files = {}
    errors = []

    # Tìm các file được đề cập trong bug report: [FILE: src/...]
    import re
    mentioned_files = re.findall(r'\[FILE:\s*(src/[^\]]+)\]', test_report)

    # Nếu không tìm thấy file cụ thể, fix tất cả file đã sinh
    files_to_fix = mentioned_files if mentioned_files else list(all_files.keys())
    files_to_fix = list(set(files_to_fix))  # dedupe

    print(f"  [Dev] Cần fix {len(files_to_fix)} file(s): {files_to_fix}")

    for rel_path in files_to_fix:
        print(f"  [Dev] Fixing {rel_path}...")
        current_content = _read_file(os.path.join(project_root, rel_path))
        if not current_content:
            current_content = all_files.get(rel_path, "(file không tồn tại)")

        fixed = _call_llm(
            system=PROMPT_FIX_FILE,
            user=f"""File cần fix: {rel_path}

Nội dung hiện tại:
{current_content}

Bug report từ Tester:
{test_report}

Fix đúng lỗi của file này."""
        )

        if not fixed:
            errors.append(f"Lỗi khi fix {rel_path}")
            continue

        # Validate nếu là TSX
        if rel_path.endswith(".tsx") or rel_path.endswith(".ts"):
            tsx_errors = _validate_tsx(fixed, rel_path)
            if tsx_errors:
                if "Thiếu 'export default'" in "\n".join(tsx_errors):
                    # Lấy tên component từ path
                    component_name = os.path.basename(rel_path).replace(".tsx", "")
                    fixed += f"\n\nexport default {component_name};\n"
                    tsx_errors = _validate_tsx(fixed, rel_path)
                if tsx_errors:
                    print(f"  [Dev] ⚠️ Vẫn còn lỗi sau fix: {tsx_errors}")
                    errors.extend(tsx_errors)
                    continue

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
    written = list(new_files.keys())
    print(f"  [Dev] Hoàn thành {len(written)} file(s)")

    messages = state.get("messages", [])
    messages.append(f"[Dev] Lần {iteration+1}: {', '.join(written[:5])}")

    # Nếu có validation error → đưa vào state để Tester hoặc graph biết
    error_msg = "; ".join(errors) if errors else None
    if error_msg:
        print(f"  [Dev] ⚠️ Errors: {error_msg}")

    return {
        **state,
        "code": json.dumps(all_files, ensure_ascii=False, indent=2),
        "generated_files": all_files,
        "messages": messages,
        "error": error_msg,
    }