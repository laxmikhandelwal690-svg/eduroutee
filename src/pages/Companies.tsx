import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Building2, MapPin, Globe, Users, ArrowLeft, Play } from 'lucide-react';

interface Company {
  _id: string;
  name: string;
  logo: string;
  description: string;
  culture: string;
  cultureVideos: string[];
  website: string;
  industry: string;
  size: string;
  headquarters: string;
}

export default function Companies() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchCompanies();
  }, []);

  const fetchCompanies = async () => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/companies`);
      const data = await res.json();
      setCompanies(data);
    } catch (error) {
      console.error('Failed to fetch companies:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white pt-20 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          {selectedCompany ? (
            <button
              onClick={() => setSelectedCompany(null)}
              className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              Back to Companies
            </button>
          ) : (
            <>
              <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-indigo-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent">
                Partner Companies
              </h1>
              <p className="text-slate-400 text-lg max-w-2xl">
                Discover companies that hire through EDUROUTE and learn about their culture
              </p>
            </>
          )}
        </motion.div>

        {selectedCompany ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="grid grid-cols-1 lg:grid-cols-3 gap-8"
          >
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-slate-800/50 rounded-2xl p-8 border border-slate-700/50">
                <div className="flex items-start gap-6 mb-6">
                  <div className="w-20 h-20 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-2xl flex items-center justify-center text-2xl font-bold">
                    {selectedCompany.name.charAt(0)}
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold mb-2">{selectedCompany.name}</h2>
                    <div className="flex flex-wrap gap-4 text-slate-400">
                      <span className="flex items-center gap-1">
                        <Building2 className="w-4 h-4" />
                        {selectedCompany.industry}
                      </span>
                      <span className="flex items-center gap-1">
                        <Users className="w-4 h-4" />
                        {selectedCompany.size}
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin className="w-4 h-4" />
                        {selectedCompany.headquarters}
                      </span>
                    </div>
                  </div>
                </div>

                <h3 className="text-lg font-semibold mb-3">About</h3>
                <p className="text-slate-400 leading-relaxed mb-6">
                  {selectedCompany.description}
                </p>

                <h3 className="text-lg font-semibold mb-3">Culture</h3>
                <p className="text-slate-400 leading-relaxed">
                  {selectedCompany.culture}
                </p>

                <a
                  href={selectedCompany.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 mt-6 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 rounded-xl transition-colors"
                >
                  <Globe className="w-4 h-4" />
                  Visit Website
                </a>
              </div>

              {selectedCompany.cultureVideos.length > 0 && (
                <div className="bg-slate-800/50 rounded-2xl p-8 border border-slate-700/50">
                  <h3 className="text-lg font-semibold mb-4">Culture Videos</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {selectedCompany.cultureVideos.map((_video, index) => (
                      <div
                        key={index}
                        className="relative aspect-video bg-slate-700 rounded-xl overflow-hidden group cursor-pointer"
                      >
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                            <Play className="w-8 h-8 text-white ml-1" />
                          </div>
                        </div>
                        <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/80 to-transparent">
                          <p className="text-sm font-medium">Culture Video {index + 1}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-6">
              <div className="bg-slate-800/50 rounded-2xl p-6 border border-slate-700/50">
                <h3 className="text-lg font-semibold mb-4">Open Positions</h3>
                <div className="space-y-3">
                  {['Frontend Developer', 'Backend Engineer', 'Data Analyst', 'Product Manager'].map((role) => (
                    <button
                      key={role}
                      onClick={() => navigate('/internships')}
                      className="w-full text-left p-3 bg-slate-900/50 hover:bg-slate-700 rounded-xl transition-colors"
                    >
                      <p className="font-medium">{role}</p>
                      <p className="text-sm text-slate-400">View openings →</p>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        ) : loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="bg-slate-800/50 rounded-2xl h-48 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {companies.map((company, index) => (
              <motion.div
                key={company._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                onClick={() => setSelectedCompany(company)}
                className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-6 border border-slate-700/50 hover:border-indigo-500/50 transition-all cursor-pointer group"
              >
                <div className="flex items-start gap-4 mb-4">
                  <div className="w-14 h-14 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-xl flex items-center justify-center text-xl font-bold">
                    {company.name.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-lg truncate group-hover:text-indigo-400 transition-colors">
                      {company.name}
                    </h3>
                    <p className="text-slate-400 text-sm">{company.industry}</p>
                  </div>
                </div>

                <p className="text-slate-400 text-sm mb-4 line-clamp-2">
                  {company.description}
                </p>

                <div className="flex flex-wrap gap-4 text-sm text-slate-400">
                  <span className="flex items-center gap-1">
                    <Users className="w-4 h-4" />
                    {company.size}
                  </span>
                  <span className="flex items-center gap-1">
                    <MapPin className="w-4 h-4" />
                    {company.headquarters}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
