'use client';

import { useState, useEffect } from 'react';
import { Settings as SettingsIcon, Save, Shield } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AdminSettingsPage() {
  const [form, setForm] = useState({
    institutionName: 'SKILLORA Institution',
    weeklyHourLimit: 15,
    registrationRequiresApproval: true,
    capabilityTierRules: {
      beginner: { minTrainings: 0, minEarnings: 0 },
      intermediate: { minTrainings: 2, minEarnings: 5000 },
      advanced: { minTrainings: 5, minEarnings: 25000 },
      expert: { minTrainings: 10, minEarnings: 100000 },
    },
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch('/api/settings')
      .then((r) => r.json())
      .then((d) => {
        if (d.settings) {
          setForm((prev) => ({
            ...prev,
            ...d.settings,
            capabilityTierRules: {
              ...prev.capabilityTierRules,
              ...(d.settings.capabilityTierRules || {}),
            },
          }));
        }
      })
      .catch(() => {});
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          institutionName: form.institutionName,
          weeklyHourLimit: Number(form.weeklyHourLimit),
          registrationRequiresApproval: form.registrationRequiresApproval,
          capabilityTierRules: form.capabilityTierRules,
        }),
      });
      if (res.ok) toast.success('Institutional settings saved');
      else toast.error('Failed to save settings');
    } catch {
      toast.error('Failed to save settings');
    }
    setSaving(false);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="font-heading text-2xl font-bold text-text-main">Programme Settings</h1>
        <p className="text-text-secondary text-sm mt-1">
          Configure institutional parameters, weekly hour limits, and capability tier rules.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        <div className="card space-y-4">
          <div className="flex items-center gap-2">
            <SettingsIcon className="w-5 h-5 text-accent-primary" />
            <h2 className="section-title">General Configuration</h2>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Institution Name</label>
              <input
                value={form.institutionName}
                onChange={(e) => setForm({ ...form, institutionName: e.target.value })}
                className="input-field"
                required
              />
            </div>
            <div>
              <label className="label">Default Weekly Hour Limit</label>
              <input
                type="number"
                min={1}
                max={40}
                value={form.weeklyHourLimit}
                onChange={(e) => setForm({ ...form, weeklyHourLimit: e.target.value })}
                className="input-field"
                required
              />
            </div>
          </div>

          <label className="flex items-center gap-3 p-3 bg-bg-card-secondary rounded-xl border border-border cursor-pointer">
            <input
              type="checkbox"
              checked={!!form.registrationRequiresApproval}
              onChange={(e) => setForm({ ...form, registrationRequiresApproval: e.target.checked })}
              className="w-4 h-4 accent-[#00E59B]"
            />
            <div>
              <p className="text-sm font-medium text-text-main">Require Admin Approval for Student Registration</p>
              <p className="text-xs text-text-secondary">New student accounts remain pending until approved by a coordinator.</p>
            </div>
          </label>
        </div>

        <div className="card space-y-4">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-accent-primary" />
            <h2 className="section-title">Capability Tier Thresholds</h2>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            {['intermediate', 'advanced', 'expert'].map((tier) => (
              <div key={tier} className="p-4 bg-bg-card-secondary rounded-xl border border-border space-y-3">
                <p className="font-heading font-semibold text-sm capitalize text-accent-primary">{tier} Tier</p>
                <div>
                  <label className="label">Min. Trainings Completed</label>
                  <input
                    type="number"
                    min={0}
                    value={form.capabilityTierRules[tier]?.minTrainings ?? 0}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        capabilityTierRules: {
                          ...form.capabilityTierRules,
                          [tier]: {
                            ...form.capabilityTierRules[tier],
                            minTrainings: Number(e.target.value),
                          },
                        },
                      })
                    }
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label">Min. Verified Earnings (₹)</label>
                  <input
                    type="number"
                    min={0}
                    value={form.capabilityTierRules[tier]?.minEarnings ?? 0}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        capabilityTierRules: {
                          ...form.capabilityTierRules,
                          [tier]: {
                            ...form.capabilityTierRules[tier],
                            minEarnings: Number(e.target.value),
                          },
                        },
                      })
                    }
                    className="input-field"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-end">
          <button type="submit" disabled={saving} className="btn-primary">
            <Save className="w-4 h-4" /> {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </form>
    </div>
  );
}
