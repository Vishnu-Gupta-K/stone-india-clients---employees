import { useState, useEffect } from 'react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import { FiUser, FiSave, FiLock, FiMail, FiPhone, FiCalendar, FiShield } from 'react-icons/fi';

export default function AdminProfile() {
  const { user, updateUser } = useAuth();

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({ name: '', phone: '', avatar: '' });
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [pwSaving, setPwSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/profile');
      setProfile(data.data);
      setForm({ name: data.data.name || '', phone: data.data.phone || '', avatar: data.data.avatar || '' });
    } catch {
      toast.error('Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchProfile(); }, []);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.put('/admin/profile', form);
      setProfile(data.data);
      updateUser(data.data);
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      toast.error('New passwords do not match.');
      return;
    }
    if (pwForm.newPassword.length < 6) {
      toast.error('Password must be at least 6 characters.');
      return;
    }
    setPwSaving(true);
    try {
      await api.put('/admin/profile/password', {
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword
      });
      toast.success('Password changed successfully!');
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Password change failed');
    } finally {
      setPwSaving(false);
    }
  };

  const formatDate = (d) => d ? new Date(d).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'Never';

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  const initials = (profile?.name || 'A').split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

  return (
    <div className="space-y-6 animate-fade-in max-w-3xl">
      <div>
        <h1 className="text-2xl font-black text-white flex items-center gap-2">
          <FiUser className="w-6 h-6 text-blue-400" /> My Profile
        </h1>
        <p className="text-slate-400 mt-1">Manage your admin account details and security</p>
      </div>

      {/* Profile Header Card */}
      <div className="bg-[#13161e] border border-slate-800 rounded-2xl p-6 flex items-center gap-5">
        {/* Avatar */}
        <div className="w-20 h-20 rounded-full bg-gradient-to-br from-red-500 to-red-700 flex items-center justify-center text-white text-2xl font-black shrink-0 shadow-lg shadow-red-900/40">
          {initials}
        </div>
        <div>
          <div className="text-white text-xl font-bold">{profile?.name}</div>
          <div className="text-slate-400 text-sm mt-0.5 flex items-center gap-2">
            <FiMail className="w-3.5 h-3.5" /> {profile?.email}
          </div>
          <div className="flex items-center gap-3 mt-2 flex-wrap">
            <span className="bg-red-500/20 text-red-400 text-xs font-semibold px-2.5 py-0.5 rounded-full capitalize flex items-center gap-1">
              <FiShield className="w-3 h-3" /> {profile?.role}
            </span>
            <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${profile?.isActive ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
              {profile?.isActive ? 'Active' : 'Inactive'}
            </span>
          </div>
        </div>
        <div className="ml-auto text-right hidden sm:block">
          <div className="text-slate-500 text-xs flex items-center justify-end gap-1">
            <FiCalendar className="w-3.5 h-3.5" />
            Joined {formatDate(profile?.createdAt)}
          </div>
          <div className="text-slate-500 text-xs mt-1">
            Last login: {formatDate(profile?.lastLogin)}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-slate-800/50 p-1 rounded-xl w-fit">
        {[
          { key: 'profile', label: 'Profile Details', icon: FiUser },
          { key: 'password', label: 'Change Password', icon: FiLock },
        ].map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === tab.key
                ? 'bg-[#13161e] text-white shadow'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <tab.icon className="w-4 h-4" /> {tab.label}
          </button>
        ))}
      </div>

      {/* Profile Tab */}
      {activeTab === 'profile' && (
        <form onSubmit={handleSaveProfile} className="bg-[#13161e] border border-slate-800 rounded-2xl p-6 space-y-5">
          <h3 className="text-white font-semibold">Edit Profile Details</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Full Name *</label>
              <input
                className="input"
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="label">Email Address</label>
              <input
                className="input opacity-60 cursor-not-allowed"
                value={profile?.email || ''}
                disabled
                title="Email cannot be changed here"
              />
            </div>
            <div>
              <label className="label">Phone Number</label>
              <div className="relative">
                <FiPhone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 w-4 h-4" />
                <input
                  className="input pl-11"
                  value={form.phone}
                  onChange={e => setForm({ ...form, phone: e.target.value })}
                  placeholder="+91 98765 43210"
                />
              </div>
            </div>
            <div>
              <label className="label">Role</label>
              <input className="input opacity-60 cursor-not-allowed capitalize" value={profile?.role || ''} disabled />
            </div>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button type="submit" disabled={saving}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm transition-all disabled:opacity-50">
              <FiSave className="w-4 h-4" /> {saving ? 'Saving...' : 'Save Profile'}
            </button>
          </div>
        </form>
      )}

      {/* Password Tab */}
      {activeTab === 'password' && (
        <form onSubmit={handleChangePassword} className="bg-[#13161e] border border-slate-800 rounded-2xl p-6 space-y-5">
          <h3 className="text-white font-semibold">Change Password</h3>
          <p className="text-slate-400 text-sm">Enter your current password to verify your identity, then set a new password.</p>

          <div className="space-y-4 max-w-sm">
            <div>
              <label className="label">Current Password *</label>
              <input
                type="password"
                className="input"
                value={pwForm.currentPassword}
                onChange={e => setPwForm({ ...pwForm, currentPassword: e.target.value })}
                required
                autoComplete="current-password"
              />
            </div>
            <div>
              <label className="label">New Password *</label>
              <input
                type="password"
                className="input"
                value={pwForm.newPassword}
                onChange={e => setPwForm({ ...pwForm, newPassword: e.target.value })}
                required
                minLength={6}
                autoComplete="new-password"
              />
            </div>
            <div>
              <label className="label">Confirm New Password *</label>
              <input
                type="password"
                className="input"
                value={pwForm.confirmPassword}
                onChange={e => setPwForm({ ...pwForm, confirmPassword: e.target.value })}
                required
                minLength={6}
                autoComplete="new-password"
              />
              {pwForm.confirmPassword && pwForm.newPassword !== pwForm.confirmPassword && (
                <p className="text-red-400 text-xs mt-1">Passwords do not match</p>
              )}
            </div>
          </div>

          <button type="submit" disabled={pwSaving}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-semibold text-sm transition-all disabled:opacity-50">
            <FiLock className="w-4 h-4" /> {pwSaving ? 'Changing...' : 'Change Password'}
          </button>
        </form>
      )}
    </div>
  );
}
