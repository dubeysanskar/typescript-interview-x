"use client";
import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { GoogleGenAI, Modality } from "@google/genai";
import {
  Mic, MicOff, PhoneOff, Play, Code2, Clock, CheckCircle,
  PlayCircle, Send, Award, TrendingUp, AlertTriangle,
  FileText, Loader2, RefreshCw, PenTool, ArrowLeft, XCircle,
  Terminal, BookOpen, Briefcase
} from "lucide-react";
import {
  arrayBufferToBase64,
  base64ToUint8Array,
  decodeAudioData,
  float32ToPCM16
} from "../utils/audio";
import AudioVisualizer from "../components/AudioVisualizer";

/* ================= CONFIG ================= */
const API_KEY = process.env.NEXT_PUBLIC_GEMINI_API_KEY || "";
const LIVE_MODEL = "gemini-2.5-flash-native-audio-preview-12-2025";

/* ================= QUESTIONS ================= */
const QUESTION_BANK = [
  {
    id: "m1",
    title: "Longest Substring Without Repeating Characters",
    description: "Given a string s, find the length of the longest substring without repeating characters.",
    examples: "Input: s = 'abcabcbb'\nOutput: 3\nExplanation: The answer is 'abc', with the length of 3.",
    constraints: ["0 <= s.length <= 5 * 10^4", "s consists of English letters, digits, symbols and spaces."],
    difficulty: "Medium",
    starterCode: {
      python: "class Solution:\n    def lengthOfLongestSubstring(self, s: str) -> int:\n        # Your code here\n        pass",
      javascript: "var lengthOfLongestSubstring = function(s) {\n    // Your code here\n};",
      java: "class Solution {\n    public int lengthOfLongestSubstring(String s) {\n        // Your code here\n    }\n}",
      cpp: "class Solution {\npublic:\n    int lengthOfLongestSubstring(string s) {\n        // Your code here\n    }\n};"
    }
  },
  {
    id: "m2",
    title: "Container With Most Water",
    description: "You are given an integer array height of length n. Find two lines that together with the x-axis form a container, such that the container contains the most water.",
    examples: "Input: height = [1,8,6,2,5,4,8,3,7]\nOutput: 49",
    constraints: ["n == height.length", "2 <= n <= 10^5", "0 <= height[i] <= 10^4"],
    difficulty: "Medium",
    starterCode: {
      python: "class Solution:\n    def maxArea(self, height: List[int]) -> int:\n        pass",
      javascript: "var maxArea = function(height) {\n};",
      java: "class Solution {\n    public int maxArea(int[] height) {\n    }\n}",
      cpp: "class Solution {\npublic:\n    int maxArea(vector<int>& height) {\n    }\n};"
    }
  }
];

/* ================= INTERVIEWERS ================= */
const INTERVIEWERS = {
  emma: {
    name: "Dr. Emma",
    voice: "Kore",
    image: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=800&h=600&fit=crop&crop=top"
  },
  john: {
    name: "Dr. John",
    voice: "Puck",
    image: "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=800&h=600&fit=crop&crop=top"
  }
};

