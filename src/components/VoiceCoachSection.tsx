'use client';

import React, { useState } from 'react';
import { Mic, BookOpen, Users, ArrowRight } from 'lucide-react';
import VoiceControls from './VoiceControls';
import { speak, stopSpeaking, startListening, stopListening } from '@/utils/voice';
import { toast } from 'sonner';

interface VoiceCoachProps {
  skill: string;
  setSkill: (skill: string) => void;
}

export default function VoiceCoachSection({ skill, setSkill }: VoiceCoachProps) {
  const [mode, setMode] = useState<'learning' | 'interview'>('learning');
  const [isActive, setIsActive] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState('');
  const [userResponse, setUserResponse] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [recognition, setRecognition] = useState<any>(null);
  const [conversation, setConversation] = useState<Array<{role: string, content: string}>>([]);

  const learningQuestions = [
    `What are the core concepts of ${skill}?`,
    `Explain the fundamental principles behind ${skill}`,
    `How does ${skill} handle state management?`,
    `What are the main features of ${skill}?`,
    `Describe the architecture of ${skill}`,
  ];

  const interviewQuestions = [
    `Tell me about your experience with ${skill}`,
    `How would you handle a production issue in ${skill}?`,
    `Explain ${skill} best practices`,
    `What's the difference between various ${skill} patterns?`,
    `How do you optimize ${skill} applications?`,
  ];

  const startSession = () => {
    if (!skill) {
      toast.error('Please enter a skill first');
      return;
    }
    setIsActive(true);
    setConversation([]);

    const questions = mode === 'learning' ? learningQuestions : interviewQuestions;
    const firstQuestion = questions[0];
    setCurrentQuestion(firstQuestion);

    const initialMessage = { role: 'coach', content: firstQuestion };
    setConversation([initialMessage]);

    // Speak the first question
    setTimeout(() => {
      speakWithVoice(firstQuestion);
    }, 500);
  };

  const speakWithVoice = (text: string) => {
    setIsSpeaking(true);
    speak(text, () => setIsSpeaking(false));
  };

  const handleVoiceInput = (transcript: string) => {
    setIsListening(false);
    setUserResponse(transcript);

    // Add user response to conversation
    const userMessage = { role: 'user', content: transcript };
    setConversation(prev => [...prev, userMessage]);

    // Generate AI response based on mode
    setTimeout(() => {
      let response = '';

      if (mode === 'learning') {
        response = `Great question about ${skill}! Let me explain: The key aspects include understanding the core architecture, implementing best practices, and following proper patterns. Would you like me to elaborate on any specific area?`;
      } else {
        response = `Thank you for sharing your approach. Can you provide more details about how you would handle edge cases or scale this solution in ${skill}?`;
      }

      const coachMessage = { role: 'coach', content: response };
      setConversation(prev => [...prev, coachMessage]);
      speakWithVoice(response);

      // Ask next question
      setTimeout(() => {
        const questions = mode === 'learning' ? learningQuestions : interviewQuestions;
        const nextQuestion = questions[Math.floor(Math.random() * questions.length)];
        setCurrentQuestion(nextQuestion);

        const nextMessage = { role: 'coach', content: nextQuestion };
        setConversation(prev => [...prev, nextMessage]);
        speakWithVoice(nextQuestion);
      }, 3000);
    }, 1000);
  };

  const startVoiceInput = () => {
    if (!isActive) {
      toast.error('Start a session first');
      return;
    }

    const rec = startListening(
      handleVoiceInput,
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

  const endSession = () => {
    setIsActive(false);
    setCurrentQuestion('');
    setUserResponse('');
    setConversation([]);
    stopSpeaking();
    stopListening(recognition);
    setIsListening(false);
    setRecognition(null);
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold mb-3">Voice Coach</h2>
        <p className="text-gray-400">Interactive voice-based learning and interview practice</p>
      </div>

      {/* Mode Selection */}
      <div className="flex justify-center gap-4 mb-8">
        <button
          onClick={() => setMode('learning')}
          disabled={isActive}
          className={`flex items-center gap-3 px-6 py-3 rounded-lg transition-all ${
            mode === 'learning'
              ? 'bg-blue-600 text-white'
              : 'bg-gray-800 text-gray-400 hover:text-white'
          } ${isActive ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          <BookOpen className="w-5 h-5" />
          <div className="text-left">
            <div className="font-medium">Learning Mode</div>
            <div className="text-xs opacity-80">Teaching core concepts</div>
          </div>
        </button>
        <button
          onClick={() => setMode('interview')}
          disabled={isActive}
          className={`flex items-center gap-3 px-6 py-3 rounded-lg transition-all ${
            mode === 'interview'
              ? 'bg-blue-600 text-white'
              : 'bg-gray-800 text-gray-400 hover:text-white'
          } ${isActive ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          <Users className="w-5 h-5" />
          <div className="text-left">
            <div className="font-medium">Interview Mode</div>
            <div className="text-xs opacity-80">Practice interview questions</div>
          </div>
        </button>
      </div>

      {!isActive ? (
        <div className="card p-12 text-center">
          <Mic className="w-20 h-20 mx-auto mb-6 text-blue-500" />
          <h3 className="text-2xl font-semibold mb-4">
            {mode === 'learning' ? 'Start Learning Session' : 'Start Interview Practice'}
          </h3>
          <p className="text-gray-400 mb-8 max-w-md mx-auto">
            {mode === 'learning'
              ? 'Learn core concepts through interactive voice dialogue. Ask questions and get explanations.'
              : 'Practice interview questions with voice interaction. Get realistic interview experience.'}
          </p>
          <button
            onClick={startSession}
            disabled={!skill}
            className="px-8 py-3 bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 font-medium flex items-center gap-2 mx-auto"
          >
            Start Voice Session <ArrowRight className="w-4 h-4" />
          </button>
          {!skill && <p className="mt-4 text-sm text-gray-500">Enter a skill in the header to begin</p>}
        </div>
      ) : (
        <div className="space-y-6">
          {/* Session Header */}
          <div className="flex items-center justify-between">
            <div>
              <span className="px-3 py-1 bg-blue-900/50 text-blue-400 rounded-full text-sm">
                {mode === 'learning' ? 'Learning Mode' : 'Interview Mode'}
              </span>
              <span className="ml-3 text-gray-400">{skill} Coaching</span>
            </div>
            <button
              onClick={endSession}
              className="px-4 py-2 bg-red-600 rounded-lg hover:bg-red-700"
            >
              End Session
            </button>
          </div>

          {/* Voice Controls */}
          <div className="card p-6 flex justify-center">
            <VoiceControls
              isListening={isListening}
              isSpeaking={isSpeaking}
              onStartListening={startVoiceInput}
              onStopListening={stopVoiceInput}
              onStopSpeaking={stopSpeaking}
            />
          </div>

          {/* Conversation */}
          <div className="card p-6 h-[400px] overflow-y-auto space-y-4">
            {conversation.map((msg, index) => (
              <div
                key={index}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`max-w-[80%] p-4 rounded-lg ${
                  msg.role === 'user'
                    ? 'message-user'
                    : 'message-ai'
                }`}>
                  {msg.content}
                </div>
              </div>
            ))}
            {isListening && (
              <div className="flex justify-start">
                <div className="message-ai p-4">
                  <span className="flex items-center gap-2">
                    <Mic className="w-4 h-4 animate-pulse" /> Listening...
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Instructions */}
          <div className="text-center text-sm text-gray-500">
            Click "Voice Input" to speak your response. Questions will be read aloud automatically.
          </div>
        </div>
      )}
    </div>
  );
}