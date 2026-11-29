'use client';

import { useState, useEffect } from 'react';
import { User, Award, Plus, X, Save, Mail, Building2, GraduationCap, Phone } from 'lucide-react';
import { getInitials, getTierBadge, formatDate } from '@/lib/utils';
import { SKILLS_LIST } from '@/lib/constants';
import { StatusBadge } from '@/components/ui/Badge';
import { Skeleton } from '@/components/ui/Skeleton';
import toast from 'react-hot-toast';

export default function StudentProfilePage() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name: '', phone: '', bio: '', skills: [] });
  const [skillInput, setSkillInput] = useState('');

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const res = await fetch('/api/profile');
        const data = await res.json();
        if (data.user) {
          setUser(data.user);
          setForm({
            name: data.user.name || '',
            phone: data.user.phone || '',
            bio: data.user.bio || '',
            skills: data.user.skills || [],
          });
        }
      } catch {}
      setLoading(false);
    };
    loadProfile();
  }, []);

  const addSkill = (s) => {
    const trimmed = s.trim();
    if (trimmed && !form.skills.includes(trimmed) && form.skills.length < 20) {
      setForm({ ...form, skills: [...form.skills, trimmed] });
      setSkillInput('');
    }
  };

  const removeSkill = (s) => {
    setForm({ ...form, skills: form.skills.filter((x) => x !== s) });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || 'Failed to update profile');
      } else {
        setUser(data.user);
        toast.success('Profile updated successfully');
      }
    } catch {
      toast.error('Failed to update profile');
    }
    setSaving(false);
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-32 w-full rounded-xl" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="font-heading text-2xl font-bold text-text-main">My Profile</h1>
        <p className="text-text-secondary text-sm mt-1">Manage your personal details and showcase your skills.</p>
      </div>

      {/* Header Card */}
      <div className="card flex flex-col sm:flex-row items-start sm:items-center gap-5">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-accent-primary to-accent-secondary flex items-center justify-center text-bg-main font-heading font-bold text-xl flex-shrink-0">
          {getInitials(user?.name)}
        </div>
        <div className="flex-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="font-heading text-xl font-bold text-text-main">{user?.name}</h2>
            <span className={getTierBadge(user?.capabilityTier)}>
              <Award className="w-3 h-3 inline mr-1" />
              {(user?.capabilityTier || 'beginner').toUpperCase()} TIER
            </span>
            <StatusBadge status={user?.accountStatus} />
          </div>
          <div className="flex flex-wrap gap-4 mt-2 text-xs text-text-secondary">
            <span className="flex items-center gap-1.5"><Mail className="w-3.5 h-3.5" /> {user?.email}</span>
            <span className="flex items-center gap-1.5"><Building2 className="w-3.5 h-3.5" /> {user?.department}</span>
            <span className="flex items-center gap-1.5"><GraduationCap className="w-3.5 h-3.5" /> {user?.academicYear} • ID: {user?.studentId}</span>
          </div>
        </div>
      </div>

      {/* Edit Form */}
      <form onSubmit={handleSave} className="card space-y-5">
        <h3 className="section-title">Permitted Profile Details</h3>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="label">Full Name</label>
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="input-field"
              required
            />
          </div>
          <div>
            <label className="label">Phone Number</label>
            <input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="+91 98765 43210"
              className="input-field"
            />
          </div>
        </div>

        <div>
          <label className="label">Bio / Professional Summary</label>
          <textarea
            value={form.bio}
            onChange={(e) => setForm({ ...form, bio: e.target.value })}
            placeholder="Tell coordinators and clients about your strengths and interests..."
            className="input-field min-h-24 resize-none"
            maxLength={500}
          />
          <p className="text-xs text-text-secondary/60 mt-1">{form.bio.length}/500 characters</p>
        </div>

        <div>
          <label className="label">Skills</label>
          <div className="flex gap-2 mb-3">
            <input
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addSkill(skillInput);
                }
              }}
              placeholder="Add a skill and press Enter"
              list="profile-skills-list"
              className="input-field flex-1"
            />
            <button type="button" onClick={() => addSkill(skillInput)} className="btn-secondary px-3">
              <Plus className="w-4 h-4" />
            </button>
            <datalist id="profile-skills-list">
              {SKILLS_LIST.map((s) => <option key={s} value={s} />)}
            </datalist>
          </div>
          <div className="flex flex-wrap gap-2">
            {form.skills.map((s) => (
              <span key={s} className="badge-accent flex items-center gap-1.5 py-1 px-3">
                {s}
                <button type="button" onClick={() => removeSkill(s)} className="hover:text-danger">
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
            {form.skills.length === 0 && (
              <p className="text-xs text-text-secondary">No skills added yet.</p>
            )}
          </div>
        </div>

        <div className="pt-2 flex justify-between items-center border-t border-border">
          <span className="text-xs text-text-secondary">Member since {formatDate(user?.createdAt)}</span>
          <button type="submit" disabled={saving} className="btn-primary">
            <Save className="w-4 h-4" /> {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
}
