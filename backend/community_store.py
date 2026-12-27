"""Optional user registration, multilingual feedback, and admin analytics."""
from __future__ import annotations

import csv
import hmac
import io
import os
import pathlib
import re
import sqlite3
from datetime import datetime, timedelta, timezone
from typing import Any

from fastapi import APIRouter, Header, HTTPException
from fastapi.responses import HTMLResponse, Response
from pydantic import BaseModel, Field

# --- COMMUNITY_PII_ENC_V1 ---
from backend.security import blind_index as _blind_index, decrypt_text as _decrypt_text, encrypt_text as _encrypt_text

community_router = APIRouter()
_SCHEMA_READY_TARGET: str | None = None

_ROOT = pathlib.Path(__file__).resolve().parent.parent
_DEFAULT_SQLITE = _ROOT / "backend" / "data" / "community.db"


def _read_env(key: str) -> str:
    val = os.getenv(key, "").strip()
    if val:
        return val
    env_file = _ROOT / ".env"
    if env_file.exists():
        for line in env_file.read_text(encoding="utf-8-sig").splitlines():
            line = line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            k, v = line.split("=", 1)
            if k.strip() == key:
                return v.strip().strip('"').strip("'")
    return ""


def _pg_url() -> str:
    url = _read_env("COMMUNITY_DATABASE_URL") or _read_env("DATABASE_URL")
    if url.startswith("postgres://"):
        url = "postgresql://" + url[len("postgres://"):]
    return url if url.startswith("postgresql://") else ""


def _use_pg() -> bool:
    if not _pg_url():
        return False
    try:
        import psycopg  # noqa: F401
        return True
    except ImportError:
        return False


def _sqlite_path() -> pathlib.Path:
    custom = _read_env("COMMUNITY_SQLITE_PATH")
    p = pathlib.Path(custom) if custom else _DEFAULT_SQLITE
    p.parent.mkdir(parents=True, exist_ok=True)
    return p


class _DbCtx:
    def __init__(self) -> None:
        self.is_pg = _use_pg()
        if self.is_pg:
            import psycopg
            self.conn = psycopg.connect(_pg_url(), autocommit=True)
        else:
            self.conn = sqlite3.connect(str(_sqlite_path()))
            self.conn.row_factory = sqlite3.Row

    def execute(self, sql: str, params: tuple[Any, ...] = ()):
        if self.is_pg:
            sql = sql.replace("?", "%s")
            cur = self.conn.cursor()
            cur.execute(sql, params)
            return cur
        return self.conn.execute(sql, params)

    def commit(self) -> None:
        if not self.is_pg:
            self.conn.commit()

    def close(self) -> None:
        try:
            self.conn.close()
        except Exception:
            pass

    def __enter__(self) -> "_DbCtx":
        return self

    def __exit__(self, *args) -> None:
        self.close()


