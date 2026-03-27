import os, json
from dotenv import load_dotenv
load_dotenv()

from langchain_openai import ChatOpenAI
from langchain_core.messages import HumanMessage, SystemMessage
from state import GraphState

REACT_PROJECT_PATH = os.getenv("REACT_PROJECT_PATH", "./output")

DEV_SYSTEM_PROMPT = """Bạn là Senior Frontend Developer.

TECH STACK CHÍNH XÁC:
- React 19 + TypeScript
- Ant Design v6
- Tailwind CSS v4 (không có tailwind.config.js, dùng @tailwindcss/vite)
- Redux Toolkit + RTK Query
- react-router v7 (KHÔNG phải react-router-dom, KHÔNG dùng Switch/BrowserRouter)

PATH ALIASES (bắt buộc dùng, KHÔNG dùng relative path):
- @/ → src/
- @pages → src/views/pages/
- @components → src/views/components/
- @store → src/store/
- @hooks → src/hooks/
- @types → src/types/
- @constants → src/constants/
- @utils → src/utils/

CONVENTIONS BẮT BUỘC:
1. Page: src/views/pages/{feature-name}/{FeatureName}Page.tsx — default export
2. Component: src/views/components/ui/{Name}/{Name}.tsx
3. Types: src/types/{feature}.types.ts
4. KHÔNG tạo index.tsx
5. KHÔNG import '@tailwindcss/vite' trong component — đây là vite plugin, không phải CSS import

ROUTES.TSX — QUY TẮC QUAN TRỌNG NHẤT:
- Bạn sẽ nhận được NỘI DUNG HIỆN TẠI của routes.tsx
- CHỈ được THÊM route mới vào routePrivate hoặc routeAuth
- KHÔNG được xóa, thay đổi các route đang có
- KHÔNG thêm BrowserRouter, Switch, Suspense — file gốc không có
- Giữ nguyên 100% format và style của file gốc
- Thêm theo đúng pattern:
  {
    id: "TênPage",
    path: "/đường-dẫn",
    Component: lazy(
      () => import(/** webpackPrefetch: true */ "@pages/feature/TênPage")
    ),
    isProtected: true
  }

OUTPUT: Chỉ trả về JSON thuần (không markdown, không giải thích):
{
  "src/types/{feature}.types.ts": "// nội dung...",
  "src/views/pages/{feature}/{Name}Page.tsx": "// nội dung...",
  "src/routes/routes.tsx": "// TOÀN BỘ file routes.tsx với route mới được APPEND vào"
}"""

DEV_FIX_PROMPT = """Bạn là Senior Frontend Developer.
Fix các lỗi Tester báo cáo. Giữ nguyên cấu trúc file, chỉ sửa nội dung lỗi.
Trả về JSON thuần với đầy đủ nội dung các file cần sửa."""

def _read_file(path: str) -> str:
    try:
        with open(path, encoding="utf-8") as f:
            return f.read()
    except FileNotFoundError:
        return ""

def _write_files(files: dict, project_root: str) -> list:
    written = []
    for rel_path, content in files.items():
        full_path = os.path.join(project_root, rel_path)
        os.makedirs(os.path.dirname(full_path), exist_ok=True)
        with open(full_path, "w", encoding="utf-8") as f:
            f.write(content)
        written.append(rel_path)
        print(f"  ✍️  {rel_path}")
    return written

def _extract_json(raw: str) -> dict:
    text = raw.strip()
    if text.startswith("```"):
        lines = text.split("\n")
        text = "\n".join(lines[1:-1] if lines[-1].strip() == "```" else lines[1:])
    return json.loads(text)

def dev_node(state: GraphState) -> GraphState:
    iteration = state.get("iteration", 0)
    print(f"\n💻 [Dev] Đang viết code (lần {iteration + 1})...")

    llm = ChatOpenAI(model="gpt-5.4-mini", max_tokens=20000)
    project_root = os.path.abspath(REACT_PROJECT_PATH)

    if iteration == 0:
        current_routes = _read_file(
            os.path.join(project_root, "src/routes/routes.tsx")
        )
        system = DEV_SYSTEM_PROMPT
        user_content = f"""REQUIREMENTS:
{state['requirements']}

CẤU TRÚC HIỆN TẠI CỦA PROJECT:
{state.get('project_structure', '')}

NỘI DUNG HIỆN TẠI CỦA src/routes/routes.tsx (chỉ APPEND route mới, KHÔNG viết lại):
```typescript
{current_routes}
```

Hãy sinh các file cần thiết và cập nhật routes.tsx bằng cách thêm route mới vào."""

    else:
        system = DEV_FIX_PROMPT
        current = state.get("generated_files") or {}
        # [FIX] Gửi đủ 800 ký tự thay vì 300 để Dev hiểu ngữ cảnh đủ để fix đúng
        user_content = f"""FILES HIỆN TẠI:
{json.dumps({k: v[:800]+'...' for k,v in current.items()}, ensure_ascii=False, indent=2)}

BUG REPORT TỪ TESTER:
{state.get('test_report', '')}

Chỉ trả về các file cần FIX."""

    # Bọc LLM call trong try/except để không crash toàn workflow
    try:
        response = llm.invoke([
            SystemMessage(content=system),
            HumanMessage(content=user_content),
        ])
    except Exception as e:
        print(f"[Dev] LLM error: {e}")
        return {**state, "error": f"Dev LLM error: {e}"}

    try:
        new_files = _extract_json(response.content)
    except json.JSONDecodeError as e:
        print(f"[Dev] JSON parse error: {e}")
        # Fallback thay vì crash — ghi raw content vào file placeholder
        new_files = {
            "src/views/pages/generated-page/GeneratedPage.tsx": response.content
        }

    all_files = {**(state.get("generated_files") or {}), **new_files}
    written = _write_files(new_files, project_root)
    print(f"[Dev] Ghi {len(written)} files vào {project_root}")

    messages = state.get("messages", [])
    messages.append(f"[Dev] Lần {iteration+1}: {', '.join(written[:3])}")

    return {
        **state,
        "code": json.dumps(all_files, ensure_ascii=False, indent=2),
        "generated_files": all_files,
        "messages": messages,
        "error": None,  # Reset error sau lần fix thành công
    }