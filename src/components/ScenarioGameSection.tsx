'use client';

import React, { useState } from 'react';
import { Play, RefreshCw, Trophy, Target, Clock } from 'lucide-react';
import VoiceControls from './VoiceControls';
import { speak, stopSpeaking, startListening, stopListening } from '@/utils/voice';
import { generateScenario } from '@/utils/groq';
import { toast } from 'sonner';

interface Option {
  id: string;
  text: string;
  isCorrect: boolean;
  feedback: string;
}

interface Scenario {
  id?: string;
  title: string;
  description: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  context: string;
  options: Option[];
}

export default function ScenarioGameSection({ skill, setSkill }: { skill: string; setSkill: (skill: string) => void }) {
  const [currentScenario, setCurrentScenario] = useState<Scenario | null>(null);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [score, setScore] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [recognition, setRecognition] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);

  const startScenario = async () => {
    if (!skill) {
      toast.error('Please enter a skill first');
      return;
    }

    setIsLoading(true);
    try {
      const scenario = await generateScenario(skill);
      setCurrentScenario(scenario);
      setSelectedOption(null);
      setShowFeedback(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to generate scenario');
    }
    setIsLoading(false);
  };

  const selectOption = (optionId: string) => {
    setSelectedOption(optionId);
    setShowFeedback(true);
    setAttempts(prev => prev + 1);

    const option = currentScenario?.options.find(o => o.id === optionId);
    if (option?.isCorrect) {
      setScore(prev => prev + 1);
      toast.success('Correct! Great job!');
    } else {
      toast.error('Not quite right. Check the feedback.');
    }
  };

  const resetGame = () => {
    setCurrentScenario(null);
    setSelectedOption(null);
    setShowFeedback(false);
    setScore(0);
    setAttempts(0);
  };

  const speakScenario = () => {
    if (!currentScenario) return;
    setIsSpeaking(true);
    const text = `${currentScenario.title}. ${currentScenario.description}. ${currentScenario.context}. Options: ${currentScenario.options.map((o, i) => `${i + 1}. ${o.text}`).join('. ')}`;
    speak(text, () => setIsSpeaking(false));
  };

  const handleVoiceChoice = (transcript: string) => {
    setIsListening(false);
    const numMatch = transcript.match(/(\d|one|two|three|four)/i);
    if (numMatch && currentScenario) {
      const choice = numMatch[1].toLowerCase();
      const choiceMap: { [key: string]: string } = { 'one': 'a', 'two': 'b', 'three': 'c', 'four': 'd', '1': 'a', '2': 'b', '3': 'c', '4': 'd' };
      const optionId = choiceMap[choice];
      if (optionId) {
        selectOption(optionId);
      }
    } else {
      toast.error('Please say option 1, 2, 3, or 4');
    }
  };

  const startVoiceInput = () => {
    const rec = startListening(
      handleVoiceChoice,
      (error) => {
        toast.error(`Voice error: ${error}`);
        setIsListening(false);
      }
    );
    if (rec) {
      setRecognition(rec);
      setIsListening(true);
    }
  };

  const stopVoiceInput = () => {
    stopListening(recognition);
    setIsListening(false);
    setRecognition(null);
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold mb-3">Scenario Game</h2>
        <p className="text-gray-400">Practice real-world problem solving with AI-generated scenarios</p>
      </div>

      {/* Stats Bar */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-yellow-500" />
            <span>Score: {score}/{attempts}</span>
          </div>
          <div className="flex items-center gap-2">
            <Target className="w-5 h-5 text-blue-500" />
            <span>Accuracy: {attempts > 0 ? Math.round((score / attempts) * 100) : 0}%</span>
          </div>
        </div>
        <div className="flex gap-3">
          <button
            onClick={resetGame}
            className="flex items-center gap-2 px-4 py-2 bg-gray-800 rounded-lg hover:bg-gray-700"
          >
            <RefreshCw className="w-4 h-4" />
            Reset
          </button>
          <VoiceControls
            isListening={isListening}
            isSpeaking={isSpeaking}
            onStartListening={startVoiceInput}
            onStopListening={stopVoiceInput}
            onStopSpeaking={stopSpeaking}
          />
        </div>
      </div>

      {!currentScenario ? (
        <div className="card p-12 text-center">
          <Play className="w-20 h-20 mx-auto mb-6 text-blue-500" />
          <h3 className="text-2xl font-semibold mb-4">Ready for Real Challenges?</h3>
          <p className="text-gray-400 mb-8 max-w-md mx-auto">
            Face AI-generated realistic scenarios that engineers encounter daily. Use voice commands to select your answers!
          </p>
          <button
            onClick={startScenario}
            disabled={!skill || isLoading}
            className="px-8 py-3 bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 font-medium"
          >
            {isLoading ? 'Generating...' : 'Start Scenario'}
          </button>
          {!skill && <p className="mt-4 text-sm text-gray-500">Enter a skill in the header to begin</p>}
        </div>
      ) : (
        <div className="space-y-6">
          {/* Scenario Card */}
          <div className="card p-8">
            <div className="flex items-start justify-between mb-6">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                    currentScenario.difficulty === 'Easy' ? 'bg-green-900/50 text-green-400' :
                    currentScenario.difficulty === 'Medium' ? 'bg-yellow-900/50 text-yellow-400' :
                    'bg-red-900/50 text-red-400'
                  }`}>
                    {currentScenario.difficulty}
                  </span>
                  <span className="flex items-center gap-1 text-sm text-gray-500">
                    <Clock className="w-4 h-4" />
                    AI-Generated Real-world scenario
                  </span>
                </div>
                <h3 className="text-2xl font-bold mb-2">{currentScenario.title}</h3>
              </div>
              <button
                onClick={speakScenario}
                className="p-2 bg-gray-800 rounded-lg hover:bg-gray-700"
              >
                🔊
              </button>
            </div>

            <p className="text-lg text-gray-300 mb-4">{currentScenario.description}</p>
            <div className="bg-[#0a0a0a] p-4 rounded-lg border-l-4 border-blue-600">
              <p className="text-gray-400">{currentScenario.context}</p>
            </div>
          </div>

          {/* Options */}
          <div className="space-y-3">
            {currentScenario.options.map((option, index) => (
              <button
                key={option.id}
                onClick={() => !showFeedback && selectOption(option.id)}
                disabled={showFeedback}
                className={`mcq-option w-full text-left flex items-start gap-4 ${
                  showFeedback && option.id === selectedOption ? 'selected' : ''
                } ${
                  showFeedback && option.isCorrect ? 'correct' : ''
                } ${
                  showFeedback && selectedOption === option.id && !option.isCorrect ? 'incorrect' : ''
                }`}
              >
                <span className="font-mono text-sm text-gray-500 mt-1">
                  {String.fromCharCode(65 + index)}.
                </span>
                <span>{option.text}</span>
              </button>
            ))}
          </div>

          {/* Feedback */}
          {showFeedback && selectedOption && (
            <div className="card p-6">
              <div className="flex items-start gap-3">
                <div className="mt-1">
                  {currentScenario.options.find(o => o.id === selectedOption)?.isCorrect ? (
                    <Trophy className="w-6 h-6 text-green-500" />
                  ) : (
                    <Target className="w-6 h-6 text-orange-500" />
                  )}
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold mb-2">Feedback</h4>
                  <p className="text-gray-300">
                    {currentScenario.options.find(o => o.id === selectedOption)?.feedback}
                  </p>
                  <button
                    onClick={startScenario}
                    className="mt-4 px-6 py-2 bg-blue-600 rounded-lg hover:bg-blue-700"
                  >
                    Next Scenario
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Voice Prompt */}
          {!showFeedback && (
            <p className="text-center text-sm text-gray-500">
              Say "option one", "option two", "option three", or "option four" to answer
            </p>
          )}
        </div>
      )}
    </div>
  );
}