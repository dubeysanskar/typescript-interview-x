import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ChevronRight, Info, Check } from 'lucide-react';
import { Footer } from '../components/Footer';

// --- DATA STRUCTURES ---
const SYSTEM_DESIGN_TOPICS = [
  {
    id: 'media',
    title: 'Media Distribution and Content Delivery Systems',
    subtopics: [
      { 
        id: 'spotify', 
        title: 'Design Spotify', 
        problems: [
          {
            id: 's1',
            title: 'Backend for Music Streaming',
            description: "Develop Spotify's backend to support seamless music streaming across devices, even in constrained networks.",
            bullets: [
              'Efficient data streaming protocols (HLS/DASH)',
              'Low latency transfer and buffering strategies',
              'Data compression techniques and adaptive bitrate streaming'
            ]
          },
          {
            id: 's2',
            title: 'Real-time Collaborative Playlist',
            description: 'Build a system for real-time collaborative playlist editing on Spotify.',
            bullets: [
              'Real-time synchronization (WebSockets/Long Polling)',
              'Scalable editing features with Operational Transformation or CRDTs',
              'Conflict resolution strategies for simultaneous edits'
            ]
          },
          {
            id: 's3',
            title: 'Offline Mode Management',
            description: 'Implement a system on Spotify that allows users to efficiently manage offline playlists and tracks.',
            bullets: [
              'Data synchronization and local storage management',
              'Offline data access security (DRM)',
              'User-friendly interface for storage management'
            ]
          }
        ]
      },
      // ... rest of topics (youtube, netflix, tiktok, hulu, etc.)
    ]
  },
  // ... rest of main topics (real-time, async, financial, distributed, misc)
];

