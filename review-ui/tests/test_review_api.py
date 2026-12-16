"""End-to-end verification tests for the Collaborative PDF Review Workbench backend."""
from __future__ import annotations

import os
import sys
import tempfile
from pathlib import Path

from fastapi.testclient import TestClient

REVIEW_UI_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(REVIEW_UI_DIR))

# Use isolated temporary SQLite DB for tests
_tmp = tempfile.TemporaryDirectory()
os.environ["REVIEW_DB_PATH"] = str(Path(_tmp.name) / "test_review.sqlite3")

from backend.app import app  # noqa: E402

client = TestClient(app)


def run_tests() -> None:
    # 1. Asset manifest & client-side compiler endpoints
    r = client.get("/api/assets/manifest")
    assert r.status_code == 200, r.text
    manifest = r.json()
    assert manifest["syncConfig"]["bundleWindowMs"] == 3000
    assert manifest["syncConfig"]["pollIntervalMs"] == 5000
    assert "report.pdf" in [p["name"] for p in manifest["pdfs"]]
    for st in manifest["styles"]:
        assert client.get(st["url"]).status_code == 200
    for meta in manifest["templates"].values():
        assert client.get(meta["url"]).status_code == 200
    for mod in manifest["modules"]:
        assert client.get(mod["url"]).status_code == 200
    assert client.get("/api/assets/pdf/report.pdf").status_code == 200
    assert client.get("/").status_code == 200

    ws = "test-shared-ws"
    alice = {"actorId": "usr_alice", "actorName": "alice", "ownerToken": "token_alice_secret_123"}
    bob = {"actorId": "usr_bob", "actorName": "bob", "ownerToken": "token_bob_secret_456"}

    # 2. Alice creates a thread via 3s event bundle
    res = client.post(
        f"/api/workspaces/{ws}/events/bundle",
        json={
            **alice,
            "events": [
                {
                    "eventId": "ev_1",
                    "type": "CREATE_THREAD",
                    "payload": {
                        "id": "thr_1",
                        "docName": "report.pdf",
                        "page": 3,
                        "positionCode": "p3-y42",
                        "rects": [{"x": 0.1, "y": 0.42, "w": 0.5, "h": 0.03}],
                        "quoteText": "dictionary learning",
                        "color": "yellow",
                        "content": "Clarify the Frobenius norm notation here.",
                        "changesOverview": "Initial note",
                    },
                }
            ],
        },
    )
    assert res.status_code == 200, res.text
    body = res.json()
    assert len(body["accepted"]) == 1 and len(body["rejected"]) == 0
    t = body["snapshot"]["threads"][0]
    assert t["threadCode"].startswith("alice:p3-y42:")

    # 3. Bob views public thread and participates with a response (ALLOWED)
    pull = client.get(f"/api/workspaces/{ws}/events/pull", params={"since_seq": 0, "doc": "report.pdf"}).json()
    assert len(pull["snapshot"]["threads"]) == 1
    assert len(pull["bundles"]) >= 1
    assert pull["windowSeconds"] == 3

    res_bob_reply = client.post(
        f"/api/workspaces/{ws}/events/bundle",
        json={
            **bob,
            "events": [
                {
                    "eventId": "ev_2",
                    "type": "ADD_COMMENT",
                    "payload": {"id": "cmt_bob_1", "threadId": "thr_1", "content": "Agreed, let us cite Section 3."},
                }
            ],
        },
    ).json()
    assert len(res_bob_reply["accepted"]) == 1 and len(res_bob_reply["rejected"]) == 0

    # 4. Bob tries to edit, recolor, resolve, or erase Alice's thread (ALL MUST BE REJECTED)
    res_bob_illegal = client.post(
        f"/api/workspaces/{ws}/events/bundle",
        json={
            **bob,
            "events": [
                {"eventId": "ev_3", "type": "EDIT_THREAD", "payload": {"threadId": "thr_1", "content": "Hacked"}},
                {"eventId": "ev_4", "type": "COLOR_THREAD", "payload": {"threadId": "thr_1", "color": "rose"}},
                {"eventId": "ev_5", "type": "TOGGLE_RESOLVE", "payload": {"threadId": "thr_1", "resolved": True}},
                {"eventId": "ev_6", "type": "ERASE_THREAD", "payload": {"threadId": "thr_1"}},
            ],
        },
    ).json()
    assert len(res_bob_illegal["accepted"]) == 0
    assert len(res_bob_illegal["rejected"]) == 4

    # 5. Alice cannot edit/erase Bob's response, but Bob CAN edit/erase/restore his own response
    res_alice_illegal = client.post(
        f"/api/workspaces/{ws}/events/bundle",
        json={
            **alice,
            "events": [
                {"eventId": "ev_7", "type": "EDIT_COMMENT", "payload": {"commentId": "cmt_bob_1", "content": "Nope"}},
                {"eventId": "ev_8", "type": "ERASE_COMMENT", "payload": {"commentId": "cmt_bob_1"}},
            ],
        },
    ).json()
    assert len(res_alice_illegal["rejected"]) == 2

    res_bob_own = client.post(
        f"/api/workspaces/{ws}/events/bundle",
        json={
            **bob,
            "events": [
                {"eventId": "ev_9", "type": "EDIT_COMMENT", "payload": {"commentId": "cmt_bob_1", "content": "Updated reply"}},
                {"eventId": "ev_10", "type": "ERASE_COMMENT", "payload": {"commentId": "cmt_bob_1"}},
                {"eventId": "ev_11", "type": "RESTORE_COMMENT", "payload": {"commentId": "cmt_bob_1"}},
            ],
        },
    ).json()
    assert len(res_bob_own["accepted"]) == 3 and len(res_bob_own["rejected"]) == 0

    # 6. Alice can recolor, resolve, update changes overview, erase, and undo-restore her own thread
    res_alice_own = client.post(
        f"/api/workspaces/{ws}/events/bundle",
        json={
            **alice,
            "events": [
                {"eventId": "ev_12", "type": "COLOR_THREAD", "payload": {"threadId": "thr_1", "color": "mint"}},
                {
                    "eventId": "ev_13",
                    "type": "UPDATE_CHANGES_OVERVIEW",
                    "payload": {"threadId": "thr_1", "changesOverview": "Added Frobenius definition in macros.tex"},
                },
                {"eventId": "ev_14", "type": "TOGGLE_RESOLVE", "payload": {"threadId": "thr_1", "resolved": True}},
                {"eventId": "ev_15", "type": "ERASE_THREAD", "payload": {"threadId": "thr_1"}},
                {"eventId": "ev_16", "type": "RESTORE_THREAD", "payload": {"threadId": "thr_1"}},
            ],
        },
    ).json()
    assert len(res_alice_own["accepted"]) == 5 and len(res_alice_own["rejected"]) == 0
    final_thread = res_alice_own["snapshot"]["threads"][0]
    assert final_thread["color"] == "mint"
    assert final_thread["resolved"] is True
    assert final_thread["changesOverview"] == "Added Frobenius definition in macros.tex"
    assert final_thread["comments"][0]["content"] == "Updated reply"

    # 7. Cookie sync endpoint sets pr_review_state HTTP cookie
    c_res = client.post("/api/client/cookie-sync", json={"cookieValue": "%7B%22p%22%3A%22phase-1%22%7D"})
    assert c_res.status_code == 200
    assert "pr_review_state=" in c_res.headers.get("set-cookie", "")

    print("ALL_REVIEW_UI_API_TESTS_PASSED")


if __name__ == "__main__":
    run_tests()
