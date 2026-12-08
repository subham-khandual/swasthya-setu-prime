import API_BASE_URL from '../../apiConfig';
import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { Eye, EyeOff, KeyRound, Lock, LogIn, Mail, ShieldCheck, UserCheck } from 'lucide-react';
import adminLoginImg from '../../assets/admin-login-main.jpg';
import { isStrongPassword, isValidGmail, isValidName, isValidOtp } from '../../utils/validation';
import '../Screens/LiquidAuth.css';

function AdminLogin() {
  const [mode, setMode] = useState('login'); // 'login' | 'setup' | 'forgot'
  const [authorizedAdminEmail, setAuthorizedAdminEmail] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState('Platform Admin');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [isConfigured, setIsConfigured] = useState(true);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    fetch(`${API_BASE_URL}/api/admin/setup-status`, { credentials: 'include' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data) return;
        if (data.adminEmail) {
          setAuthorizedAdminEmail(data.adminEmail);
          setEmail(data.adminEmail);
        }
        setIsConfigured(Boolean(data.isConfigured));
        if (!data.isConfigured) {
          setMode('setup');
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
    setOtp('');
    setOtpSent(false);
    setPassword('');
    setConfirmPassword('');
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    if (!isValidGmail(email) || (authorizedAdminEmail && email.trim().toLowerCase() !== authorizedAdminEmail)) {
      setError(authorizedAdminEmail ? `Admin login is restricted to ${authorizedAdminEmail}` : 'Please enter a valid @gmail.com address.');
      return;
    }
    if (!password || password.length > 128) {
      setError('Please enter a valid password.');
      return;
    }
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
      });
      const data = await response.json();
      if (!response.ok) {
        const msg = data.error || 'Admin login failed!';
        setError(msg);
        toast.error(msg);
        return;
      }
      localStorage.setItem('user', JSON.stringify(data.user));
      toast.success('Admin Login successful!');
      navigate('/admin-dashboard');
    } catch (err) {
      const msg = err.message || 'Admin login failed!';
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleRequestOtp = async () => {
    setError('');
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/request-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          purpose: mode === 'forgot' ? 'forgot' : 'setup',
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        const msg = data.error || 'Failed to send OTP!';
        setError(msg);
        toast.error(msg);
        return;
      }
      setOtpSent(true);
      toast.success(data.message || `OTP sent to ${email}`);
    } catch (err) {
      const msg = err.message || 'Failed to send OTP!';
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError('');
    if (!isValidGmail(email) || (authorizedAdminEmail && email.trim().toLowerCase() !== authorizedAdminEmail)) {
      setError(authorizedAdminEmail ? `Admin access is restricted to ${authorizedAdminEmail}` : 'Please enter a valid @gmail.com address.');
      return;
    }
    if (mode === 'setup' && !isValidName(name)) {
      setError('Admin Name must be 2 to 60 letters and spaces only.');
      return;
    }
    if (!isValidOtp(otp)) {
      setError('Please enter a valid 6-digit OTP.');
      return;
    }
    if (!isStrongPassword(password)) {
      setError('Password must be 8-128 chars with uppercase, lowercase, number, and special character (@$!%*?&).');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/verify-otp-set-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          otp: otp.trim(),
          password,
          name,
          purpose: mode === 'forgot' ? 'forgot' : 'setup',
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        const msg = data.error || 'OTP verification failed!';
        setError(msg);
        toast.error(msg);
        return;
      }
      toast.success(data.message || 'Password updated! Please log in.');
      setIsConfigured(true);
      switchMode('login');
    } catch (err) {
      const msg = err.message || 'OTP verification failed!';
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const heading =
    mode === 'setup'
      ? 'Admin Setup'
      : mode === 'forgot'
        ? 'Reset Password'
        : 'Admin Login';

  return (
    <div className="liquid-auth-page">
      <div className="liquid-auth-stage">
        <span className="liquid-splash liquid-splash-left" aria-hidden="true" />
        <span className="liquid-splash liquid-splash-right" aria-hidden="true" />
        <span className="liquid-drop liquid-drop-1" aria-hidden="true" />
        <span className="liquid-drop liquid-drop-2" aria-hidden="true" />
        <span className="liquid-drop liquid-drop-3" aria-hidden="true" />
        <span className="liquid-drop liquid-drop-4" aria-hidden="true" />

        <div className="liquid-auth-card">
          <div className="liquid-auth-orb" aria-hidden="true">
            <ShieldCheck size={30} strokeWidth={2.2} />
          </div>

          <div className="liquid-auth-head">
            <h2>{heading}</h2>
            <p>Welcome Back! Authorized admin access only.</p>
          </div>

          <div className="liquid-role-tabs" role="navigation" aria-label="Login role switcher">
            <Link to="/login-as-user">User</Link>
            <Link to="/login-as-doctor">Doctor</Link>
            <Link to="/login-as-admin" className="is-active">Admin</Link>
          </div>

          {error && <div className="liquid-auth-error">{error}</div>}

          {mode === 'login' ? (
            <form onSubmit={handleLogin}>
              <div className="liquid-input-wrap">
                <Mail size={17} />
                <input
                  type="email"
                  id="email"
                  placeholder="Authorized Admin Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="liquid-input-wrap">
                <Lock size={17} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="liquid-eye-btn"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>

              <button disabled={loading} type="submit" className="liquid-btn-primary">
                <LogIn size={17} />
                <span>{loading ? 'Logging in...' : 'Login'}</span>
              </button>

              <div className="liquid-auth-links">
                <button type="button" onClick={() => switchMode('forgot')}>
                  Forgot Password? (OTP)
                </button>
                {!isConfigured && (
                  <button type="button" onClick={() => switchMode('setup')}>
                    First-Time Setup
                  </button>
                )}
              </div>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp}>
              <div className="liquid-input-wrap">
                <Mail size={17} />
                <input
                  type="email"
                  id="otp-email"
                  placeholder="Authorized Admin Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              {mode === 'setup' && (
                <div className="liquid-input-wrap">
                  <UserCheck size={17} />
                  <input
                    type="text"
                    id="admin-name"
                    placeholder="Admin Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
              )}

              <button
                type="button"
                disabled={loading}
                onClick={handleRequestOtp}
                className="liquid-btn-outline"
              >
                {loading ? 'Sending OTP...' : otpSent ? 'Resend 6-Digit OTP' : 'Send 6-Digit OTP to Email'}
              </button>

              {otpSent && (
                <>
                  <div className="liquid-input-wrap">
                    <KeyRound size={17} />
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      id="otp-code"
                      placeholder="Enter 6-digit OTP"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                      required
                    />
                  </div>
                  <div className="liquid-input-wrap">
                    <Lock size={17} />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      id="new-password"
                      placeholder="New Password (min 8 chars)"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                    <button
                      type="button"
                      className="liquid-eye-btn"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  </div>
                  <div className="liquid-input-wrap">
                    <Lock size={17} />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      id="confirm-password"
                      placeholder="Confirm Password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                    />
                  </div>
                  <button disabled={loading} type="submit" className="liquid-btn-primary">
                    <ShieldCheck size={17} />
                    <span>{loading ? 'Verifying...' : mode === 'setup' ? 'Verify OTP & Setup' : 'Verify OTP & Reset'}</span>
                  </button>
                </>
              )}

              <div className="liquid-auth-links" style={{ justifyContent: 'center' }}>
                <button type="button" onClick={() => switchMode('login')}>
                  Back to Admin Login
                </button>
              </div>
            </form>
          )}

          <div className="liquid-auth-visual">
            <img src={adminLoginImg} alt="Admin Portal" loading="lazy" decoding="async" />
          </div>

          <div className="liquid-auth-footer-note">
            <Link to="/">Back to Home</Link>
          </div>
        </div>
      </div>
      <ToastContainer position="top-right" autoClose={3000} />
    </div>
  );
}

export default AdminLogin;
