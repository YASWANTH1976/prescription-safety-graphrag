import hashlib
import hmac
import re
import secrets
import uuid
from datetime import datetime, timezone

from backend.core.graph import get_driver

# Unambiguous characters (no 0/O or 1/I confusion for elderly users)
_ID_ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ"
_PIN_RE = re.compile(r"^\d{4,6}$")
_VALID_LANGS = {"en", "hi", "te", "ta"}
_PBKDF2_ITERATIONS = 120_000


def _utc_now() -> str:
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def generate_patient_id() -> str:
    """Generate a pseudonymous, ABHA-ready Patient ID like RX-4829-K."""
    part1 = "".join(secrets.choice(_ID_ALPHABET) for _ in range(4))
    part2 = secrets.choice(_ID_ALPHABET)
    return f"RX-{part1}-{part2}"


def normalize_patient_id(raw_id: str) -> str:
    return (raw_id or "").strip().upper()


def validate_pin(pin: str) -> str:
    cleaned = (pin or "").strip()
    if not _PIN_RE.match(cleaned):
        raise ValueError("PIN must be 4 to 6 digits (numbers only).")
    return cleaned


def hash_pin(pin: str, salt: str | None = None) -> tuple[str, str]:
    pin_clean = validate_pin(pin)
    salt_val = salt or secrets.token_hex(16)
    digest = hashlib.pbkdf2_hmac(
        "sha256",
        pin_clean.encode("utf-8"),
        salt_val.encode("utf-8"),
        _PBKDF2_ITERATIONS,
    ).hex()
    return digest, salt_val


def verify_pin(pin: str, expected_hash: str, salt: str) -> bool:
    try:
        candidate, _ = hash_pin(pin, salt)
    except ValueError:
        return False
    return hmac.compare_digest(candidate, expected_hash)


def _clean_med_items(meds: list[dict] | None) -> list[dict]:
    cleaned = []
    seen = set()
    for m in meds or []:
        name = " ".join(str(m.get("name", "")).strip().split())
        if not name:
            continue
        key = name.lower()
        if key in seen:
            continue
        seen.add(key)
        cleaned.append(
            {
                "med_id": uuid.uuid4().hex[:12],
                "name": name[:120],
                "dosage": str(m.get("dosage", "")).strip()[:40],
                "frequency": str(m.get("frequency", "")).strip()[:40],
            }
        )
    return cleaned


def _format_profile(record) -> dict:
    p = record["p"]
    raw_meds = record["meds"] or []
    active_meds = []
    stopped_meds = []
    for m in raw_meds:
        if m is None or not m.get("med_id"):
            continue
        entry = {
            "med_id": m.get("med_id"),
            "name": m.get("name"),
            "dosage": m.get("dosage") or "",
            "frequency": m.get("frequency") or "",
            "status": m.get("status") or "active",
            "added_at": m.get("added_at") or "",
            "stopped_at": m.get("stopped_at") or "",
        }
        if entry["status"] == "stopped":
            stopped_meds.append(entry)
        else:
            active_meds.append(entry)

    active_meds.sort(key=lambda x: x["added_at"], reverse=True)
    stopped_meds.sort(key=lambda x: x["stopped_at"] or x["added_at"], reverse=True)

    return {
        "patient_id": p["patient_id"],
        "language": p.get("language") or "en",
        "allergies": list(p.get("allergies") or []),
        "conditions": list(p.get("conditions") or []),
        "active_meds": active_meds,
        "stopped_meds": stopped_meds[:20],
        "created_at": p.get("created_at") or "",
        "updated_at": p.get("updated_at") or "",
    }


def _fetch_profile_with_pin(session, patient_id: str, pin: str) -> dict:
    pid = normalize_patient_id(patient_id)
    record = session.run(
        """
        MATCH (p:Patient {patient_id: $pid})
        OPTIONAL MATCH (p)-[:HAS_MEDICATION]->(m:PatientMedication)
        RETURN p, collect(m) AS meds
        """,
        pid=pid,
    ).single()

    if not record or not record["p"]:
        raise KeyError("Patient ID not found.")

    p = record["p"]
    if not verify_pin(pin, p.get("pin_hash", ""), p.get("pin_salt", "")):
        raise PermissionError("Incorrect PIN for this Patient ID.")

    return _format_profile(record)


