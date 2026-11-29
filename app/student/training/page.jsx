'use client';

import { useState, useEffect } from 'react';
import { BookOpen, CheckCircle, Clock, Award, ChevronDown, ChevronUp } from 'lucide-react';
import { StatusBadge } from '@/components/ui/Badge';
import { CardSkeleton } from '@/components/ui/Skeleton';
import toast from 'react-hot-toast';

export default function StudentTrainingPage() {
  const [trainings, setTrainings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);
  const [updating, setUpdating] = useState(null);

  const fetchTrainings = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/training?limit=50');
      const data = await res.json();
      setTrainings(data.trainings || []);
    } catch {}
    setLoading(false);
  };

  useEffect(() => { fetchTrainings(); }, []);

  const toggleModule = async (training, moduleIndex) => {
    setUpdating(training._id);
    try {
      const current = training.progress?.completedModules || [];
      const updatedModules = current.includes(moduleIndex)
        ? current.filter((i) => i !== moduleIndex)
        : [...current, moduleIndex];

      const res = await fetch(`/api/training/${training._id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completedModules: updatedModules }),
      });

      if (res.ok) {
        toast.success('Progress updated');
        fetchTrainings();
      } else {
        const err = await res.json();
        toast.error(err.error || 'Failed to update progress');
      }
    } catch {
      toast.error('Failed to update progress');
    }
    setUpdating(null);
  };

  const completedCount = trainings.filter((t) => t.progress?.status === 'completed').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-text-main">Training &amp; Skills</h1>
          <p className="text-text-secondary text-sm mt-1">
            Complete structured learning modules to qualify for higher capability tiers.
          </p>
        </div>
        <div className="card py-2.5 px-4 flex items-center gap-3">
          <Award className="w-5 h-5 text-accent-primary" />
          <div>
            <p className="text-xs text-text-secondary">Completed</p>
            <p className="font-heading font-bold text-sm text-text-main">
              {completedCount} / {trainings.length} Programmes
            </p>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="grid sm:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((i) => <CardSkeleton key={i} />)}
        </div>
      ) : trainings.length > 0 ? (
        <div className="space-y-4">
          {trainings.map((training) => {
            const pct = training.progress?.completionPercentage || 0;
            const status = training.progress?.status || 'not-started';
            const completedModules = training.progress?.completedModules || [];
            const isOpen = expanded === training._id;

            return (
              <div key={training._id} className="card">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1.5">
                      <h3 className="font-heading font-semibold text-text-main text-base">
                        {training.title}
                      </h3>
                      <StatusBadge status={status} />
                      <span className="badge-muted capitalize">{training.difficulty}</span>
                    </div>
                    <p className="text-text-secondary text-sm">{training.description}</p>
                    <div className="flex flex-wrap items-center gap-4 mt-3 text-xs text-text-secondary">
                      <span className="flex items-center gap-1"><BookOpen className="w-3.5 h-3.5" /> {training.category}</span>
                      <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {training.duration} hours</span>
                      {training.targetTier && (
                        <span className="flex items-center gap-1 capitalize"><Award className="w-3.5 h-3.5 text-accent-primary" /> Target: {training.targetTier}</span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-4 md:w-64">
                    <div className="flex-1">
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-text-secondary">Progress</span>
                        <span className="text-accent-primary font-semibold">{pct}%</span>
                      </div>
                      <div className="h-2 bg-bg-muted rounded-full overflow-hidden">
                        <div
                          className="h-full bg-accent-primary rounded-full transition-all duration-300"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                    <button
                      onClick={() => setExpanded(isOpen ? null : training._id)}
                      className="btn-secondary text-xs px-3 py-2"
                    >
                      Modules {isOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                {isOpen && (
                  <div className="mt-5 pt-4 border-t border-border space-y-2">
                    <p className="text-xs font-medium uppercase tracking-wider text-text-secondary mb-2">
                      Learning Modules ({completedModules.length}/{training.modules?.length || 0} completed)
                    </p>
                    {training.modules && training.modules.length > 0 ? (
                      training.modules.map((mod, idx) => {
                        const done = completedModules.includes(idx);
                        return (
                          <div
                            key={idx}
                            onClick={() => updating !== training._id && toggleModule(training, idx)}
                            className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-all ${
                              done
                                ? 'bg-accent-primary/5 border-accent-primary/30'
                                : 'bg-bg-card-secondary border-border hover:border-accent-primary/20'
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <div className={`w-5 h-5 rounded-md flex items-center justify-center border ${
                                done ? 'bg-accent-primary border-accent-primary text-bg-main' : 'border-border'
                              }`}>
                                {done && <CheckCircle className="w-3.5 h-3.5" />}
                              </div>
                              <div>
                                <p className={`text-sm font-medium ${done ? 'text-text-main' : 'text-text-secondary'}`}>
                                  {mod.title}
                                </p>
                                {mod.description && (
                                  <p className="text-xs text-text-secondary/70">{mod.description}</p>
                                )}
                              </div>
                            </div>
                            {mod.duration && (
                              <span className="text-xs text-text-secondary">{mod.duration}h</span>
                            )}
                          </div>
                        );
                      })
                    ) : (
                      <p className="text-xs text-text-secondary">No modules defined yet.</p>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="card text-center py-16">
          <BookOpen className="w-12 h-12 mx-auto mb-3 text-text-secondary opacity-30" />
          <p className="text-text-secondary">No active training programmes available yet.</p>
        </div>
      )}
    </div>
  );
}
