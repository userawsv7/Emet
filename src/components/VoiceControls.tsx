'use client';

import React from 'react';
import { Mic, MicOff, Volume2, VolumeX } from 'lucide-react';

interface VoiceControlsProps {
  isListening: boolean;
  isSpeaking: boolean;
  onStartListening: () => void;
  onStopListening: () => void;
  onStopSpeaking: () => void;
  disabled?: boolean;
}

export default function VoiceControls({
  isListening,
  isSpeaking,
  onStartListening,
  onStopListening,
  onStopSpeaking,
  disabled,
}: VoiceControlsProps) {
  return (
    <div className="flex items-center gap-3">
      {/* Speech to Text Button */}
      <button
        onClick={isListening ? onStopListening : onStartListening}
        disabled={disabled}
        className={`voice-button flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
          isListening
            ? 'bg-red-600 text-white recording'
            : 'bg-blue-600 hover:bg-blue-700 text-white'
        } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
        title={isListening ? 'Stop listening' : 'Start voice input'}
      >
        {isListening ? (
          <>
            <MicOff className="w-4 h-4" />
            Stop Listening
          </>
        ) : (
          <>
            <Mic className="w-4 h-4" />
            Voice Input
          </>
        )}
      </button>

      {/* Text to Speech Button */}
      {isSpeaking && (
        <button
          onClick={onStopSpeaking}
          className="voice-button flex items-center gap-2 px-4 py-2 rounded-lg font-medium bg-green-600 hover:bg-green-700 text-white"
          title="Stop speaking"
        >
          <VolumeX className="w-4 h-4" />
          Stop Speaking
        </button>
      )}
    </div>
  );
}