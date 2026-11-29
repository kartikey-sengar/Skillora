'use client';

import { useState, useEffect } from 'react';
import { Lock, Bell, Save } from 'lucide-react';
import toast from 'react-hot-toast';

export default function StudentSettingsPage() {
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [prefs, setPrefs] = useState({
    bids: true,
    projects: true,
    earnings: true,
    opportunities: true,
    academic: true,
  });
  const [savingPass, setSavingPass] = useState(false);
  const [savingPrefs, setSavingPrefs] = useState(false);

  useEffect(() => {
    fetch('/api/profile')
      .then((r) => r.json())
      .then((d) => {
        if (d.user?.notificationPreferences) {
          setPrefs(d.user.notificationPreferences);
        }
      })
      .catch(() => {});
  }, []);

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (passwords.newPassword !== passwords.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }
    setSavingPass(true);
    try {
      const res = await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentPassword: passwords.currentPassword,
          newPassword: passwords.newPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || 'Failed to update password');
      } else {
        toast.success('Password updated successfully');
        setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
      }
    } catch {
      toast.error('Failed to update password');
    }
    setSavingPass(false);
  };

  const handleSavePrefs = async () => {
    setSavingPrefs(true);
    try {
      const res = await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notificationPreferences: prefs }),
      });
      if (res.ok) toast.success('Notification preferences saved');
      else toast.error('Failed to save preferences');
    } catch {
      toast.error('Failed to save preferences');
    }
    setSavingPrefs(false);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="font-heading text-2xl font-bold text-text-main">Settings</h1>
        <p className="text-text-secondary text-sm mt-1">Manage your security and notification preferences.</p>
      </div>

      {/* Password Change */}
      <form onSubmit={handlePasswordChange} className="card space-y-4">
        <div className="flex items-center gap-2">
          <Lock className="w-5 h-5 text-accent-primary" />
          <h2 className="section-title">Change Password</h2>
        </div>

        <div>
          <label className="label">Current Password</label>
          <input
            type="password"
            value={passwords.currentPassword}
            onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
            className="input-field"
            required
          />
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="label">New Password</label>
            <input
              type="password"
              value={passwords.newPassword}
              onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
              className="input-field"
              minLength={8}
              required
            />
          </div>
          <div>
            <label className="label">Confirm New Password</label>
            <input
              type="password"
              value={passwords.confirmPassword}
              onChange={(e) => setPasswords({ ...passwords, confirmPassword: e.target.value })}
              className="input-field"
              minLength={8}
              required
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button type="submit" disabled={savingPass} className="btn-primary">
            <Save className="w-4 h-4" /> {savingPass ? 'Updating...' : 'Update Password'}
          </button>
        </div>
      </form>

      {/* Notification Preferences */}
      <div className="card space-y-4">
        <div className="flex items-center gap-2">
          <Bell className="w-5 h-5 text-accent-primary" />
          <h2 className="section-title">Notification Preferences</h2>
        </div>

        <div className="space-y-3">
          {[
            { key: 'bids', label: 'Bid Updates', desc: 'Get notified when bids are shortlisted, accepted, or rejected' },
            { key: 'projects', label: 'Project Allocations', desc: 'Updates on allocated projects and review feedback' },
            { key: 'earnings', label: 'Earnings Verification', desc: 'Alerts when submitted earnings are verified or rejected' },
            { key: 'opportunities', label: 'New Opportunities', desc: 'Notifications when eligible projects are published' },
            { key: 'academic', label: 'Academic Safeguards', desc: 'Warnings for upcoming examinations and blackout periods' },
          ].map((item) => (
            <label key={item.key} className="flex items-center justify-between p-3 bg-bg-card-secondary rounded-xl border border-border cursor-pointer">
              <div>
                <p className="text-sm font-medium text-text-main">{item.label}</p>
                <p className="text-xs text-text-secondary">{item.desc}</p>
              </div>
              <input
                type="checkbox"
                checked={!!prefs[item.key]}
                onChange={(e) => setPrefs({ ...prefs, [item.key]: e.target.checked })}
                className="w-4 h-4 accent-[#00E59B]"
              />
            </label>
          ))}
        </div>

        <div className="flex justify-end">
          <button onClick={handleSavePrefs} disabled={savingPrefs} className="btn-primary">
            <Save className="w-4 h-4" /> {savingPrefs ? 'Saving...' : 'Save Preferences'}
          </button>
        </div>
      </div>
    </div>
  );
}
