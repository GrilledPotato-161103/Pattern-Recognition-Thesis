"""SQLite persistence layer for shared review workspaces, threads, comments, and event windows."""
from __future__ import annotations

import contextlib
import hashlib
import json
import sqlite3
import threading
import time
from collections.abc import Iterator
from pathlib import Path
from typing import Any

DB_LOCK = threading.RLock()


def hash_token(token: str) -> str:
    return hashlib.sha256((token or "").encode("utf-8")).hexdigest()


def utc_iso_compact(ts: float | None = None) -> str:
    t = time.gmtime(ts if ts is not None else time.time())
    return time.strftime("%Y-%m-%dT%H:%M:%SZ", t)


class ReviewDatabase:
    """Thread-safe SQLite store supporting public shared workspaces and event sourcing."""

    def __init__(self, db_path: Path) -> None:
        self.db_path = db_path
        self.db_path.parent.mkdir(parents=True, exist_ok=True)
        self._init_schema()

    @contextlib.contextmanager
    def _connect(self) -> Iterator[sqlite3.Connection]:
        conn = sqlite3.connect(str(self.db_path), check_same_thread=False)
        conn.row_factory = sqlite3.Row
        conn.execute("PRAGMA journal_mode=WAL;")
        conn.execute("PRAGMA foreign_keys=ON;")
        try:
            yield conn
            conn.commit()
        except Exception:
            conn.rollback()
            raise
        finally:
            conn.close()

    def _init_schema(self) -> None:
        with DB_LOCK, self._connect() as conn:
            conn.executescript(
                """
                CREATE TABLE IF NOT EXISTS workspaces (
                    id TEXT PRIMARY KEY,
                    title TEXT NOT NULL,
                    created_at TEXT NOT NULL
                );

                CREATE TABLE IF NOT EXISTS threads (
                    id TEXT PRIMARY KEY,
                    workspace_id TEXT NOT NULL,
                    doc_name TEXT NOT NULL,
                    page INTEGER NOT NULL,
                    position_code TEXT NOT NULL,
                    thread_code TEXT NOT NULL,
                    rects_json TEXT NOT NULL,
                    quote_text TEXT NOT NULL,
                    color TEXT NOT NULL,
                    content TEXT NOT NULL,
                    resolved INTEGER NOT NULL DEFAULT 0,
                    changes_overview TEXT NOT NULL DEFAULT '',
                    author_id TEXT NOT NULL,
                    author_name TEXT NOT NULL,
                    owner_token_hash TEXT NOT NULL,
                    created_at TEXT NOT NULL,
                    updated_at TEXT NOT NULL,
                    deleted INTEGER NOT NULL DEFAULT 0,
                    FOREIGN KEY (workspace_id) REFERENCES workspaces(id)
                );

                CREATE INDEX IF NOT EXISTS idx_threads_ws_doc
                    ON threads(workspace_id, doc_name, deleted);

                CREATE TABLE IF NOT EXISTS comments (
                    id TEXT PRIMARY KEY,
                    thread_id TEXT NOT NULL,
                    workspace_id TEXT NOT NULL,
                    content TEXT NOT NULL,
                    author_id TEXT NOT NULL,
                    author_name TEXT NOT NULL,
                    owner_token_hash TEXT NOT NULL,
                    created_at TEXT NOT NULL,
                    updated_at TEXT NOT NULL,
                    deleted INTEGER NOT NULL DEFAULT 0,
                    FOREIGN KEY (thread_id) REFERENCES threads(id)
                );

                CREATE INDEX IF NOT EXISTS idx_comments_thread
                    ON comments(thread_id, deleted);

                CREATE TABLE IF NOT EXISTS events (
                    seq INTEGER PRIMARY KEY AUTOINCREMENT,
                    event_id TEXT NOT NULL UNIQUE,
                    workspace_id TEXT NOT NULL,
                    bundle_window INTEGER NOT NULL,
                    event_type TEXT NOT NULL,
                    actor_id TEXT NOT NULL,
                    actor_name TEXT NOT NULL,
                    target_id TEXT NOT NULL,
                    payload_json TEXT NOT NULL,
                    created_at TEXT NOT NULL
                );

                CREATE INDEX IF NOT EXISTS idx_events_ws_seq
                    ON events(workspace_id, seq);
                """
            )
            conn.execute(
                """
                INSERT OR IGNORE INTO workspaces (id, title, created_at)
                VALUES (?, ?, ?)
                """,
                ("pattern-recognition-thesis", "Pattern Recognition Thesis Review", utc_iso_compact()),
            )

    def ensure_workspace(self, workspace_id: str, title: str | None = None) -> None:
        ws = (workspace_id or "pattern-recognition-thesis").strip()[:80]
        with DB_LOCK, self._connect() as conn:
            conn.execute(
                """
                INSERT OR IGNORE INTO workspaces (id, title, created_at)
                VALUES (?, ?, ?)
                """,
                (ws, title or ws.replace("-", " ").title(), utc_iso_compact()),
            )

    def list_workspaces(self) -> list[dict[str, Any]]:
        with DB_LOCK, self._connect() as conn:
            rows = conn.execute(
                """
                SELECT w.id, w.title, w.created_at,
                       COUNT(CASE WHEN t.deleted = 0 THEN 1 END) AS active_threads
                FROM workspaces w
                LEFT JOIN threads t ON t.workspace_id = w.id
                GROUP BY w.id
                ORDER BY w.created_at ASC
                """
            ).fetchall()
            return [dict(r) for r in rows]

    def get_snapshot(self, workspace_id: str, doc_name: str | None = None) -> dict[str, Any]:
        self.ensure_workspace(workspace_id)
        with DB_LOCK, self._connect() as conn:
            if doc_name:
                t_rows = conn.execute(
                    """
                    SELECT * FROM threads
                    WHERE workspace_id = ? AND doc_name = ? AND deleted = 0
                    ORDER BY page ASC, created_at ASC
                    """,
                    (workspace_id, doc_name),
                ).fetchall()
            else:
                t_rows = conn.execute(
                    """
                    SELECT * FROM threads
                    WHERE workspace_id = ? AND deleted = 0
                    ORDER BY page ASC, created_at ASC
                    """,
                    (workspace_id,),
                ).fetchall()

            c_rows = conn.execute(
                """
                SELECT * FROM comments
                WHERE workspace_id = ? AND deleted = 0
                ORDER BY created_at ASC
                """,
                (workspace_id,),
            ).fetchall()

            seq_row = conn.execute(
                "SELECT COALESCE(MAX(seq), 0) AS latest_seq FROM events WHERE workspace_id = ?",
                (workspace_id,),
            ).fetchone()

        comments_by_thread: dict[str, list[dict[str, Any]]] = {}
        for c in c_rows:
            comments_by_thread.setdefault(c["thread_id"], []).append(
                {
                    "id": c["id"],
                    "threadId": c["thread_id"],
                    "content": c["content"],
                    "authorId": c["author_id"],
                    "authorName": c["author_name"],
                    "createdAt": c["created_at"],
                    "updatedAt": c["updated_at"],
                }
            )

        threads: list[dict[str, Any]] = []
        for t in t_rows:
            threads.append(
                {
                    "id": t["id"],
                    "workspaceId": t["workspace_id"],
                    "docName": t["doc_name"],
                    "page": t["page"],
                    "positionCode": t["position_code"],
                    "threadCode": t["thread_code"],
                    "rects": json.loads(t["rects_json"]),
                    "quoteText": t["quote_text"],
                    "color": t["color"],
                    "content": t["content"],
                    "resolved": bool(t["resolved"]),
                    "changesOverview": t["changes_overview"],
                    "authorId": t["author_id"],
                    "authorName": t["author_name"],
                    "createdAt": t["created_at"],
                    "updatedAt": t["updated_at"],
                    "comments": comments_by_thread.get(t["id"], []),
                }
            )

        return {
            "workspaceId": workspace_id,
            "latestSeq": int(seq_row["latest_seq"]) if seq_row else 0,
            "threads": threads,
        }
