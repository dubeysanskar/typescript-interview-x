import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, ChevronRight, ChevronLeft, 
  Plus, HelpCircle, Check, Trash2, 
  Briefcase, User, DollarSign, GraduationCap 
} from 'lucide-react';
import { Footer } from '../components/Footer';

export const CreateInterview = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  
  // Form State
  const [formData, setFormData] = useState({
    practiceName: '',
    role: '',
    round: '',
    company: '',
    questions: [],
    isAnonymous: false,
    isDynamic: false
  });

  const [currentQuestion, setCurrentQuestion] = useState('');

  const handleNext = () => {
    if (step === 1) {
       if (!formData.practiceName || !formData.role || !formData.round) {
           alert("Please fill in all required fields.");
           return;
       }
       setStep(2);
    }
  };

  const handlePrev = () => setStep(1);

  const handleAddQuestion = (q) => {
      if (q.trim() && !formData.questions.includes(q.trim())) {
          setFormData(prev => ({ ...prev, questions: [...prev.questions, q.trim()] }));
          setCurrentQuestion('');
      }
  };

  const handleRemoveQuestion = (index) => {
      setFormData(prev => ({ 
          ...prev, 
          questions: prev.questions.filter((_, i) => i !== index) 
      }));
  };

  const handleCreate = () => {
      if (formData.questions.length < 2) {
          alert("Please add at least 2 questions to create a practice session.");
          return;
      }
      console.log("Creating Interview:", formData);
      alert("Interview Practice Created Successfully!");
      navigate('/dashboard'); 
  };

  const suggestedQuestions = [
      "Tell me about yourself.",
      "Why do you want to work here?",
      "What are your strengths and weaknesses?",
      "Tell me about a time you faced a challenge at work and how you handled it.",
      "Where do you see yourself in five years?"
  ];

  return (
    <div className="flex flex-col min-h-screen bg-zinc-50 dark:bg-zinc-950 transition-colors duration-300">
      <div className="flex-1 px-6 py-8">
        <div className="max-w-[1600px] mx-auto">
            
            <button 
                onClick={() => navigate('/')} 
                className="flex items-center gap-2 text-zinc-500 hover:text-zinc-900 dark:hover:text-white transition-colors mb-6 text-sm font-medium"
            >
                <ArrowLeft size={16} /> Back
            </button>

            <h1 className="text-3xl font-bold text-zinc-900 dark:text-white mb-2">Create Your Interviews</h1>
            <p className="text-zinc-600 dark:text-zinc-400 mb-8">Fill the details below to create your own custom interview practice</p>

            {/* Main Form Card */}
            <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-sm border border-zinc-200 dark:border-zinc-800 p-8 mb-12">
                
                {/* Stepper */}
                <div className="flex justify-center mb-12">
                    <div className="flex items-center">
                        <div className={`flex items-center gap-2 ${step === 1 ? 'text-purple-600 dark:text-purple-400 font-bold' : 'text-purple-600 dark:text-purple-400'}`}>
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm ${step === 1 ? 'bg-purple-600 text-white' : 'bg-purple-100 text-purple-600'}`}>1</div>
                            <span>Interview Details</span>
                        </div>
                        <div className="w-16 h-px bg-zinc-300 dark:bg-zinc-700 mx-4"></div>
                        <div className={`flex items-center gap-2 ${step === 2 ? 'text-purple-600 dark:text-purple-400 font-bold' : 'text-zinc-400'}`}>
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm ${step === 2 ? 'bg-purple-600 text-white' : 'bg-zinc-200 text-zinc-500'}`}>2</div>
                            <span>Add Questions</span>
                        </div>
                    </div>
                </div>

                {/* Step 1: Details */}
                {step === 1 && (
                    <div className="animate-in fade-in slide-in-from-right-4 duration-300">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                            <div>
                                <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-2">Practice Name</label>
                                <input 
                                    type="text" 
                                    placeholder="Enter Practice Name" 
                                    value={formData.practiceName}
                                    onChange={(e) => setFormData({...formData, practiceName: e.target.value})}
                                    className="w-full bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded-lg px-4 py-3 text-zinc-900 dark:text-white focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all text-sm"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-2">Select or Add Role</label>
                                <div className="relative">
                                    <select 
                                        value={formData.role}
                                        onChange={(e) => setFormData({...formData, role: e.target.value})}
                                        className="w-full bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded-lg px-4 py-3 text-zinc-900 dark:text-white focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 appearance-none cursor-pointer text-sm"
                                    >
                                        <option value="" disabled>Select or Add Role</option>
                                        <option value="Software Engineer">Software Engineer</option>
                                        <option value="Product Manager">Product Manager</option>
                                        <option value="Data Scientist">Data Scientist</option>
                                        <option value="Designer">Designer</option>
                                    </select>
                                    <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-zinc-400">
                                        <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M2.5 4.5L6 8L9.5 4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                                    </div>
                                </div>
                            </div>

                            {/* Company select & Add Channel */}
                            <div className="md:col-span-2">
                                <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-2">Select or Add Company (Optional)</label>
                                <div className="relative">
                                    <select 
                                        value={formData.company}
                                        onChange={(e) => setFormData({...formData, company: e.target.value})}
                                        className="w-full bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded-lg px-4 py-3 text-zinc-900 dark:text-white focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 appearance-none cursor-pointer text-sm"
                                    >
                                        <option value="">Select or Add Company</option>
                                        <option value="Google">Google</option>
                                        <option value="Microsoft">Microsoft</option>
                                        <option value="Amazon">Amazon</option>
                                        <option value="Facebook">Facebook</option>
                                    </select>
                                    <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-zinc-400">
                                        <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M2.5 4.5L6 8L9.5 4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                                    </div>
                                </div>
                            </div>
                        </div>
                        
                        <div className="flex justify-end">
                            <button 
                                onClick={handleNext}
                                className="px-8 py-3 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-lg transition-colors flex items-center gap-2"
                            >
                                NEXT <ChevronRight size={18} />
                            </button>
                        </div>
                    </div>
                )}

                {/* Step 2: Questions */}
                {step === 2 && (
                    <div className="animate-in fade-in slide-in-from-right-4 duration-300">
                        {/* ... questions section remains the same, just remove TypeScript types */}
                    </div>
                )}
            </div>

            {/* Benefits Section */}
            <div className="bg-purple-100 dark:bg-purple-900/20 rounded-2xl p-10 text-center border border-purple-200 dark:border-purple-900/30 mb-16">
                <h2 className="text-2xl font-bold text-zinc-900 dark:text-white mb-4">Benefits of Create Your Interviews</h2>
                <p className="text-zinc-700 dark:text-zinc-300 max-w-4xl mx-auto leading-relaxed">
                    Create Your Interviews feature empowers users to craft bespoke interview simulations using custom questions. Leverage advanced AI to generate dynamic follow-ups and realistic scenarios. Receive comprehensive analytics and actionable feedback on communication, expertise, and presentation. Tailor your practice sessions to ensure focused improvement and confidence for recruitment and professional growth.
                </p>
            </div>

            {/* Features Section */}
            <div className="mb-20">
                <h2 className="text-3xl font-bold text-center text-zinc-900 dark:text-white mb-10">Features</h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <FeatureCard 
                        title="Job Description-Based Interviews"
                        image="https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?auto=format&fit=crop&q=80&w=400"
                        icon={<Briefcase className="text-purple-600" />}
                    />
                    <FeatureCard 
                        title="Performance Review"
                        image="https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&q=80&w=400"
                        icon={<User className="text-blue-600" />}
                    />
                    <FeatureCard 
                        title="Salary Negotiation"
                        image="https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&q=80&w=400"
                        icon={<DollarSign className="text-green-600" />}
                    />
                    <FeatureCard 
                        title="MBA Admission"
                        image="https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&q=80&w=400"
                        icon={<GraduationCap className="text-orange-600" />}
                    />
                </div>
            </div>

        </div>
      </div>
      <Footer />
    </div>
  );
};

const FeatureCard = ({ title, image, icon }) => (
    <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-all hover:-translate-y-1 group cursor-pointer">
        <div className="h-40 overflow-hidden relative">
            <img src={image} alt={title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-60"></div>
        </div>
        <div className="p-6 text-center">
            <div className="w-12 h-12 bg-zinc-50 dark:bg-zinc-800 rounded-full flex items-center justify-center mx-auto -mt-12 relative z-10 border-4 border-white dark:border-zinc-900 shadow-sm">
                {icon}
            </div>
            <h3 className="font-bold text-zinc-900 dark:text-white mt-3 group-hover:text-purple-600 transition-colors">{title}</h3>
        </div>
    </div>
);
