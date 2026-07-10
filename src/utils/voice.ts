// Voice synthesis settings for optimal listening experience
export const VOICE_SETTINGS = {
  rate: 0.95,      // Slightly slower than default for better comprehension
  pitch: 1.0,      // Natural pitch
  volume: 0.9,     // Clear but not too loud
};

// Text to Speech function with proper voice settings
export const speak = (text: string, onEnd?: () => void): SpeechSynthesisUtterance => {
  // Cancel any ongoing speech
  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);

  // Apply optimal voice settings
  utterance.rate = VOICE_SETTINGS.rate;
  utterance.pitch = VOICE_SETTINGS.pitch;
  utterance.volume = VOICE_SETTINGS.volume;

  // Try to use a natural-sounding voice
  const voices = window.speechSynthesis.getVoices();
  const preferredVoice = voices.find(voice =>
    voice.name.includes('Samantha') ||
    voice.name.includes('Karen') ||
    voice.name.includes('Daniel') ||
    voice.name.includes('Natural') ||
    voice.lang.startsWith('en')
  );

  if (preferredVoice) {
    utterance.voice = preferredVoice;
  }

  if (onEnd) {
    utterance.onend = onEnd;
  }

  window.speechSynthesis.speak(utterance);
  return utterance;
};

// Stop all speech
export const stopSpeaking = (): void => {
  window.speechSynthesis.cancel();
};

// Speech to Text with continuous mode
export const startListening = (
  onResult: (transcript: string) => void,
  onError?: (error: string) => void
): SpeechRecognition | null => {
  if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
    if (onError) onError('Speech recognition not supported in this browser');
    return null;
  }

  const SpeechRecognitionAPI = window.SpeechRecognition || window.webkitSpeechRecognition;
  const recognition = new SpeechRecognitionAPI();

  recognition.continuous = true;
  recognition.interimResults = true;
  recognition.lang = 'en-US';

  let finalTranscript = '';

  recognition.onresult = (event) => {
    let interimTranscript = '';

    for (let i = event.resultIndex; i < event.results.length; i++) {
      const transcript = event.results[i][0].transcript;
      if (event.results[i].isFinal) {
        finalTranscript += transcript + ' ';
      } else {
        interimTranscript += transcript;
      }
    }

    if (finalTranscript) {
      onResult(finalTranscript.trim());
    }
  };

  recognition.onerror = (event) => {
    if (onError) onError(event.error);
  };

  recognition.start();
  return recognition;
};

export const stopListening = (recognition: SpeechRecognition | null): void => {
  if (recognition) {
    recognition.stop();
  }
};

// Declare types for TypeScript
declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}