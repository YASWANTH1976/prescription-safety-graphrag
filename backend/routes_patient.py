import asyncio
from typing import Literal

from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel, Field

from backend.core.patient_store import (
    create_patient_profile,
    delete_patient_profile,
    load_patient_profile,
    sync_patient_profile,
)
from backend.core.resilience import SlidingWindowRateLimiter

router = APIRouter(prefix="/api/patients", tags=["Patient Medication Tracker"])

# Protect PIN login against brute-force guessing (20 attempts per 5 minutes per IP)
# --- PIN_ID_LIMITER_V1 ---
from backend.security import get_real_client_ip as _get_real_client_ip
_pin_limiter = SlidingWindowRateLimiter(max_requests=20, window_seconds=300.0)
_pin_id_limiter = SlidingWindowRateLimiter(max_requests=10, window_seconds=300.0)


class PatientMedInput(BaseModel):
    name: str = Field(..., min_length=1, max_length=120)
    dosage: str = Field(default="", max_length=40)
    frequency: str = Field(default="", max_length=40)


class CreatePatientRequest(BaseModel):
    pin: str = Field(..., min_length=4, max_length=6)
    consent_accepted: bool = False
    language: Literal["en", "hi", "te", "ta"] = "en"
    allergies: list[str] = Field(default_factory=list)
    conditions: list[str] = Field(default_factory=list)
    initial_meds: list[PatientMedInput] = Field(default_factory=list)


class LoginPatientRequest(BaseModel):
    patient_id: str = Field(..., min_length=4, max_length=24)
    pin: str = Field(..., min_length=4, max_length=6)


class SyncPatientRequest(BaseModel):
    pin: str = Field(..., min_length=4, max_length=6)
    language: Literal["en", "hi", "te", "ta"] | None = None
    allergies: list[str] | None = None
    conditions: list[str] | None = None
    add_meds: list[PatientMedInput] = Field(default_factory=list)
    stop_med_ids: list[str] = Field(default_factory=list)


class DeletePatientRequest(BaseModel):
    pin: str = Field(..., min_length=4, max_length=6)


def _check_pin_rate_limit(request: Request, patient_id: str | None = None) -> None:
    client_ip = _get_real_client_ip(request)
    allowed, _, retry_after = _pin_limiter.check(f"pin:{client_ip}")
    if not allowed:
        raise HTTPException(
            status_code=429,
            detail=f"Too many PIN attempts. Please wait {retry_after} seconds and try again.",
        )
    if patient_id:
        pid_key = patient_id.strip().upper()
        ok_id, _, retry_id = _pin_id_limiter.check(f"pid:{pid_key}")
        if not ok_id:
            raise HTTPException(
                status_code=429,
                detail=f"This Patient ID is temporarily locked after too many PIN tries. Wait {retry_id} seconds.",
            )


@router.post("")
async def create_patient(payload: CreatePatientRequest):
    if not payload.consent_accepted:
        raise HTTPException(
            status_code=400,
            detail="Please accept the privacy consent checkbox before creating a Patient ID.",
        )
    try:
        profile = await asyncio.to_thread(
            create_patient_profile,
            pin=payload.pin,
            language=payload.language,
            allergies=payload.allergies,
            conditions=payload.conditions,
            initial_meds=[m.model_dump() for m in payload.initial_meds],
        )
        return {"status": "created", "profile": profile}
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=503, detail=f"Could not save patient profile: {exc}") from exc


@router.post("/login")
async def login_patient(payload: LoginPatientRequest, request: Request):
    _check_pin_rate_limit(request, payload.patient_id)
    try:
        profile = await asyncio.to_thread(
            load_patient_profile,
            payload.patient_id,
            payload.pin,
        )
        return {"status": "ok", "profile": profile}
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
    except PermissionError as exc:
        raise HTTPException(status_code=401, detail=str(exc)) from exc
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=503, detail=f"Could not load patient profile: {exc}") from exc


@router.put("/{patient_id}/sync")
async def sync_patient(patient_id: str, payload: SyncPatientRequest, request: Request):
    _check_pin_rate_limit(request, patient_id)
    try:
        profile = await asyncio.to_thread(
            sync_patient_profile,
            patient_id=patient_id,
            pin=payload.pin,
            language=payload.language,
            allergies=payload.allergies,
            conditions=payload.conditions,
            add_meds=[m.model_dump() for m in payload.add_meds],
            stop_med_ids=payload.stop_med_ids,
        )
        return {"status": "updated", "profile": profile}
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
    except PermissionError as exc:
        raise HTTPException(status_code=401, detail=str(exc)) from exc
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=503, detail=f"Could not update patient profile: {exc}") from exc


@router.post("/{patient_id}/delete")
async def delete_patient(patient_id: str, payload: DeletePatientRequest, request: Request):
    _check_pin_rate_limit(request, patient_id)
    try:
        await asyncio.to_thread(delete_patient_profile, patient_id, payload.pin)
        return {"status": "deleted", "patient_id": patient_id.strip().upper()}
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
    except PermissionError as exc:
        raise HTTPException(status_code=401, detail=str(exc)) from exc
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=503, detail=f"Could not delete patient profile: {exc}") from exc