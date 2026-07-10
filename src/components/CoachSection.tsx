'use client';

import React, { useState } from 'react';
import { Send, BookOpen, AlertCircle, Lightbulb, Target, Award, AlertTriangle } from 'lucide-react';
import VoiceControls from './VoiceControls';
import { speak, stopSpeaking, startListening, stopListening } from '@/utils/voice';
import { generateCoachResponse } from '@/utils/groq';
import { toast } from 'sonner';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

interface CoachData {
  concept: string;
  dayToDayActivities: string[];
  commonStruggles: string[];
  howToFix: string[];
  coreConcepts: string[];
  troubleshooting: string[];
  proTips: string[];
  mistakes: string[];
}

export default function CoachSection({ skill, setSkill }: { skill: string; setSkill: (skill: string) => void }) {
  const [messages, setMessages] = useState<Message[]>([
    { id: '1', role: 'assistant', content: 'Hello! I\'m your AI skill coach. Enter a skill above and I\'ll help you master it with personalized guidance, common pitfalls, and expert tips.' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [coachData, setCoachData] = useState<CoachData | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [recognition, setRecognition] = useState<any>(null);

  const handleVoiceInput = (transcript: string) => {
    setInput(prev => prev + ' ' + transcript);
    setIsListening(false);
    toast.success('Voice input captured');
  };

  const startVoiceInput = () => {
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

  const speakContent = (text: string) => {
    setIsSpeaking(true);
    speak(text, () => setIsSpeaking(false));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !skill) return;

    const userMessage: Message = { id: Date.now().toString(), role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    // Call Groq API for real AI coaching
    try {
      const coachDataResponse = await generateCoachResponse(skill, input);
      setCoachData(coachDataResponse);

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: `I've analyzed your question about "${input}" in ${skill}. Here's comprehensive guidance covering day-to-day activities, common struggles, fixes, core concepts, troubleshooting, pro tips, and common mistakes.`
      };

      setMessages(prev => [...prev, assistantMessage]);
      setIsLoading(false);

      // Speak the response
      setTimeout(() => {
        speakContent(assistantMessage.content);
      }, 500);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to get coaching response');
      setIsLoading(false);
    }
  };

  const renderSection = (title: string, items: string[], icon: React.ReactNode, color: string) => (
    <div className="card p-6">
      <div className="flex items-center gap-3 mb-4">
        <div className={`p-2 rounded-lg ${color}`}>{icon}</div>
        <h3 className="text-lg font-semibold">{title}</h3>
      </div>
      <ul className="space-y-2">
        {items.map((item, index) => (
          <li key={index} className="flex items-start gap-3 text-gray-300">
            <span className="text-xs mt-2 text-gray-500">•</span>
            {item}
          </li>
        ))}
      </ul>
    </div>
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Chat Interface */}
      <div className="lg:col-span-1">
        <div className="card h-[calc(100vh-280px)] flex flex-col">
          <div className="p-4 border-b border-gray-800">
            <h3 className="font-semibold flex items-center gap-2">
              <BookOpen className="w-5 h-5" />
              Coach Chat
            </h3>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`p-4 ${message.role === 'user' ? 'message-user ml-8' : 'message-ai mr-8'}`}
              >
                {message.content}
              </div>
            ))}
            {isLoading && (
              <div className="message-ai mr-8 p-4">
                <div className="flex gap-1">
                  <span className="animate-bounce">•</span>
                  <span className="animate-bounce" style={{ animationDelay: '0.1s' }}>•</span>
                  <span className="animate-bounce" style={{ animationDelay: '0.2s' }}>•</span>
                </div>
              </div>
            )}
          </div>

          <form onSubmit={handleSubmit} className="p-4 border-t border-gray-800">
            <div className="flex gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about any concept..."
                className="input flex-1 text-sm"
                disabled={!skill || isListening}
              />
              <VoiceControls
                isListening={isListening}
                isSpeaking={isSpeaking}
                onStartListening={startVoiceInput}
                onStopListening={stopVoiceInput}
                onStopSpeaking={stopSpeaking}
                disabled={!skill}
              />
              <button
                type="submit"
                disabled={!input.trim() || !skill || isLoading}
                className="px-4 py-2 bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Coach Data Display */}
      <div className="lg:col-span-2">
        {!coachData ? (
          <div className="card p-12 text-center">
            <BookOpen className="w-16 h-16 mx-auto mb-4 text-gray-600" />
            <h3 className="text-xl font-semibold mb-2">Ready to Coach You</h3>
            <p className="text-gray-400 max-w-md mx-auto">
              Enter a skill in the header and ask questions in the chat. I'll provide comprehensive guidance including day-to-day activities, common struggles, fixes, and expert tips.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold">Coaching: {skill}</h2>
              <button
                onClick={() => speakContent(messages[messages.length - 1]?.content || '')}
                className="flex items-center gap-2 px-4 py-2 bg-gray-800 rounded-lg hover:bg-gray-700"
              >
                <Volume2 className="w-4 h-4" />
                Read Aloud
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {renderSection('Day-to-Day Activities', coachData.dayToDayActivities, <Target className="w-5 h-5" />, 'bg-blue-900/50')}
              {renderSection('Common Struggles', coachData.commonStruggles, <AlertCircle className="w-5 h-5" />, 'bg-red-900/50')}
              {renderSection('How to Fix', coachData.howToFix, <Lightbulb className="w-5 h-5" />, 'bg-yellow-900/50')}
              {renderSection('Core Concepts', coachData.coreConcepts, <BookOpen className="w-5 h-5" />, 'bg-purple-900/50')}
              {renderSection('Troubleshooting', coachData.troubleshooting, <AlertTriangle className="w-5 h-5" />, 'bg-orange-900/50')}
              {renderSection('Pro Tips', coachData.proTips, <Award className="w-5 h-5" />, 'bg-green-900/50')}
              {renderSection('Common Mistakes', coachData.mistakes, <AlertCircle className="w-5 h-5" />, 'bg-rose-900/50')}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}