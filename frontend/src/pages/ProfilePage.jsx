import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../api/services';
import { getApiError } from '../utils/helpers';
import toast from 'react-hot-toast';
import { RiUserLine, RiLockLine, RiSaveLine } from 'react-icons/ri';
import styles from './ProfilePage.module.css';

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const [profileForm, setProfileForm] = useState({ name: user?.name || '', avatar: user?.avatar || '' });
  const [passForm, setPassForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [loading, setLoading] = useState(false);
  const [passLoading, setPassLoading] = useState(false);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await authAPI.updateMe(profileForm);
      updateUser(res.data.user);
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (passForm.newPassword !== passForm.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    if (passForm.newPassword.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    setPassLoading(true);
    try {
      await authAPI.changePassword({
        currentPassword: passForm.currentPassword,
        newPassword: passForm.newPassword,
      });
      toast.success('Password changed!');
      setPassForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setPassLoading(false);
    }
  };

  return (
    <div className="fade-in">
      <h1 style={{ fontSize: '1.8rem', fontWeight: 700, marginBottom: 8 }}>Profile</h1>
      <p style={{ color: 'var(--text-muted)', marginBottom: 28, fontSize: '0.9rem' }}>
        Manage your account settings
      </p>

      <div className={styles.grid}>
        {/* Profile info */}
        <div className="card">
          <div className={styles.sectionHead}>
            <RiUserLine size={18} color="var(--accent)" />
            <h2 className={styles.sectionTitle}>Personal Info</h2>
          </div>

          <div className={styles.avatarPreview}>
            <img
              src={profileForm.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${profileForm.name}`}
              alt="Avatar"
              className="avatar"
              width={72} height={72}
            />
            <div>
              <p className={styles.previewName}>{profileForm.name || 'Your Name'}</p>
              <p className={styles.previewEmail}>{user?.email}</p>
            </div>
          </div>

          <form onSubmit={handleProfileSave}>
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input
                className="input"
                value={profileForm.name}
                onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Avatar URL</label>
              <input
                className="input"
                type="url"
                placeholder="https://..."
                value={profileForm.avatar}
                onChange={(e) => setProfileForm({ ...profileForm, avatar: e.target.value })}
              />
            </div>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? <span className="spinner" /> : <><RiSaveLine size={15} /> Save Changes</>}
            </button>
          </form>
        </div>

        {/* Password */}
        <div className="card">
          <div className={styles.sectionHead}>
            <RiLockLine size={18} color="var(--accent)" />
            <h2 className={styles.sectionTitle}>Change Password</h2>
          </div>

          <form onSubmit={handlePasswordChange}>
            <div className="form-group">
              <label className="form-label">Current Password</label>
              <input
                type="password"
                className="input"
                value={passForm.currentPassword}
                onChange={(e) => setPassForm({ ...passForm, currentPassword: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">New Password</label>
              <input
                type="password"
                className="input"
                value={passForm.newPassword}
                onChange={(e) => setPassForm({ ...passForm, newPassword: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Confirm New Password</label>
              <input
                type="password"
                className="input"
                value={passForm.confirmPassword}
                onChange={(e) => setPassForm({ ...passForm, confirmPassword: e.target.value })}
                required
              />
            </div>
            <button type="submit" className="btn btn-primary" disabled={passLoading}>
              {passLoading ? <span className="spinner" /> : <><RiLockLine size={15} /> Update Password</>}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
