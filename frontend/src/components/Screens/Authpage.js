import React from 'react';
import { Link } from 'react-router-dom';
import adminLoginImg from '../../assets/admin-register-hd.webp';
import userRegisterImg from '../../assets/user_register.jpg';
import doctorRegisterImg from '../../assets/doctor_register.jpg';

const registrationOptions = [
  {
    title: 'User Register',
    description: 'Create a citizen or patient account to book doctors, order medicines, and track health records.',
    image: userRegisterImg,
    alt: 'User Registration',
    registerPath: '/register-as-user',
    loginPath: '/login-as-user',
    accentBg: '#cfe3ff',
    accentColor: '#0f5ed7',
    priority: 'high',
  },
  {
    title: 'Doctor Register',
    description: 'Join Swasthya Setu as a verified healthcare provider and manage patient consultations.',
    image: doctorRegisterImg,
    alt: 'Doctor Registration',
    registerPath: '/register-as-doctor',
    loginPath: '/login-as-doctor',
    accentBg: '#c8f2df',
    accentColor: '#088565',
  },
  {
    title: 'Admin Register',
    description: 'Create an administrative account to oversee clinical operations, inventory, and users.',
    image: adminLoginImg,
    alt: 'Admin Registration',
    registerPath: '/register-as-admin',
    loginPath: '/login-as-admin',
    accentBg: '#e0d2ff',
    accentColor: '#6230e8',
  },
];

function Authpage() {
  return (
    <section
      className="min-vh-100 py-5 d-flex flex-column justify-content-center"
      style={{
        background: 'linear-gradient(180deg, #dfeeff 0%, #eff6ff 55%, #edf8f3 100%)',
        fontFamily: "'Inter', sans-serif",
      }}
    >
      <div className="container">
        <div className="text-center mb-5">
          <span
            className="d-inline-block px-3 py-1 rounded-pill mb-2 fw-bold"
            style={{ background: '#c8f2df', color: '#088565', fontSize: '12px' }}
          >
            CREATE YOUR ACCOUNT
          </span>
          <h1
            className="fw-bold mb-2"
            style={{ color: '#0c2142', fontFamily: "'Poppins', 'Inter', sans-serif" }}
          >
            Register on Swasthya Setu
          </h1>
          <p className="text-muted mb-0">
            Choose your account type to register, or sign in if you already have an account.
          </p>
        </div>

        <div className="row g-4">
          {registrationOptions.map((item) => (
            <div className="col-md-4" key={item.title}>
              <article
                className="h-100 d-flex flex-column p-3"
                style={{
                  borderRadius: '28px',
                  background: '#ffffff',
                  boxShadow:
                    '0 20px 40px rgba(13, 45, 86, 0.12), inset 0 4px 8px rgba(255, 255, 255, 0.9), inset 0 -5px 12px rgba(18, 56, 102, 0.08)',
                }}
              >
                <div
                  className="overflow-hidden mb-3"
                  style={{ borderRadius: '20px', aspectRatio: '4 / 3', background: item.accentBg }}
                >
                  <img
                    src={item.image}
                    className="w-100 h-100"
                    style={{ objectFit: 'cover', objectPosition: 'center 20%' }}
                    alt={item.alt}
                    fetchpriority={item.priority === 'high' ? 'high' : undefined}
                    loading={item.priority === 'high' ? undefined : 'lazy'}
                    decoding="async"
                  />
                </div>
                <div className="px-2 pb-2 d-flex flex-column flex-grow-1 text-center">
                  <h2
                    className="h4 fw-bold mb-2"
                    style={{ color: item.accentColor, fontFamily: "'Poppins', 'Inter', sans-serif" }}
                  >
                    {item.title}
                  </h2>
                  <p className="text-muted small mb-4 flex-grow-1">{item.description}</p>
                  <Link
                    to={item.registerPath}
                    className="btn btn-lg w-100 text-white fw-bold mb-2"
                    style={{
                      borderRadius: '16px',
                      background: item.accentColor,
                      fontFamily: "'Poppins', 'Inter', sans-serif",
                      boxShadow: '0 10px 20px rgba(13, 45, 86, 0.16)',
                    }}
                  >
                    {item.title}
                  </Link>
                  <p className="small text-muted mb-0">
                    Already registered?{' '}
                    <Link to={item.loginPath} className="fw-semibold" style={{ color: item.accentColor }}>
                      Sign in
                    </Link>
                  </p>
                </div>
              </article>
            </div>
          ))}
        </div>

        <div className="text-center mt-4">
          <p className="mb-0 text-muted">
            Already registered or have an account?{' '}
            <Link to="/login-as-user" className="fw-bold" style={{ color: '#0f5ed7' }}>
              Sign in here
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}

export default Authpage;
