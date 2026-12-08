import API_BASE_URL from '../../apiConfig';
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { Eye, EyeOff, Lock, LogIn, Mail, Stethoscope } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import doctorLoginImg from '../../assets/doctors-banner-hero.jpg';
import { isValidGmail } from '../../utils/validation';
import '../Screens/LiquidAuth.css';

function DoctorLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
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

      const response = await fetch(`${API_BASE_URL}/api/doctor/doctor-login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
        credentials: 'include',
      });

      const data = await response.json();

      if (response.ok) {
        toast.success('Login successful!');
        localStorage.setItem('doctor', JSON.stringify(data.doctor));
        navigate('/doctor-screen');
      } else {
        const msg = data.error || 'Login failed on backend. Please try again.';
        setError(msg);
        toast.error(msg);
        await logout();
      }
    } catch (err) {
      const msg = err.message || 'An error occurred. Please try again later.';
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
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
            <Stethoscope size={30} strokeWidth={2.2} />
          </div>

          <div className="liquid-auth-head">
            <h2>Doctor Login</h2>
            <p>Welcome Back! Please login to continue.</p>
          </div>

          <div className="liquid-role-tabs" role="navigation" aria-label="Login role switcher">
            <Link to="/login-as-user">User</Link>
            <Link to="/login-as-doctor" className="is-active">Doctor</Link>
            <Link to="/login-as-admin">Admin</Link>
          </div>

          {error && <div className="liquid-auth-error">{error}</div>}

          <form onSubmit={handleLogin}>
            <div className="liquid-input-wrap">
              <Mail size={17} />
              <input
                type="email"
                id="email"
                placeholder="Doctor Email"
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
          </form>

          <div className="liquid-auth-visual">
            <img src={doctorLoginImg} alt="Verified Doctors Team" loading="lazy" decoding="async" />
          </div>

          <div className="liquid-auth-footer-note">
            Don't have a doctor account? <Link to="/register-as-doctor">Register</Link>
          </div>
        </div>
      </div>
      <ToastContainer position="top-center" autoClose={3000} />
    </div>
  );
}

export default DoctorLogin;
