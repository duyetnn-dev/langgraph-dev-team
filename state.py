from typing import TypedDict, Optional, List

class GraphState(TypedDict):
    # Input ban đầu từ PO
    po_request: str

    # BA output
    requirements: Optional[str]

    # Dev output
    code: Optional[str]

    # Tester output
    test_report: Optional[str]
    test_passed: Optional[bool]

    # Số lần fix bug (giới hạn vòng lặp)
    iteration: int

    # Log toàn bộ quá trình
    messages: List[str]