def _init_schema() -> None:
    global _SCHEMA_READY_TARGET
    target = f"pg:{_pg_url()}" if _use_pg() else f"sqlite:{_sqlite_path()}"
    if _SCHEMA_READY_TARGET == target:
        return

    with _DbCtx() as db:
        id_col = "SERIAL PRIMARY KEY" if db.is_pg else "INTEGER PRIMARY KEY AUTOINCREMENT"
        db.execute(
            f"""
            CREATE TABLE IF NOT EXISTS community_users (
                id {id_col},
                name TEXT NOT NULL,
                contact TEXT NOT NULL UNIQUE,
                contact_hash TEXT NOT NULL DEFAULT '',
                role TEXT NOT NULL DEFAULT 'patient',
                language TEXT NOT NULL DEFAULT 'en',
                city TEXT NOT NULL DEFAULT '',
                consent INTEGER NOT NULL DEFAULT 1,
                created_at TEXT NOT NULL,
                last_seen_at TEXT NOT NULL
            )
            """
        )
        db.execute(
            f"""
            CREATE TABLE IF NOT EXISTS community_feedback (
                id {id_col},
                user_contact TEXT NOT NULL DEFAULT '',
                user_name TEXT NOT NULL DEFAULT '',
                language TEXT NOT NULL DEFAULT 'en',
                rating INTEGER NOT NULL,
                category TEXT NOT NULL DEFAULT 'general',
                message TEXT NOT NULL,
                page_context TEXT NOT NULL DEFAULT '',
                created_at TEXT NOT NULL
            )
            """
        )
        # Ensure contact_hash column exists on upgraded databases
        if db.is_pg:
            db.execute("ALTER TABLE community_users ADD COLUMN IF NOT EXISTS contact_hash TEXT NOT NULL DEFAULT ''")
        else:
            cols = {r[1] for r in db.execute("PRAGMA table_info(community_users)").fetchall()}
            if "contact_hash" not in cols:
                db.execute("ALTER TABLE community_users ADD COLUMN contact_hash TEXT NOT NULL DEFAULT ''")
        db.execute("CREATE INDEX IF NOT EXISTS idx_comm_users_contact_hash ON community_users(contact_hash)")

        # Auto-encrypt any legacy plain-text rows in Python (avoids literal '%' in psycopg SQL)
        all_users = db.execute(
            "SELECT id, name, contact, contact_hash FROM community_users"
        ).fetchall()
        for row in all_users:
            uid, raw_name, raw_contact, raw_hash = row[0], row[1] or "", row[2] or "", row[3] or ""
            if raw_name.startswith("enc:v1:") and raw_contact.startswith("enc:v1:") and raw_hash:
                continue
            plain_contact = _norm_contact(_decrypt_text(raw_contact))
            plain_name = _decrypt_text(raw_name)
            db.execute(
                "UPDATE community_users SET name = ?, contact = ?, contact_hash = ? WHERE id = ?",
                (_encrypt_text(plain_name), _encrypt_text(plain_contact), raw_hash or _blind_index(plain_contact), uid),
            )

        all_fb = db.execute(
            "SELECT id, user_name, user_contact FROM community_feedback"
        ).fetchall()
        for row in all_fb:
            fid, raw_uname, raw_ucontact = row[0], row[1] or "", row[2] or ""
            new_uname = raw_uname if (not raw_uname or raw_uname.startswith("enc:v1:")) else _encrypt_text(raw_uname)
            new_ucontact = raw_ucontact if (not raw_ucontact or raw_ucontact.startswith("enc:v1:")) else _encrypt_text(_norm_contact(raw_ucontact))
            if new_uname != raw_uname or new_ucontact != raw_ucontact:
                db.execute(
                    "UPDATE community_feedback SET user_name = ?, user_contact = ? WHERE id = ?",
                    (new_uname, new_ucontact, fid),
                )
        db.commit()
    _SCHEMA_READY_TARGET = target


def _norm_contact(raw: str) -> str:
    s = (raw or "").strip().lower()
    if "@" in s:
        return s
    digits = re.sub(r"\D+", "", s)
    return digits if len(digits) >= 7 else s


def _utc_now() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


def _check_admin(x_admin_key: str | None) -> None:
    expected = _read_env("ADMIN_SECRET")
    if not expected:
        raise HTTPException(
            status_code=503,
            detail="ADMIN_SECRET is not configured on the server. Add ADMIN_SECRET in .env / Render Environment.",
        )
    if not x_admin_key or not hmac.compare_digest(x_admin_key.strip(), expected):
        raise HTTPException(status_code=401, detail="Invalid admin key.")


def _csv_cell(v: Any) -> str:
    s = "" if v is None else str(v)
    if s and s[0] in ("=", "+", "-", "@"):
        return "'" + s
    return s


class RegisterReq(BaseModel):
    name: str = Field(..., min_length=1, max_length=120)
    contact: str = Field(..., min_length=4, max_length=160)
    role: str = Field(default="patient", max_length=40)
    language: str = Field(default="en", max_length=10)
    city: str = Field(default="", max_length=80)
    consent: bool = True


class FeedbackReq(BaseModel):
    rating: int = Field(..., ge=1, le=5)
    category: str = Field(default="general", max_length=40)
    message: str = Field(..., min_length=2, max_length=1500)
    language: str = Field(default="en", max_length=10)
    user_name: str = Field(default="", max_length=120)
    user_contact: str = Field(default="", max_length=160)
    page_context: str = Field(default="home", max_length=80)


