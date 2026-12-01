
function speakText(message, language = "en") {
    if (!window.speechSynthesis ||
        typeof window.SpeechSynthesisUtterance !== "function") {
        throw new Error("Speech synthesis is not supported in this browser.");
    }

    window.speechSynthesis.cancel();

    const speech = new SpeechSynthesisUtterance(message);

    if (language === "kn") {
        speech.lang = "kn-IN";
    } else {
        speech.lang = "en-IN";
    }

    speech.rate = 0.85;
    speech.pitch = 1;
    speech.volume = 1;

    const voices = window.speechSynthesis.getVoices();

    if (language === "kn") {
        const kannadaVoice = voices.find(
            voice => voice.lang.toLowerCase() === "kn-in"
        );

        if (kannadaVoice) {
            speech.voice = kannadaVoice;
        }
    }

    window.speechSynthesis.speak(speech);
}

function stopSpeech() {
    window.speechSynthesis.cancel();
}

export { speakText, stopSpeech };
