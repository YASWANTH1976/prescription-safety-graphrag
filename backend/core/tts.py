import asyncio
import io
import edge_tts
from gtts import gTTS

EDGE_VOICES: dict[str, str] = {
    "en": "en-IN-NeerjaNeural",
    "hi": "hi-IN-SwaraNeural",
    "te": "te-IN-ShrutiNeural",
    "ta": "ta-IN-PallaviNeural",
}


def _synthesize_gtts_sync(text: str, lang_code: str) -> bytes:
    """Fallback synchronous TTS using gTTS (returns MP3 bytes)."""
    buf = io.BytesIO()
    tts = gTTS(text=text, lang=lang_code, tld="co.in")
    tts.write_to_fp(buf)
    return buf.getvalue()


async def synthesize_speech(text: str, language: str = "en") -> tuple[bytes, str]:
    """Generate MP3 audio in en/hi/te/ta using Edge Neural TTS with gTTS fallback."""
    clean_text = " ".join(text.strip().split())
    if not clean_text:
        raise ValueError("Text for speech synthesis cannot be empty.")

    lang_code = language.lower().strip()
    if lang_code not in EDGE_VOICES:
        lang_code = "en"

    # 1) Primary: Microsoft Edge Neural Indian voices (most natural pronunciation)
    try:
        voice = EDGE_VOICES[lang_code]
        communicate = edge_tts.Communicate(text=clean_text, voice=voice)
        audio_chunks = bytearray()
        async for chunk in communicate.stream():
            if chunk.get("type") == "audio":
                audio_chunks.extend(chunk["data"])
        if audio_chunks:
            return bytes(audio_chunks), f"edge-tts ({voice})"
    except Exception:
        pass

    # 2) Fallback: gTTS over standard HTTPS
    audio_bytes = await asyncio.to_thread(_synthesize_gtts_sync, clean_text, lang_code)
    if not audio_bytes:
        raise RuntimeError("Both Edge TTS and gTTS failed to generate audio.")
    return audio_bytes, f"gtts ({lang_code})"