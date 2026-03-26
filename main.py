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
        "test_report": None,
        "test_passed": False,
        "iteration": 0,
        "messages": []
    }

    # Chạy graph — stream để theo dõi từng bước
    final_state = None
    for step in app.stream(initial_state):
        node_name = list(step.keys())[0]
        print(f"\n→ Node hoàn thành: [{node_name.upper()}]")
        final_state = list(step.values())[0]

    # In kết quả cuối
    print("\n" + "=" * 60)
    print("📊 KẾT QUẢ CUỐI CÙNG")
    print("=" * 60)
    print(f"✅ Test passed: {final_state.get('test_passed')}")
    print(f"🔄 Số lần iteration: {final_state.get('iteration')}")
    print("\n📋 REQUIREMENTS:\n", final_state.get("requirements", "")[:500])
    print("\n💻 CODE (500 ký tự đầu):\n", final_state.get("code", "")[:500])
    print("\n🧪 TEST REPORT:\n", final_state.get("test_report", "")[:500])

    # Lưu code ra file
    if final_state.get("code"):
        with open("output/LandingPage.tsx", "w", encoding="utf-8") as f:
            f.write(final_state["code"])
        print("\n💾 Code đã được lưu vào output/LandingPage.tsx")

    return final_state

if __name__ == "__main__":
    os.makedirs("output", exist_ok=True)

    po_request = """
    Tạo landing page quảng cáo ứng dụng mobile "FitTrack Pro" vừa ra mắt.
    App theo dõi sức khỏe, đếm bước chân, theo dõi giấc ngủ và dinh dưỡng.
    Target: người dùng 20-35 tuổi, hiện đại, năng động.
    Cần có: hero section, features section, screenshots mockup, CTA download.
    """

    run_workflow(po_request)