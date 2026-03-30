import os
from dotenv import load_dotenv
from graph import build_graph
from state import GraphState

load_dotenv()

def run_workflow(po_request: str):
    print("=" * 60)
    print("🚀 Bắt đầu LangGraph Dev Team Workflow")
    print("=" * 60)

    app = build_graph()

    initial_state: GraphState = {
        "po_request": po_request,
        "requirements": None,
        "code": None,
        "generated_files": None,
        "project_structure": None,
        "test_report": None,
        "test_passed": False,
        "iteration": 0,
        "messages": [],
        "error": None,
    }

    final_state = None
    for step in app.stream(initial_state):
        node_name = list(step.keys())[0]
        print(f"\n→ Node hoàn thành: [{node_name.upper()}]")
        final_state = list(step.values())[0]

    print("\n" + "=" * 60)
    print("📊 KẾT QUẢ CUỐI CÙNG")
    print("=" * 60)
    print(f"✅ Test passed : {final_state.get('test_passed')}")
    print(f"🔄 Iterations  : {final_state.get('iteration')}")

    if final_state.get("error"):
        print(f"❌ Error       : {final_state.get('error')}")

    files = final_state.get("generated_files") or {}
    if files:
        print(f"\n📁 Files đã ghi vào React project ({len(files)} files):")
        for path in files:
            print(f"   ✍️  output/{path}")

    report = final_state.get("test_report", "")
    if report:
        print(f"\n🧪 TEST REPORT:\n{report}")

    return final_state

if __name__ == "__main__":
    po_request = """
    Tạo landing page quảng cáo ứng dụng mobile "FitTrack Pro" vừa ra mắt.
    App theo dõi sức khỏe, đếm bước chân, theo dõi giấc ngủ và dinh dưỡng.
    Target: người dùng 20-35 tuổi, hiện đại, năng động.
    Cần có: hero section, features section, screenshots mockup, CTA download.
    """
    run_workflow(po_request)