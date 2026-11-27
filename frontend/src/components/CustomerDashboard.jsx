import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Clock,
  FilePlus2,
  Home,
  LogOut,
  Menu,
  Phone,
  Receipt,
  Search,
  Sparkles,
  Stethoscope,
  UserCheck,
  UserCog,
  Users,
  Wrench,
  X
} from 'lucide-react';
import { api } from '../api.js';
import { CategoryIcon } from './Icons.jsx';
import {
  BillModal,
  CategoryBadge,
  DifficultyBadge,
  EmptyState,
  LoadingState,
  StatusBadge
} from './UI.jsx';

const NAV_ITEMS = [
  { id: 'home', label: 'Dashboard / Home', icon: Home },
  { id: 'services', label: 'Browse Repair Services', icon: Wrench },
  { id: 'diagnose', label: 'Diagnose a Problem', icon: Stethoscope },
  { id: 'technicians', label: 'Find Technicians', icon: Users },
  { id: 'submit', label: 'Submit Repair Request', icon: FilePlus2 },
  { id: 'requests', label: 'Track My Requests', icon: ClipboardList },
  { id: 'bills', label: 'View Bills', icon: Receipt },
  { id: 'profile', label: 'My Profile', icon: UserCog }
];

function formatLines(text) {
  return (text || '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

export default function CustomerDashboard({ user, onUserUpdated, onRequestLogout, onToast }) {
  const [section, setSection] = useState('home');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  const [categories, setCategories] = useState([]);
  const [technicians, setTechnicians] = useState([]);
  const [requests, setRequests] = useState([]);
  const [bills, setBills] = useState([]);

  // Browse Services filter
  const [serviceCatFilter, setServiceCatFilter] = useState('All');

  // Diagnose state
  const [diagCategory, setDiagCategory] = useState('Plumbing');
  const [diagProblem, setDiagProblem] = useState('Leaking Tap');
  const [diagResult, setDiagResult] = useState(null);
  const [diagBusy, setDiagBusy] = useState(false);

  // Technicians filter
  const [techSpecFilter, setTechSpecFilter] = useState('');
  const [techQuery, setTechQuery] = useState('');
  const [techLoading, setTechLoading] = useState(false);

  // Submit Request state
  const [reqCategory, setReqCategory] = useState('Plumbing');
  const [reqProblemChoice, setReqProblemChoice] = useState('Leaking Tap');
  const [reqCustomProblem, setReqCustomProblem] = useState('');
  const [reqAddress, setReqAddress] = useState('');
  const [reqDescription, setReqDescription] = useState('');
  const [reqBusy, setReqBusy] = useState(false);
  const [submittedRequest, setSubmittedRequest] = useState(null);

  // Track Requests filter
  const [statusFilter, setStatusFilter] = useState('All');

  // Bill Modal
  const [activeBill, setActiveBill] = useState(null);
  const [billBusyId, setBillBusyId] = useState('');

  // Profile state
  const [profName, setProfName] = useState(user.name || '');
  const [profPhone, setProfPhone] = useState(user.phone || '');
  const [profEmail, setProfEmail] = useState(user.email || '');
  const [profPassword, setProfPassword] = useState('');
  const [profBusy, setProfBusy] = useState(false);

  useEffect(() => {
    setProfName(user.name || '');
    setProfPhone(user.phone || '');
    setProfEmail(user.email || '');
  }, [user]);

  const loadCustomerData = async () => {
    setLoading(true);
    try {
      const [svcRes, techRes, reqRes, billRes] = await Promise.all([
        api.getServices(),
        api.getTechnicians(),
        api.getMyRequests(),
        api.getMyBills()
      ]);
      const cats = svcRes.categories || [];
      setCategories(cats);
      setTechnicians(techRes.technicians || []);
      setRequests(reqRes.requests || []);
      setBills(billRes.bills || []);

      if (cats.length && cats[0].problems?.length) {
        setDiagCategory(cats[0].name);
        setDiagProblem(cats[0].problems[0].name);
        setReqCategory(cats[0].name);
        setReqProblemChoice(cats[0].problems[0].name);
      }
    } catch (err) {
      onToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCustomerData();
  }, []);

  const refreshRequestsAndBills = async () => {
    try {
      const [reqRes, billRes] = await Promise.all([api.getMyRequests(), api.getMyBills()]);
      setRequests(reqRes.requests || []);
      setBills(billRes.bills || []);
    } catch (err) {
      onToast(err.message, 'error');
    }
  };

  const techMap = useMemo(() => {
    const map = {};
    for (const t of technicians) {
      map[t.id] = t;
    }
    return map;
  }, [technicians]);

  const problemsFor = (categoryName) => {
    const found = categories.find((c) => c.name === categoryName);
    return found?.problems || [];
  };

  const handleSelectNav = (id) => {
    setSection(id);
    setMobileNavOpen(false);
  };

  const runDiagnosis = async (category, problem) => {
    setDiagBusy(true);
    try {
      const res = await api.diagnose(category, problem);
      setDiagResult(res);
    } catch (err) {
      onToast(err.message, 'error');
    } finally {
      setDiagBusy(false);
    }
  };

  const handleDiagnoseSubmit = (e) => {
    e.preventDefault();
    runDiagnosis(diagCategory, diagProblem);
  };

  const jumpToDiagnose = (category, problem) => {
    setDiagCategory(category);
    setDiagProblem(problem);
    setSection('diagnose');
    runDiagnosis(category, problem);
  };

  const jumpToRequest = (category, problem) => {
    setReqCategory(category);
    const known = problemsFor(category).some((p) => p.name === problem);
    setReqProblemChoice(known ? problem : '__custom__');
    setReqCustomProblem(known ? '' : problem);
    setSubmittedRequest(null);
    setSection('submit');
  };

  const searchTechnicians = async (spec = techSpecFilter, query = techQuery) => {
    setTechLoading(true);
    try {
      const res = await api.getTechnicians({ specialization: spec, q: query });
      setTechnicians(res.technicians || []);
    } catch (err) {
      onToast(err.message, 'error');
    } finally {
      setTechLoading(false);
    }
  };

  const handleSubmitRequest = async (e) => {
    e.preventDefault();
    const problem =
      reqProblemChoice === '__custom__' ? reqCustomProblem.trim() : reqProblemChoice;

    if (problem.length < 3) {
      onToast('Please select or describe the repair problem.', 'error');
      return;
    }
    if (reqAddress.trim().length < 5) {
      onToast('Please enter a complete visit address.', 'error');
      return;
    }

    setReqBusy(true);
    try {
      const res = await api.submitRequest({
        category: reqCategory,
        problem,
        address: reqAddress.trim(),
        description: reqDescription.trim()
      });
      setSubmittedRequest(res.request || { requestId: res.requestId, category: reqCategory, problem });
      setReqAddress('');
      setReqDescription('');
      setReqCustomProblem('');
      onToast(`Repair request ${res.requestId} submitted!`, 'success');
      await refreshRequestsAndBills();
    } catch (err) {
      onToast(err.message, 'error');
    } finally {
      setReqBusy(false);
    }
  };

  const handleOpenBill = async (requestId) => {
    setBillBusyId(requestId);
    try {
      const res = await api.generateBill(requestId);
      setActiveBill(res.bill);
    } catch (err) {
      onToast(err.message, 'error');
    } finally {
      setBillBusyId('');
    }
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    const cleanPhone = profPhone.replace(/\D/g, '');
    if (cleanPhone.length !== 10) {
      onToast('Phone number must be exactly 10 digits.', 'error');
      return;
    }

    setProfBusy(true);
    try {
      const res = await api.updateMyProfile({
        name: profName.trim(),
        phone: cleanPhone,
        email: profEmail.trim(),
        password: profPassword
      });
      onUserUpdated(res.user);
      setProfPassword('');
      onToast('Profile updated successfully.', 'success');
      await refreshRequestsAndBills();
    } catch (err) {
      onToast(err.message, 'error');
    } finally {
      setProfBusy(false);
    }
  };

  const pendingCount = requests.filter((r) => r.status === 'Pending').length;
  const assignedCount = requests.filter((r) => r.status === 'Assigned').length;
  const completedCount = requests.filter((r) => r.status === 'Completed').length;
  const totalEstimatedSpend = bills.reduce((sum, b) => sum + Number(b.total || 0), 0);

  const filteredRequests = requests.filter((r) =>
    statusFilter === 'All' ? true : r.status === statusFilter
  );

  const currentTitle = NAV_ITEMS.find((n) => n.id === section)?.label || 'Dashboard';

  return (
    <div className="app-layout">
      <div
        className={`sidebar-backdrop ${mobileNavOpen ? 'open' : ''}`}
        onClick={() => setMobileNavOpen(false)}
      />

      <aside className={`sidebar no-print ${mobileNavOpen ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <div className="brand-lockup">
            <div className="brand-icon">
              <Wrench size={20} />
            </div>
            <div>
              <div className="brand-name">FixIt</div>
              <div className="brand-tag">Customer Portal</div>
            </div>
          </div>
          <button
            type="button"
            className="mobile-menu-btn"
            onClick={() => setMobileNavOpen(false)}
            aria-label="Close navigation"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar-nav" aria-label="Customer Navigation">
          <div className="nav-section-label">Services & Account</div>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                className={`nav-item ${section === item.id ? 'active' : ''}`}
                onClick={() => handleSelectNav(item.id)}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </button>
            );
          })}

          <div style={{ marginTop: 'auto', paddingTop: 12 }}>
            <button
              type="button"
              className="nav-item nav-item-logout"
              onClick={onRequestLogout}
            >
              <LogOut size={18} />
              <span>Logout</span>
            </button>
          </div>
        </nav>

        <div className="sidebar-footer">
          <div className="user-chip">
            <div className="user-avatar">
              {(user.name || 'C').charAt(0).toUpperCase()}
            </div>
            <div style={{ minWidth: 0 }}>
              <div
                className="fw-600 text-sm"
                style={{
                  color: '#fff',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap'
                }}
              >
                {user.name}
              </div>
              <div
                className="text-xs"
                style={{
                  color: '#94a3b8',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap'
                }}
              >
                {user.phone}
              </div>
            </div>
          </div>
        </div>
      </aside>

      <div className="workspace">
        <header className="topbar no-print">
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation"
            >
              <Menu size={20} />
            </button>
            <div>
              <h1 className="page-title">{currentTitle}</h1>
              <p className="page-subtitle">
                Welcome back, {user.name} • Manage your home repairs effortlessly
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              className="btn btn-soft btn-sm"
              onClick={() => handleSelectNav('diagnose')}
            >
              <Stethoscope size={15} />
              Diagnose
            </button>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => handleSelectNav('submit')}
            >
              <FilePlus2 size={15} />
              New Request
            </button>
          </div>
        </header>

        <main className="content">
          {loading ? (
            <LoadingState message="Loading your FixIt workspace..." />
          ) : (
            <>
              {/* 1. DASHBOARD / HOME */}
              {section === 'home' && (
                <>
                  <div
                    className="card"
                    style={{
                      background:
                        'linear-gradient(135deg, var(--navy-900) 0%, var(--navy-700) 100%)',
                      color: '#fff',
                      border: 'none'
                    }}
                  >
                    <div className="flex justify-between items-center wrap gap-4">
                      <div>
                        <div
                          className="badge"
                          style={{
                            background: 'rgba(56, 189, 248, 0.18)',
                            color: '#bae6fd',
                            marginBottom: 10
                          }}
                        >
                          <Sparkles size={14} /> FixIt Home Care
                        </div>
                        <h2 style={{ margin: '0 0 6px', fontSize: '1.5rem' }}>
                          Hello, {user.name}! How can we help today?
                        </h2>
                        <p style={{ margin: 0, color: '#cbd5e1', maxWidth: 580 }}>
                          Start with an instant self-diagnosis or book a verified technician to
                          your doorstep.
                        </p>
                      </div>
                      <div className="flex gap-2 wrap">
                        <button
                          type="button"
                          className="btn btn-accent"
                          onClick={() => handleSelectNav('submit')}
                        >
                          Submit Repair Request
                          <ArrowRight size={16} />
                        </button>
                        <button
                          type="button"
                          className="btn btn-secondary"
                          onClick={() => handleSelectNav('services')}
                        >
                          Browse Services
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="stats-grid">
                    <div
                      className="stat-card clickable"
                      onClick={() => {
                        setStatusFilter('All');
                        handleSelectNav('requests');
                      }}
                    >
                      <div className="stat-top">
                        <span>My Repair Requests</span>
                        <div className="stat-icon">
                          <ClipboardList size={18} />
                        </div>
                      </div>
                      <div className="stat-value">{requests.length}</div>
                    </div>

                    <div
                      className="stat-card clickable"
                      onClick={() => {
                        setStatusFilter('Pending');
                        handleSelectNav('requests');
                      }}
                    >
                      <div className="stat-top">
                        <span>Pending</span>
                        <div className="stat-icon">
                          <Clock size={18} />
                        </div>
                      </div>
                      <div className="stat-value">{pendingCount}</div>
                    </div>

                    <div
                      className="stat-card clickable"
                      onClick={() => {
                        setStatusFilter('Assigned');
                        handleSelectNav('requests');
                      }}
                    >
                      <div className="stat-top">
                        <span>Technician Assigned</span>
                        <div className="stat-icon">
                          <UserCheck size={18} />
                        </div>
                      </div>
                      <div className="stat-value">{assignedCount}</div>
                    </div>

                    <div
                      className="stat-card clickable"
                      onClick={() => {
                        setStatusFilter('Completed');
                        handleSelectNav('requests');
                      }}
                    >
                      <div className="stat-top">
                        <span>Completed</span>
                        <div className="stat-icon">
                          <CheckCircle2 size={18} />
                        </div>
                      </div>
                      <div className="stat-value">{completedCount}</div>
                    </div>

                    <div
                      className="stat-card clickable"
                      onClick={() => handleSelectNav('bills')}
                    >
                      <div className="stat-top">
                        <span>Billed Total</span>
                        <div className="stat-icon">
                          <Receipt size={18} />
                        </div>
                      </div>
                      <div className="stat-value">Rs. {totalEstimatedSpend}</div>
                    </div>
                  </div>

                  <div className="card">
                    <div className="card-header">
                      <div>
                        <h3 className="card-title">Recent Repair Requests</h3>
                        <p className="card-subtitle">Your latest bookings and their live status</p>
                      </div>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => handleSelectNav('requests')}
                      >
                        View All
                      </button>
                    </div>

                    {requests.length === 0 ? (
                      <EmptyState
                        icon={<ClipboardList size={24} />}
                        title="No repair requests yet"
                        description="Need help with a leaking tap, faulty switch, or loose chair? Submit your first repair request in seconds."
                        action={
                          <button
                            type="button"
                            className="btn btn-primary"
                            onClick={() => handleSelectNav('submit')}
                          >
                            Submit First Request
                          </button>
                        }
                      />
                    ) : (
                      <div className="table-wrap">
                        <table>
                          <thead>
                            <tr>
                              <th>Request ID</th>
                              <th>Category</th>
                              <th>Problem</th>
                              <th>Status</th>
                              <th>Technician</th>
                              <th>Action</th>
                            </tr>
                          </thead>
                          <tbody>
                            {requests.slice(0, 5).map((r) => (
                              <tr key={r.requestId}>
                                <td className="fw-700">{r.requestId}</td>
                                <td>
                                  <CategoryBadge category={r.category} />
                                </td>
                                <td>{r.problem}</td>
                                <td>
                                  <StatusBadge status={r.status} />
                                </td>
                                <td className="text-sm">
                                  {r.technicianId && r.technicianId !== 'Not Assigned'
                                    ? techMap[r.technicianId]?.name || r.technicianId
                                    : 'Pending Assignment'}
                                </td>
                                <td>
                                  <button
                                    type="button"
                                    className="btn btn-soft btn-sm"
                                    onClick={() => handleOpenBill(r.requestId)}
                                    disabled={billBusyId === r.requestId}
                                  >
                                    View Bill
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </>
              )}

              {/* 2. BROWSE REPAIR SERVICES */}
              {section === 'services' && (
                <>
                  <div className="card">
                    <div className="flex justify-between items-center wrap gap-3">
                      <div>
                        <h2 className="card-title">Available Home Repair Services</h2>
                        <p className="card-subtitle">
                          Choose a service to inspect a step-by-step diagnosis or request a technician.
                        </p>
                      </div>
                      <div className="pill-row">
                        {['All', ...categories.map((c) => c.name)].map((cat) => (
                          <button
                            key={cat}
                            type="button"
                            className={`pill-btn ${serviceCatFilter === cat ? 'active' : ''}`}
                            onClick={() => setServiceCatFilter(cat)}
                          >
                            {cat}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {categories
                    .filter((c) => serviceCatFilter === 'All' || c.name === serviceCatFilter)
                    .map((cat) => (
                      <section key={cat.name} className="flex-col gap-3">
                        <div className="flex items-center gap-2">
                          <div className="stat-icon">
                            <CategoryIcon category={cat.name} size={20} />
                          </div>
                          <h3 style={{ margin: 0, color: 'var(--navy-900)' }}>
                            {cat.name} Repairs
                          </h3>
                        </div>

                        <div className="cards-grid">
                          {(cat.problems || []).map((prob) => (
                            <div key={prob.name} className="card flex-col justify-between gap-4">
                              <div>
                                <div className="flex justify-between items-center gap-2">
                                  <DifficultyBadge difficulty={prob.difficulty} />
                                  <span className="text-xs muted fw-600">
                                    ~{prob.estimatedTime} mins
                                  </span>
                                </div>
                                <h4
                                  style={{
                                    margin: '12px 0 6px',
                                    fontSize: '1.08rem',
                                    color: 'var(--navy-900)'
                                  }}
                                >
                                  {prob.name}
                                </h4>
                                <div className="text-sm muted">
                                  Labour: Rs. {prob.labourCost} • Materials: Rs. {prob.materialCost}
                                </div>
                                <div
                                  className="fw-700 text-sm"
                                  style={{ color: 'var(--blue-600)', marginTop: 4 }}
                                >
                                  Estimated Total: Rs. {prob.estimatedCost}
                                </div>
                              </div>

                              <div className="flex gap-2">
                                <button
                                  type="button"
                                  className="btn btn-soft btn-sm"
                                  style={{ flex: 1 }}
                                  onClick={() => jumpToDiagnose(cat.name, prob.name)}
                                >
                                  <Stethoscope size={15} />
                                  Diagnose
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-primary btn-sm"
                                  style={{ flex: 1 }}
                                  onClick={() => jumpToRequest(cat.name, prob.name)}
                                >
                                  Book Service
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </section>
                    ))}
                </>
              )}

              {/* 3. DIAGNOSE A PROBLEM */}
              {section === 'diagnose' && (
                <>
                  <div className="card">
                    <div className="card-header">
                      <div>
                        <h2 className="card-title">Repair Problem Diagnosis</h2>
                        <p className="card-subtitle">
                          Powered by our C++ Repair engine — get likely causes, required tools, and
                          step-by-step instructions.
                        </p>
                      </div>
                    </div>

                    <form onSubmit={handleDiagnoseSubmit} className="form-grid">
                      <div className="field">
                        <label htmlFor="diag-cat">Repair Category</label>
                        <select
                          id="diag-cat"
                          className="select"
                          value={diagCategory}
                          onChange={(e) => {
                            const nextCat = e.target.value;
                            setDiagCategory(nextCat);
                            const list = problemsFor(nextCat);
                            setDiagProblem(list[0]?.name || '');
                          }}
                        >
                          {categories.map((cat) => (
                            <option key={cat.name} value={cat.name}>
                              {cat.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="field">
                        <label htmlFor="diag-prob">Problem</label>
                        <select
                          id="diag-prob"
                          className="select"
                          value={diagProblem}
                          onChange={(e) => setDiagProblem(e.target.value)}
                        >
                          {problemsFor(diagCategory).map((p) => (
                            <option key={p.name} value={p.name}>
                              {p.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="field field-full">
                        <button type="submit" className="btn btn-primary" disabled={diagBusy}>
                          {diagBusy ? (
                            <span className="spinner spinner-sm" />
                          ) : (
                            <Stethoscope size={18} />
                          )}
                          Run Diagnosis
                        </button>
                      </div>
                    </form>
                  </div>

                  {diagResult && (
                    <div className="flex-col gap-4">
                      <div className="diag-banner">
                        <div>
                          <div className="flex items-center gap-2" style={{ marginBottom: 6 }}>
                            <CategoryIcon category={diagResult.category} size={18} />
                            <span className="text-sm" style={{ color: '#bae6fd' }}>
                              {diagResult.category} • {diagResult.difficulty} • ~
                              {diagResult.estimatedTime} minutes
                            </span>
                          </div>
                          <h3 style={{ margin: 0, fontSize: '1.35rem' }}>{diagResult.problem}</h3>
                        </div>

                        <button
                          type="button"
                          className="btn btn-accent"
                          onClick={() => jumpToRequest(diagResult.category, diagResult.problem)}
                        >
                          Request a Technician
                          <ArrowRight size={16} />
                        </button>
                      </div>

                      <div className="diag-columns">
                        <div className="card">
                          <h4 className="card-title" style={{ marginBottom: 10 }}>
                            Diagnosis
                          </h4>
                          <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
                            {diagResult.diagnosis}
                          </p>
                        </div>

                        <div className="card">
                          <h4 className="card-title" style={{ marginBottom: 10 }}>
                            Required Tools
                          </h4>
                          <ul className="list-clean">
                            {formatLines(diagResult.tools).map((line, i) => (
                              <li key={i}>{line.replace(/^-\s*/, '')}</li>
                            ))}
                          </ul>
                        </div>

                        <div className="card">
                          <h4 className="card-title" style={{ marginBottom: 10 }}>
                            Suggested Steps
                          </h4>
                          <ol className="list-clean">
                            {formatLines(diagResult.steps).map((line, i) => (
                              <li key={i}>{line.replace(/^\d+\.\s*/, '')}</li>
                            ))}
                          </ol>
                        </div>
                      </div>
                    </div>
                  )}
                </>
              )}

              {/* 4. FIND TECHNICIANS */}
              {section === 'technicians' && (
                <>
                  <div className="card">
                    <div className="card-header">
                      <div>
                        <h2 className="card-title">Find Qualified Technicians</h2>
                        <p className="card-subtitle">
                          Browse verified specialists by repair category or keyword.
                        </p>
                      </div>
                    </div>

                    <div className="flex justify-between items-center wrap gap-3">
                      <div className="pill-row">
                        {['', 'Plumbing', 'Electrical', 'Furniture'].map((spec) => (
                          <button
                            key={spec || 'All'}
                            type="button"
                            className={`pill-btn ${techSpecFilter === spec ? 'active' : ''}`}
                            onClick={() => {
                              setTechSpecFilter(spec);
                              searchTechnicians(spec, techQuery);
                            }}
                          >
                            {spec || 'All Categories'}
                          </button>
                        ))}
                      </div>

                      <form
                        className="flex gap-2"
                        onSubmit={(e) => {
                          e.preventDefault();
                          searchTechnicians(techSpecFilter, techQuery);
                        }}
                      >
                        <input
                          type="text"
                          className="input"
                          style={{ minWidth: 220 }}
                          placeholder="Search name, ID, or phone..."
                          value={techQuery}
                          onChange={(e) => setTechQuery(e.target.value)}
                        />
                        <button type="submit" className="btn btn-primary">
                          <Search size={16} />
                          Search
                        </button>
                      </form>
                    </div>
                  </div>

                  {techLoading ? (
                    <LoadingState message="Searching technicians..." />
                  ) : technicians.length === 0 ? (
                    <EmptyState
                      icon={<Users size={24} />}
                      title="No technicians matched your filter"
                      description="Try clearing the search term or viewing all specializations."
                      action={
                        <button
                          type="button"
                          className="btn btn-secondary"
                          onClick={() => {
                            setTechSpecFilter('');
                            setTechQuery('');
                            searchTechnicians('', '');
                          }}
                        >
                          Show All Technicians
                        </button>
                      }
                    />
                  ) : (
                    <div className="cards-grid">
                      {technicians.map((tech) => (
                        <div key={tech.id} className="card flex-col justify-between gap-3">
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-center gap-3">
                              <div className="user-avatar" style={{ background: 'var(--navy-900)' }}>
                                {(tech.name || 'T').charAt(0).toUpperCase()}
                              </div>
                              <div>
                                <div className="fw-700" style={{ color: 'var(--navy-900)' }}>
                                  {tech.name}
                                </div>
                                <div className="text-xs muted">ID: {tech.id}</div>
                              </div>
                            </div>
                            <span
                              className={`badge ${
                                (tech.availability || '').toLowerCase() === 'yes' ||
                                (tech.availability || '').toLowerCase() === 'available'
                                  ? 'badge-completed'
                                  : 'badge-pending'
                              }`}
                            >
                              {tech.availability}
                            </span>
                          </div>

                          <div className="flex items-center justify-between text-sm">
                            <CategoryBadge category={tech.specialization} />
                            <span className="muted fw-600">{tech.experience} yrs exp</span>
                          </div>

                          <div className="flex items-center gap-2 text-sm muted">
                            <Phone size={15} />
                            <span>{tech.phone}</span>
                          </div>

                          <button
                            type="button"
                            className="btn btn-soft btn-sm"
                            onClick={() => {
                              const cat =
                                categories.find(
                                  (c) =>
                                    c.name.toLowerCase() ===
                                    (tech.specialization || '').toLowerCase()
                                )?.name || 'Plumbing';
                              const firstProb = problemsFor(cat)[0]?.name || '';
                              jumpToRequest(cat, firstProb);
                            }}
                          >
                            Request Service in {tech.specialization}
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}

              {/* 5. SUBMIT REPAIR REQUEST */}
              {section === 'submit' && (
                <div className="card" style={{ maxWidth: 760 }}>
                  <div className="card-header">
                    <div>
                      <h2 className="card-title">Submit a Home Repair Request</h2>
                      <p className="card-subtitle">
                        Requests are automatically linked to your verified customer account.
                      </p>
                    </div>
                  </div>

                  {submittedRequest && (
                    <div className="alert alert-success" style={{ marginBottom: 20 }}>
                      <CheckCircle2 size={20} style={{ flexShrink: 0, marginTop: 2 }} />
                      <div style={{ flex: 1 }}>
                        <div className="fw-700">
                          Request Submitted — {submittedRequest.requestId}
                        </div>
                        <div className="text-sm">
                          {submittedRequest.category} • {submittedRequest.problem}. Our team will
                          assign a technician shortly.
                        </div>
                      </div>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => handleSelectNav('requests')}
                      >
                        Track Request
                      </button>
                    </div>
                  )}

                  <form onSubmit={handleSubmitRequest} className="form-grid">
                    <div className="field">
                      <label>Customer Name</label>
                      <input type="text" className="input" value={user.name} disabled />
                    </div>

                    <div className="field">
                      <label>Registered Phone</label>
                      <input type="text" className="input" value={user.phone} disabled />
                    </div>

                    <div className="field">
                      <label htmlFor="req-cat">Repair Category</label>
                      <select
                        id="req-cat"
                        className="select"
                        value={reqCategory}
                        onChange={(e) => {
                          const nextCat = e.target.value;
                          setReqCategory(nextCat);
                          const list = problemsFor(nextCat);
                          setReqProblemChoice(list[0]?.name || '__custom__');
                        }}
                      >
                        {categories.map((c) => (
                          <option key={c.name} value={c.name}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="field">
                      <label htmlFor="req-prob">Problem</label>
                      <select
                        id="req-prob"
                        className="select"
                        value={reqProblemChoice}
                        onChange={(e) => setReqProblemChoice(e.target.value)}
                      >
                        {problemsFor(reqCategory).map((p) => (
                          <option key={p.name} value={p.name}>
                            {p.name} (Est. Rs. {p.estimatedCost})
                          </option>
                        ))}
                        <option value="__custom__">Other / Custom Problem</option>
                      </select>
                    </div>

                    {reqProblemChoice === '__custom__' && (
                      <div className="field field-full">
                        <label htmlFor="req-custom-prob">Describe the Problem Title</label>
                        <input
                          id="req-custom-prob"
                          type="text"
                          className="input"
                          placeholder="e.g., Kitchen sink pipe dripping"
                          value={reqCustomProblem}
                          onChange={(e) => setReqCustomProblem(e.target.value)}
                          required
                        />
                      </div>
                    )}

                    <div className="field field-full">
                      <label htmlFor="req-addr">Visit Address</label>
                      <input
                        id="req-addr"
                        type="text"
                        className="input"
                        placeholder="House/Flat No., Street, Landmark, City"
                        value={reqAddress}
                        onChange={(e) => setReqAddress(e.target.value)}
                        required
                      />
                    </div>

                    <div className="field field-full">
                      <label htmlFor="req-desc">Additional Details (Optional)</label>
                      <textarea
                        id="req-desc"
                        className="textarea"
                        placeholder="Share preferred visit time, severity, or helpful notes for the technician..."
                        value={reqDescription}
                        onChange={(e) => setReqDescription(e.target.value)}
                      />
                    </div>

                    <div className="field field-full">
                      <button type="submit" className="btn btn-primary" disabled={reqBusy}>
                        {reqBusy ? <span className="spinner spinner-sm" /> : <FilePlus2 size={18} />}
                        Submit Repair Request
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* 6. TRACK MY REQUESTS */}
              {section === 'requests' && (
                <>
                  <div className="card">
                    <div className="flex justify-between items-center wrap gap-3">
                      <div>
                        <h2 className="card-title">My Repair Requests</h2>
                        <p className="card-subtitle">
                          Track real-time status updates and assigned technician details.
                        </p>
                      </div>
                      <div className="pill-row">
                        {['All', 'Pending', 'Assigned', 'Completed'].map((st) => (
                          <button
                            key={st}
                            type="button"
                            className={`pill-btn ${statusFilter === st ? 'active' : ''}`}
                            onClick={() => setStatusFilter(st)}
                          >
                            {st}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {filteredRequests.length === 0 ? (
                    <EmptyState
                      icon={<Activity size={24} />}
                      title="No requests match this filter"
                      description="Submit a new repair request or switch to All to view your service history."
                      action={
                        <button
                          type="button"
                          className="btn btn-primary"
                          onClick={() => handleSelectNav('submit')}
                        >
                          Submit Repair Request
                        </button>
                      }
                    />
                  ) : (
                    <div className="cards-grid">
                      {filteredRequests.map((req) => {
                        const tech =
                          req.technicianId && req.technicianId !== 'Not Assigned'
                            ? techMap[req.technicianId]
                            : null;
                        const isAssigned =
                          req.status === 'Assigned' || req.status === 'Completed';
                        const isCompleted = req.status === 'Completed';

                        return (
                          <div key={req.requestId} className="card flex-col justify-between gap-3">
                            <div>
                              <div className="flex justify-between items-center gap-2">
                                <span className="fw-700" style={{ color: 'var(--navy-900)' }}>
                                  {req.requestId}
                                </span>
                                <StatusBadge status={req.status} />
                              </div>

                              <h3 style={{ margin: '10px 0 6px', color: 'var(--navy-900)' }}>
                                {req.problem}
                              </h3>
                              <CategoryBadge category={req.category} />

                              <div className="text-sm muted" style={{ marginTop: 10 }}>
                                <strong>Address:</strong> {req.address}
                              </div>
                              {req.description && (
                                <div className="text-sm muted" style={{ marginTop: 4 }}>
                                  <strong>Notes:</strong> {req.description}
                                </div>
                              )}

                              <div
                                style={{
                                  marginTop: 12,
                                  padding: '10px 12px',
                                  borderRadius: 10,
                                  background: 'var(--surface-alt)',
                                  fontSize: '0.85rem'
                                }}
                              >
                                <div className="fw-600" style={{ color: 'var(--navy-900)' }}>
                                  Technician:{' '}
                                  {tech
                                    ? `${tech.name} (${tech.id})`
                                    : req.technicianId !== 'Not Assigned'
                                    ? req.technicianId
                                    : 'Not Assigned Yet'}
                                </div>
                                {tech && <div className="text-xs muted">Phone: {tech.phone}</div>}
                              </div>

                              <div className="stepper">
                                <span className="step-dot done">Pending</span>
                                <span className={`step-line ${isAssigned ? 'done' : ''}`} />
                                <span className={`step-dot ${isAssigned ? 'done' : ''}`}>
                                  Assigned
                                </span>
                                <span className={`step-line ${isCompleted ? 'done' : ''}`} />
                                <span className={`step-dot ${isCompleted ? 'done' : ''}`}>
                                  Completed
                                </span>
                              </div>
                            </div>

                            <button
                              type="button"
                              className="btn btn-soft btn-sm"
                              onClick={() => handleOpenBill(req.requestId)}
                              disabled={billBusyId === req.requestId}
                            >
                              {billBusyId === req.requestId ? (
                                <span className="spinner spinner-sm" />
                              ) : (
                                <Receipt size={15} />
                              )}
                              View Bill Breakdown
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </>
              )}

              {/* 7. VIEW BILLS */}
              {section === 'bills' && (
                <div className="card">
                  <div className="card-header">
                    <div>
                      <h2 className="card-title">My Repair Bills</h2>
                      <p className="card-subtitle">
                        Itemized labour and material charges calculated by our C++ Billing system.
                      </p>
                    </div>
                  </div>

                  {bills.length === 0 ? (
                    <EmptyState
                      icon={<Receipt size={24} />}
                      title="No bills available yet"
                      description="Once you submit a repair request, your transparent cost breakdown appears here."
                    />
                  ) : (
                    <div className="table-wrap">
                      <table>
                        <thead>
                          <tr>
                            <th>Request ID</th>
                            <th>Category</th>
                            <th>Problem</th>
                            <th>Status</th>
                            <th>Labour</th>
                            <th>Materials</th>
                            <th>Total</th>
                            <th>Receipt</th>
                          </tr>
                        </thead>
                        <tbody>
                          {bills.map((b) => (
                            <tr key={b.requestId}>
                              <td className="fw-700">{b.requestId}</td>
                              <td>
                                <CategoryBadge category={b.category} />
                              </td>
                              <td>{b.problem}</td>
                              <td>
                                <StatusBadge status={b.status} />
                              </td>
                              <td>Rs. {b.labour}</td>
                              <td>Rs. {b.materials}</td>
                              <td className="fw-700" style={{ color: 'var(--blue-600)' }}>
                                Rs. {b.total}
                              </td>
                              <td>
                                <button
                                  type="button"
                                  className="btn btn-primary btn-sm"
                                  onClick={() => handleOpenBill(b.requestId)}
                                  disabled={billBusyId === b.requestId}
                                >
                                  Open Bill
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* 8. MY PROFILE */}
              {section === 'profile' && (
                <div className="card" style={{ maxWidth: 680 }}>
                  <div className="card-header">
                    <div>
                      <h2 className="card-title">My Account Profile</h2>
                      <p className="card-subtitle">
                        Update your contact information or set a new password.
                      </p>
                    </div>
                  </div>

                  <form onSubmit={handleProfileSave} className="form-grid">
                    <div className="field field-full">
                      <label htmlFor="prof-name">Full Name</label>
                      <input
                        id="prof-name"
                        type="text"
                        className="input"
                        value={profName}
                        onChange={(e) => setProfName(e.target.value)}
                        required
                      />
                    </div>

                    <div className="field">
                      <label htmlFor="prof-phone">Phone Number (10 digits)</label>
                      <input
                        id="prof-phone"
                        type="tel"
                        className="input"
                        value={profPhone}
                        onChange={(e) => setProfPhone(e.target.value)}
                        required
                      />
                    </div>

                    <div className="field">
                      <label htmlFor="prof-email">Email Address</label>
                      <input
                        id="prof-email"
                        type="email"
                        className="input"
                        value={profEmail}
                        onChange={(e) => setProfEmail(e.target.value)}
                        required
                      />
                    </div>

                    <div className="field field-full">
                      <label htmlFor="prof-pass">New Password (leave blank to keep current)</label>
                      <input
                        id="prof-pass"
                        type="password"
                        className="input"
                        placeholder="Min. 6 characters if changing"
                        value={profPassword}
                        onChange={(e) => setProfPassword(e.target.value)}
                      />
                    </div>

                    <div className="field field-full">
                      <button type="submit" className="btn btn-primary" disabled={profBusy}>
                        {profBusy && <span className="spinner spinner-sm" />}
                        Save Profile Changes
                      </button>
                    </div>
                  </form>
                </div>
              )}
            </>
          )}
        </main>
      </div>

      <BillModal bill={activeBill} onClose={() => setActiveBill(null)} />
    </div>
  );
}
