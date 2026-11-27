import React, { useCallback, useEffect, useState } from 'react';
import { api, getStoredToken, setStoredToken } from './api.js';
import AdminDashboard from './components/AdminDashboard.jsx';
import CustomerDashboard from './components/CustomerDashboard.jsx';
import { ConfirmModal, LoadingState, ToastStack } from './components/UI.jsx';
import WelcomeAuth from './components/WelcomeAuth.jsx';

export default function App() {
  const [user, setUser] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [toasts, setToasts] = useState([]);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const [logoutBusy, setLogoutBusy] = useState(false);

  const pushToast = useCallback((message, type = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    const token = getStoredToken();
    if (!token) {
      setCheckingSession(false);
      return;
    }

    api
      .me()
      .then((res) => {
        setUser(res.user);
      })
      .catch(() => {
        setStoredToken('');
        setUser(null);
      })
      .finally(() => {
        setCheckingSession(false);
      });
  }, []);

  const handleAuthenticated = (token, nextUser) => {
    setStoredToken(token);
    setUser(nextUser);
  };

  const handleConfirmLogout = async () => {
    setLogoutBusy(true);
    try {
      await api.logout();
    } catch {
      // Clear local session even if server restarted
    } finally {
      setStoredToken('');
      setUser(null);
      setLogoutBusy(false);
      setLogoutModalOpen(false);
      pushToast('Signed out safely.', 'success');
    }
  };

  return (
    <>
      <ToastStack toasts={toasts} onDismiss={dismissToast} />

      {checkingSession ? (
        <div
          style={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 24
          }}
        >
          <LoadingState message="Connecting to FixIt server..." />
        </div>
      ) : !user ? (
        <WelcomeAuth onAuthenticated={handleAuthenticated} onToast={pushToast} />
      ) : user.role === 'admin' ? (
        <AdminDashboard
          user={user}
          onRequestLogout={() => setLogoutModalOpen(true)}
          onToast={pushToast}
        />
      ) : (
        <CustomerDashboard
          user={user}
          onUserUpdated={setUser}
          onRequestLogout={() => setLogoutModalOpen(true)}
          onToast={pushToast}
        />
      )}

      <ConfirmModal
        open={logoutModalOpen}
        title="Sign Out of FixIt"
        message="Are you sure you want to end your current session?"
        confirmLabel="Yes, Logout"
        confirmVariant="btn-danger"
        busy={logoutBusy}
        onConfirm={handleConfirmLogout}
        onCancel={() => setLogoutModalOpen(false)}
      />
    </>
  );
}
