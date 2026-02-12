import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Users, CheckCircle, XCircle, Shield, Settings, BarChart3 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

interface Verification {
  _id: string;
  user: { _id: string; name: string; email: string };
  collegeIdUrl: string;
  status: 'pending' | 'verified' | 'rejected';
  submittedAt: string;
}

export default function Admin() {
  const { user: currentUser } = useAuth();
  const [activeTab, setActiveTab] = useState('verifications');
  const [verifications, setVerifications] = useState<Verification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (currentUser?.role === 'admin') {
      fetchVerifications();
    }
  }, [currentUser]);

  const fetchVerifications = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/admin/verifications`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setVerifications(data);
    } catch (error) {
      console.error('Failed to fetch verifications:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleVerification = async (userId: string, status: 'verified' | 'rejected') => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/admin/verify/${userId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });

      if (res.ok) {
        setVerifications(verifications.filter(v => v.user._id !== userId));
      }
    } catch (error) {
      console.error('Failed to update verification:', error);
    }
  };

  if (!currentUser || currentUser.role !== 'admin') {
    return (
      <div className="min-h-screen bg-slate-900 pt-20 flex items-center justify-center">
        <div className="text-center">
          <Shield className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-white mb-2">Access Denied</h1>
          <p className="text-slate-400">You don't have permission to access this page.</p>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: 'verifications', label: 'College Verifications', icon: Users },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const stats = [
    { label: 'Total Users', value: '12,456', change: '+12%' },
    { label: 'Active Learners', value: '8,234', change: '+8%' },
    { label: 'Roadmaps Completed', value: '24,567', change: '+15%' },
    { label: 'Assessments Taken', value: '45,678', change: '+20%' },
  ];

  return (
    <div className="min-h-screen bg-slate-900 text-white pt-20 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center gap-3 mb-2">
            <Shield className="w-8 h-8 text-indigo-400" />
            <h1 className="text-3xl font-bold">Admin Panel</h1>
          </div>
          <p className="text-slate-400">Manage verifications, users, and platform settings</p>
        </motion.div>

        {/* Tabs */}
        <div className="flex gap-2 mb-8 overflow-x-auto pb-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl font-medium whitespace-nowrap transition-all ${
                activeTab === tab.id
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              <tab.icon className="w-5 h-5" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {stats.map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-slate-800/50 rounded-2xl p-5 border border-slate-700/50"
            >
              <p className="text-slate-400 text-sm mb-1">{stat.label}</p>
              <p className="text-2xl font-bold mb-1">{stat.value}</p>
              <span className="text-green-400 text-sm">{stat.change} this month</span>
            </motion.div>
          ))}
        </div>

        {/* Content */}
        {activeTab === 'verifications' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <h2 className="text-xl font-semibold mb-4">Pending College Verifications</h2>
            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="bg-slate-800/50 rounded-2xl h-32 animate-pulse" />
                ))}
              </div>
            ) : verifications.length === 0 ? (
              <div className="bg-slate-800/50 rounded-2xl p-8 text-center border border-slate-700/50">
                <Users className="w-12 h-12 text-slate-600 mx-auto mb-4" />
                <p className="text-slate-400">No pending verifications</p>
              </div>
            ) : (
              <div className="space-y-4">
                {verifications.map((verification) => (
                  <motion.div
                    key={verification._id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-slate-800/50 rounded-2xl p-6 border border-slate-700/50 flex items-center justify-between flex-wrap gap-4"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-indigo-600 rounded-full flex items-center justify-center font-bold">
                        {verification.user.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-semibold">{verification.user.name}</p>
                        <p className="text-sm text-slate-400">{verification.user.email}</p>
                        <p className="text-xs text-slate-500 mt-1">
                          Submitted: {new Date(verification.submittedAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-3">
                      <button
                        onClick={() => handleVerification(verification.user._id, 'rejected')}
                        className="px-4 py-2 bg-red-600 hover:bg-red-700 rounded-xl font-medium transition-colors flex items-center gap-2"
                      >
                        <XCircle className="w-4 h-4" />
                        Reject
                      </button>
                      <button
                        onClick={() => handleVerification(verification.user._id, 'verified')}
                        className="px-4 py-2 bg-green-600 hover:bg-green-700 rounded-xl font-medium transition-colors flex items-center gap-2"
                      >
                        <CheckCircle className="w-4 h-4" />
                        Approve
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        )}

        {activeTab === 'analytics' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-slate-800/50 rounded-2xl p-6 border border-slate-700/50"
          >
            <h2 className="text-xl font-semibold mb-4">Platform Analytics</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-slate-900/50 rounded-xl p-4">
                <h3 className="font-medium mb-2">User Growth</h3>
                <div className="h-32 flex items-end gap-2">
                  {[40, 60, 45, 70, 55, 80, 65, 90, 75, 100].map((h, i) => (
                    <div
                      key={i}
                      className="flex-1 bg-indigo-600 rounded-t"
                      style={{ height: `${h}%` }}
                    />
                  ))}
                </div>
              </div>
              <div className="bg-slate-900/50 rounded-xl p-4">
                <h3 className="font-medium mb-2">Top Roadmaps</h3>
                <div className="space-y-2">
                  {['Frontend Developer', 'Backend Developer', 'Data Analyst', 'Cybersecurity'].map((roadmap, i) => (
                    <div key={roadmap} className="flex justify-between items-center">
                      <span className="text-sm">{roadmap}</span>
                      <span className="text-indigo-400 font-medium">{1000 - i * 200}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === 'settings' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-slate-800/50 rounded-2xl p-6 border border-slate-700/50"
          >
            <h2 className="text-xl font-semibold mb-4">Platform Settings</h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-slate-900/50 rounded-xl">
                <div>
                  <p className="font-medium">Maintenance Mode</p>
                  <p className="text-sm text-slate-400">Disable access for all users</p>
                </div>
                <button className="w-12 h-6 bg-slate-700 rounded-full relative">
                  <div className="w-5 h-5 bg-white rounded-full absolute top-0.5 left-0.5" />
                </button>
              </div>
              <div className="flex items-center justify-between p-4 bg-slate-900/50 rounded-xl">
                <div>
                  <p className="font-medium">New Registrations</p>
                  <p className="text-sm text-slate-400">Allow new user signups</p>
                </div>
                <button className="w-12 h-6 bg-green-600 rounded-full relative">
                  <div className="w-5 h-5 bg-white rounded-full absolute top-0.5 right-0.5" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
