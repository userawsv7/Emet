'use client';

import React, { useState } from 'react';
import { BookOpen, Target, Award, Mic, FileText, Book, Home } from 'lucide-react';
import CoachSection from '@/components/CoachSection';
import ScenarioGameSection from '@/components/ScenarioGameSection';
import CertificationSection from '@/components/CertificationSection';
import VoiceCoachSection from '@/components/VoiceCoachSection';
import ResumeBuilder from '@/components/ResumeBuilder';
import ResourcesSection from '@/components/ResourcesSection';

type Tab = 'coach' | 'scenario' | 'certification' | 'voice-coach' | 'resume' | 'resources';

const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
  { id: 'coach', label: 'Coach', icon: <BookOpen className="w-5 h-5" /> },
  { id: 'scenario', label: 'Scenario Game', icon: <Target className="w-5 h-5" /> },
  { id: 'certification', label: 'Certification', icon: <Award className="w-5 h-5" /> },
  { id: 'voice-coach', label: 'Voice Coach', icon: <Mic className="w-5 h-5" /> },
  { id: 'resume', label: 'Resume Builder', icon: <FileText className="w-5 h-5" /> },
  { id: 'resources', label: 'Resources', icon: <Book className="w-5 h-5" /> },
];

export default function EmetApp() {
  const [activeTab, setActiveTab] = useState<Tab>('coach');
  const [skill, setSkill] = useState('');

  const renderSection = () => {
    switch (activeTab) {
      case 'coach':
        return <CoachSection skill={skill} setSkill={setSkill} />;
      case 'scenario':
        return <ScenarioGameSection skill={skill} setSkill={setSkill} />;
      case 'certification':
        return <CertificationSection skill={skill} setSkill={setSkill} />;
      case 'voice-coach':
        return <VoiceCoachSection skill={skill} setSkill={setSkill} />;
      case 'resume':
        return <ResumeBuilder skill={skill} setSkill={setSkill} />;
      case 'resources':
        return <ResourcesSection skill={skill} setSkill={setSkill} />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      {/* Header */}
      <header className="border-b border-gray-800 bg-[#0a0a0a]/95 backdrop-blur-lg sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                <Home className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-xl font-semibold">Emet</h1>
                <p className="text-xs text-gray-500">AI Skill Coach</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <input
                type="text"
                placeholder="Enter a skill (e.g., React, Python, DevOps)"
                value={skill}
                onChange={(e) => setSkill(e.target.value)}
                className="input w-96 text-sm"
              />
            </div>
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <nav className="border-b border-gray-800 bg-[#111111]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex gap-1 overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`tab flex items-center gap-2 px-6 py-4 text-sm font-medium transition-colors ${
                  activeTab === tab.id ? 'active text-white' : 'text-gray-400 hover:text-white'
                }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        {renderSection()}
      </main>
    </div>
  );
}