@community_router.post("/api/community/register")
def register_user(req: RegisterReq):
    _init_schema()
    if not req.consent:
        raise HTTPException(status_code=400, detail="Consent is required to register.")
    name = req.name.strip()
    contact = _norm_contact(req.contact)
    if len(contact) < 4:
        raise HTTPException(status_code=400, detail="Enter a valid email or mobile number.")
    role = req.role.strip().lower() if req.role.strip().lower() in {"patient", "caregiver", "student", "pharmacist", "doctor", "other"} else "patient"
    lang = req.language if req.language in {"en", "hi", "te", "ta"} else "en"
    city = req.city.strip()[:80]
    now = _utc_now()

    contact_hash = _blind_index(contact)
    enc_name = _encrypt_text(name)
    enc_contact = _encrypt_text(contact)

    with _DbCtx() as db:
        cur = db.execute(
            "SELECT id, name, role, language FROM community_users WHERE contact_hash = ? OR contact = ?",
            (contact_hash, contact),
        )
        existing = cur.fetchone()
        if existing:
            uid = existing[0]
            db.execute(
                "UPDATE community_users SET name = ?, contact = ?, contact_hash = ?, role = ?, language = ?, city = ?, last_seen_at = ? WHERE id = ?",
                (enc_name, enc_contact, contact_hash, role, lang, city, now, uid),
            )
            is_new = False
        else:
            if db.is_pg:
                c2 = db.execute(
                    "INSERT INTO community_users (name, contact, contact_hash, role, language, city, consent, created_at, last_seen_at) "
                    "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?) RETURNING id",
                    (enc_name, enc_contact, contact_hash, role, lang, city, 1, now, now),
                )
                uid = c2.fetchone()[0]
            else:
                c2 = db.execute(
                    "INSERT INTO community_users (name, contact, contact_hash, role, language, city, consent, created_at, last_seen_at) "
                    "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
                    (enc_name, enc_contact, contact_hash, role, lang, city, 1, now, now),
                )
                uid = c2.lastrowid
            is_new = True
        db.commit()
        total_users = db.execute("SELECT COUNT(*) FROM community_users").fetchone()[0]
        mode = "postgres" if db.is_pg else "sqlite"

    return {
        "ok": True,
        "user_id": int(uid),
        "is_new": is_new,
        "total_users": int(total_users),
        "storage_mode": mode,
        "user": {"name": name, "role": role, "language": lang, "city": city},
    }


@community_router.post("/api/community/feedback")
def submit_feedback(req: FeedbackReq):
    _init_schema()
    msg = req.message.strip()
    if len(msg) < 2:
        raise HTTPException(status_code=400, detail="Please enter a short feedback message.")
    lang = req.language if req.language in {"en", "hi", "te", "ta"} else "en"
    cat = req.category.strip().lower() if req.category.strip().lower() in {"general", "bug", "medicine", "feature", "praise"} else "general"
    now = _utc_now()

    fb_contact_norm = _norm_contact(req.user_contact) if req.user_contact.strip() else ""
    fb_name_clean = req.user_name.strip()[:120]
    enc_fb_contact = _encrypt_text(fb_contact_norm) if fb_contact_norm else ""
    enc_fb_name = _encrypt_text(fb_name_clean) if fb_name_clean else ""

    with _DbCtx() as db:
        if db.is_pg:
            c = db.execute(
                "INSERT INTO community_feedback (user_contact, user_name, language, rating, category, message, page_context, created_at) "
                "VALUES (?, ?, ?, ?, ?, ?, ?, ?) RETURNING id",
                (enc_fb_contact, enc_fb_name, lang, int(req.rating), cat, msg, req.page_context.strip()[:80], now),
            )
            fid = c.fetchone()[0]
        else:
            c = db.execute(
                "INSERT INTO community_feedback (user_contact, user_name, language, rating, category, message, page_context, created_at) "
                "VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
                (enc_fb_contact, enc_fb_name, lang, int(req.rating), cat, msg, req.page_context.strip()[:80], now),
            )
            fid = c.lastrowid
        db.commit()
        total_fb = db.execute("SELECT COUNT(*) FROM community_feedback").fetchone()[0]

    return {"ok": True, "feedback_id": int(fid), "total_feedback": int(total_fb)}


@community_router.get("/api/community/public-stats")
def public_stats():
    _init_schema()
    with _DbCtx() as db:
        u_cnt = db.execute("SELECT COUNT(*) FROM community_users").fetchone()[0]
        fb_row = db.execute("SELECT COUNT(*), COALESCE(AVG(rating), 0) FROM community_feedback").fetchone()
        mode = "postgres" if db.is_pg else "sqlite"
    return {
        "total_users": int(u_cnt),
        "total_feedback": int(fb_row[0]),
        "avg_rating": round(float(fb_row[1] or 0), 2),
        "storage_mode": mode,
    }