export const SystemDesignInterview = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [selectedTopic, setSelectedTopic] = useState(null);
  const [selectedSubtopic, setSelectedSubtopic] = useState(null);
  const [selectedProblem, setSelectedProblem] = useState(null);

  const handleTopicSelect = (topic) => {
    setSelectedTopic(topic);
    setStep(2);
  };

  const handleSubtopicSelect = (subtopic) => {
    setSelectedSubtopic(subtopic);
    setStep(3);
  };

  const handleProblemSelect = (problem) => {
    setSelectedProblem(problem);
  };

  const handleStart = () => {
    if (!selectedProblem || !selectedTopic || !selectedSubtopic) return;

    navigate('/interview', {
      state: {
        role: 'System Design Engineer',
        round: 'System Design',
        difficulty: 'Hard',
        duration: 45,
        company: 'System Design Mock',
        interviewer: 'john',
        systemDesignContext: {
          topic: selectedTopic.title,
          subtopic: selectedSubtopic.title,
          problemTitle: selectedProblem.title,
          problemDesc: selectedProblem.description,
          requirements: selectedProblem.bullets
        },
        jobDescription: `
          System Design Interview.
          Topic: ${selectedTopic.title} -> ${selectedSubtopic.title}
          Problem: ${selectedProblem.description}
          
          Key Requirements:
          ${selectedProblem.bullets.join('\n')}
        `
      }
    });
  };

  const handleBack = () => {
    if (step === 1) navigate('/');
    else if (step === 2) {
      setStep(1);
      setSelectedTopic(null);
    } else if (step === 3) {
      setStep(2);
      setSelectedSubtopic(null);
      setSelectedProblem(null);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 flex flex-col transition-colors duration-300">
      <div className="flex-1">
        <div className="max-w-6xl mx-auto px-6 py-12">
          {/* Header */}
          <div className="mb-10 text-center">
             <h1 className="text-3xl font-bold text-zinc-900 dark:text-white mb-3">
               Mock Interview For System Design Engineer
             </h1>
             <p className="text-zinc-600 dark:text-zinc-400 max-w-3xl mx-auto">
               Sharpen your system design thinking and interview skills with realistic mock interviews tailored for aspiring system design engineers. Prepare effectively for your next system design interview and land your dream role.
             </p>
          </div>

          {/* Stepper */}
          <div className="flex justify-center mb-12">
             <div className="flex items-center gap-4 text-sm font-medium">
                
                {/* Step 1 */}
                <button 
                  onClick={() => { setStep(1); setSelectedTopic(null); setSelectedSubtopic(null); setSelectedProblem(null); }}
                  className={`flex items-center gap-2 ${step >= 1 ? 'text-purple-600 dark:text-purple-400' : 'text-zinc-400'}`}
                >
                   <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step >= 1 ? 'bg-purple-600 text-white' : 'bg-zinc-200 dark:bg-zinc-800 text-zinc-500'}`}>1</div>
                   <span>Select Interview</span>
                </button>

                <ChevronRight size={16} className="text-zinc-300 dark:text-zinc-700" />

                {/* Step 2 */}
                <button 
                  onClick={() => { if (step > 2) { setStep(2); setSelectedSubtopic(null); setSelectedProblem(null); }}}
                  disabled={step < 2}
                  className={`flex items-center gap-2 ${step >= 2 ? 'text-purple-600 dark:text-purple-400' : 'text-zinc-400'}`}
                >
                   <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step >= 2 ? 'bg-purple-600 text-white' : 'bg-zinc-200 dark:bg-zinc-800 text-zinc-500'}`}>2</div>
                   <span>Select Subtopic</span>
                </button>

                <ChevronRight size={16} className="text-zinc-300 dark:text-zinc-700" />

                {/* Step 3 */}
                <div className={`flex items-center gap-2 ${step >= 3 ? 'text-purple-600 dark:text-purple-400' : 'text-zinc-400'}`}>
                   <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step >= 3 ? 'bg-purple-600 text-white' : 'bg-zinc-200 dark:bg-zinc-800 text-zinc-500'}`}>3</div>
                   <span>Select Problem</span>
                </div>

             </div>
          </div>

          {/* --- STEP 1: SELECT TOPIC --- */}
          {step === 1 && (
            <div className="animate-in fade-in slide-in-from-right-4 duration-300">
               <h2 className="text-xl font-bold text-zinc-800 dark:text-zinc-200 mb-6">Select Interview</h2>
               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {SYSTEM_DESIGN_TOPICS.map((topic) => (
                    <button
                      key={topic.id}
                      onClick={() => handleTopicSelect(topic)}
                      className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-6 h-32 flex items-center justify-center text-center hover:border-purple-500 dark:hover:border-purple-500 hover:shadow-lg transition-all group"
                    >
                      <span className="font-medium text-zinc-700 dark:text-zinc-300 group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors text-lg">
                        {topic.title}
                      </span>
                    </button>
                  ))}
               </div>
            </div>
          )}

          {/* --- STEP 2: SELECT SUBTOPIC --- */}
          {step === 2 && selectedTopic && (
            <div className="animate-in fade-in slide-in-from-right-4 duration-300">
               <div className="flex items-center gap-4 mb-6">
                 <button onClick={handleBack} className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition-colors"><ArrowLeft size={20}/></button>
                 <h2 className="text-xl font-bold text-zinc-800 dark:text-zinc-200">Select Subtopic</h2>
               </div>
               
               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  {selectedTopic.subtopics.map((subtopic) => (
                    <button
                      key={subtopic.id}
                      onClick={() => handleSubtopicSelect(subtopic)}
                      className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-6 h-24 flex items-center justify-center text-center hover:border-purple-500 dark:hover:border-purple-500 hover:shadow-lg transition-all group"
                    >
                      <span className="font-medium text-zinc-700 dark:text-zinc-300 group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">
                        {subtopic.title}
                      </span>
                    </button>
                  ))}
               </div>
            </div>
          )}

          {/* --- STEP 3: SELECT PROBLEM --- */}
          {step === 3 && selectedSubtopic && (
            <div className="animate-in fade-in slide-in-from-right-4 duration-300">
               <div className="flex items-center gap-4 mb-2">
                 <button onClick={handleBack} className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition-colors"><ArrowLeft size={20}/></button>
                 <h2 className="text-xl font-bold text-zinc-800 dark:text-zinc-200">
                   Select a problem from the list below <Info className="inline ml-2 text-zinc-400" size={16}/>
                 </h2>
               </div>
               <p className="text-zinc-500 mb-8 ml-12">
                 Provide a design architecture in the next step. (You should practice with high level function design and detailed solution design.)
               </p>

               <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
                  {selectedSubtopic.problems.length > 0 ? (
                    selectedSubtopic.problems.map((problem) => (
                      <div 
                        key={problem.id}
                        onClick={() => handleProblemSelect(problem)}
                        className={`cursor-pointer rounded-xl p-6 border transition-all relative ${
                          selectedProblem?.id === problem.id 
                          ? 'bg-purple-50 dark:bg-purple-900/10 border-purple-500 ring-1 ring-purple-500 shadow-md' 
                          : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 hover:border-purple-300 dark:hover:border-purple-700'
                        }`}
                      >
                        {selectedProblem?.id === problem.id && (
                          <div className="absolute top-4 right-4 text-purple-600 bg-purple-100 dark:bg-purple-900 rounded-full p-1">
                            <Check size={14} strokeWidth={3} />
                          </div>
                        )}
                        <h4 className="font-bold text-zinc-900 dark:text-white mb-2 text-lg">{problem.title}</h4>
                        <p className="text-zinc-600 dark:text-zinc-400 mb-4 font-medium leading-relaxed text-sm">
                          {problem.description}
                        </p>
                        <ul className="space-y-2">
                          {problem.bullets.map((bullet, idx) => (
                            <li key={idx} className="flex items-start gap-2 text-sm text-zinc-500 dark:text-zinc-400">
                              <span className="mt-1.5 w-1 h-1 bg-zinc-400 rounded-full shrink-0"></span>
                              {bullet}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))
                  ) : (
                    <div className="col-span-2 text-center py-12 bg-zinc-50 dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800">
                       <p className="text-zinc-500">More problems coming soon for this subtopic.</p>
                       <p className="text-zinc-400 text-sm mt-2">Try "Real-Time Event Handling" -> "Design Facebook" or "Designing Distributed Systems" -> "Design AWS" for a demo.</p>
                    </div>
                  )}
               </div>

               <div className="flex justify-center">
                  <button 
                    onClick={handleStart}
                    disabled={!selectedProblem}
                    className="bg-purple-600 hover:bg-purple-500 disabled:opacity-50 disabled:cursor-not-allowed text-white px-12 py-3.5 rounded-lg font-bold shadow-xl shadow-purple-500/20 transition-all transform hover:-translate-y-0.5 active:translate-y-0 uppercase tracking-wide"
                  >
                    START PRACTICE
                  </button>
               </div>
            </div>
          )}

        </div>
      </div>
      <Footer />
    </div>
  );
};
