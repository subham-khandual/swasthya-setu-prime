import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ACTION_LABEL_PATTERN =
  /\b(book|order|apply|submit|add to cart|checkout|pay|confirm|request|donate|report|schedule|upload|subscribe|save|update|delete|remove|call|video|consult|appoint|register|enroll|buy|claim|admit|discharge|send)\b/i;

const ALLOW_LABEL_PATTERN =
  /\b(view|browse|explore|search|filter|close|cancel|back|details|info|show|hide|toggle|next|prev|previous|reset|clear|menu|login|sign in)\b/i;

const GuestReadOnlyRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center vh-100">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  if (isAuthenticated) {
    return children;
  }

  const from = `${location.pathname}${location.search}${location.hash}`;

  const redirectToLogin = () => {
    navigate('/login-as-user', { state: { from } });
  };

  const handleSubmitCapture = (event) => {
    event.preventDefault();
    event.stopPropagation();
    redirectToLogin();
  };

  const handleClickCapture = (event) => {
    const button = event.target.closest('button, [role="button"], input[type="submit"]');
    if (!button) return;

    if (button.dataset.guestAllow === 'true') return;

    const label = [
      button.textContent,
      button.getAttribute('aria-label'),
      button.getAttribute('title'),
      button.value,
    ]
      .filter(Boolean)
      .join(' ')
      .trim();

    if (button.type === 'submit') {
      event.preventDefault();
      event.stopPropagation();
      redirectToLogin();
      return;
    }

    if (ACTION_LABEL_PATTERN.test(label) && !ALLOW_LABEL_PATTERN.test(label)) {
      event.preventDefault();
      event.stopPropagation();
      redirectToLogin();
    }
  };

  return (
    <div onSubmitCapture={handleSubmitCapture} onClickCapture={handleClickCapture}>
      {children}
    </div>
  );
};

export default GuestReadOnlyRoute;
