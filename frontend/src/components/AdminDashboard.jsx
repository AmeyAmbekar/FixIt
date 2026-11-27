import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ClipboardList,
  Clock,
  FileSpreadsheet,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Menu,
  Phone,
  Receipt,
  RefreshCw,
  Search,
  ShieldCheck,
  UserCheck,
  UserCog,
  UserPlus,
  Users,
  Wrench,
  X
} from 'lucide-react';
import { api } from '../api.js';
import {
  BillModal,
  CategoryBadge,
  ConfirmModal,
  EmptyState,
  LoadingState,
  StatusBadge
} from './UI.jsx';

const NAV_GROUPS = [
  {
    label: 'Overview',
    items: [
      { id: 'overview', label: 'Dashboard Overview', icon: LayoutDashboard },
      { id: 'total-requests', label: 'Total Repair Requests', icon: FileSpreadsheet },
      { id: 'pending-requests', label: 'Pending Requests', icon: Clock },
      { id: 'completed-requests', label: 'Completed Requests', icon: CheckCircle2 }
    ]
  },
  {
    label: 'Technicians',
    items: [
      { id: 'manage-technicians', label: 'Manage Technicians', icon: UserCog },
      { id: 'add-technician', label: 'Add New Technician', icon: UserPlus },
      { id: 'view-technicians', label: 'View All Technicians', icon: Users },
      { id: 'search-technicians', label: 'Search Technicians', icon: Search }
    ]
  },
  {
    label: 'Requests & Billing',
    items: [
      { id: 'all-requests', label: 'View All Customer Requests', icon: ClipboardList },
      { id: 'assign-technician', label: 'Assign Technicians', icon: UserCheck },
      { id: 'update-status', label: 'Update Request Status', icon: ListChecks },
      { id: 'generate-bills', label: 'Generate Bills', icon: Receipt }
    ]
  }
];

const ALL_ITEMS = NAV_GROUPS.flatMap((g) => g.items);

