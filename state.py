from typing import TypedDict, Optional, List, Dict

class GraphState(TypedDict):
    po_request: str
    requirements: Optional[str]
    code: Optional[str]
    generated_files: Optional[Dict[str, str]]   # {"rel/path": "content"}
    project_structure: Optional[str]            # snapshot cấu trúc hiện tại
    test_report: Optional[str]
    test_passed: Optional[bool]
    iteration: int
    messages: List[str]
    error: Optional[str]                        # track lỗi runtime