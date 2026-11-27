import React, { useState } from 'react';
import {
  AlertCircle,
  Armchair,
  Droplets,
  Eye,
  EyeOff,
  ShieldCheck,
  User,
  UserPlus,
  Wrench,
  Zap
} from 'lucide-react';
import { api } from '../api.js';

export default function WelcomeAuth({ onAuthenticated, onToast }) {
  const [portal, setPortal] = useState('customer'); // 'customer' | 'admin'
  const [customerMode, setCustomerMode] = useState('login'); // 'login' | 'register'

  // Customer Login state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Customer Register state
  const [regName, setRegName] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirm, setRegConfirm] = useState('');

  // Admin Login state
  const [adminUser, setAdminUser] = useState('');
  const [adminPass, setAdminPass] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const switchPortal = (nextPortal) => {
    setPortal(nextPortal);
    setError('');
    setShowPassword(false);
  };

  const switchCustomerMode = (nextMode) => {
    setCustomerMode(nextMode);
    setError('');
    setShowPassword(false);
  };

  const handleCustomerLogin = async (e) => {
    e.preventDefault();
    setError('');

    if (!loginEmail.trim() || !loginPassword) {
      setError('Please enter your email address and password.');
      return;
    }

    setBusy(true);
    try {
      const res = await api.customerLogin(loginEmail.trim(), loginPassword);
      onToast(`Welcome back, ${res.user.name}!`, 'success');
      onAuthenticated(res.token, res.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleCustomerRegister = async (e) => {
    e.preventDefault();
    setError('');

    const cleanPhone = regPhone.replace(/\D/g, '');
    if (regName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (cleanPhone.length !== 10) {
      setError('Please enter a valid 10-digit phone number.');
      return;
    }
    if (!regEmail.includes('@') || !regEmail.includes('.')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (regPassword.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (regPassword !== regConfirm) {
      setError('Passwords do not match.');
      return;
    }

    setBusy(true);
    try {
      const res = await api.customerRegister(
        regName.trim(),
        cleanPhone,
        regEmail.trim(),
        regPassword
      );
      onToast('Account created! Welcome to FixIt.', 'success');
      onAuthenticated(res.token, res.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setError('');

    if (!adminUser.trim() || !adminPass) {
      setError('Please enter the admin username and password.');
      return;
    }

    setBusy(true);
    try {
      const res = await api.adminLogin(adminUser.trim(), adminPass);
      onToast('Signed in to Admin Portal.', 'success');
      onAuthenticated(res.token, res.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-shell">
      <header className="auth-topbar">
        <div className="brand-lockup">
          <div className="brand-icon">
            <Wrench size={22} />
          </div>
          <div>
            <div className="brand-name">FixIt</div>
            <div className="brand-tag">Home Repair Service Management</div>
          </div>
        </div>
        <div className="badge badge-navy">Trusted Home Care • Fast Dispatch</div>
      </header>

      <main className="auth-main">
        <section className="hero-panel">
          <div className="hero-pill">
            <ShieldCheck size={16} color="var(--blue-600)" />
            Verified Technicians & Transparent Pricing
          </div>

          <h1 className="hero-title">
            Fast, reliable <span>home repairs</span> managed in one place.
          </h1>

          <p className="hero-desc">
            Diagnose common household issues, connect with skilled specialists,
            submit service requests, and track repairs from start to transparent billing.
          </p>

          <div className="service-highlights">
            <div className="highlight-card">
              <div className="highlight-icon">
                <Droplets size={22} />
              </div>
              <div>
                <div className="fw-700" style={{ color: 'var(--navy-900)' }}>
                  Plumbing Services
                </div>
                <div className="text-sm muted">
                  Leaking taps, blocked drains, and low water pressure diagnostics & repair.
                </div>
              </div>
            </div>

            <div className="highlight-card">
              <div className="highlight-icon">
                <Zap size={22} />
              </div>
              <div>
                <div className="fw-700" style={{ color: 'var(--navy-900)' }}>
                  Electrical Repairs
                </div>
                <div className="text-sm muted">
                  Safe troubleshooting for lights, ceiling fans, switches, and wiring checks.
                </div>
              </div>
            </div>

            <div className="highlight-card">
              <div className="highlight-icon">
                <Armchair size={22} />
              </div>
              <div>
                <div className="fw-700" style={{ color: 'var(--navy-900)' }}>
                  Furniture & Carpentry
                </div>
                <div className="text-sm muted">
                  Squeaky hinges, loose chairs, and misaligned drawer rails restored quickly.
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="portal-card">
          <div className="portal-switcher" role="tablist" aria-label="Login Portal">
            <button
              type="button"
              role="tab"
              aria-selected={portal === 'customer'}
              className={`portal-tab ${portal === 'customer' ? 'active' : ''}`}
              onClick={() => switchPortal('customer')}
            >
              <User size={18} />
              Customer Portal
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={portal === 'admin'}
              className={`portal-tab ${portal === 'admin' ? 'active' : ''}`}
              onClick={() => switchPortal('admin')}
            >
              <ShieldCheck size={18} />
              Admin Login
            </button>
          </div>

          <div className="portal-body">
            {portal === 'customer' ? (
              <>
                <div className="sub-tabs" role="tablist">
                  <button
                    type="button"
                    className={`sub-tab ${customerMode === 'login' ? 'active' : ''}`}
                    onClick={() => switchCustomerMode('login')}
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    className={`sub-tab ${customerMode === 'register' ? 'active' : ''}`}
                    onClick={() => switchCustomerMode('register')}
                  >
                    Create Account
                  </button>
                </div>

                {error && (
                  <div className="alert alert-error" style={{ marginBottom: 18 }}>
                    <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 1 }} />
                    <span>{error}</span>
                  </div>
                )}

                {customerMode === 'login' ? (
                  <form onSubmit={handleCustomerLogin} className="flex-col gap-4">
                    <div>
                      <h2 className="card-title" style={{ fontSize: '1.25rem' }}>
                        Customer Sign In
                      </h2>
                      <p className="card-subtitle">
                        Access your repair requests, diagnostics, and service bills.
                      </p>
                    </div>

                    <div className="field">
                      <label htmlFor="cust-login-email">Email Address</label>
                      <input
                        id="cust-login-email"
                        type="email"
                        className="input"
                        placeholder="you@example.com"
                        value={loginEmail}
                        onChange={(e) => setLoginEmail(e.target.value)}
                        autoComplete="email"
                        required
                      />
                    </div>

                    <div className="field">
                      <label htmlFor="cust-login-pass">Password</label>
                      <div style={{ position: 'relative' }}>
                        <input
                          id="cust-login-pass"
                          type={showPassword ? 'text' : 'password'}
                          className="input"
                          style={{ paddingRight: 44 }}
                          placeholder="Enter your password"
                          value={loginPassword}
                          onChange={(e) => setLoginPassword(e.target.value)}
                          autoComplete="current-password"
                          required
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((v) => !v)}
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                          style={{
                            position: 'absolute',
                            right: 10,
                            top: '50%',
                            transform: 'translateY(-50%)',
                            border: 'none',
                            background: 'transparent',
                            color: 'var(--text-muted)',
                            cursor: 'pointer'
                          }}
                        >
                          {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                      </div>
                    </div>

                    <button type="submit" className="btn btn-primary" disabled={busy}>
                      {busy && <span className="spinner spinner-sm" />}
                      Sign In to Customer Dashboard
                    </button>

                    <div className="text-sm muted" style={{ textAlign: 'center' }}>
                      New to FixIt?{' '}
                      <button
                        type="button"
                        onClick={() => switchCustomerMode('register')}
                        style={{
                          border: 'none',
                          background: 'none',
                          color: 'var(--blue-600)',
                          fontWeight: 600,
                          cursor: 'pointer',
                          padding: 0
                        }}
                      >
                        Register an account
                      </button>
                    </div>
                  </form>
                ) : (
                  <form onSubmit={handleCustomerRegister} className="flex-col gap-4">
                    <div>
                      <h2 className="card-title" style={{ fontSize: '1.25rem' }}>
                        Create Customer Account
                      </h2>
                      <p className="card-subtitle">
                        Register once to book technicians and track your home repairs.
                      </p>
                    </div>

                    <div className="form-grid">
                      <div className="field field-full">
                        <label htmlFor="reg-name">Full Name</label>
                        <input
                          id="reg-name"
                          type="text"
                          className="input"
                          placeholder="e.g., Aarav Sharma"
                          value={regName}
                          onChange={(e) => setRegName(e.target.value)}
                          required
                        />
                      </div>

                      <div className="field">
                        <label htmlFor="reg-phone">Phone Number (10 digits)</label>
                        <input
                          id="reg-phone"
                          type="tel"
                          className="input"
                          placeholder="9876543210"
                          maxLength={14}
                          value={regPhone}
                          onChange={(e) => setRegPhone(e.target.value)}
                          required
                        />
                      </div>

                      <div className="field">
                        <label htmlFor="reg-email">Email Address</label>
                        <input
                          id="reg-email"
                          type="email"
                          className="input"
                          placeholder="aarav@example.com"
                          value={regEmail}
                          onChange={(e) => setRegEmail(e.target.value)}
                          required
                        />
                      </div>

                      <div className="field">
                        <label htmlFor="reg-pass">Password</label>
                        <input
                          id="reg-pass"
                          type={showPassword ? 'text' : 'password'}
                          className="input"
                          placeholder="Min. 6 characters"
                          value={regPassword}
                          onChange={(e) => setRegPassword(e.target.value)}
                          required
                        />
                      </div>

                      <div className="field">
                        <label htmlFor="reg-confirm">Confirm Password</label>
                        <input
                          id="reg-confirm"
                          type={showPassword ? 'text' : 'password'}
                          className="input"
                          placeholder="Re-enter password"
                          value={regConfirm}
                          onChange={(e) => setRegConfirm(e.target.value)}
                          required
                        />
                      </div>
                    </div>

                    <button type="submit" className="btn btn-accent" disabled={busy}>
                      {busy ? <span className="spinner spinner-sm" /> : <UserPlus size={18} />}
                      Register & Continue
                    </button>
                  </form>
                )}
              </>
            ) : (
              <form onSubmit={handleAdminLogin} className="flex-col gap-4">
                <div>
                  <h2 className="card-title" style={{ fontSize: '1.25rem' }}>
                    Admin Portal Sign In
                  </h2>
                  <p className="card-subtitle">
                    Authorized FixIt administrators only. Manage technicians, requests, and billing.
                  </p>
                </div>

                {error && (
                  <div className="alert alert-error">
                    <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 1 }} />
                    <span>{error}</span>
                  </div>
                )}

                <div className="field">
                  <label htmlFor="admin-user">Admin Username</label>
                  <input
                    id="admin-user"
                    type="text"
                    className="input"
                    placeholder="admin"
                    value={adminUser}
                    onChange={(e) => setAdminUser(e.target.value)}
                    autoComplete="username"
                    required
                  />
                </div>

                <div className="field">
                  <label htmlFor="admin-pass">Password</label>
                  <div style={{ position: 'relative' }}>
                    <input
                      id="admin-pass"
                      type={showPassword ? 'text' : 'password'}
                      className="input"
                      style={{ paddingRight: 44 }}
                      placeholder="Enter admin password"
                      value={adminPass}
                      onChange={(e) => setAdminPass(e.target.value)}
                      autoComplete="current-password"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      style={{
                        position: 'absolute',
                        right: 10,
                        top: '50%',
                        transform: 'translateY(-50%)',
                        border: 'none',
                        background: 'transparent',
                        color: 'var(--text-muted)',
                        cursor: 'pointer'
                      }}
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                <button type="submit" className="btn btn-primary" disabled={busy}>
                  {busy && <span className="spinner spinner-sm" />}
                  Sign In to Admin Dashboard
                </button>

                <div className="alert alert-info text-xs">
                  <ShieldCheck size={16} style={{ flexShrink: 0, marginTop: 1 }} />
                  <span>
                    Default administrator credentials: username <strong>admin</strong> / password{' '}
                    <strong>admin123</strong>
                  </span>
                </div>
              </form>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
