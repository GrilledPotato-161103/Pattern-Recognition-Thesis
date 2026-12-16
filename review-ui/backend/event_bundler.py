"""3-second event window bundler and strict per-user ownership engine."""
from __future__ import annotations

import json
import re
import time
import uuid
from typing import Any

from .db import DB_LOCK, ReviewDatabase, hash_token, utc_iso_compact

BUNDLE_WINDOW_SECONDS = 3
ALLOWED_COLORS = {"yellow", "mint", "sky", "rose", "violet"}


def _safe_slug(name: str) -> str:
    cleaned = re.sub(r"[^a-zA-Z0-9_-]+", "", (name or "reviewer").strip().lower())
    return (cleaned or "reviewer")[:24]


def current_bundle_window(ts: float | None = None) -> int:
    return int((ts if ts is not None else time.time()) // BUNDLE_WINDOW_SECONDS)


class EventBundlerEngine:
    """Ingests client event bundles, enforces ownership rules, and serves 3s bundled pulls."""

    def __init__(self, db: ReviewDatabase) -> None:
        self.db = db

    def process_bundle(
        self,
        workspace_id: str,
        actor_id: str,
        actor_name: str,
        owner_token: str,
        events: list[dict[str, Any]],
    ) -> dict[str, Any]:
        self.db.ensure_workspace(workspace_id)
        now = time.time()
        window_id = current_bundle_window(now)
        token_hash = hash_token(owner_token)
        safe_actor_name = (actor_name or "reviewer").strip()[:40] or "reviewer"

        accepted: list[dict[str, Any]] = []
        rejected: list[dict[str, Any]] = []

        with DB_LOCK, self.db._connect() as conn:
            for ev in events:
                event_id = str(ev.get("eventId") or uuid.uuid4())
                event_type = str(ev.get("type") or "").upper()
                payload = ev.get("payload") or {}

                # Idempotency check
                exists = conn.execute(
                    "SELECT seq FROM events WHERE event_id = ?", (event_id,)
                ).fetchone()
                if exists:
                    accepted.append({"eventId": event_id, "seq": int(exists["seq"]), "duplicate": True})
                    continue

                ok, reason, target_id = self._apply_event(
                    conn=conn,
                    workspace_id=workspace_id,
                    event_type=event_type,
                    payload=payload,
                    actor_id=actor_id,
                    actor_name=safe_actor_name,
                    token_hash=token_hash,
                    now_iso=utc_iso_compact(now),
                )
                if not ok:
                    rejected.append({"eventId": event_id, "type": event_type, "reason": reason})
                    continue

                cur = conn.execute(
                    """
                    INSERT INTO events (
                        event_id, workspace_id, bundle_window, event_type,
                        actor_id, actor_name, target_id, payload_json, created_at
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    (
                        event_id,
                        workspace_id,
                        window_id,
                        event_type,
                        actor_id,
                        safe_actor_name,
                        target_id,
                        json.dumps(payload, ensure_ascii=False),
                        utc_iso_compact(now),
                    ),
                )
                accepted.append({"eventId": event_id, "seq": int(cur.lastrowid), "targetId": target_id})

        snapshot = self.db.get_snapshot(workspace_id)
        return {
            "workspaceId": workspace_id,
            "bundleWindow": window_id,
            "windowSeconds": BUNDLE_WINDOW_SECONDS,
            "serverTime": utc_iso_compact(now),
            "accepted": accepted,
            "rejected": rejected,
            "latestSeq": snapshot["latestSeq"],
            "snapshot": snapshot,
        }

    def _is_owner(self, row: Any, actor_id: str, token_hash: str) -> bool:
        if not row:
            return False
        return row["author_id"] == actor_id and row["owner_token_hash"] == token_hash

    def _apply_event(
        self,
        conn: Any,
        workspace_id: str,
        event_type: str,
        payload: dict[str, Any],
        actor_id: str,
        actor_name: str,
        token_hash: str,
        now_iso: str,
    ) -> tuple[bool, str, str]:
        if event_type == "CREATE_THREAD":
            tid = str(payload.get("id") or uuid.uuid4())
            doc_name = str(payload.get("docName") or "report.pdf")
            page = max(1, int(payload.get("page") or 1))
            rects = payload.get("rects") or []
            if not isinstance(rects, list) or not rects:
                return False, "Thread highlight requires at least one bounding rectangle.", tid
            y_pct = int(round(float(rects[0].get("y", 0)) * 100))
            pos_code = str(payload.get("positionCode") or f"p{page}-y{y_pct:02d}")
            created_at = str(payload.get("createdAt") or now_iso)
            thread_code = str(
                payload.get("threadCode") or f"{_safe_slug(actor_name)}:{pos_code}:{created_at}"
            )
            color = str(payload.get("color") or "yellow")
            if color not in ALLOWED_COLORS:
                color = "yellow"
            quote_text = str(payload.get("quoteText") or "").strip()[:1000]
            content = str(payload.get("content") or "").strip()[:4000]
            changes_overview = str(payload.get("changesOverview") or "").strip()[:4000]
            if not content:
                return False, "Thread comment content cannot be empty.", tid

            existing = conn.execute("SELECT id, author_id, owner_token_hash FROM threads WHERE id = ?", (tid,)).fetchone()
            if existing:
                if not self._is_owner(existing, actor_id, token_hash):
                    return False, "Only the thread owner can recreate or restore this thread.", tid
                conn.execute(
                    """
                    UPDATE threads
                    SET deleted = 0, color = ?, content = ?, changes_overview = ?, updated_at = ?
                    WHERE id = ?
                    """,
                    (color, content, changes_overview, now_iso, tid),
                )
                return True, "", tid

            conn.execute(
                """
                INSERT INTO threads (
                    id, workspace_id, doc_name, page, position_code, thread_code,
                    rects_json, quote_text, color, content, resolved, changes_overview,
                    author_id, author_name, owner_token_hash, created_at, updated_at, deleted
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?, ?, ?, 0)
                """,
                (
                    tid,
                    workspace_id,
                    doc_name,
                    page,
                    pos_code,
                    thread_code,
                    json.dumps(rects),
                    quote_text,
                    color,
                    content,
                    changes_overview,
                    actor_id,
                    actor_name,
                    token_hash,
                    created_at,
                    now_iso,
                ),
            )
            return True, "", tid

        if event_type in {
            "EDIT_THREAD",
            "COLOR_THREAD",
            "TOGGLE_RESOLVE",
            "UPDATE_CHANGES_OVERVIEW",
            "ERASE_THREAD",
            "RESTORE_THREAD",
        }:
            tid = str(payload.get("threadId") or payload.get("id") or "")
            row = conn.execute(
                "SELECT * FROM threads WHERE id = ? AND workspace_id = ?", (tid, workspace_id)
            ).fetchone()
            if not row:
                return False, "Thread not found.", tid
            if not self._is_owner(row, actor_id, token_hash):
                return False, "Permission denied: you can only modify your own thread.", tid

            if event_type == "EDIT_THREAD":
                content = str(payload.get("content") or "").strip()[:4000]
                if not content:
                    return False, "Thread content cannot be empty.", tid
                conn.execute(
                    "UPDATE threads SET content = ?, updated_at = ? WHERE id = ?",
                    (content, now_iso, tid),
                )
            elif event_type == "COLOR_THREAD":
                color = str(payload.get("color") or "yellow")
                if color not in ALLOWED_COLORS:
                    return False, f"Invalid color '{color}'.", tid
                conn.execute(
                    "UPDATE threads SET color = ?, updated_at = ? WHERE id = ?",
                    (color, now_iso, tid),
                )
            elif event_type == "TOGGLE_RESOLVE":
                resolved = 1 if payload.get("resolved") else 0
                overview = payload.get("changesOverview")
                if overview is not None:
                    conn.execute(
                        "UPDATE threads SET resolved = ?, changes_overview = ?, updated_at = ? WHERE id = ?",
                        (resolved, str(overview).strip()[:4000], now_iso, tid),
                    )
                else:
                    conn.execute(
                        "UPDATE threads SET resolved = ?, updated_at = ? WHERE id = ?",
                        (resolved, now_iso, tid),
                    )
            elif event_type == "UPDATE_CHANGES_OVERVIEW":
                overview = str(payload.get("changesOverview") or "").strip()[:4000]
                conn.execute(
                    "UPDATE threads SET changes_overview = ?, updated_at = ? WHERE id = ?",
                    (overview, now_iso, tid),
                )
            elif event_type == "ERASE_THREAD":
                conn.execute(
                    "UPDATE threads SET deleted = 1, updated_at = ? WHERE id = ?",
                    (now_iso, tid),
                )
            elif event_type == "RESTORE_THREAD":
                conn.execute(
                    "UPDATE threads SET deleted = 0, updated_at = ? WHERE id = ?",
                    (now_iso, tid),
                )
            return True, "", tid

        if event_type == "ADD_COMMENT":
            # Any reviewer can participate in anybody's public thread
            tid = str(payload.get("threadId") or "")
            t_row = conn.execute(
                "SELECT id FROM threads WHERE id = ? AND workspace_id = ? AND deleted = 0",
                (tid, workspace_id),
            ).fetchone()
            if not t_row:
                return False, "Parent thread not found or erased.", tid
            cid = str(payload.get("id") or uuid.uuid4())
            content = str(payload.get("content") or "").strip()[:4000]
            if not content:
                return False, "Response content cannot be empty.", cid
            created_at = str(payload.get("createdAt") or now_iso)

            existing = conn.execute(
                "SELECT id, author_id, owner_token_hash FROM comments WHERE id = ?", (cid,)
            ).fetchone()
            if existing:
                if not self._is_owner(existing, actor_id, token_hash):
                    return False, "Permission denied: cannot overwrite another user's comment.", cid
                conn.execute(
                    "UPDATE comments SET deleted = 0, content = ?, updated_at = ? WHERE id = ?",
                    (content, now_iso, cid),
                )
                return True, "", cid

            conn.execute(
                """
                INSERT INTO comments (
                    id, thread_id, workspace_id, content,
                    author_id, author_name, owner_token_hash, created_at, updated_at, deleted
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0)
                """,
                (cid, tid, workspace_id, content, actor_id, actor_name, token_hash, created_at, now_iso),
            )
            return True, "", cid

        if event_type in {"EDIT_COMMENT", "ERASE_COMMENT", "RESTORE_COMMENT"}:
            cid = str(payload.get("commentId") or payload.get("id") or "")
            row = conn.execute(
                "SELECT * FROM comments WHERE id = ? AND workspace_id = ?", (cid, workspace_id)
            ).fetchone()
            if not row:
                return False, "Comment not found.", cid
            if not self._is_owner(row, actor_id, token_hash):
                return False, "Permission denied: you can only edit or erase your own response.", cid

            if event_type == "EDIT_COMMENT":
                content = str(payload.get("content") or "").strip()[:4000]
                if not content:
                    return False, "Response content cannot be empty.", cid
                conn.execute(
                    "UPDATE comments SET content = ?, updated_at = ? WHERE id = ?",
                    (content, now_iso, cid),
                )
            elif event_type == "ERASE_COMMENT":
                conn.execute(
                    "UPDATE comments SET deleted = 1, updated_at = ? WHERE id = ?",
                    (now_iso, cid),
                )
            elif event_type == "RESTORE_COMMENT":
                conn.execute(
                    "UPDATE comments SET deleted = 0, updated_at = ? WHERE id = ?",
                    (now_iso, cid),
                )
            return True, "", cid

        return False, f"Unknown event type '{event_type}'.", ""

    def pull_bundled_events(
        self,
        workspace_id: str,
        since_seq: int = 0,
        doc_name: str | None = None,
    ) -> dict[str, Any]:
        self.db.ensure_workspace(workspace_id)
        now = time.time()
        with DB_LOCK, self.db._connect() as conn:
            rows = conn.execute(
                """
                SELECT seq, event_id, bundle_window, event_type,
                       actor_id, actor_name, target_id, payload_json, created_at
                FROM events
                WHERE workspace_id = ? AND seq > ?
                ORDER BY seq ASC
                LIMIT 500
                """,
                (workspace_id, since_seq),
            ).fetchall()

        windows: dict[int, list[dict[str, Any]]] = {}
        for r in rows:
            w = int(r["bundle_window"])
            windows.setdefault(w, []).append(
                {
                    "seq": int(r["seq"]),
                    "eventId": r["event_id"],
                    "type": r["event_type"],
                    "actorId": r["actor_id"],
                    "actorName": r["actor_name"],
                    "targetId": r["target_id"],
                    "payload": json.loads(r["payload_json"]),
                    "createdAt": r["created_at"],
                }
            )

        bundles = [
            {
                "windowId": w_id,
                "windowStart": utc_iso_compact(w_id * BUNDLE_WINDOW_SECONDS),
                "windowEnd": utc_iso_compact((w_id + 1) * BUNDLE_WINDOW_SECONDS),
                "count": len(evs),
                "events": evs,
            }
            for w_id, evs in sorted(windows.items())
        ]

        snapshot = self.db.get_snapshot(workspace_id, doc_name=doc_name)
        return {
            "workspaceId": workspace_id,
            "serverTime": utc_iso_compact(now),
            "currentWindow": current_bundle_window(now),
            "windowSeconds": BUNDLE_WINDOW_SECONDS,
            "latestSeq": snapshot["latestSeq"],
            "bundles": bundles,
            "snapshot": snapshot,
        }
