import API_BASE_URL from '../../apiConfig';
import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { isStrongPassword, isValidGmail, isValidName, isValidOtp } from '../../utils/validation';

function AdminRegister() {
  const [name, setName] = useState('Platform Admin');
  const [authorizedAdminEmail, setAuthorizedAdminEmail] = useState('');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [password, setPassword] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    fetch(`${API_BASE_URL}/api/admin/setup-status`, { credentials: 'include' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data?.adminEmail) return;
        setAuthorizedAdminEmail(data.adminEmail);
        setEmail(data.adminEmail);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const handleSendOtp = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/request-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          purpose: 'setup',
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        toast.error(data.error || 'Failed to send OTP.');
        return;
      }
      setOtpSent(true);
      toast.success(data.message || `OTP sent to ${email}`);
    } catch (err) {
      toast.error(err.message || 'Failed to send OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isValidName(name)) {
      toast.error('Admin Name must be 2 to 60 letters and spaces only.');
      return;
    }
    if (!isValidGmail(email)) {
      toast.error('Please enter a valid @gmail.com address.');
      return;
    }
    if (!isValidOtp(otp)) {
      toast.error('Please enter a valid 6-digit OTP.');
      return;
    }
    if (!isStrongPassword(password)) {
      toast.error('Password must be 8-128 chars with uppercase, lowercase, number, and special character (@$!%*?&).');
      return;
    }
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/verify-otp-set-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          name,
          email: email.trim().toLowerCase(),
          otp: otp.trim(),
          password,
          purpose: 'setup',
        }),
      });
      const data = await response.json();
      if (response.ok) {
        toast.success(data.message || 'Admin Setup successful! Please log in.');
        navigate('/login-as-admin');
      } else {
        toast.error(data.error || 'Setup failed!');
      }
    } catch (err) {
      toast.error(err.message || 'An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mt-5 mb-5">
      <div className="row justify-content-center">
        <div className="col-md-6 col-sm-8 col-12">
          <h2 className="text-center mb-4 animated fadeIn" style={{ color: '#1b558b' }}>
            Admin First-Time Setup
          </h2>

          <p role="status" className="alert alert-info">
            Admin access is strictly restricted to <strong>{authorizedAdminEmail || 'configured Admin Email'}</strong> via Email OTP verification.
          </p>

          <form onSubmit={handleSubmit} className="card shadow-lg p-4 card-animate" style={{ borderRadius: '15px' }}>
            <div className="form-group mb-3">
              <label htmlFor="name" className="text-primary">Admin Full Name</label>
              <input
                type="text"
                className="form-control"
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            <div className="form-group mb-3">
              <label htmlFor="email" className="text-primary">Authorized Admin Email</label>
              <input
                type="email"
                className="form-control"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <button
              type="button"
              disabled={loading}
              onClick={handleSendOtp}
              className="btn w-100 btn-outline-primary mb-3"
            >
              {loading ? 'Sending OTP...' : otpSent ? 'Resend 6-Digit OTP' : 'Send 6-Digit Setup OTP'}
            </button>

            {otpSent && (
              <>
                <div className="form-group mb-3">
                  <label htmlFor="otp" className="text-primary">6-Digit OTP</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    className="form-control"
                    id="otp"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group mb-3">
                  <label htmlFor="password" className="text-primary">Set Admin Password (min 8 chars)</label>
                  <input
                    type="password"
                    className="form-control"
                    id="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
                <button
                  disabled={loading}
                  type="submit"
                  className="btn w-100 btn-primary btn-animate mb-3"
                  style={{ backgroundColor: '#1b558b' }}
                >
                  {loading ? 'Verifying...' : 'Verify OTP & Setup Admin'}
                </button>
              </>
            )}

            <div className="mt-3">
              <img
                src="/assets/medicines/admin-login-main.png"
                alt="Admin Setup"
                className="img-fluid"
                loading="lazy"
                decoding="async"
                style={{
                  borderRadius: '15px',
                  objectFit: 'cover',
                  width: '100%',
                  maxHeight: '260px',
                }}
              />
            </div>

            <div className="text-center mt-3 small">
              <Link to="/login-as-admin" className="text-decoration-none">
                Already set up? Login as Admin (or Forgot Password OTP)
              </Link>
            </div>
          </form>
        </div>
      </div>
      <ToastContainer position="top-right" autoClose={3000} />
    </div>
  );
}

export default AdminRegister;
