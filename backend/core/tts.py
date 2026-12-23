import asyncio
import io

EDGE_VOICES = {
    "en": "en-IN-NeerjaNeural",
    "hi": "hi-IN-SwaraNeural",
    "te": "te-IN-ShrutiNeural",
    "ta": "ta-IN-PallaviNeural",
}

GTTS_LANGS = {
    "en": ("en", "co.in"),
    "hi": ("hi", "com"),
    "te": ("te", "com"),
    "ta": ("ta", "com"),
}


async def _synth_edge_tts(text: str, lang_code: str) -> bytes:
    import edge_tts

    voice = EDGE_VOICES[lang_code]
    communicate = edge_tts.Communicate(text, voice)
    chunks: list[bytes] = []
    async for chunk in communicate.stream():
        if chunk.get("type") == "audio" and chunk.get("data"):
            chunks.append(chunk["data"])
    audio = b"".join(chunks)
    if not audio:
        raise RuntimeError("edge-tts returned empty audio")
    return audio


def _synth_gtts_sync(text: str, lang_code: str) -> bytes:
    from gtts import gTTS

    g_lang, tld = GTTS_LANGS[lang_code]
    buf = io.BytesIO()
    gTTS(text=text, lang=g_lang, tld=tld).write_to_fp(buf)
    audio = buf.getvalue()
    if not audio:
        raise RuntimeError("gTTS returned empty audio")
    return audio


async def synthesize_speech(text: str, lang: str = "en") -> tuple[bytes, str]:
    clean_text = (text or "").strip()
    if not clean_text:
        raise ValueError("Text is required for speech synthesis.")

    lang_code = (lang or "en").strip().lower()[:2]
    if lang_code not in EDGE_VOICES:
        lang_code = "en"

    edge_err: Exception | None = None
    try:
        audio = await asyncio.wait_for(
            _synth_edge_tts(clean_text, lang_code), timeout=10.0
        )
        return audio, f"edge-tts ({EDGE_VOICES[lang_code]})"
    except Exception as exc:
        edge_err = exc

    try:
        audio = await asyncio.wait_for(
            asyncio.to_thread(_synth_gtts_sync, clean_text, lang_code), timeout=12.0
        )
        return audio, f"gTTS ({lang_code})"
    except Exception as gtts_err:
        raise RuntimeError(
            f"All TTS engines failed: edge-tts={edge_err}; gTTS={gtts_err}"
        ) from gtts_err
