import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { FaGoogle } from 'react-icons/fa';
import { Eye, EyeOff, Lock, LogIn, Mail, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import API_BASE_URL from '../../apiConfig';
import userLoginImg from '../../assets/landing-care-followup.webp';
import { isValidGmail } from '../../utils/validation';
import '../Screens/LiquidAuth.css';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, googleSignIn, resetPassword, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/dashboard';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!isValidGmail(email)) {
      const msg = 'Please enter a valid @gmail.com email address.';
      setError(msg);
      toast.error(msg);
      return;
    }
    if (!password || password.length > 128) {
      const msg = 'Please enter a valid password.';
      setError(msg);
      toast.error(msg);
      return;
    }

    setLoading(true);
    try {
      await login(email, password);

      const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
      });

      if (response.ok) {
        const userRes = await fetch(`${API_BASE_URL}/api/auth/user`, {
          method: 'GET',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
        });

        if (userRes.ok) {
          const userData = await userRes.json();
          if (userData.userType === 'admin') {
            const msg = 'Access Denied: Admin accounts must use the Admin Login page.';
            setError(msg);
            toast.error(msg);
            await logout();
            return;
          }
          localStorage.setItem('user', JSON.stringify(userData));
        } else {
          toast.error('Failed to fetch user profile.');
          await logout();
          return;
        }

        toast.success('Login successful!');
        navigate(redirectTo, { replace: true });
      } else {
        const data = await response.json();
        const msg = data.error || 'Backend session sync failed!';
        setError(msg);
        toast.error(msg);
        await logout();
      }
    } catch (err) {
      const msg = err.message || 'Login failed!';
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError('');
    setLoading(true);
    try {
      const result = await googleSignIn();
      const user = result.user;
      const idToken = await user.getIdToken();

      const response = await fetch(`${API_BASE_URL}/api/auth/google-sync`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ idToken }),
      });

      if (response.ok) {
        const syncData = await response.json();

        const userRes = await fetch(`${API_BASE_URL}/api/auth/user`, {
          method: 'GET',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
        });

        if (userRes.ok) {
          const userData = await userRes.json();
          if (userData.userType === 'admin') {
            const msg = 'Access Denied: Admin accounts must use the Admin Login page.';
            setError(msg);
            toast.error(msg);
            await logout();
            return;
          }
          localStorage.setItem('user', JSON.stringify(userData));
        } else {
          toast.error('Failed to fetch user profile.');
          await logout();
          return;
        }

        if (syncData.isNewUser) {
          toast.info('Please select your role');
          navigate('/select-role');
        } else {
          toast.success('Google Login successful!');
          navigate(redirectTo, { replace: true });
        }
      } else {
        const data = await response.json();
        const msg = data.error || 'Backend session sync failed!';
        setError(msg);
        toast.error(msg);
        await logout();
      }
    } catch (err) {
      if (
        err.message &&
        (err.message.includes('storage-partitioned') ||
          err.message.includes('missing initial state') ||
          err.message.includes('popup-closed-by-user'))
      ) {
        const webViewError = 'Google Sign-In is restricted in this view. Please use Email/Password to login.';
        setError(webViewError);
        toast.error(webViewError);
      } else {
        const msg = err.message || 'Google Login failed!';
        setError(msg);
        toast.error(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!email.trim()) {
      toast.warn('Please enter your email first.');
      return;
    }
    try {
      await resetPassword(email.trim());
      toast.success('Password reset link sent to your email!');
    } catch (err) {
      toast.error(err.message || 'Failed to send reset email.');
    }
  };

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
            <User size={32} strokeWidth={2.2} />
          </div>

          <div className="liquid-auth-head">
            <h2>User Login</h2>
            <p>Welcome Back! Please login to continue.</p>
          </div>

          <div className="liquid-role-tabs" role="navigation" aria-label="Login role switcher">
            <Link to="/login-as-user" className="is-active">User</Link>
            <Link to="/login-as-doctor">Doctor</Link>
            <Link to="/login-as-admin">Admin</Link>
          </div>

          {error && <div className="liquid-auth-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="liquid-input-wrap">
              <Mail size={17} />
              <input
                type="email"
                id="email"
                placeholder="Email (@gmail.com)"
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
              <button type="button" onClick={handleForgotPassword}>
                Forgot Password?
              </button>
              <Link to="/register-as-user">Create Account</Link>
            </div>
          </form>

          <div className="liquid-divider">
            <span>Or Login With</span>
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={handleGoogleSignIn}
            className="liquid-btn-google"
          >
            <FaGoogle size={18} color="#ea4335" />
            <span>Continue with Google</span>
          </button>

          <div className="liquid-auth-visual">
            <img src={userLoginImg} alt="Swasthya Setu Patient Care" loading="lazy" decoding="async" />
          </div>

          <div className="liquid-auth-footer-note">
            <Link to="/">Back to Home</Link>
          </div>
        </div>
      </div>
      <ToastContainer position="top-center" autoClose={3000} />
    </div>
  );
}

export default Login;