@community_router.get("/api/community/admin/overview")
def admin_overview(x_admin_key: str | None = Header(default=None)):
    _check_admin(x_admin_key)
    _init_schema()
    cutoff_7d = (datetime.now(timezone.utc) - timedelta(days=7)).isoformat(timespec="seconds")

    with _DbCtx() as db:
        total_users = int(db.execute("SELECT COUNT(*) FROM community_users").fetchone()[0])
        users_7d = int(db.execute("SELECT COUNT(*) FROM community_users WHERE created_at >= ?", (cutoff_7d,)).fetchone()[0])
        fb_stats = db.execute("SELECT COUNT(*), COALESCE(AVG(rating), 0) FROM community_feedback").fetchone()
        by_lang = {r[0]: int(r[1]) for r in db.execute("SELECT language, COUNT(*) FROM community_users GROUP BY language").fetchall()}
        by_role = {r[0]: int(r[1]) for r in db.execute("SELECT role, COUNT(*) FROM community_users GROUP BY role").fetchall()}
        fb_by_lang = {r[0]: int(r[1]) for r in db.execute("SELECT language, COUNT(*) FROM community_feedback GROUP BY language").fetchall()}
        users = [
            {
                "id": r[0], "name": _decrypt_text(r[1]), "contact": _decrypt_text(r[2]), "role": r[3],
                "language": r[4], "city": r[5], "created_at": r[6], "last_seen_at": r[7],
            }
            for r in db.execute(
                "SELECT id, name, contact, role, language, city, created_at, last_seen_at "
                "FROM community_users ORDER BY id DESC LIMIT 200"
            ).fetchall()
        ]
        feedback = [
            {
                "id": r[0], "user_name": _decrypt_text(r[1]), "user_contact": _decrypt_text(r[2]), "language": r[3],
                "rating": r[4], "category": r[5], "message": r[6], "created_at": r[7],
            }
            for r in db.execute(
                "SELECT id, user_name, user_contact, language, rating, category, message, created_at "
                "FROM community_feedback ORDER BY id DESC LIMIT 200"
            ).fetchall()
        ]
        mode = "postgres" if db.is_pg else "sqlite"

    return {
        "storage_mode": mode,
        "total_users": total_users,
        "users_last_7d": users_7d,
        "total_feedback": int(fb_stats[0]),
        "avg_rating": round(float(fb_stats[1] or 0), 2),
        "by_language": by_lang,
        "by_role": by_role,
        "feedback_by_language": fb_by_lang,
        "users": users,
        "feedback": feedback,
    }


@community_router.get("/api/community/admin/export/{kind}")
def admin_export_csv(kind: str, x_admin_key: str | None = Header(default=None)):
    _check_admin(x_admin_key)
    _init_schema()
    buf = io.StringIO()
    writer = csv.writer(buf)
    with _DbCtx() as db:
        if kind == "users":
            writer.writerow(["id", "name", "contact", "role", "language", "city", "created_at", "last_seen_at"])
            rows = db.execute(
                "SELECT id, name, contact, role, language, city, created_at, last_seen_at FROM community_users ORDER BY id DESC"
            ).fetchall()
        elif kind == "feedback":
            writer.writerow(["id", "user_name", "user_contact", "language", "rating", "category", "message", "created_at"])
            rows = db.execute(
                "SELECT id, user_name, user_contact, language, rating, category, message, created_at FROM community_feedback ORDER BY id DESC"
            ).fetchall()
        else:
            raise HTTPException(status_code=404, detail="Unknown export type.")
        for r in rows:
            dec = [r[0], _decrypt_text(r[1]), _decrypt_text(r[2]), *r[3:]]
            writer.writerow([_csv_cell(x) for x in dec])

    payload = ("\ufeff" + buf.getvalue()).encode("utf-8")
    return Response(
        content=payload,
        media_type="text/csv; charset=utf-8",
        headers={"Content-Disposition": f'attachment; filename="prescription_safety_{kind}.csv"'},
    )


