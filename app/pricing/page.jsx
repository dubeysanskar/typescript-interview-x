import React, { useState } from "react";
import {
  Check,
  X,
  Zap,
  Star,
  Crown,
  ArrowRight,
  ArrowLeft,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Footer } from "../components/Footer";

const FaqItem = ({ q, a }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="border-b border-zinc-200 dark:border-zinc-800 last:border-0">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full py-4 flex items-center justify-between text-left focus:outline-none group"
      >
        <span className="font-medium text-zinc-900 dark:text-white pr-8 group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">
          {q}
        </span>
        {isOpen ? (
          <ChevronUp size={16} className="text-purple-600 shrink-0" />
        ) : (
          <ChevronDown
            size={16}
            className="text-zinc-400 shrink-0 group-hover:text-purple-600"
          />
        )}
      </button>

      <div
        className={`overflow-hidden transition-all duration-300 ${
          isOpen ? "max-h-40 mb-4 opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
          {a}
        </p>
      </div>
    </div>
  );
};

export const Pricing = () => {
  const navigate = useNavigate();
  const [isAnnual, setIsAnnual] = useState(false);

  const plans = [
    {
      name: "Free",
      price: "$0",
      description: "Perfect for testing your skills.",
      features: [
        "5 min Interview Sessions",
        "Basic Performance Analysis",
        "Standard Avatar Interviewers",
        "1 Practice Role",
        "Community Support",
      ],
      notIncluded: [
        "Resume Builder",
        "Detailed Feedback Report",
        "Video Recordings",
        "ATS Optimization",
        "Veo Video Scenarios",
      ],
      icon: Zap,
      cta: "Get Started",
      popular: false,
    },
    {
      name: "Pro",
      price: isAnnual ? "$15" : "$19",
      period: "/month",
      description: "Everything you need to prep effectively.",
      features: [
        "30 min Interview Sessions",
        "Detailed Interview Analysis",
        "Resume Builder Access",
        "Unlimited Practice Roles",
        "Video Recording & Playback",
        "Email Support",
      ],
      notIncluded: [
        "ATS Optimization Tools",
        "60 min Extended Sessions",
        "Veo Video Scenarios",
      ],
      icon: Star,
      cta: "Upgrade to Pro",
      popular: true,
    },
    {
      name: "Premium",
      price: isAnnual ? "$39" : "$49",
      period: "/month",
      description: "Maximum power for career acceleration.",
      features: [
        "60 min Interview Sessions",
        "Advanced Behavioral Analysis",
        "ATS-Friendly Resume Builder",
        "Priority Support (24/7)",
        "Veo Video Scenarios",
        "Custom Company Scenarios",
        "Unlimited History",
      ],
      notIncluded: [],
      icon: Crown,
      cta: "Go Premium",
      popular: false,
    },
  ];

  const faqs = [
    {
      q: "Does the subscription cost vary by country?",
      a: "No, our pricing is standard globally, billed in USD, but regional parity pricing may apply during checkout.",
    },
    {
      q: "Will I receive a tax invoice after payment?",
      a: "Yes, a compliant tax invoice is sent to your registered email immediately after payment processing.",
    },
    {
      q: "Can I try out the platform before subscribing?",
      a: "Yes, we offer a Free plan with 5-minute sessions to test the platform.",
    },
    {
      q: "Is there a refund once I pay?",
      a: "We offer a 7-day money-back guarantee on Pro & Premium plans.",
    },
  ];

  return (
    <div className="flex flex-col min-h-screen">
      <div className="flex-1 bg-zinc-50 dark:bg-zinc-950 py-12 px-6">
        <div className="max-w-[1600px] mx-auto">
          {/* Back Button */}
          <button
            onClick={() => navigate("/")}
            className="mb-8 flex items-center gap-2 text-zinc-500 hover:text-zinc-900 dark:hover:text-white"
          >
            <ArrowLeft size={20} /> Back
          </button>

          {/* Header */}
          <div className="text-center mb-16">
            <h1 className="text-4xl md:text-5xl font-bold mb-6">
              Invest in your{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-600">
                Future
              </span>
            </h1>

            <div className="flex items-center justify-center gap-4">
              <span className={!isAnnual ? "font-bold" : ""}>Monthly</span>
              <button
                onClick={() => setIsAnnual(!isAnnual)}
                className="w-14 h-8 bg-zinc-200 rounded-full relative"
              >
                <div
                  className={`absolute top-1 w-6 h-6 bg-purple-600 rounded-full transition-all ${
                    isAnnual ? "left-7" : "left-1"
                  }`}
                />
              </button>
              <span className={isAnnual ? "font-bold" : ""}>
                Yearly <span className="text-green-500 text-xs">-20%</span>
              </span>
            </div>
          </div>

          {/* Plans */}
          <div className="grid md:grid-cols-3 gap-8">
            {plans.map((plan) => (
              <div
                key={plan.name}
                className={`p-8 rounded-2xl border ${
                  plan.popular
                    ? "border-purple-500 shadow-xl"
                    : "border-zinc-200"
                }`}
              >
                <plan.icon size={32} className="mb-4" />
                <h3 className="text-xl font-bold">{plan.name}</h3>
                <p className="text-3xl font-bold">{plan.price}</p>

                <ul className="mt-4 space-y-2">
                  {plan.features.map((f, i) => (
                    <li key={i} className="flex gap-2">
                      <Check size={16} className="text-green-500" /> {f}
                    </li>
                  ))}
                </ul>

                <button
                  onClick={() => navigate("/login")}
                  className="mt-6 w-full py-3 bg-purple-600 text-white rounded-lg"
                >
                  {plan.cta} <ArrowRight size={16} />
                </button>
              </div>
            ))}
          </div>

          {/* FAQ */}
          <div className="mt-24">
            <h2 className="text-3xl font-bold text-center mb-8">
              Frequently Asked Questions
            </h2>
            {faqs.map((faq, i) => (
              <FaqItem key={i} {...faq} />
            ))}
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};
