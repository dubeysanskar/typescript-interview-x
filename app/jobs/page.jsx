import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  MapPin,
  Briefcase,
  Globe,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ArrowUpRight
} from 'lucide-react';
import { Footer } from '../components/Footer';
import { JOBS } from '../data/jobs';

const ITEMS_PER_PAGE = 9;

export const Jobs = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('All');
  const [activeChip, setActiveChip] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);

  const filteredJobs = JOBS.filter((job) => {
    const matchesSearch =
      job.role.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.company.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesType =
      filterType === 'All' ||
      (filterType === 'Internships' && job.type === 'Internship');

    const matchesChip =
      activeChip === 'All' ||
      (job.investors && job.investors.includes(activeChip)) ||
      (activeChip === 'Public' && job.investors === 'Public');

    return matchesSearch && matchesType && matchesChip;
  });

  const totalPages = Math.ceil(filteredJobs.length / ITEMS_PER_PAGE);
  const currentJobs = filteredJobs.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const handlePageChange = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const goToJobDetail = (id) => {
    navigate(`/jobs/${id}`);
  };

  return (
    <div className="flex flex-col min-h-screen">
      <div className="flex-1 bg-zinc-50 dark:bg-zinc-950 px-6 py-12 transition-colors duration-300">
        <div className="max-w-[1600px] mx-auto">

          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-zinc-900 dark:text-white mb-2">
              Jobs at Top Companies & Startups
            </h1>
            <p className="text-zinc-600 dark:text-zinc-400">
              Explore jobs at rising startups and global tech giants. Practice with role-specific AI interviews.
            </p>
          </div>

          {/* Controls */}
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="relative">
              <select
                className="appearance-none bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg px-4 py-3 pr-10 text-zinc-700 dark:text-zinc-300 focus:outline-none focus:border-purple-500 w-full md:w-40 text-sm"
                value={filterType}
                onChange={(e) => {
                  setFilterType(e.target.value);
                  setCurrentPage(1);
                }}
              >
                <option value="All">All Jobs</option>
                <option value="Internships">Internships</option>
              </select>
              <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-zinc-400">
                <Briefcase size={16} />
              </div>
            </div>

            <div className="relative">
              <select className="appearance-none bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg px-4 py-3 pr-10 text-zinc-700 dark:text-zinc-300 w-full md:w-40 text-sm">
                <option>Country</option>
                <option>India</option>
                <option>USA</option>
                <option>Remote</option>
              </select>
              <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-zinc-400">
                <Globe size={16} />
              </div>
            </div>

            <div className="flex-1 relative">
              <input
                type="text"
                placeholder="Search jobs by role, company, location"
                className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg pl-10 pr-4 py-3 text-zinc-900 dark:text-white focus:outline-none focus:border-purple-500 text-sm"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
              />
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
            </div>
          </div>

          {/* Job Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
            {currentJobs.map((job) => (
              <div
                key={job.id}
                className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-6 hover:shadow-lg transition-all hover:-translate-y-1 flex flex-col h-full cursor-pointer"
                onClick={() => goToJobDetail(job.id)}
              >
                <h3 className="font-bold text-lg text-zinc-900 dark:text-white">
                  {job.role}
                </h3>

                <div className="text-sm text-zinc-500 flex items-center gap-1 mt-2">
                  <MapPin size={14} /> {job.location}
                </div>

                <p className="text-zinc-600 dark:text-zinc-400 mt-4 line-clamp-2">
                  {job.description}
                </p>

                <div className="mt-auto pt-4 flex justify-end">
                  <button className="text-purple-600 text-sm font-semibold flex items-center gap-1">
                    Check Interview Readiness <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>

        </div>
      </div>

      <Footer />
    </div>
  );
};