_ADMIN_HTML = """<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Owner Dashboard - Prescription Safety Check</title>
<style>
  body{margin:0;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:#0b1220;color:#e2e8f0}
  .wrap{max-width:1120px;margin:0 auto;padding:24px 16px}
  .top{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:18px}
  .card{background:#111c33;border:1px solid #243554;border-radius:14px;padding:16px;margin-bottom:16px}
  .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px;margin-bottom:16px}
  .kpi{background:#0f172a;border:1px solid #1e293b;border-radius:12px;padding:14px}
  .kpi .lbl{font-size:.78rem;color:#94a3b8;text-transform:uppercase;letter-spacing:.04em}
  .kpi .val{font-size:1.7rem;font-weight:800;color:#f8fafc;margin-top:4px}
  .row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
  input{padding:9px 12px;border-radius:10px;border:1px solid #334155;background:#020617;color:#f8fafc;font-size:.9rem;min-width:240px}
  button{padding:9px 14px;border-radius:10px;border:1px solid #2563eb;background:#2563eb;color:#fff;font-weight:700;cursor:pointer}
  button.sec{background:#1e293b;border-color:#475569}
  button.grn{background:#059669;border-color:#059669}
  .pill{display:inline-block;padding:3px 9px;border-radius:999px;font-size:.74rem;font-weight:700;background:#1e293b;color:#93c5fd;margin:2px}
  .warn{background:#7f1d1d;color:#fecaca;border:1px solid #ef4444;padding:10px 12px;border-radius:10px;font-size:.84rem;margin-bottom:14px}
  table{width:100%;border-collapse:collapse;font-size:.84rem}
  th,td{padding:8px 10px;border-bottom:1px solid #1e293b;text-align:left;vertical-align:top}
  th{color:#94a3b8;font-weight:700;background:#0f172a}
  .hidden{display:none}
  .err{color:#fca5a5;font-size:.84rem;margin-top:8px}
</style>
</head>
<body>
<div class="wrap">
  <div class="top">
    <div>
      <h2 style="margin:0">Prescription Safety Check — Owner Dashboard</h2>
      <div style="font-size:.84rem;color:#94a3b8">Track registered users, multilingual feedback (EN/HI/TE/TA), and export CSVs</div>
    </div>
    <a href="/" style="color:#93c5fd;text-decoration:none;font-weight:700">&larr; Back to App</a>
  </div>

  <div id="authCard" class="card">
    <div class="row">
      <input id="keyInp" type="password" placeholder="Enter ADMIN_SECRET">
      <button id="loginBtn" type="button">Unlock Dashboard</button>
    </div>
    <div id="errBox" class="err"></div>
  </div>

  <div id="dash" class="hidden">
    <div id="ephemeralWarn" class="warn hidden">
      Storage mode is currently <strong>SQLite (local file)</strong>. On Render Free Tier, local files reset on redeploy. Connect a free Neon Postgres <code>DATABASE_URL</code> in Render Environment so registrations persist permanently.
    </div>
    <div class="row" style="margin-bottom:14px">
      <button id="refBtn" class="sec" type="button">Refresh</button>
      <button id="csvUsersBtn" class="grn" type="button">Download Users CSV</button>
      <button id="csvFbBtn" class="grn" type="button">Download Feedback CSV</button>
      <button id="logoutBtn" class="sec" type="button">Lock</button>
      <span id="modePill" class="pill"></span>
    </div>

    <div class="grid">
      <div class="kpi"><div class="lbl">Total Registered Users</div><div id="kUsers" class="val">0</div></div>
      <div class="kpi"><div class="lbl">New Users (Last 7 Days)</div><div id="kUsers7" class="val">0</div></div>
      <div class="kpi"><div class="lbl">Total Feedback</div><div id="kFb" class="val">0</div></div>
      <div class="kpi"><div class="lbl">Average Star Rating</div><div id="kRate" class="val">0</div></div>
    </div>

    <div class="card">
      <div style="font-weight:700;margin-bottom:6px">Users by Language & Role</div>
      <div id="breakdowns"></div>
    </div>

    <div class="card" style="overflow-x:auto">
      <h3 style="margin-top:0">Multilingual Feedback Inbox</h3>
      <table><thead><tr><th>Date (UTC)</th><th>Lang</th><th>Rating</th><th>Category</th><th>User</th><th>Message</th></tr></thead><tbody id="fbBody"></tbody></table>
    </div>

    <div class="card" style="overflow-x:auto">
      <h3 style="margin-top:0">Registered Users</h3>
      <table><thead><tr><th>ID</th><th>Name</th><th>Email / Phone</th><th>Role</th><th>Lang</th><th>City</th><th>Registered (UTC)</th></tr></thead><tbody id="uBody"></tbody></table>
    </div>
  </div>
</div>
<script>
const esc = s => String(s||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
let adminKey = sessionStorage.getItem("rx_admin_key") || "";

async function loadOverview() {
  const err = document.getElementById("errBox");
  err.textContent = "";
  const r = await fetch("/api/community/admin/overview", { headers: { "X-Admin-Key": adminKey } });
  if (!r.ok) {
    const d = await r.json().catch(()=>({}));
    err.textContent = d.detail || ("HTTP " + r.status);
    sessionStorage.removeItem("rx_admin_key");
    document.getElementById("authCard").classList.remove("hidden");
    document.getElementById("dash").classList.add("hidden");
    return;
  }
  const d = await r.json();
  sessionStorage.setItem("rx_admin_key", adminKey);
  document.getElementById("authCard").classList.add("hidden");
  document.getElementById("dash").classList.remove("hidden");
  document.getElementById("modePill").textContent = "DB: " + d.storage_mode.toUpperCase();
  document.getElementById("ephemeralWarn").classList.toggle("hidden", d.storage_mode === "postgres");
  document.getElementById("kUsers").textContent = d.total_users;
  document.getElementById("kUsers7").textContent = d.users_last_7d;
  document.getElementById("kFb").textContent = d.total_feedback;
  document.getElementById("kRate").textContent = d.total_feedback ? (d.avg_rating + " / 5") : "-";

  const bd = document.getElementById("breakdowns");
  const langPills = Object.entries(d.by_language||{}).map(([k,v])=>`<span class="pill">Lang ${esc(k.toUpperCase())}: ${v}</span>`).join("");
  const rolePills = Object.entries(d.by_role||{}).map(([k,v])=>`<span class="pill">Role ${esc(k)}: ${v}</span>`).join("");
  bd.innerHTML = (langPills || '<span class="pill">No users yet</span>') + " " + rolePills;

  document.getElementById("fbBody").innerHTML = (d.feedback||[]).map(f =>
    `<tr><td>${esc(f.created_at)}</td><td><span class="pill">${esc(f.language.toUpperCase())}</span></td><td>${"&#9733;".repeat(f.rating||0)} (${f.rating})</td><td>${esc(f.category)}</td><td>${esc(f.user_name||"Guest")}</td><td>${esc(f.message)}</td></tr>`
  ).join("") || '<tr><td colspan="6">No feedback yet.</td></tr>';

  document.getElementById("uBody").innerHTML = (d.users||[]).map(u =>
    `<tr><td>${u.id}</td><td>${esc(u.name)}</td><td>${esc(u.contact)}</td><td>${esc(u.role)}</td><td>${esc(u.language.toUpperCase())}</td><td>${esc(u.city)}</td><td>${esc(u.created_at)}</td></tr>`
  ).join("") || '<tr><td colspan="7">No registered users yet.</td></tr>';
}

async function downloadCsv(kind) {
  const r = await fetch("/api/community/admin/export/" + kind, { headers: { "X-Admin-Key": adminKey } });
  if (!r.ok) return;
  const blob = await r.blob();
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "prescription_safety_" + kind + ".csv";
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href), 1500);
}

document.getElementById("loginBtn").onclick = () => { adminKey = document.getElementById("keyInp").value.trim(); if (adminKey) loadOverview(); };
document.getElementById("keyInp").onkeydown = e => { if (e.key === "Enter") document.getElementById("loginBtn").click(); };
document.getElementById("refBtn").onclick = loadOverview;
document.getElementById("csvUsersBtn").onclick = () => downloadCsv("users");
document.getElementById("csvFbBtn").onclick = () => downloadCsv("feedback");
document.getElementById("logoutBtn").onclick = () => { adminKey = ""; sessionStorage.removeItem("rx_admin_key"); location.reload(); };
if (adminKey) loadOverview();
</script>
</body></html>
"""


@community_router.get("/admin", response_class=HTMLResponse)
def admin_dashboard_page():
    return HTMLResponse(content=_ADMIN_HTML)
