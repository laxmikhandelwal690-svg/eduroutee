import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Briefcase, MapPin, Clock, DollarSign, Building2 } from 'lucide-react';

interface Internship {
  _id: string;
  title: string;
  company: { _id: string; name: string };
  description: string;
  skills: string[];
  level: string;
  duration: string;
  stipend: string;
  locations: string[];
  status: string;
}

export default function Internships() {
  const [internships, setInternships] = useState<Internship[]>([]);
  const [loading, setLoading] = useState(true);
  const [levelFilter, setLevelFilter] = useState('all');
  const [skillFilter, setSkillFilter] = useState('all');
  const [showFilters, setShowFilters] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchInternships();
  }, [levelFilter, skillFilter]);

  const fetchInternships = async () => {
    try {
      const params = new URLSearchParams();
      if (levelFilter !== 'all') params.append('level', levelFilter);
      if (skillFilter !== 'all') params.append('skill', skillFilter);
      
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/internships?${params}`);
      const data = await res.json();
      setInternships(data);
    } catch (error) {
      console.error('Failed to fetch internships:', error);
    } finally {
      setLoading(false);
    }
  };

  const levels = ['all', 'Beginner', 'Intermediate', 'Advanced'];
  const skills = ['all', 'React', 'Node.js', 'Python', 'Data Science', 'Design', 'Marketing'];

  const handleApply = async (internshipId: string) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/login', { state: { from: '/internships' } });
        return;
      }

      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/internships/${internshipId}/apply`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.ok) {
        alert('Application submitted successfully!');
      } else {
        const data = await res.json();
        alert(data.message || 'Failed to apply');
      }
    } catch (error) {
      console.error('Failed to apply:', error);
      alert('Failed to apply. Please try again.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white pt-20 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-indigo-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent">
            Internship Opportunities
          </h1>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto">
            Find internships that match your skills and career goals
          </p>
        </motion.div>

        {/* Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 px-4 py-2 bg-slate-800 rounded-xl text-sm font-medium hover:bg-slate-700 transition-colors"
          >
            <Briefcase className="w-4 h-4" />
            Filters
          </button>

          {showFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="mt-4 flex flex-wrap gap-4"
            >
              <div>
                <label className="block text-sm text-slate-400 mb-2">Experience Level</label>
                <select
                  value={levelFilter}
                  onChange={(e) => setLevelFilter(e.target.value)}
                  className="px-4 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-indigo-500"
                >
                  {levels.map((level) => (
                    <option key={level} value={level}>
                      {level === 'all' ? 'All Levels' : level}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm text-slate-400 mb-2">Skill</label>
                <select
                  value={skillFilter}
                  onChange={(e) => setSkillFilter(e.target.value)}
                  className="px-4 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-indigo-500"
                >
                  {skills.map((skill) => (
                    <option key={skill} value={skill}>
                      {skill === 'all' ? 'All Skills' : skill}
                    </option>
                  ))}
                </select>
              </div>
            </motion.div>
          )}
        </motion.div>

        {/* Internships Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="bg-slate-800/50 rounded-2xl h-64 animate-pulse" />
            ))}
          </div>
        ) : internships.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-16"
          >
            <Briefcase className="w-16 h-16 text-slate-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-slate-400 mb-2">No internships found</h3>
            <p className="text-slate-500">Try adjusting your filters</p>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {internships.map((internship, index) => (
              <motion.div
                key={internship._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-6 border border-slate-700/50 hover:border-indigo-500/50 transition-all group"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-xl flex items-center justify-center text-lg font-bold">
                      {internship.company.name.charAt(0)}
                    </div>
                    <div>
                      <h3 className="font-semibold group-hover:text-indigo-400 transition-colors">
                        {internship.title}
                      </h3>
                      <button
                        onClick={() => navigate(`/companies/${internship.company._id}`)}
                        className="text-sm text-slate-400 hover:text-indigo-400 transition-colors flex items-center gap-1"
                      >
                        <Building2 className="w-3 h-3" />
                        {internship.company.name}
                      </button>
                    </div>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    internship.status === 'active' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
                  }`}>
                    {internship.status}
                  </span>
                </div>

                <p className="text-slate-400 text-sm mb-4 line-clamp-2">
                  {internship.description}
                </p>

                <div className="flex flex-wrap gap-2 mb-4">
                  {internship.skills.slice(0, 4).map((skill) => (
                    <span key={skill} className="px-2 py-1 bg-slate-700/50 rounded-full text-xs">
                      {skill}
                    </span>
                  ))}
                </div>

                <div className="flex flex-wrap gap-4 text-sm text-slate-400 mb-4">
                  <span className="flex items-center gap-1">
                    <Briefcase className="w-4 h-4" />
                    {internship.level}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    {internship.duration}
                  </span>
                  <span className="flex items-center gap-1">
                    <DollarSign className="w-4 h-4" />
                    {internship.stipend}
                  </span>
                  <span className="flex items-center gap-1">
                    <MapPin className="w-4 h-4" />
                    {internship.locations[0]}
                  </span>
                </div>

                <button
                  onClick={() => handleApply(internship._id)}
                  className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 rounded-xl font-medium transition-all flex items-center justify-center gap-2"
                >
                  Apply Now
                </button>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
