'use client';

import React, { useState } from 'react';
import { Award, CheckCircle, XCircle, Volume2, Mic } from 'lucide-react';
import VoiceControls from './VoiceControls';
import { speak, stopSpeaking, startListening, stopListening } from '@/utils/voice';
import { generateMCQ } from '@/utils/groq';
import { toast } from 'sonner';

interface MCQ {
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

export default function CertificationSection({ skill, setSkill }: { skill: string; setSkill: (skill: string) => void }) {
  const [questions, setQuestions] = useState<MCQ[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [score, setScore] = useState(0);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [recognition, setRecognition] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);

  const startQuiz = async () => {
    if (!skill) {
      toast.error('Please enter a skill first');
      return;
    }

    setIsLoading(true);
    try {
      // Generate 3 questions using Groq API
      const generatedQuestions: MCQ[] = [];
      for (let i = 0; i < 3; i++) {
        const question = await generateMCQ(skill);
        generatedQuestions.push(question);
      }
      setQuestions(generatedQuestions);
      setCurrentIndex(0);
      setSelectedAnswer(null);
      setShowExplanation(false);
      setScore(0);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to generate questions');
    }
    setIsLoading(false);
  };

  const currentQuestion = questions[currentIndex];

  const selectAnswer = (index: number) => {
    setSelectedAnswer(index);
    setShowExplanation(true);

    if (index === currentQuestion.correctAnswer) {
      setScore(prev => prev + 1);
      toast.success('Correct answer!');
    } else {
      toast.error('Incorrect. Check the explanation.');
    }
  };

  const nextQuestion = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setSelectedAnswer(null);
      setShowExplanation(false);
    } else {
      const finalScore = score + (selectedAnswer === currentQuestion.correctAnswer ? 1 : 0);
      toast.success(`Quiz complete! Score: ${finalScore}/${questions.length}`);
    }
  };

  const speakQuestion = () => {
    if (!currentQuestion) return;
    setIsSpeaking(true);
    const text = `${currentQuestion.question}. Options: ${currentQuestion.options.map((opt, i) => `${String.fromCharCode(65 + i)}. ${opt}`).join('. ')}`;
    speak(text, () => setIsSpeaking(false));
  };

  const speakExplanation = () => {
    if (!showExplanation || !currentQuestion) return;
    setIsSpeaking(true);
    speak(currentQuestion.explanation, () => setIsSpeaking(false));
  };

  const handleVoiceAnswer = (transcript: string) => {
    setIsListening(false);
    const numMatch = transcript.match(/(\d|[a-d]|one|two|three|four)/i);
    if (numMatch) {
      const choice = numMatch[1].toLowerCase();
      const choiceMap: { [key: string]: number } = {
        'a': 0, 'b': 1, 'c': 2, 'd': 3,
        'one': 0, 'two': 1, 'three': 2, 'four': 3,
        '1': 0, '2': 1, '3': 2, '4': 3
      };
      const answerIndex = choiceMap[choice];
      if (answerIndex !== undefined && !showExplanation) {
        selectAnswer(answerIndex);
      }
    } else {
      toast.error('Please say A, B, C, D or 1, 2, 3, 4');
    }
  };

  const startVoiceInput = () => {
    const rec = startListening(
      handleVoiceAnswer,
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
    <div className="max-w-3xl mx-auto">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold mb-3">Certification Prep</h2>
        <p className="text-gray-400">AI-generated exam-style questions with technical explanations</p>
      </div>

      {!currentQuestion ? (
        <div className="card p-12 text-center">
          <Award className="w-20 h-20 mx-auto mb-6 text-yellow-500" />
          <h3 className="text-2xl font-semibold mb-4">Ready for Certification?</h3>
          <p className="text-gray-400 mb-8 max-w-md mx-auto">
            Practice with AI-generated exam-style questions. Get detailed explanations for each answer. Use voice to select your answers!
          </p>
          <button
            onClick={startQuiz}
            disabled={!skill || isLoading}
            className="px-8 py-3 bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 font-medium"
          >
            {isLoading ? 'Generating Questions...' : 'Start Certification Quiz'}
          </button>
          {!skill && <p className="mt-4 text-sm text-gray-500">Enter a skill in the header to begin</p>}
        </div>
      ) : (
        <div className="space-y-6">
          {/* Progress & Controls */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-400">Question {currentIndex + 1} of {questions.length}</span>
              <span className="text-sm font-medium">Score: {score}</span>
            </div>
            <div className="flex gap-3">
              <VoiceControls
                isListening={isListening}
                isSpeaking={isSpeaking}
                onStartListening={startVoiceInput}
                onStopListening={stopVoiceInput}
                onStopSpeaking={stopSpeaking}
              />
              <button
                onClick={speakQuestion}
                className="flex items-center gap-2 px-4 py-2 bg-gray-800 rounded-lg hover:bg-gray-700"
              >
                <Volume2 className="w-4 h-4" />
                Read Question
              </button>
            </div>
          </div>

          {/* Question Card */}
          <div className="card p-8">
            <div className="mb-8">
              <h3 className="text-xl font-semibold leading-relaxed">{currentQuestion.question}</h3>
              <p className="text-sm text-gray-500 mt-2">Say your answer or click an option</p>
            </div>

            {/* Options */}
            <div className="space-y-3">
              {currentQuestion.options.map((option, index) => (
                <button
                  key={index}
                  onClick={() => !showExplanation && selectAnswer(index)}
                  disabled={showExplanation}
                  className={`mcq-option w-full text-left flex items-start gap-4 ${
                    showExplanation && index === selectedAnswer ? 'selected' : ''
                  } ${
                    showExplanation && index === currentQuestion.correctAnswer ? 'correct' : ''
                  } ${
                    showExplanation && selectedAnswer === index && index !== currentQuestion.correctAnswer ? 'incorrect' : ''
                  }`}
                >
                  <span className="font-mono text-sm text-gray-500 mt-0.5">
                    {String.fromCharCode(65 + index)}.
                  </span>
                  <span>{option}</span>
                  {showExplanation && index === currentQuestion.correctAnswer && (
                    <CheckCircle className="w-5 h-5 text-green-500 ml-auto" />
                  )}
                  {showExplanation && selectedAnswer === index && index !== currentQuestion.correctAnswer && (
                    <XCircle className="w-5 h-5 text-red-500 ml-auto" />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Explanation */}
          {showExplanation && (
            <div className="card p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-2">
                  {selectedAnswer === currentQuestion.correctAnswer ? (
                    <CheckCircle className="w-6 h-6 text-green-500" />
                  ) : (
                    <XCircle className="w-6 h-6 text-red-500" />
                  )}
                  <span className="font-semibold">
                    {selectedAnswer === currentQuestion.correctAnswer ? 'Correct!' : 'Incorrect'}
                  </span>
                </div>
                <button
                  onClick={speakExplanation}
                  className="flex items-center gap-2 px-3 py-1 text-sm bg-gray-800 rounded hover:bg-gray-700"
                >
                  <Volume2 className="w-4 h-4" />
                  Read Explanation
                </button>
              </div>
              <div className="pl-8 text-gray-300">
                {currentQuestion.explanation}
              </div>
              <div className="mt-6 pl-8">
                <button
                  onClick={nextQuestion}
                  className="px-6 py-2 bg-blue-600 rounded-lg hover:bg-blue-700"
                >
                  {currentIndex < questions.length - 1 ? 'Next Question' : 'Finish Quiz'}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}