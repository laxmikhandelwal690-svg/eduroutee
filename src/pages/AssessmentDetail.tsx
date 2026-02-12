import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Clock, CheckCircle, ArrowLeft, ArrowRight, BarChart3 } from 'lucide-react';

interface Question {
  _id: string;
  question: string;
  options: string[];
  correctAnswer: number;
}

interface Assessment {
  _id: string;
  title: string;
  description: string;
  category: string;
  questions: Question[];
  timeLimit: number;
  passingScore: number;
}

export default function AssessmentDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [assessment, setAssessment] = useState<Assessment | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    fetchAssessment();
  }, [id]);

  useEffect(() => {
    if (started && timeLeft > 0 && !submitted) {
      const timer = setInterval(() => setTimeLeft((t) => t - 1), 1000);
      return () => clearInterval(timer);
    }
    if (timeLeft === 0 && started && !submitted) {
      handleSubmit();
    }
  }, [started, timeLeft, submitted]);

  const fetchAssessment = async () => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/assessments/${id}`);
      if (res.ok) {
        const data = await res.json();
        setAssessment(data);
        setTimeLeft(data.timeLimit * 60);
        setAnswers(new Array(data.questions.length).fill(-1));
      }
    } catch (error) {
      console.error('Failed to fetch assessment:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStart = () => {
    setStarted(true);
  };

  const handleAnswer = (optionIndex: number) => {
    const newAnswers = [...answers];
    newAnswers[currentQuestion] = optionIndex;
    setAnswers(newAnswers);
  };

  const handleSubmit = async () => {
    if (!assessment) return;

    const correctAnswers = answers.filter((a, i) => a === assessment.questions[i].correctAnswer).length;
    const finalScore = Math.round((correctAnswers / assessment.questions.length) * 100);
    setScore(finalScore);
    setSubmitted(true);

    try {
      const token = localStorage.getItem('token');
      await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/assessments/${id}/attempt`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ answers, score: finalScore }),
      });
    } catch (error) {
      console.error('Failed to submit attempt:', error);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 pt-20">
        <div className="max-w-3xl mx-auto px-4 py-8">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-slate-800 rounded w-1/3" />
            <div className="h-64 bg-slate-800 rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  if (!assessment) {
    return (
      <div className="min-h-screen bg-slate-900 pt-20">
        <div className="max-w-3xl mx-auto px-4 py-16 text-center">
          <h2 className="text-2xl font-bold text-white mb-4">Assessment not found</h2>
          <button onClick={() => navigate('/assessments')} className="text-indigo-400 hover:text-indigo-300">
            ← Back to Assessments
          </button>
        </div>
      </div>
    );
  }

  if (!started) {
    return (
      <div className="min-h-screen bg-slate-900 pt-20 pb-12">
        <div className="max-w-2xl mx-auto px-4">
          <button
            onClick={() => navigate('/assessments')}
            className="flex items-center gap-2 text-slate-400 hover:text-white mb-6 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            Back to Assessments
          </button>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-slate-800/50 rounded-2xl p-8 border border-slate-700/50"
          >
            <h1 className="text-3xl font-bold mb-4">{assessment.title}</h1>
            <p className="text-slate-400 mb-6">{assessment.description}</p>

            <div className="grid grid-cols-2 gap-4 mb-8">
              <div className="bg-slate-900/50 rounded-xl p-4">
                <p className="text-slate-400 text-sm">Questions</p>
                <p className="text-2xl font-bold">{assessment.questions.length}</p>
              </div>
              <div className="bg-slate-900/50 rounded-xl p-4">
                <p className="text-slate-400 text-sm">Time Limit</p>
                <p className="text-2xl font-bold">{assessment.timeLimit} min</p>
              </div>
              <div className="bg-slate-900/50 rounded-xl p-4">
                <p className="text-slate-400 text-sm">Passing Score</p>
                <p className="text-2xl font-bold">{assessment.passingScore}%</p>
              </div>
              <div className="bg-slate-900/50 rounded-xl p-4">
                <p className="text-slate-400 text-sm">Category</p>
                <p className="text-2xl font-bold capitalize">{assessment.category}</p>
              </div>
            </div>

            <button
              onClick={handleStart}
              className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 rounded-xl font-medium transition-colors text-lg"
            >
              Start Assessment
            </button>
          </motion.div>
        </div>
      </div>
    );
  }

  if (submitted) {
    const passed = score >= assessment.passingScore;
    return (
      <div className="min-h-screen bg-slate-900 pt-20 pb-12">
        <div className="max-w-2xl mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-slate-800/50 rounded-2xl p-8 border border-slate-700/50 text-center"
          >
            <div className={`w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6 ${
              passed ? 'bg-green-600' : 'bg-red-600'
            }`}>
              <BarChart3 className="w-12 h-12" />
            </div>
            <h1 className="text-3xl font-bold mb-2">
              {passed ? 'Congratulations!' : 'Keep Learning!'}
            </h1>
            <p className="text-slate-400 mb-6">
              {passed ? 'You passed the assessment!' : 'You need more practice.'}
            </p>

            <div className="bg-slate-900/50 rounded-2xl p-6 mb-6">
              <p className="text-slate-400 text-sm mb-2">Your Score</p>
              <p className="text-5xl font-bold text-indigo-400 mb-2">{score}%</p>
              <p className="text-slate-400">
                {answers.filter((a, i) => a === assessment.questions[i].correctAnswer).length} out of {assessment.questions.length} correct
              </p>
            </div>

            <div className="flex gap-4">
              <button
                onClick={() => navigate('/assessments')}
                className="flex-1 py-3 bg-slate-700 hover:bg-slate-600 rounded-xl font-medium transition-colors"
              >
                Back to Assessments
              </button>
              <button
                onClick={() => {
                  setSubmitted(false);
                  setCurrentQuestion(0);
                  setAnswers(new Array(assessment.questions.length).fill(-1));
                  setTimeLeft(assessment.timeLimit * 60);
                }}
                className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-700 rounded-xl font-medium transition-colors"
              >
                Retry
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    );
  }

  const question = assessment.questions[currentQuestion];

  return (
    <div className="min-h-screen bg-slate-900 text-white pt-20 pb-12">
      <div className="max-w-3xl mx-auto px-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <button
            onClick={() => navigate('/assessments')}
            className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            Exit
          </button>
          <div className={`flex items-center gap-2 px-4 py-2 rounded-xl ${
            timeLeft < 60 ? 'bg-red-600/20 text-red-400' : 'bg-slate-800'
          }`}>
            <Clock className="w-5 h-5" />
            <span className="font-mono text-lg">{formatTime(timeLeft)}</span>
          </div>
        </div>

        {/* Progress */}
        <div className="mb-8">
          <div className="flex justify-between text-sm text-slate-400 mb-2">
            <span>Question {currentQuestion + 1} of {assessment.questions.length}</span>
            <span>{answers.filter((a) => a !== -1).length} answered</span>
          </div>
          <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-indigo-600 transition-all"
              style={{ width: `${((currentQuestion + 1) / assessment.questions.length) * 100}%` }}
            />
          </div>
        </div>

        {/* Question */}
        <motion.div
          key={currentQuestion}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-slate-800/50 rounded-2xl p-8 border border-slate-700/50"
        >
          <h2 className="text-xl font-semibold mb-6">{question.question}</h2>

          <div className="space-y-3 mb-8">
            {question.options.map((option, index) => (
              <button
                key={index}
                onClick={() => handleAnswer(index)}
                className={`w-full p-4 rounded-xl text-left transition-all flex items-center gap-4 ${
                  answers[currentQuestion] === index
                    ? 'bg-indigo-600 border-indigo-500'
                    : 'bg-slate-900/50 border-slate-700 hover:border-indigo-500/50'
                } border`}
              >
                <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                  answers[currentQuestion] === index
                    ? 'border-white bg-white'
                    : 'border-slate-500'
                }`}>
                  {answers[currentQuestion] === index && (
                    <div className="w-3 h-3 bg-indigo-600 rounded-full" />
                  )}
                </div>
                <span>{option}</span>
              </button>
            ))}
          </div>

          <div className="flex justify-between">
            <button
              onClick={() => setCurrentQuestion((c) => Math.max(0, c - 1))}
              disabled={currentQuestion === 0}
              className="flex items-center gap-2 px-6 py-3 bg-slate-700 hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl font-medium transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              Previous
            </button>
            {currentQuestion === assessment.questions.length - 1 ? (
              <button
                onClick={handleSubmit}
                className="flex items-center gap-2 px-6 py-3 bg-green-600 hover:bg-green-700 rounded-xl font-medium transition-colors"
              >
                Submit
                <CheckCircle className="w-5 h-5" />
              </button>
            ) : (
              <button
                onClick={() => setCurrentQuestion((c) => Math.min(assessment.questions.length - 1, c + 1))}
                className="flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 rounded-xl font-medium transition-colors"
              >
                Next
                <ArrowRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