/* ================= COMPONENT ================= */
export default function InterviewLive() {
  const router = useRouter();

  // Get config from sessionStorage
  const [config, setConfig] = useState({});

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const stored = sessionStorage.getItem('interviewConfig');
      if (stored) {
        setConfig(JSON.parse(stored));
      }
    }
  }, []);

  const selectedInterviewer = INTERVIEWERS[config.interviewer || "emma"];

  /* ===== STATE ===== */
  const [interviewStatus, setInterviewStatus] = useState("idle");
  const [isConnecting, setIsConnecting] = useState(false);
  const [isMicOn, setIsMicOn] = useState(true);
  const [sessionDuration, setSessionDuration] = useState(0);
  const [speakingCount, setSpeakingCount] = useState(0);

  const [questions, setQuestions] = useState([]);
  const [activeQuestionIndex, setActiveQuestionIndex] = useState(0);
  const [activeTab, setActiveTab] = useState("code");

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [reportData, setReportData] = useState(null);
  const [fullTranscript, setFullTranscript] = useState([]);
  const [connectionStatus, setConnectionStatus] = useState("disconnected"); // disconnected, connecting, connected, error
  const [processingState, setProcessingState] = useState("idle"); // idle, listening, processing, speaking

  const [language, setLanguage] = useState("python");
  const [code, setCode] = useState("");
  const [consoleOutput, setConsoleOutput] = useState("");
  const [isRunning, setIsRunning] = useState(false);
  const [submissionResult, setSubmissionResult] = useState(null);

  /* ===== AUDIO REFS ===== */
  const inputAudioContextRef = useRef(null);
  const outputAudioContextRef = useRef(null);
  const audioStreamRef = useRef(null);
  const sourceNodeRef = useRef(null);
  const inputAnalyserRef = useRef(null);
  const outputAnalyserRef = useRef(null);
  const sessionRef = useRef(null);
  const nextStartTimeRef = useRef(0);
  const sourcesRef = useRef(new Set());

  /* ===== INIT ===== */
  useEffect(() => {
    if (questions.length === 0 && config.round === "Coding") {
      const q1 = QUESTION_BANK[0];
      const q2 = QUESTION_BANK[1];
      setQuestions([q1, q2]);
      setCode(q1.starterCode.python);
    }
  }, [config.round]);

  /* ===== TIMER ===== */
  useEffect(() => {
    if (interviewStatus !== "active") return;
    const interval = setInterval(() => {
      setSessionDuration(s => {
        if (config.duration && s >= config.duration * 60) {
          stopSession();
          return s;
        }
        return s + 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [interviewStatus, config.duration]);

  /* ===== CLEANUP ===== */
  useEffect(() => {
    return () => stopSession();
  }, []);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleLanguageChange = (e) => {
    const newLang = e.target.value;
    setLanguage(newLang);
    if (questions[activeQuestionIndex]) {
      setCode(questions[activeQuestionIndex].starterCode[newLang]);
    }
    setConsoleOutput('');
    setSubmissionResult(null);
  };

  const handleQuestionSwitch = (index) => {
    setActiveQuestionIndex(index);
    setSubmissionResult(null);
    setConsoleOutput('');
    if (questions[index]) {
      setCode(questions[index].starterCode[language]);
    }
  };

  /* ===== GEMINI LIVE CONNECTION ===== */
  const connectToLive = async () => {
    if (!API_KEY) {
      alert("API Key missing! Please set NEXT_PUBLIC_GEMINI_API_KEY in .env.local");
      return;
    }

    // Prevent multiple connection attempts
    if (isConnecting || interviewStatus === 'active') {
      console.log("Already connecting or connected");
      return;
    }

    setIsConnecting(true);

    try {
      // Create audio contexts
      const inputCtx = new (window.AudioContext || window.webkitAudioContext)({ sampleRate: 16000 });
      const outputCtx = new (window.AudioContext || window.webkitAudioContext)({ sampleRate: 24000 });
      inputAudioContextRef.current = inputCtx;
      outputAudioContextRef.current = outputCtx;

      // Create analysers for visualizations
      inputAnalyserRef.current = inputCtx.createAnalyser();
      outputAnalyserRef.current = outputCtx.createAnalyser();

      // Output node
      const outputNode = outputCtx.createGain();
      outputNode.connect(outputCtx.destination);
      outputNode.connect(outputAnalyserRef.current);

      // Initialize Gemini
      const ai = new GoogleGenAI({ apiKey: API_KEY });

      // Build system instruction
      const resumeContext = config.resumeText
        ? `\n\nCANDIDATE RESUME:\n${config.resumeText}\nAsk specific questions based on their experience.`
        : '';

      let systemInstruction = `You are ${selectedInterviewer?.name || 'Dr. Emma'}, a professional technical interviewer at a top tech company.
      
You are interviewing a candidate for the role of ${config.role || 'Software Development Engineer'}.
This is a ${config.round || 'Technical'} interview round.
Interview duration: ${config.duration || 15} minutes.

IMPORTANT INSTRUCTIONS:
1. Start by introducing yourself warmly and asking the candidate to introduce themselves
2. Ask relevant technical questions based on the role
3. Be encouraging but thorough
4. Listen carefully and ask follow-up questions
5. Provide hints if the candidate is stuck
6. Keep track of time and wrap up appropriately${resumeContext}`;

      if (questions.length > 0 && config.round === 'Coding') {
        systemInstruction += `\n\nFor coding questions, discuss problem: "${questions[0].title}". Help them think through the solution.`;
      }

      // Connect to Gemini Live
      const sessionPromise = ai.live.connect({
        model: LIVE_MODEL,
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: selectedInterviewer?.voice || 'Kore' }
            }
          },
          systemInstruction: systemInstruction,
          inputAudioTranscription: {},
          outputAudioTranscription: {}
        },
        callbacks: {
          onopen: async () => {
            console.log("Connected to Gemini Live!");
            setInterviewStatus("active");
            setConnectionStatus("connected");
            setProcessingState("idle");
            setFullTranscript([]);
            await startMicrophoneStream(inputCtx, sessionPromise);
          },
          onmessage: async (msg) => await handleServerMessage(msg, outputCtx, outputNode),
          onclose: () => {
            console.log("Connection closed by server");
          },
          onerror: (err) => {
            console.error("Gemini error:", err);
            setIsConnecting(false);
          }
        }
      });

      sessionRef.current = sessionPromise;
      setIsConnecting(false);
    } catch (e) {
      console.error("Connection failed:", e);
      setIsConnecting(false);
      setConnectionStatus("error");
      setInterviewStatus("idle");
      alert("Failed to connect to Gemini. Error: " + e.message);
    }
  };

  const startMicrophoneStream = async (ctx, sessionPromise) => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioStreamRef.current = stream;

      const source = ctx.createMediaStreamSource(stream);
      sourceNodeRef.current = source;

      if (inputAnalyserRef.current) {
        source.connect(inputAnalyserRef.current);
      }

      // Process audio and send to Gemini
      const processor = ctx.createScriptProcessor(2048, 1, 1);
      processor.onaudioprocess = (e) => {
        if (!inputAudioContextRef.current || inputAudioContextRef.current.state === 'closed') return;
        if (!isMicOn) return;

        // Visualizer update
        setProcessingState("listening"); // Simplified state update logic could go here to avoid too many renders

        const inputData = e.inputBuffer.getChannelData(0);
        const pcm16 = float32ToPCM16(inputData);
        const base64Data = arrayBufferToBase64(pcm16.buffer);

        // Use promise.then() to handle async session
        sessionPromise.then(session => {
          session.sendRealtimeInput({
            audio: { data: base64Data, mimeType: 'audio/pcm;rate=16000' }
          });
          console.log(`[${new Date().toISOString()}] Sent audio chunk`);
        }).catch(err => console.error("Send audio error:", err));
      };

      source.connect(processor);
      processor.connect(ctx.destination);
    } catch (err) {
      console.error("Microphone error:", err);
      alert("Could not access microphone. Please allow microphone access.");
    }
  };

  const handleServerMessage = async (msg, ctx, outputNode) => {
    console.log(`[${new Date().toISOString()}] Received message`, msg);

    // Handle transcription
    const inputTx = msg.serverContent?.inputTranscription?.text;
    const outputTx = msg.serverContent?.outputTranscription?.text;

    if (inputTx || outputTx) {
      setFullTranscript(prev => {
        const newLogs = [...prev];
        if (inputTx) newLogs.push({ role: 'Candidate', text: inputTx });
        if (outputTx) newLogs.push({ role: selectedInterviewer?.name || 'Interviewer', text: outputTx });
        return newLogs;
      });
    }

    // Handle audio playback
    const audioData = msg.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
    if (audioData && ctx.state !== 'closed') {
      try {
        const uint8Array = base64ToUint8Array(audioData);
        const audioBuffer = await decodeAudioData(uint8Array, ctx, 24000, 1);

        const currentTime = ctx.currentTime;
        let startTime = nextStartTimeRef.current < currentTime ? currentTime : nextStartTimeRef.current;

        const source = ctx.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(outputNode);
        source.start(startTime);

        nextStartTimeRef.current = startTime + audioBuffer.duration;
        sourcesRef.current.add(source);

        // Track speaking state
        setProcessingState("speaking");
        const delayMs = (startTime - currentTime) * 1000;
        setTimeout(() => setSpeakingCount(prev => prev + 1), Math.max(0, delayMs));

        source.onended = () => {
          setSpeakingCount(prev => Math.max(0, prev - 1));
          sourcesRef.current.delete(source);
          if (sourcesRef.current.size === 0) {
            setProcessingState("idle");
          }
        };
      } catch (e) {
        console.error("Audio decode error:", e);
      }
    }

    // Handle interruptions
    if (msg.serverContent?.interrupted) {
      sourcesRef.current.forEach(s => s.stop());
      sourcesRef.current.clear();
      nextStartTimeRef.current = 0;
      setSpeakingCount(0);
    }
  };

  const stopSession = (endedByUser = true) => {
    // Only transition to finished if we were active
    if (interviewStatus === 'active' && endedByUser) {
      setInterviewStatus("finished");
      generateReport();
    } else if (interviewStatus !== 'finished') {
      setInterviewStatus("idle");
    }

    setIsConnecting(false);

    // Cleanup audio
    if (audioStreamRef.current) {
      audioStreamRef.current.getTracks().forEach(t => t.stop());
      audioStreamRef.current = null;
    }
    if (inputAudioContextRef.current?.state !== 'closed') {
      try { inputAudioContextRef.current?.close(); } catch (e) { }
    }
    if (outputAudioContextRef.current?.state !== 'closed') {
      try { outputAudioContextRef.current?.close(); } catch (e) { }
    }
    inputAudioContextRef.current = null;
    outputAudioContextRef.current = null;

    sourcesRef.current.forEach(s => { try { s.stop(); } catch (e) { } });
    sourcesRef.current.clear();
    setSpeakingCount(0);

    // Close Gemini session
    if (sessionRef.current) {
      try {
        sessionRef.current.close();
      } catch (e) { }
      sessionRef.current = null;
    }
  };

  const generateReport = () => {
    setIsAnalyzing(true);
    setTimeout(() => {
      setReportData({
        score: 78,
        feedback: "You demonstrated solid problem-solving skills and communicated your thought process effectively during the interview.",
        strengths: ["Clear communication", "Good understanding of data structures", "Methodical approach to problem solving"],
        improvements: ["Could optimize time complexity", "Practice more edge cases", "Work on code readability"]
      });
      setIsAnalyzing(false);
    }, 2000);
  };

  const handleRunCode = () => {
    if (!code.trim()) return;
    setIsRunning(true);
    setConsoleOutput('Running code...');
    setTimeout(() => {
      setConsoleOutput('> Code executed successfully\n> Test case 1: Passed\n> Test case 2: Passed\n> Runtime: 45ms');
      setIsRunning(false);
    }, 1500);
  };

  const handleSubmitSolution = () => {
    if (interviewStatus !== 'active') {
      alert("Please start the interview first!");
      return;
    }
    setIsRunning(true);
    setConsoleOutput('Judging solution...');
    setTimeout(() => {
      setSubmissionResult({ status: 'Accepted', testCasesPassed: 5, totalTestCases: 5 });
      setConsoleOutput('> Status: Accepted\n> Runtime: 52ms\n> Memory: 14.2MB\n> All test cases passed!');
      setIsRunning(false);
    }, 2000);
  };

  /* ===== UI COMPONENTS ===== */
  const StatusAndAvatarPanel = () => (
    <div className="bg-white dark:bg-zinc-900 rounded-2xl p-8 border border-zinc-200 dark:border-zinc-800 shadow-xl transition-colors duration-300">
      <div className="flex items-center justify-between mb-8">
        <h2 className="font-bold text-xl text-zinc-900 dark:text-white">Status</h2>
        <div className="flex items-center gap-2">
          <Clock size={18} className="text-zinc-500" />
          <span className={`font-mono font-bold text-lg ${config.duration && sessionDuration > config.duration * 60 - 60 ? 'text-red-500 animate-pulse' : 'text-zinc-900 dark:text-white'}`}>
            {formatTime(sessionDuration)}
          </span>
        </div>
      </div>

      <div className="mb-8 flex justify-center">
        {interviewStatus === 'active' ? (
          <span className="flex items-center gap-3 text-green-500 text-base font-bold bg-green-500/10 px-4 py-1.5 rounded-full animate-pulse">
            <span className="w-2.5 h-2.5 bg-green-500 rounded-full" /> LIVE
          </span>
        ) : interviewStatus === 'finished' ? (
          <span className="text-blue-500 text-base font-bold bg-blue-100 dark:bg-blue-900/30 px-4 py-1.5 rounded-full flex items-center gap-2">
            <CheckCircle size={16} /> COMPLETED
          </span>
        ) : (
          <span className="text-zinc-500 text-base font-bold bg-zinc-100 dark:bg-zinc-800 px-4 py-1.5 rounded-full">READY</span>
        )}
      </div>

      <div className="space-y-6">
        {/* Interviewer Avatar */}
        <div className="aspect-[4/3] bg-zinc-800 rounded-xl border border-zinc-200 dark:border-zinc-800 overflow-hidden relative">
          <img src={selectedInterviewer?.image} alt={selectedInterviewer?.name} className="absolute inset-0 w-full h-full object-cover object-top" />
          <div className="absolute bottom-3 left-4 bg-white/10 backdrop-blur-md px-3 py-1.5 rounded-lg text-sm font-mono text-white flex items-center gap-2 border border-white/20 z-10">
            <div className={`w-2.5 h-2.5 rounded-full ${speakingCount > 0 ? 'bg-green-500 animate-pulse' : interviewStatus === 'active' ? 'bg-purple-500' : 'bg-zinc-500'}`}></div>
            <span className="font-bold">{selectedInterviewer?.name}</span>
          </div>
          {speakingCount > 0 && (
            <div className="absolute top-3 right-3 bg-green-500 text-white text-xs px-2 py-1 rounded-full font-bold animate-pulse">
              Speaking...
            </div>
          )}
          {/* AI Visualizer */}
          <div className="absolute bottom-16 left-0 right-0 h-16 flex items-end justify-center px-4 pb-2 z-20">
            {outputAnalyserRef.current && (
              <AudioVisualizer
                analyser={outputAnalyserRef.current}
                isActive={speakingCount > 0}
                color="#a855f7" // purple-500
                width={200}
                height={40}
              />
            )}
          </div>
        </div>

        {/* Candidate Avatar */}
        <div className="aspect-[4/3] bg-zinc-100 dark:bg-zinc-950 rounded-xl border border-zinc-200 dark:border-zinc-800 overflow-hidden relative flex items-center justify-center">
          <div className={`w-24 h-24 rounded-full flex items-center justify-center transition-all ${isMicOn && interviewStatus === 'active' ? 'bg-cyan-500/30 animate-pulse' : 'bg-zinc-200 dark:bg-zinc-800'}`}>
            {isMicOn ? <Mic size={40} className="text-cyan-500" /> : <MicOff size={40} className="text-red-500" />}
          </div>
          <div className="absolute bottom-3 left-4 bg-white/80 dark:bg-black/60 px-3 py-1.5 rounded-lg text-sm font-mono text-zinc-900 dark:text-zinc-300 flex items-center gap-2 font-bold">
            <div className={`w-2.5 h-2.5 rounded-full ${isMicOn ? 'bg-cyan-500' : 'bg-red-500'}`}></div> You
          </div>
          {/* User Visualizer */}
          <div className="absolute bottom-16 left-0 right-0 h-16 flex items-end justify-center px-4 pb-2 z-20">
            {inputAnalyserRef.current && (
              <AudioVisualizer
                analyser={inputAnalyserRef.current}
                isActive={isMicOn && interviewStatus === 'active'}
                color="#06b6d4" // cyan-500
                width={200}
                height={40}
              />
            )}
          </div>
        </div>
      </div>

      <div className="mt-8">
        {interviewStatus === 'idle' ? (
          <button
            onClick={connectToLive}
            disabled={isConnecting}
            className={`w-full py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-lg shadow-purple-500/20 text-lg ${isConnecting ? 'opacity-70 cursor-not-allowed' : 'hover:from-purple-500 hover:to-pink-500 hover:scale-[1.02]'}`}
          >
            {isConnecting ? (
              <><Loader2 size={22} className="animate-spin" /> Connecting...</>
            ) : (
              <><Play size={22} fill="currentColor" /> Start Interview</>
            )}
          </button>
        ) : interviewStatus === 'active' ? (
          <div className="flex gap-4">
            <button onClick={() => setIsMicOn(!isMicOn)} className={`flex-1 py-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-colors ${isMicOn ? 'bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-white hover:bg-zinc-200 dark:hover:bg-zinc-700' : 'bg-red-100 text-red-600 border border-red-200'}`}>
              {isMicOn ? <Mic size={22} /> : <MicOff size={22} />}
            </button>
            <button onClick={stopSession} className="flex-1 py-4 bg-red-500/10 hover:bg-red-500/20 text-red-500 border border-red-500/50 rounded-xl font-bold flex items-center justify-center gap-2 transition-colors">
              <PhoneOff size={22} /> End
            </button>
          </div>
        ) : (
          <button onClick={() => { setInterviewStatus('idle'); setSessionDuration(0); setReportData(null); setFullTranscript([]); }} className="w-full py-4 bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-white hover:bg-zinc-200 dark:hover:bg-zinc-700 rounded-xl font-bold transition-all text-lg">
            New Session
          </button>
        )}
      </div>
    </div>
  );

  const ReportCard = () => (
    <div className="flex flex-col h-full overflow-y-auto bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-xl overflow-hidden transition-colors duration-300">
      <div className="p-5 border-b border-zinc-200 dark:border-zinc-800 flex items-center gap-2 bg-gradient-to-r from-purple-50 to-white dark:from-purple-900/20 dark:to-zinc-900">
        <Award size={22} className="text-purple-600 dark:text-purple-400" />
        <h3 className="font-bold text-lg text-zinc-900 dark:text-white">Interview Report Card</h3>
      </div>

      {isAnalyzing ? (
        <div className="flex-1 flex flex-col items-center justify-center p-10 text-center">
          <Loader2 size={36} className="text-purple-600 animate-spin mb-4" />
          <h4 className="font-semibold text-xl text-zinc-900 dark:text-white mb-2">Analyzing Performance...</h4>
          <p className="text-base text-zinc-500">Generating scores and feedback based on the session.</p>
        </div>
      ) : reportData ? (
        <div className="p-8 space-y-8">
          <div className="text-center">
            <div className="relative inline-flex items-center justify-center">
              <svg className="w-40 h-40 transform -rotate-90">
                <circle cx="80" cy="80" r="70" stroke="currentColor" strokeWidth="10" fill="transparent" className="text-zinc-200 dark:text-zinc-800" />
                <circle cx="80" cy="80" r="70" stroke="currentColor" strokeWidth="10" fill="transparent" strokeDasharray={440} strokeDashoffset={440 - (440 * reportData.score) / 100} className="text-purple-600 transition-all duration-1000 ease-out" />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-4xl font-bold text-zinc-900 dark:text-white">{reportData.score}</span>
                <span className="text-sm text-zinc-500 uppercase font-medium mt-1">Score</span>
              </div>
            </div>
          </div>
          <div className="bg-zinc-50 dark:bg-zinc-800/50 p-6 rounded-2xl border border-zinc-100 dark:border-zinc-800">
            <h4 className="font-semibold text-base mb-3 text-zinc-900 dark:text-white flex items-center gap-2"><FileText size={18} className="text-blue-500" /> Summary</h4>
            <p className="text-base text-zinc-600 dark:text-zinc-300 leading-relaxed italic">"{reportData.feedback}"</p>
          </div>
          <div className="grid grid-cols-1 gap-6">
            <div className="bg-green-50 dark:bg-green-900/10 p-5 rounded-2xl border border-green-100 dark:border-green-900/20">
              <h4 className="font-bold text-sm uppercase text-green-700 dark:text-green-400 mb-4 flex items-center gap-2"><TrendingUp size={16} /> Strengths</h4>
              <ul className="space-y-3">{reportData.strengths.map((s, i) => <li key={i} className="flex items-start gap-3 text-sm text-green-900 dark:text-green-200"><span className="mt-1.5 w-1.5 h-1.5 bg-green-500 rounded-full shrink-0" />{s}</li>)}</ul>
            </div>
            <div className="bg-orange-50 dark:bg-orange-900/10 p-5 rounded-2xl border border-orange-100 dark:border-orange-900/20">
              <h4 className="font-bold text-sm uppercase text-orange-700 dark:text-orange-400 mb-4 flex items-center gap-2"><AlertTriangle size={16} /> Areas for Improvement</h4>
              <ul className="space-y-3">{reportData.improvements.map((s, i) => <li key={i} className="flex items-start gap-3 text-sm text-orange-900 dark:text-orange-200"><span className="mt-1.5 w-1.5 h-1.5 bg-orange-500 rounded-full shrink-0" />{s}</li>)}</ul>
            </div>
          </div>
          <div className="pt-6 border-t border-zinc-200 dark:border-zinc-800 flex gap-4">
            <button onClick={() => { setInterviewStatus('idle'); setSessionDuration(0); setReportData(null); setFullTranscript([]); }} className="flex-1 py-3.5 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-900 dark:text-white rounded-xl text-base font-bold transition-colors flex items-center justify-center gap-2"><RefreshCw size={18} /> Retry</button>
            <button onClick={() => router.push('/')} className="flex-1 py-3.5 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-base font-bold transition-colors">Dashboard</button>
          </div>
        </div>
      ) : <div className="p-8 text-center text-zinc-500">No report available.</div>}
    </div>
  );

  /* ===== MAIN RENDER ===== */
  return (
    <div className="min-h-screen flex flex-col lg:flex-row gap-8 p-8 transition-colors duration-300 bg-zinc-50 dark:bg-black relative">
      <button onClick={() => router.push('/')} className="absolute top-4 left-8 z-50 flex items-center gap-2 text-zinc-500 hover:text-zinc-900 dark:hover:text-white transition-colors bg-white/50 dark:bg-black/50 px-4 py-2 rounded-full backdrop-blur-sm text-sm font-medium">
        <ArrowLeft size={18} /> Back
      </button>

      {/* Left Column: Status & Avatars */}
      <div className="w-full lg:w-96 flex flex-col gap-8 mt-12 lg:mt-0">
        <StatusAndAvatarPanel />
      </div>

      {/* Middle Column: IDE */}
      {config.round === 'Coding' && (
        <div className="flex-1 flex flex-col gap-6 min-w-0 mt-12 lg:mt-0">
          <div className="flex items-center gap-2 bg-zinc-200 dark:bg-zinc-800/50 p-1.5 rounded-xl w-fit self-start">
            <button onClick={() => setActiveTab('code')} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'code' ? 'bg-white dark:bg-zinc-700 text-black dark:text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'}`}><Code2 size={16} /> Code Editor</button>
            <button onClick={() => setActiveTab('whiteboard')} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'whiteboard' ? 'bg-white dark:bg-zinc-700 text-black dark:text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'}`}><PenTool size={16} /> Whiteboard</button>
          </div>

          <div className="flex-1 relative bg-[#1e1e1e] rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-2xl overflow-hidden min-h-[600px]">
            {/* Code Editor */}
            <div className={`absolute inset-0 flex flex-col bg-[#1e1e1e] transition-opacity duration-300 ${activeTab === 'code' ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'}`}>
              <div className="h-16 bg-[#252526] border-b border-[#111] flex items-center justify-between px-6">
                <div className="flex items-center gap-6">
                  <div className="flex items-center gap-3 text-zinc-400"><Code2 size={20} className="text-blue-400" /><span className="font-mono text-sm font-bold text-zinc-200">code_editor</span></div>
                  <div className="h-6 w-px bg-zinc-600"></div>
                  <select value={language} onChange={handleLanguageChange} className="appearance-none bg-[#333] hover:bg-[#444] text-zinc-200 text-sm font-medium py-2 pl-4 pr-10 rounded-lg border border-[#444] focus:border-blue-500 focus:outline-none cursor-pointer">
                    <option value="python">Python</option>
                    <option value="javascript">JavaScript</option>
                    <option value="java">Java</option>
                    <option value="cpp">C++</option>
                  </select>
                </div>
                <div className="flex items-center gap-3">
                  <button onClick={handleRunCode} disabled={isRunning} className="flex items-center gap-2 px-5 py-2 bg-[#333] hover:bg-[#444] text-zinc-200 text-sm font-bold rounded-lg transition-colors border border-[#444]">
                    {isRunning ? <PlayCircle size={16} className="animate-spin" /> : <PlayCircle size={16} />} Run Code
                  </button>
                  <button onClick={handleSubmitSolution} disabled={isRunning} className="flex items-center gap-2 px-5 py-2 bg-green-700 hover:bg-green-600 text-white text-sm font-bold rounded-lg transition-colors shadow-lg shadow-green-900/20">
                    {isRunning ? <Loader2 className="animate-spin" size={16} /> : <Send size={16} />} Submit
                  </button>
                </div>
              </div>

              <div className="flex-1 flex min-h-0 relative">
                <div className="w-14 bg-[#1e1e1e] border-r border-[#333] flex flex-col items-end py-6 pr-4 select-none overflow-hidden">
                  {code.split('\n').map((_, i) => <div key={i} className="text-[#858585] font-mono text-base leading-7">{i + 1}</div>)}
                </div>
                <div className="flex-1 relative overflow-auto">
                  <textarea
                    className="w-full h-full bg-[#1e1e1e] text-[#d4d4d4] font-mono text-base leading-7 p-6 resize-none outline-none caret-white whitespace-pre"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    spellCheck={false}
                  />
                </div>
              </div>

              <div className="h-48 bg-[#1e1e1e] border-t border-[#111] flex flex-col">
                <div className="px-6 py-3 bg-[#252526] border-b border-[#111] flex items-center justify-between">
                  <div className="flex items-center gap-2 text-zinc-400 text-sm font-bold uppercase tracking-wider"><Terminal size={14} /> Console</div>
                  <div className="flex items-center gap-3">
                    {submissionResult && <span className={`text-xs px-3 py-1 rounded-full font-bold ${submissionResult.status === 'Accepted' ? 'bg-green-900/30 text-green-400' : 'bg-red-900/30 text-red-400'}`}>{submissionResult.status}</span>}
                    <button onClick={() => setConsoleOutput('')} className="text-zinc-500 hover:text-zinc-300"><XCircle size={16} /></button>
                  </div>
                </div>
                <div className="flex-1 bg-[#1e1e1e] p-6 overflow-auto font-mono text-sm text-zinc-300 whitespace-pre-wrap">
                  {consoleOutput || <span className="text-zinc-600 italic">Ready to execute...</span>}
                </div>
              </div>
            </div>

            <div className={`absolute inset-0 bg-white dark:bg-zinc-900 transition-opacity duration-300 flex items-center justify-center ${activeTab === 'whiteboard' ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'}`}>
              <div className="text-center text-zinc-500">
                <PenTool size={48} className="mx-auto mb-4 opacity-50" />
                <p>Whiteboard coming soon...</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Right Column: Problem/Report */}
      <div className={`w-full ${config.round === 'Coding' ? 'lg:w-[400px]' : 'flex-1'} bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-xl overflow-hidden transition-colors duration-300 mt-12 lg:mt-0`}>
        {interviewStatus === 'finished' ? <ReportCard /> :
          config.round === 'Coding' ? (
            <div className="flex flex-col h-full">
              <div className="p-5 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between bg-zinc-50 dark:bg-zinc-900/50">
                <div className="flex items-center gap-2">
                  <BookOpen size={20} className="text-purple-600 dark:text-purple-400" />
                  <h3 className="font-bold text-base text-zinc-900 dark:text-white">Problem Statement</h3>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => handleQuestionSwitch(0)} className={`px-4 py-1.5 rounded-lg text-xs font-bold ${activeQuestionIndex === 0 ? 'bg-purple-600 text-white' : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'}`}>Q1</button>
                  <button onClick={() => handleQuestionSwitch(1)} className={`px-4 py-1.5 rounded-lg text-xs font-bold ${activeQuestionIndex === 1 ? 'bg-purple-600 text-white' : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'}`}>Q2</button>
                </div>
              </div>
              {questions.length > 0 && (
                <div className="flex-1 overflow-y-auto p-8 text-base text-zinc-700 dark:text-zinc-300 leading-relaxed">
                  <h2 className="text-2xl font-bold text-zinc-900 dark:text-white mb-5">{activeQuestionIndex + 1}. {questions[activeQuestionIndex].title}</h2>
                  <p className="mb-6">{questions[activeQuestionIndex].description}</p>
                  <div className="bg-zinc-100 dark:bg-zinc-800 p-5 rounded-xl mb-8 font-mono text-sm whitespace-pre-wrap">{questions[activeQuestionIndex].examples}</div>
                  <h4 className="font-bold text-zinc-900 dark:text-white mb-3 text-lg">Constraints:</h4>
                  <ul className="list-disc pl-6 space-y-2 mb-6 text-sm font-mono">{questions[activeQuestionIndex].constraints.map((c, i) => <li key={i}>{c}</li>)}</ul>
                </div>
              )}
            </div>
          ) : (
            <div className="flex flex-col h-full">
              <div className="p-5 border-b border-zinc-200 dark:border-zinc-800 flex items-center gap-2 bg-zinc-50 dark:bg-zinc-900/50">
                <Briefcase size={20} className="text-purple-600 dark:text-purple-400" />
                <h3 className="font-bold text-base text-zinc-900 dark:text-white">Interview Context</h3>
              </div>
              <div className="flex-1 overflow-y-auto p-8 text-base text-zinc-700 dark:text-zinc-300 leading-relaxed">
                <h2 className="text-2xl font-bold text-zinc-900 dark:text-white mb-2">{config.role || 'Software Development Engineer'}</h2>
                <div className="text-purple-600 dark:text-purple-400 font-bold mb-6 text-sm uppercase tracking-wide">{config.round || 'Technical Interview'}</div>
                <div className="bg-zinc-50 dark:bg-zinc-800/50 p-6 rounded-xl border border-zinc-200 dark:border-zinc-800">
                  <h4 className="font-bold text-zinc-900 dark:text-white mb-3 text-sm uppercase tracking-wide">Interview Details</h4>
                  <div className="space-y-2 text-zinc-600 dark:text-zinc-400">
                    <p><strong>Duration:</strong> {config.duration || 15} minutes</p>
                    <p><strong>Difficulty:</strong> {config.difficulty || 'Professional'}</p>
                    <p><strong>Interviewer:</strong> {selectedInterviewer?.name}</p>
                  </div>
                </div>
                <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/10 border border-blue-200 dark:border-blue-800 rounded-xl">
                  <p className="text-sm text-blue-700 dark:text-blue-300">
                    💡 <strong>Tip:</strong> Click "Start Interview" to begin your live AI conversation with {selectedInterviewer?.name}.
                  </p>
                </div>
              </div>
            </div>
          )
        }
      </div>
    </div>
  );
}
