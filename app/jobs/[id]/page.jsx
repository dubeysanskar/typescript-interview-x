import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  MapPin,
  ExternalLink,
  FileText,
  PlayCircle
} from 'lucide-react';
import { JOBS } from '../data/jobs';
import { Footer } from '../components/Footer';

export const JobDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [similarJobs, setSimilarJobs] = useState([]);

  useEffect(() => {
    const foundJob = JOBS.find((j) => j.id === id);

    if (foundJob) {
      setJob(foundJob);

      const similar = JOBS.filter(
        (j) =>
          j.id !== id &&
          j.tags?.some((tag) => foundJob.tags?.includes(tag))
      ).slice(0, 3);

      setSimilarJobs(similar);
      window.scrollTo(0, 0);
    } else {
      navigate('/jobs');
    }
  }, [id, navigate]);

  const handleResumeAnalyze = () => {
    if (!job) return;

    navigate('/resume-review', {
      state: {
        role: job.role,
        jobDescription: `
Company: ${job.company}
About Role: ${job.aboutRole || job.description}
Responsibilities:
${job.responsibilities?.join('\n') || ''}
Requirements:
${job.requirements?.join('\n') || ''}
        `
      }
    });
  };

  const handlePracticeInterview = () => {
    if (!job) return;

    navigate('/interview', {
      state: {
        role: job.role,
        company: job.company,
        jobDescription: `
Company: ${job.company}
About Role: ${job.aboutRole || job.description}
Responsibilities:
${job.responsibilities?.join('\n') || ''}
Requirements:
${job.requirements?.join('\n') || ''}
        `,
        round: 'Role Fitment',
        difficulty: 'Professional',
        duration: 15
      }
    });
  };

  if (!job) return null;

  return (
    <div className="flex flex-col min-h-screen bg-zinc-50 dark:bg-zinc-950 transition-colors duration-300">
      <div className="flex-1 px-6 py-8">
        <div className="max-w-[1400px] mx-auto">

          <button
            onClick={() => navigate('/jobs')}
            className="flex items-center gap-2 text-purple-600 dark:text-purple-400 hover:underline mb-8 text-sm font-medium"
          >
            <ArrowLeft size={16} /> Back to Jobs
          </button>

          {/* Header */}
          <div className="bg-purple-100 dark:bg-zinc-900 border border-purple-200 dark:border-zinc-800 rounded-2xl p-8 mb-8">
            <div className="flex flex-col md:flex-row justify-between gap-6">
              <div>
                <h1 className="text-3xl font-bold text-zinc-900 dark:text-white mb-2">
                  {job.role}
                </h1>
                <p className="text-lg font-semibold text-zinc-700 dark:text-zinc-300">
                  {job.company}
                </p>

                <div className="flex items-center gap-4 mt-4 text-sm text-zinc-600 dark:text-zinc-400">
                  <span className="flex items-center gap-1">
                    <MapPin size={16} /> {job.location}
                  </span>

                  {job.applyLink && (
                    <a
                      href={job.applyLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 px-4 py-1.5 bg-zinc-900 dark:bg-white text-white dark:text-black text-xs font-bold rounded-full"
                    >
                      Apply Now <ExternalLink size={12} />
                    </a>
                  )}
                </div>
              </div>

              <div className="flex gap-3 flex-wrap">
                <button
                  onClick={handleResumeAnalyze}
                  className="px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-lg flex items-center gap-2"
                >
                  <FileText size={18} /> Analyze Resume
                </button>

                <button
                  onClick={handlePracticeInterview}
                  className="px-6 py-3 bg-white dark:bg-zinc-800 border rounded-lg flex items-center gap-2"
                >
                  <PlayCircle size={18} /> Practice Interview
                </button>
              </div>
            </div>
          </div>

          {/* Details */}
          <div className="bg-white dark:bg-zinc-900 border rounded-2xl p-8 space-y-8">
            {job.aboutCompany && (
              <section>
                <h3 className="font-bold mb-2">About the Company</h3>
                <p className="text-zinc-600 dark:text-zinc-400">{job.aboutCompany}</p>
              </section>
            )}

            {job.aboutRole && (
              <section>
                <h3 className="font-bold mb-2">About the Role</h3>
                <p className="text-zinc-600 dark:text-zinc-400">{job.aboutRole}</p>
              </section>
            )}

            {job.responsibilities && (
              <section>
                <h3 className="font-bold mb-2">Responsibilities</h3>
                <ul className="list-disc pl-5 space-y-2">
                  {job.responsibilities.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </section>
            )}

            {job.requirements && (
              <section>
                <h3 className="font-bold mb-2">Requirements</h3>
                <ul className="list-disc pl-5 space-y-2">
                  {job.requirements.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </section>
            )}
          </div>

          {/* Similar Jobs */}
          {similarJobs.length > 0 && (
            <div className="mt-12">
              <h2 className="text-2xl font-bold mb-6">Similar Jobs</h2>
              <div className="grid md:grid-cols-3 gap-6">
                {similarJobs.map((j) => (
                  <div
                    key={j.id}
                    onClick={() => navigate(`/jobs/${j.id}`)}
                    className="bg-white dark:bg-zinc-900 border rounded-xl p-6 cursor-pointer hover:shadow-lg transition"
                  >
                    <h3 className="font-bold">{j.role}</h3>
                    <p className="text-sm text-zinc-500">{j.company}</p>
                    <p className="text-xs text-zinc-400 mt-1">{j.location}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      </div>

      <Footer />
    </div>
  );
};