export default function AdminDashboard({ user, onRequestLogout, onToast }) {
  const [section, setSection] = useState('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  const [stats, setStats] = useState({
    totalRequests: 0,
    pending: 0,
    assigned: 0,
    completed: 0,
    technicians: 0,
    customers: 0,
    diagnoses: 0
  });
  const [requests, setRequests] = useState([]);
  const [technicians, setTechnicians] = useState([]);

  // Add Technician form
  const [techId, setTechId] = useState('');
  const [techName, setTechName] = useState('');
  const [techPhone, setTechPhone] = useState('');
  const [techSpec, setTechSpec] = useState('Plumbing');
  const [techExp, setTechExp] = useState('2');
  const [techAvail, setTechAvail] = useState('Yes');
  const [addTechBusy, setAddTechBusy] = useState(false);

  // Search Technicians
  const [searchSpec, setSearchSpec] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchedTechs, setSearchedTechs] = useState([]);
  const [searchBusy, setSearchBusy] = useState(false);

  // Request filtering & inline controls
  const [reqSearch, setReqSearch] = useState('');
  const [assignReqId, setAssignReqId] = useState('');
  const [assignTechId, setAssignTechId] = useState('');
  const [assignBusy, setAssignBusy] = useState(false);

  const [statusReqId, setStatusReqId] = useState('');
  const [statusValue, setStatusValue] = useState('Pending');
  const [statusBusy, setStatusBusy] = useState(false);

  // Confirm modal for status updates / assignments
  const [confirmState, setConfirmState] = useState(null);

  // Billing
  const [billReqId, setBillReqId] = useState('');
  const [generatedBill, setGeneratedBill] = useState(null);
  const [billBusy, setBillBusy] = useState(false);
  const [modalBill, setModalBill] = useState(null);

  const loadAdminData = async () => {
    setLoading(true);
    try {
      const [statsRes, reqRes, techRes] = await Promise.all([
        api.getAdminStats(),
        api.getAllRequests(),
        api.getTechnicians()
      ]);
      const reqList = reqRes.requests || [];
      const techList = techRes.technicians || [];
      setStats(statsRes.stats || {});
      setRequests(reqList);
      setTechnicians(techList);
      setSearchedTechs(techList);

      if (reqList.length) {
        setAssignReqId((prev) => prev || reqList[0].requestId);
        setStatusReqId((prev) => prev || reqList[0].requestId);
        setStatusValue((prev) => prev || reqList[0].status);
        setBillReqId((prev) => prev || reqList[0].requestId);
      }
      if (techList.length) {
        setAssignTechId((prev) => prev || techList[0].id);
      }
    } catch (err) {
      onToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const techMap = useMemo(() => {
    const map = {};
    for (const t of technicians) {
      map[t.id] = t;
    }
    return map;
  }, [technicians]);

  const handleSelectNav = (id) => {
    setSection(id);
    setMobileNavOpen(false);
  };

  const handleAddTechnician = async (e) => {
    e.preventDefault();
    setAddTechBusy(true);
    try {
      const res = await api.addTechnician({
        id: techId.trim(),
        name: techName.trim(),
        phone: techPhone.trim(),
        specialization: techSpec,
        experience: String(techExp).trim(),
        availability: techAvail.trim()
      });
      onToast(res.message || 'Technician added.', 'success');
      setTechId('');
      setTechName('');
      setTechPhone('');
      setTechExp('2');
      setTechAvail('Yes');
      await loadAdminData();
    } catch (err) {
      onToast(err.message, 'error');
    } finally {
      setAddTechBusy(false);
    }
  };

  const runTechSearch = async (spec = searchSpec, q = searchQuery) => {
    setSearchBusy(true);
    try {
      const res = await api.getTechnicians({ specialization: spec, q });
      setSearchedTechs(res.technicians || []);
    } catch (err) {
      onToast(err.message, 'error');
    } finally {
      setSearchBusy(false);
    }
  };

  const executeAssign = async (requestId, technicianId) => {
    setAssignBusy(true);
    try {
      await api.assignTechnician(requestId, technicianId);
      onToast(`Technician ${technicianId} assigned to ${requestId}.`, 'success');
      await loadAdminData();
    } catch (err) {
      onToast(err.message, 'error');
    } finally {
      setAssignBusy(false);
      setConfirmState(null);
    }
  };

  const executeStatusUpdate = async (requestId, status) => {
    setStatusBusy(true);
    try {
      await api.updateRequestStatus(requestId, status);
      onToast(`${requestId} status updated to ${status}.`, 'success');
      await loadAdminData();
    } catch (err) {
      onToast(err.message, 'error');
    } finally {
      setStatusBusy(false);
      setConfirmState(null);
    }
  };

  const handleGenerateBill = async (requestId, openModal = false) => {
    if (!requestId) {
      onToast('Please select a repair request.', 'error');
      return;
    }
    setBillBusy(true);
    try {
      const res = await api.generateBill(requestId);
      setGeneratedBill(res.bill);
      if (openModal) {
        setModalBill(res.bill);
      }
      onToast(`Bill generated for ${requestId}.`, 'success');
    } catch (err) {
      onToast(err.message, 'error');
    } finally {
      setBillBusy(false);
    }
  };

  const filterRequests = (mode) => {
    return requests.filter((r) => {
      if (mode === 'pending-requests' && r.status !== 'Pending') return false;
      if (mode === 'completed-requests' && r.status !== 'Completed') return false;
      if (!reqSearch.trim()) return true;
      const needle = reqSearch.toLowerCase();
      return (
        r.requestId.toLowerCase().includes(needle) ||
        r.customerName.toLowerCase().includes(needle) ||
        r.phone.toLowerCase().includes(needle) ||
        r.category.toLowerCase().includes(needle) ||
        r.problem.toLowerCase().includes(needle)
      );
    });
  };

  const renderRequestsView = (mode, heading, subtitle) => {
    const rows = filterRequests(mode);
    return (
      <div className="card">
        <div className="card-header wrap">
          <div>
            <h2 className="card-title">{heading}</h2>
            <p className="card-subtitle">{subtitle}</p>
          </div>

          <div className="flex items-center gap-2 wrap">
            <input
              type="text"
              className="input"
              style={{ width: 240 }}
              placeholder="Filter ID, customer, problem..."
              value={reqSearch}
              onChange={(e) => setReqSearch(e.target.value)}
            />
            <button type="button" className="btn btn-secondary btn-sm" onClick={loadAdminData}>
              <RefreshCw size={15} />
              Refresh
            </button>
          </div>
        </div>

        {rows.length === 0 ? (
          <EmptyState
            icon={<ClipboardList size={24} />}
            title="No matching repair requests"
            description="No customer repair requests match this view or search filter."
          />
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Request ID</th>
                  <th>Customer</th>
                  <th>Category & Problem</th>
                  <th>Address</th>
                  <th>Status</th>
                  <th>Technician</th>
                  <th>Quick Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.requestId}>
                    <td className="fw-700">{r.requestId}</td>
                    <td>
                      <div className="fw-600">{r.customerName}</div>
                      <div className="text-xs muted">{r.phone}</div>
                    </td>
                    <td>
                      <CategoryBadge category={r.category} />
                      <div className="text-sm fw-600" style={{ marginTop: 4 }}>
                        {r.problem}
                      </div>
                    </td>
                    <td className="text-sm muted" style={{ maxWidth: 200 }}>
                      {r.address}
                    </td>
                    <td>
                      <StatusBadge status={r.status} />
                    </td>
                    <td className="text-sm">
                      {r.technicianId && r.technicianId !== 'Not Assigned'
                        ? `${techMap[r.technicianId]?.name || 'Tech'} (${r.technicianId})`
                        : 'Not Assigned'}
                    </td>
                    <td>
                      <div className="flex gap-2 wrap">
                        <button
                          type="button"
                          className="btn btn-soft btn-sm"
                          onClick={() => {
                            setAssignReqId(r.requestId);
                            handleSelectNav('assign-technician');
                          }}
                        >
                          Assign
                        </button>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => {
                            setStatusReqId(r.requestId);
                            setStatusValue(r.status);
                            handleSelectNav('update-status');
                          }}
                        >
                          Status
                        </button>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => handleGenerateBill(r.requestId, true)}
                        >
                          Bill
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    );
  };

  const renderTechnicianTable = (list) => {
    if (list.length === 0) {
      return (
        <EmptyState
          icon={<Users size={24} />}
          title="No technicians found"
          description="Add a technician or adjust your search filter."
        />
      );
    }

    return (
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Tech ID</th>
              <th>Name</th>
              <th>Phone</th>
              <th>Specialization</th>
              <th>Experience</th>
              <th>Availability</th>
            </tr>
          </thead>
          <tbody>
            {list.map((t) => (
              <tr key={t.id}>
                <td className="fw-700">{t.id}</td>
                <td className="fw-600">{t.name}</td>
                <td>{t.phone}</td>
                <td>
                  <CategoryBadge category={t.specialization} />
                </td>
                <td>{t.experience} years</td>
                <td>
                  <span
                    className={`badge ${
                      (t.availability || '').toLowerCase() === 'yes' ||
                      (t.availability || '').toLowerCase() === 'available'
                        ? 'badge-completed'
                        : 'badge-pending'
                    }`}
                  >
                    {t.availability}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  const currentTitle = ALL_ITEMS.find((i) => i.id === section)?.label || 'Admin Dashboard';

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
              <div className="brand-tag">Admin Operations</div>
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

        <nav className="sidebar-nav" aria-label="Admin Navigation">
          {NAV_GROUPS.map((group) => (
            <React.Fragment key={group.label}>
              <div className="nav-section-label">{group.label}</div>
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`nav-item ${section === item.id ? 'active' : ''}`}
                    onClick={() => handleSelectNav(item.id)}
                  >
                    <Icon size={17} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </React.Fragment>
          ))}

          <div style={{ marginTop: 12, paddingTop: 8, borderTop: '1px solid rgba(255,255,255,0.08)' }}>
            <button
              type="button"
              className="nav-item nav-item-logout"
              onClick={onRequestLogout}
            >
              <LogOut size={17} />
              <span>Logout</span>
            </button>
          </div>
        </nav>

        <div className="sidebar-footer">
          <div className="user-chip">
            <div className="user-avatar">
              <ShieldCheck size={18} />
            </div>
            <div>
              <div className="fw-600 text-sm" style={{ color: '#fff' }}>
                {user.name || 'Administrator'}
              </div>
              <div className="text-xs" style={{ color: '#94a3b8' }}>
                System Admin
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
                FixIt Operations Control • Real-time C++ backend synchronization
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button type="button" className="btn btn-secondary btn-sm" onClick={loadAdminData}>
              <RefreshCw size={15} />
              Sync Data
            </button>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => handleSelectNav('add-technician')}
            >
              <UserPlus size={15} />
              Add Technician
            </button>
          </div>
        </header>

        <main className="content">
          {loading ? (
            <LoadingState message="Loading FixIt admin operations..." />
          ) : (
            <>
              {/* 1. DASHBOARD OVERVIEW */}
              {section === 'overview' && (
                <>
                  <div className="stats-grid">
                    <div
                      className="stat-card clickable"
                      onClick={() => handleSelectNav('total-requests')}
                    >
                      <div className="stat-top">
                        <span>Total Repair Requests</span>
                        <div className="stat-icon">
                          <ClipboardList size={18} />
                        </div>
                      </div>
                      <div className="stat-value">{stats.totalRequests ?? requests.length}</div>
                    </div>

                    <div
                      className="stat-card clickable"
                      onClick={() => handleSelectNav('pending-requests')}
                    >
                      <div className="stat-top">
                        <span>Pending Requests</span>
                        <div className="stat-icon">
                          <Clock size={18} />
                        </div>
                      </div>
                      <div className="stat-value">{stats.pending ?? 0}</div>
                    </div>

                    <div
                      className="stat-card clickable"
                      onClick={() => handleSelectNav('assign-technician')}
                    >
                      <div className="stat-top">
                        <span>Assigned Requests</span>
                        <div className="stat-icon">
                          <UserCheck size={18} />
                        </div>
                      </div>
                      <div className="stat-value">{stats.assigned ?? 0}</div>
                    </div>

                    <div
                      className="stat-card clickable"
                      onClick={() => handleSelectNav('completed-requests')}
                    >
                      <div className="stat-top">
                        <span>Completed Requests</span>
                        <div className="stat-icon">
                          <CheckCircle2 size={18} />
                        </div>
                      </div>
                      <div className="stat-value">{stats.completed ?? 0}</div>
                    </div>

                    <div
                      className="stat-card clickable"
                      onClick={() => handleSelectNav('view-technicians')}
                    >
                      <div className="stat-top">
                        <span>Technicians</span>
                        <div className="stat-icon">
                          <Users size={18} />
                        </div>
                      </div>
                      <div className="stat-value">{stats.technicians ?? technicians.length}</div>
                    </div>

                    <div className="stat-card">
                      <div className="stat-top">
                        <span>Registered Customers</span>
                        <div className="stat-icon">
                          <ShieldCheck size={18} />
                        </div>
                      </div>
                      <div className="stat-value">{stats.customers ?? 0}</div>
                    </div>
                  </div>

                  {renderRequestsView(
                    'all-requests',
                    'Recent Customer Requests',
                    'Quickly assign technicians, update status, or generate bills.'
                  )}
                </>
              )}

              {/* 2, 3, 4, 9. REQUEST VIEWS */}
              {section === 'total-requests' &&
                renderRequestsView(
                  'total-requests',
                  'Total Repair Requests',
                  `Showing all ${requests.length} repair requests recorded in FixIt.`
                )}

              {section === 'pending-requests' &&
                renderRequestsView(
                  'pending-requests',
                  'Pending Repair Requests',
                  'Requests awaiting technician assignment or processing.'
                )}

              {section === 'completed-requests' &&
                renderRequestsView(
                  'completed-requests',
                  'Completed Repair Requests',
                  'Finished repairs ready for billing and customer review.'
                )}

              {section === 'all-requests' &&
                renderRequestsView(
                  'all-requests',
                  'All Customer Repair Requests',
                  'Complete customer service queue across all categories.'
                )}

              {/* 5. MANAGE TECHNICIANS */}
              {section === 'manage-technicians' && (
                <>
                  <div className="card">
                    <div className="card-header wrap">
                      <div>
                        <h2 className="card-title">Technician Operations Hub</h2>
                        <p className="card-subtitle">
                          Add specialists, browse the full roster, or search by specialization.
                        </p>
                      </div>
                      <div className="flex gap-2 wrap">
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => handleSelectNav('add-technician')}
                        >
                          <UserPlus size={15} />
                          Add New Technician
                        </button>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => handleSelectNav('search-technicians')}
                        >
                          <Search size={15} />
                          Search Technicians
                        </button>
                      </div>
                    </div>

                    <div className="stats-grid">
                      {['Plumbing', 'Electrical', 'Furniture'].map((cat) => (
                        <div key={cat} className="stat-card">
                          <div className="stat-top">
                            <span>{cat} Specialists</span>
                          </div>
                          <div className="stat-value">
                            {
                              technicians.filter(
                                (t) => (t.specialization || '').toLowerCase() === cat.toLowerCase()
                              ).length
                            }
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="card">
                    <div className="card-header">
                      <h3 className="card-title">Registered Technicians ({technicians.length})</h3>
                    </div>
                    {renderTechnicianTable(technicians)}
                  </div>
                </>
              )}

              {/* 6. ADD NEW TECHNICIAN */}
              {section === 'add-technician' && (
                <div className="card" style={{ maxWidth: 720 }}>
                  <div className="card-header">
                    <div>
                      <h2 className="card-title">Add New Technician</h2>
                      <p className="card-subtitle">
                        Register a technician into the persistent FixIt technician directory.
                      </p>
                    </div>
                  </div>

                  <form onSubmit={handleAddTechnician} className="form-grid">
                    <div className="field">
                      <label htmlFor="tech-id">Technician ID</label>
                      <input
                        id="tech-id"
                        type="text"
                        className="input"
                        placeholder="e.g., TECH101"
                        value={techId}
                        onChange={(e) => setTechId(e.target.value)}
                        required
                      />
                    </div>

                    <div className="field">
                      <label htmlFor="tech-name">Full Name</label>
                      <input
                        id="tech-name"
                        type="text"
                        className="input"
                        placeholder="e.g., Rohan Mehta"
                        value={techName}
                        onChange={(e) => setTechName(e.target.value)}
                        required
                      />
                    </div>

                    <div className="field">
                      <label htmlFor="tech-phone">Phone Number (7–15 digits)</label>
                      <input
                        id="tech-phone"
                        type="tel"
                        className="input"
                        placeholder="9876543210"
                        value={techPhone}
                        onChange={(e) => setTechPhone(e.target.value)}
                        required
                      />
                    </div>

                    <div className="field">
                      <label htmlFor="tech-spec">Specialization</label>
                      <select
                        id="tech-spec"
                        className="select"
                        value={techSpec}
                        onChange={(e) => setTechSpec(e.target.value)}
                      >
                        <option value="Plumbing">Plumbing</option>
                        <option value="Electrical">Electrical</option>
                        <option value="Furniture">Furniture</option>
                      </select>
                    </div>

                    <div className="field">
                      <label htmlFor="tech-exp">Experience (Years)</label>
                      <input
                        id="tech-exp"
                        type="number"
                        min="0"
                        max="60"
                        className="input"
                        value={techExp}
                        onChange={(e) => setTechExp(e.target.value)}
                        required
                      />
                    </div>

                    <div className="field">
                      <label htmlFor="tech-avail">Availability</label>
                      <select
                        id="tech-avail"
                        className="select"
                        value={techAvail}
                        onChange={(e) => setTechAvail(e.target.value)}
                      >
                        <option value="Yes">Yes</option>
                        <option value="No">No</option>
                      </select>
                    </div>

                    <div className="field field-full">
                      <button type="submit" className="btn btn-primary" disabled={addTechBusy}>
                        {addTechBusy ? (
                          <span className="spinner spinner-sm" />
                        ) : (
                          <UserPlus size={18} />
                        )}
                        Add Technician
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* 7. VIEW ALL TECHNICIANS */}
              {section === 'view-technicians' && (
                <div className="card">
                  <div className="card-header">
                    <div>
                      <h2 className="card-title">All Technicians ({technicians.length})</h2>
                      <p className="card-subtitle">Complete directory loaded from technicians.txt</p>
                    </div>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => handleSelectNav('add-technician')}
                    >
                      <UserPlus size={15} />
                      Add New
                    </button>
                  </div>
                  {renderTechnicianTable(technicians)}
                </div>
              )}

              {/* 8. SEARCH TECHNICIANS */}
              {section === 'search-technicians' && (
                <>
                  <div className="card">
                    <div className="card-header">
                      <div>
                        <h2 className="card-title">Search Technicians</h2>
                        <p className="card-subtitle">
                          Filter technicians by specialization or search by ID, name, or phone.
                        </p>
                      </div>
                    </div>

                    <div className="flex justify-between items-center wrap gap-3">
                      <div className="pill-row">
                        {['', 'Plumbing', 'Electrical', 'Furniture'].map((spec) => (
                          <button
                            key={spec || 'All'}
                            type="button"
                            className={`pill-btn ${searchSpec === spec ? 'active' : ''}`}
                            onClick={() => {
                              setSearchSpec(spec);
                              runTechSearch(spec, searchQuery);
                            }}
                          >
                            {spec || 'All Specializations'}
                          </button>
                        ))}
                      </div>

                      <form
                        className="flex gap-2"
                        onSubmit={(e) => {
                          e.preventDefault();
                          runTechSearch(searchSpec, searchQuery);
                        }}
                      >
                        <input
                          type="text"
                          className="input"
                          style={{ minWidth: 240 }}
                          placeholder="Search by ID, name, phone..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                        />
                        <button type="submit" className="btn btn-primary" disabled={searchBusy}>
                          <Search size={16} />
                          Search
                        </button>
                      </form>
                    </div>
                  </div>

                  <div className="card">
                    {searchBusy ? (
                      <LoadingState message="Searching technicians..." />
                    ) : (
                      renderTechnicianTable(searchedTechs)
                    )}
                  </div>
                </>
              )}

              {/* 10. ASSIGN TECHNICIANS */}
              {section === 'assign-technician' && (
                <div className="card" style={{ maxWidth: 760 }}>
                  <div className="card-header">
                    <div>
                      <h2 className="card-title">Assign Technician to Request</h2>
                      <p className="card-subtitle">
                        Backend validates that the chosen technician exists before assigning and
                        updating status to Assigned.
                      </p>
                    </div>
                  </div>

                  {requests.length === 0 || technicians.length === 0 ? (
                    <EmptyState
                      icon={<UserCheck size={24} />}
                      title="Cannot assign technician yet"
                      description="Ensure at least one customer repair request and one registered technician exist."
                    />
                  ) : (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        setConfirmState({
                          title: 'Confirm Technician Assignment',
                          message: `Assign technician ${assignTechId} to repair request ${assignReqId}?`,
                          confirmLabel: 'Assign Technician',
                          onConfirm: () => executeAssign(assignReqId, assignTechId)
                        });
                      }}
                      className="form-grid"
                    >
                      <div className="field field-full">
                        <label htmlFor="assign-req">Repair Request</label>
                        <select
                          id="assign-req"
                          className="select"
                          value={assignReqId}
                          onChange={(e) => setAssignReqId(e.target.value)}
                        >
                          {requests.map((r) => (
                            <option key={r.requestId} value={r.requestId}>
                              {r.requestId} — {r.customerName} ({r.category}: {r.problem}) [
                              {r.status}]
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="field field-full">
                        <label htmlFor="assign-tech">Technician</label>
                        <select
                          id="assign-tech"
                          className="select"
                          value={assignTechId}
                          onChange={(e) => setAssignTechId(e.target.value)}
                        >
                          {technicians.map((t) => (
                            <option key={t.id} value={t.id}>
                              {t.id} — {t.name} ({t.specialization}, {t.experience} yrs, Avail:{' '}
                              {t.availability})
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="field field-full">
                        <button type="submit" className="btn btn-primary" disabled={assignBusy}>
                          {assignBusy ? (
                            <span className="spinner spinner-sm" />
                          ) : (
                            <UserCheck size={18} />
                          )}
                          Assign Technician
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              )}

              {/* 11. UPDATE REQUEST STATUS */}
              {section === 'update-status' && (
                <div className="card" style={{ maxWidth: 720 }}>
                  <div className="card-header">
                    <div>
                      <h2 className="card-title">Update Repair Request Status</h2>
                      <p className="card-subtitle">
                        Move requests across Pending, Assigned, and Completed stages.
                      </p>
                    </div>
                  </div>

                  {requests.length === 0 ? (
                    <EmptyState
                      icon={<ListChecks size={24} />}
                      title="No requests available"
                      description="Customer repair requests will appear here once submitted."
                    />
                  ) : (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        setConfirmState({
                          title: 'Confirm Status Update',
                          message: `Update repair request ${statusReqId} status to "${statusValue}"?`,
                          confirmLabel: 'Update Status',
                          onConfirm: () => executeStatusUpdate(statusReqId, statusValue)
                        });
                      }}
                      className="form-grid"
                    >
                      <div className="field field-full">
                        <label htmlFor="status-req">Repair Request</label>
                        <select
                          id="status-req"
                          className="select"
                          value={statusReqId}
                          onChange={(e) => {
                            const id = e.target.value;
                            setStatusReqId(id);
                            const found = requests.find((r) => r.requestId === id);
                            if (found) setStatusValue(found.status);
                          }}
                        >
                          {requests.map((r) => (
                            <option key={r.requestId} value={r.requestId}>
                              {r.requestId} — {r.customerName} ({r.problem}) • Current: {r.status}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="field field-full">
                        <label htmlFor="status-val">New Status</label>
                        <select
                          id="status-val"
                          className="select"
                          value={statusValue}
                          onChange={(e) => setStatusValue(e.target.value)}
                        >
                          <option value="Pending">Pending</option>
                          <option value="Assigned">Assigned</option>
                          <option value="Completed">Completed</option>
                        </select>
                      </div>

                      <div className="field field-full">
                        <button type="submit" className="btn btn-primary" disabled={statusBusy}>
                          {statusBusy ? (
                            <span className="spinner spinner-sm" />
                          ) : (
                            <ListChecks size={18} />
                          )}
                          Update Status
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              )}

              {/* 12. GENERATE BILLS */}
              {section === 'generate-bills' && (
                <>
                  <div className="card" style={{ maxWidth: 760 }}>
                    <div className="card-header">
                      <div>
                        <h2 className="card-title">Generate Service Bill</h2>
                        <p className="card-subtitle">
                          Select a repair request to compute labour and material charges using the C++
                          Billing module.
                        </p>
                      </div>
                    </div>

                    {requests.length === 0 ? (
                      <EmptyState
                        icon={<Receipt size={24} />}
                        title="No repair requests to bill"
                        description="Bills can be generated once customer requests are submitted."
                      />
                    ) : (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          handleGenerateBill(billReqId, false);
                        }}
                        className="form-grid"
                      >
                        <div className="field field-full">
                          <label htmlFor="bill-req">Select Repair Request</label>
                          <select
                            id="bill-req"
                            className="select"
                            value={billReqId}
                            onChange={(e) => setBillReqId(e.target.value)}
                          >
                            {requests.map((r) => (
                              <option key={r.requestId} value={r.requestId}>
                                {r.requestId} — {r.customerName} ({r.category}: {r.problem}) [
                                {r.status}]
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="field field-full">
                          <button type="submit" className="btn btn-primary" disabled={billBusy}>
                            {billBusy ? (
                              <span className="spinner spinner-sm" />
                            ) : (
                              <Receipt size={18} />
                            )}
                            Generate Bill
                          </button>
                        </div>
                      </form>
                    )}
                  </div>

                  {generatedBill && (
                    <div className="card" style={{ maxWidth: 760 }}>
                      <div className="card-header">
                        <div>
                          <h3 className="card-title">
                            Generated Bill — {generatedBill.requestId}
                          </h3>
                          <p className="card-subtitle">
                            Customer: {generatedBill.customerName} • {generatedBill.category} (
                            {generatedBill.problem})
                          </p>
                        </div>
                        <button
                          type="button"
                          className="btn btn-soft btn-sm"
                          onClick={() => setModalBill(generatedBill)}
                        >
                          Open Printable Receipt
                        </button>
                      </div>

                      <div className="stats-grid" style={{ marginBottom: 16 }}>
                        <div className="stat-card">
                          <div className="stat-top">Labour Charges</div>
                          <div className="stat-value" style={{ fontSize: '1.4rem' }}>
                            Rs. {generatedBill.labour}
                          </div>
                        </div>
                        <div className="stat-card">
                          <div className="stat-top">Material Charges</div>
                          <div className="stat-value" style={{ fontSize: '1.4rem' }}>
                            Rs. {generatedBill.materials}
                          </div>
                        </div>
                        <div className="stat-card">
                          <div className="stat-top">Total Amount</div>
                          <div
                            className="stat-value"
                            style={{ fontSize: '1.4rem', color: 'var(--blue-600)' }}
                          >
                            Rs. {generatedBill.total}
                          </div>
                        </div>
                      </div>

                      {generatedBill.receipt && (
                        <pre className="receipt-box" style={{ margin: 0 }}>
                          {generatedBill.receipt}
                        </pre>
                      )}
                    </div>
                  )}
                </>
              )}
            </>
          )}
        </main>
      </div>

      <ConfirmModal
        open={Boolean(confirmState)}
        title={confirmState?.title || ''}
        message={confirmState?.message || ''}
        confirmLabel={confirmState?.confirmLabel || 'Confirm'}
        busy={assignBusy || statusBusy}
        onConfirm={() => confirmState?.onConfirm?.()}
        onCancel={() => setConfirmState(null)}
      />

      <BillModal bill={modalBill} onClose={() => setModalBill(null)} />
    </div>
  );
}
