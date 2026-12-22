import os
import httpx

SARVAM_TTS_URL = os.getenv("SARVAM_TTS_URL", "https://api.sarvam.ai/text-to-speech")
LANG_TO_BCP47 = {
    "en": "en-IN",
    "hi": "hi-IN",
    "te": "te-IN",
    "ta": "ta-IN",
}


async def synthesize_speech(text: str, lang: str = "en", speaker: str = "meera") -> dict:
    clean_text = (text or "").strip()
    target_lang = LANG_TO_BCP47.get((lang or "en").lower(), "en-IN")
    api_key = os.getenv("SARVAM_API_KEY", "").strip()

    if not clean_text:
        return {
            "provider": "none",
            "audio_base64": None,
            "fallback": "web_speech",
            "language_code": target_lang,
        }

    if not api_key:
        return {
            "provider": "web_speech_fallback",
            "audio_base64": None,
            "fallback": "speechSynthesis",
            "language_code": target_lang,
            "reason": "SARVAM_API_KEY not configured",
        }

    payload = {
        "inputs": [clean_text[:500]],
        "target_language_code": target_lang,
        "speaker": speaker,
        "model": "bulbul:v1",
    }
    headers = {
        "api-subscription-key": api_key,
        "Content-Type": "application/json",
    }

    try:
        async with httpx.AsyncClient(timeout=12.0) as client:
            resp = await client.post(SARVAM_TTS_URL, json=payload, headers=headers)
            resp.raise_for_status()
            data = resp.json()
            audios = data.get("audios") or []
            if audios:
                return {
                    "provider": "sarvam",
                    "audio_base64": audios[0],
                    "mime_type": "audio/wav",
                    "language_code": target_lang,
                }
    except Exception as exc:
        return {
            "provider": "web_speech_fallback",
            "audio_base64": None,
            "fallback": "speechSynthesis",
            "language_code": target_lang,
            "reason": str(exc),
        }

    return {
        "provider": "web_speech_fallback",
        "audio_base64": None,
        "fallback": "speechSynthesis",
        "language_code": target_lang,
    }