def create_patient_profile(
    *,
    pin: str,
    language: str = "en",
    allergies: list[str] | None = None,
    conditions: list[str] | None = None,
    initial_meds: list[dict] | None = None,
) -> dict:
    pin_hash, pin_salt = hash_pin(pin)
    lang = language if language in _VALID_LANGS else "en"
    now = _utc_now()
    meds = _clean_med_items(initial_meds)
    allergies_clean = sorted({str(a).strip() for a in (allergies or []) if str(a).strip()})
    conditions_clean = sorted({str(c).strip() for c in (conditions or []) if str(c).strip()})

    with get_driver() as driver:
        with driver.session() as session:
            # Retry ID generation if rare collision occurs
            pid = generate_patient_id()
            for _ in range(5):
                exists = session.run(
                    "MATCH (p:Patient {patient_id: $pid}) RETURN count(p) AS c",
                    pid=pid,
                ).single()
                if not exists or exists["c"] == 0:
                    break
                pid = generate_patient_id()

            session.run(
                """
                CREATE (p:Patient {
                    patient_id: $pid,
                    pin_hash: $pin_hash,
                    pin_salt: $pin_salt,
                    language: $language,
                    allergies: $allergies,
                    conditions: $conditions,
                    created_at: $now,
                    updated_at: $now
                })
                WITH p
                UNWIND $meds AS med
                CREATE (m:PatientMedication {
                    med_id: med.med_id,
                    name: med.name,
                    name_lower: toLower(med.name),
                    dosage: med.dosage,
                    frequency: med.frequency,
                    status: 'active',
                    added_at: $now,
                    stopped_at: ''
                })
                CREATE (p)-[:HAS_MEDICATION]->(m)
                """,
                pid=pid,
                pin_hash=pin_hash,
                pin_salt=pin_salt,
                language=lang,
                allergies=allergies_clean,
                conditions=conditions_clean,
                meds=meds,
                now=now,
            )

            return _fetch_profile_with_pin(session, pid, pin)


def load_patient_profile(patient_id: str, pin: str) -> dict:
    with get_driver() as driver:
        with driver.session() as session:
            return _fetch_profile_with_pin(session, patient_id, pin)


def sync_patient_profile(
    *,
    patient_id: str,
    pin: str,
    language: str | None = None,
    allergies: list[str] | None = None,
    conditions: list[str] | None = None,
    add_meds: list[dict] | None = None,
    stop_med_ids: list[str] | None = None,
) -> dict:
    pid = normalize_patient_id(patient_id)
    now = _utc_now()

    with get_driver() as driver:
        with driver.session() as session:
            current = _fetch_profile_with_pin(session, pid, pin)

            new_lang = language if (language in _VALID_LANGS) else current["language"]
            new_allergies = (
                sorted({str(a).strip() for a in allergies if str(a).strip()})
                if allergies is not None
                else current["allergies"]
            )
            new_conditions = (
                sorted({str(c).strip() for c in conditions if str(c).strip()})
                if conditions is not None
                else current["conditions"]
            )

            session.run(
                """
                MATCH (p:Patient {patient_id: $pid})
                SET p.language = $language,
                    p.allergies = $allergies,
                    p.conditions = $conditions,
                    p.updated_at = $now
                """,
                pid=pid,
                language=new_lang,
                allergies=new_allergies,
                conditions=new_conditions,
                now=now,
            )

            stop_ids = [s.strip() for s in (stop_med_ids or []) if s and s.strip()]
            if stop_ids:
                session.run(
                    """
                    MATCH (p:Patient {patient_id: $pid})-[:HAS_MEDICATION]->(m:PatientMedication)
                    WHERE m.med_id IN $stop_ids AND m.status = 'active'
                    SET m.status = 'stopped',
                        m.stopped_at = $now
                    """,
                    pid=pid,
                    stop_ids=stop_ids,
                    now=now,
                )

            existing_active_names = {
                m["name"].strip().lower()
                for m in current["active_meds"]
                if m["med_id"] not in set(stop_ids)
            }
            to_add = [
                m
                for m in _clean_med_items(add_meds)
                if m["name"].lower() not in existing_active_names
            ]
            if to_add:
                session.run(
                    """
                    MATCH (p:Patient {patient_id: $pid})
                    UNWIND $meds AS med
                    CREATE (m:PatientMedication {
                        med_id: med.med_id,
                        name: med.name,
                        name_lower: toLower(med.name),
                        dosage: med.dosage,
                        frequency: med.frequency,
                        status: 'active',
                        added_at: $now,
                        stopped_at: ''
                    })
                    CREATE (p)-[:HAS_MEDICATION]->(m)
                    """,
                    pid=pid,
                    meds=to_add,
                    now=now,
                )

            return _fetch_profile_with_pin(session, pid, pin)


def delete_patient_profile(patient_id: str, pin: str) -> bool:
    """DPDP Right to Erasure: permanently remove patient profile and all linked medications."""
    pid = normalize_patient_id(patient_id)
    with get_driver() as driver:
        with driver.session() as session:
            _fetch_profile_with_pin(session, pid, pin)
            session.run(
                """
                MATCH (p:Patient {patient_id: $pid})
                OPTIONAL MATCH (p)-[:HAS_MEDICATION]->(m:PatientMedication)
                DETACH DELETE p, m
                """,
                pid=pid,
            )
            return True