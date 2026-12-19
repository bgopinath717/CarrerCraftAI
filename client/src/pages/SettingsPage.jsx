import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Shield, Save, LogOut, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useProfile } from '../context/ProfileContext';
import Button from '../components/common/Button';
import { Card } from '../components/common/Card';
import { useToast } from '../components/common/Toast';
import { apiService } from '../services/api';
import { storageService } from '../services/storageService';

export const SettingsPage = () => {
  const { user, logout, updateAuthUser } = useAuth();
  const { clearLocalProfile } = useProfile();

  const [settings, setSettings] = useState(() => storageService.getSettings());
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { addToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setEmail(user.email || '');
    }
  }, [user]);

  useEffect(() => {
    let mounted = true;
    apiService.getSettings().then((res) => {
      if (mounted && res?.settings) {
        setSettings((prev) => ({ ...prev, ...res.settings }));
      }
      if (mounted && res?.user) {
        setName(res.user.name || '');
        setEmail(res.user.email || '');
      }
    }).catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);

  const needsPasswordCheck =
    Boolean(newPassword.trim()) ||
    (email.trim().toLowerCase() !== (user?.email || '').toLowerCase());

  const handleSaveSettings = async () => {
    if (!name.trim() || name.trim().length < 2) {
      addToast('Full name must be at least 2 characters', 'warning');
      return;
    }
    if (newPassword && newPassword.length < 6) {
      addToast('New password must be at least 6 characters', 'warning');
      return;
    }
    if (needsPasswordCheck && !currentPassword) {
      addToast('Enter your current password to change email or password', 'warning');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        ...settings,
        profileVisibility: settings.publicPortfolio ? 'public' : 'private',
        name: name.trim(),
        email: email.trim(),
        ...(newPassword ? { password: newPassword } : {}),
        ...(needsPasswordCheck ? { currentPassword } : {}),
      };

      const res = await apiService.updateSettings(payload);
      if (res?.success) {
        if (res.user) updateAuthUser(res.user);
        setCurrentPassword('');
        setNewPassword('');
        addToast('Preferences saved', 'success');
      } else {
        addToast(res?.message || 'Failed to update settings', 'danger');
      }
    } catch (e) {
      addToast(e.message || 'Error updating settings', 'danger');
    } finally {
      setLoading(false);
    }
  };

  const handleClearWorkspaceData = () => {
    if (window.confirm('Clear locally cached draft state on this device? Your saved MongoDB data will not be deleted.')) {
      clearLocalProfile();
      addToast('Local draft cache cleared', 'info');
    }
  };

  const handleLogout = async () => {
    await logout();
    addToast('Signed out', 'info');
    navigate('/');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '800px' }}>
      <div style={{ paddingBottom: '20px', borderBottom: '1px solid var(--border-color)' }}>
        <h1 style={{ fontSize: '28px', fontWeight: 500, color: 'var(--text-primary)', marginBottom: '6px' }}>
          Account Settings
        </h1>
        <p style={{ fontSize: '14px', color: 'var(--text-secondary)', margin: 0 }}>
          Manage your account details, password, and portfolio visibility
        </p>
      </div>

      {/* Account Profile Card */}
      <Card style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '12px' }}>
          <User size={18} strokeWidth={1.5} color="var(--text-secondary)" />
          <h2 style={{ fontSize: '16px', fontWeight: 500, margin: 0 }}>Account details</h2>
        </div>

        <div className="grid-2" style={{ gap: '16px' }}>
          <div>
            <label className="input-label">Full name</label>
            <input
              type="text"
              className="input-field"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your full name"
            />
          </div>
          <div>
            <label className="input-label">Email address</label>
            <input
              type="email"
              className="input-field"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
            />
          </div>
        </div>

        <div className="grid-2" style={{ gap: '16px' }}>
          <div>
            <label className="input-label">New password</label>
            <input
              type="password"
              className="input-field"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Leave blank to keep current"
              autoComplete="new-password"
            />
          </div>
          <div>
            <label className="input-label">Current password {needsPasswordCheck ? '(required)' : ''}</label>
            <input
              type="password"
              className="input-field"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Required for email or password change"
              autoComplete="current-password"
            />
          </div>
        </div>
      </Card>

      {/* Preferences Card */}
      <Card style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '12px' }}>
          <Shield size={18} strokeWidth={1.5} color="var(--text-secondary)" />
          <h2 style={{ fontSize: '16px', fontWeight: 500, margin: 0 }}>Privacy and notifications</h2>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '16px', padding: '4px 0' }}>
          <div>
            <div style={{ fontWeight: 500, fontSize: '14px', color: 'var(--text-primary)' }}>Email notifications</div>
            <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
              Receive updates about ATS scans and recommendations
            </div>
          </div>
          <input
            type="checkbox"
            checked={Boolean(settings.emailNotifications)}
            onChange={(e) => setSettings({ ...settings, emailNotifications: e.target.checked })}
            style={{ width: '16px', height: '16px', cursor: 'pointer', accentColor: 'var(--color-primary)' }}
          />
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '16px', padding: '4px 0' }}>
          <div>
            <div style={{ fontWeight: 500, fontSize: '14px', color: 'var(--text-primary)' }}>Public portfolio visibility</div>
            <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
              Allow recruiters to view your published portfolio URL
            </div>
          </div>
          <input
            type="checkbox"
            checked={Boolean(settings.publicPortfolio)}
            onChange={(e) => setSettings({ ...settings, publicPortfolio: e.target.checked })}
            style={{ width: '16px', height: '16px', cursor: 'pointer', accentColor: 'var(--color-primary)' }}
          />
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '8px' }}>
          <Button variant="primary" icon={Save} loading={loading} onClick={handleSaveSettings}>
            Save preferences
          </Button>
        </div>
      </Card>

      {/* Session & Account Management */}
      <Card style={{ padding: '24px', border: '1px solid rgba(185, 28, 28, 0.2)', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <h3 style={{ fontSize: '16px', fontWeight: 500, color: 'var(--color-danger)', margin: 0 }}>Session and local cache</h3>

        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '16px' }}>
          <div>
            <div style={{ fontWeight: 500, fontSize: '14px', color: 'var(--text-primary)' }}>Clear local drafts</div>
            <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
              Clears local browser draft cache without deleting MongoDB records
            </div>
          </div>
          <Button variant="secondary" size="sm" icon={Trash2} onClick={handleClearWorkspaceData}>
            Clear drafts
          </Button>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '16px', borderTop: '1px solid var(--border-subtle)', paddingTop: '16px' }}>
          <div>
            <div style={{ fontWeight: 500, fontSize: '14px', color: 'var(--text-primary)' }}>Account session</div>
            <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
              Sign out on this device
            </div>
          </div>
          <Button variant="danger" size="sm" icon={LogOut} onClick={handleLogout}>
            Log out
          </Button>
        </div>
      </Card>
    </div>
  );
};

export default SettingsPage;
