import React from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Printer,
  Receipt,
  X
} from 'lucide-react';
import { CategoryIcon } from './Icons.jsx';

export function StatusBadge({ status }) {
  const s = (status || 'Pending').toLowerCase();
  let cls = 'badge badge-pending';
  if (s === 'assigned') cls = 'badge badge-assigned';
  if (s === 'completed') cls = 'badge badge-completed';
  return <span className={cls}>{status || 'Pending'}</span>;
}

export function CategoryBadge({ category }) {
  return (
    <span className="badge badge-navy">
      <CategoryIcon category={category} size={14} />
      {category}
    </span>
  );
}

export function DifficultyBadge({ difficulty }) {
  const d = (difficulty || '').toLowerCase();
  const cls = d === 'medium' ? 'badge badge-medium' : 'badge badge-easy';
  return <span className={cls}>{difficulty}</span>;
}

export function LoadingState({ message = 'Loading data...' }) {
  return (
    <div className="card flex items-center gap-3" style={{ padding: '28px' }}>
      <span className="spinner" />
      <span className="muted fw-600">{message}</span>
    </div>
  );
}

export function EmptyState({ icon, title, description, action }) {
  return (
    <div className="card" style={{ textAlign: 'center', padding: '40px 24px' }}>
      {icon && (
        <div
          style={{
            width: 52,
            height: 52,
            margin: '0 auto 12px',
            borderRadius: 14,
            background: 'var(--blue-50)',
            color: 'var(--blue-600)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          {icon}
        </div>
      )}
      <h3 style={{ margin: '0 0 6px', color: 'var(--navy-900)' }}>{title}</h3>
      <p className="muted text-sm" style={{ margin: '0 auto 18px', maxWidth: 420 }}>
        {description}
      </p>
      {action}
    </div>
  );
}

export function ConfirmModal({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  confirmVariant = 'btn-primary',
  busy = false,
  onConfirm,
  onCancel
}) {
  if (!open) return null;

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal">
        <div className="flex items-center justify-between" style={{ marginBottom: 12 }}>
          <h3 style={{ margin: 0, color: 'var(--navy-900)' }}>{title}</h3>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onCancel}
            disabled={busy}
            aria-label="Close dialog"
          >
            <X size={16} />
          </button>
        </div>
        <p className="muted" style={{ margin: '0 0 22px' }}>
          {message}
        </p>
        <div className="flex justify-between gap-3" style={{ justifyContent: 'flex-end' }}>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onCancel}
            disabled={busy}
          >
            Cancel
          </button>
          <button
            type="button"
            className={`btn ${confirmVariant}`}
            onClick={onConfirm}
            disabled={busy}
          >
            {busy && <span className="spinner spinner-sm" />}
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export function BillModal({ bill, onClose }) {
  if (!bill) return null;

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal" style={{ maxWidth: 580 }}>
        <div className="flex items-center justify-between no-print" style={{ marginBottom: 14 }}>
          <div className="flex items-center gap-2">
            <Receipt size={20} color="var(--blue-600)" />
            <h3 style={{ margin: 0, color: 'var(--navy-900)' }}>
              FixIt Service Bill — {bill.requestId}
            </h3>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onClose}
            aria-label="Close bill"
          >
            <X size={16} />
          </button>
        </div>

        <div
          style={{
            border: '1px solid var(--border)',
            borderRadius: 14,
            padding: 18,
            background: '#fafcff',
            marginBottom: 16
          }}
        >
          <div className="flex justify-between wrap gap-2" style={{ marginBottom: 14 }}>
            <div>
              <div className="text-xs muted fw-600">CUSTOMER</div>
              <div className="fw-700" style={{ color: 'var(--navy-900)' }}>
                {bill.customerName}
              </div>
              {bill.phone && <div className="text-xs muted">{bill.phone}</div>}
            </div>
            <div style={{ textAlign: 'right' }}>
              <StatusBadge status={bill.status} />
              <div className="text-xs muted" style={{ marginTop: 4 }}>
                {bill.category} • {bill.problem}
              </div>
            </div>
          </div>

          <div
            style={{
              borderTop: '1px dashed var(--border-strong)',
              borderBottom: '1px dashed var(--border-strong)',
              padding: '12px 0',
              display: 'grid',
              gap: 8
            }}
          >
            <div className="flex justify-between text-sm">
              <span className="muted">Labour Charges</span>
              <span className="fw-600">Rs. {bill.labour}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="muted">Material Charges</span>
              <span className="fw-600">Rs. {bill.materials}</span>
            </div>
          </div>

          <div className="flex justify-between items-center" style={{ marginTop: 12 }}>
            <span className="fw-700" style={{ color: 'var(--navy-900)' }}>
              TOTAL AMOUNT
            </span>
            <span style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--blue-600)' }}>
              Rs. {bill.total}
            </span>
          </div>
        </div>

        {bill.receipt && (
          <div style={{ marginBottom: 16 }}>
            <div className="text-xs muted fw-600" style={{ marginBottom: 6 }}>
              OFFICIAL BACKEND RECEIPT
            </div>
            <pre className="receipt-box" style={{ margin: 0 }}>
              {bill.receipt}
            </pre>
          </div>
        )}

        <div className="flex justify-between gap-2 no-print" style={{ justifyContent: 'flex-end' }}>
          <button type="button" className="btn btn-secondary" onClick={() => window.print()}>
            <Printer size={16} />
            Print Bill
          </button>
          <button type="button" className="btn btn-primary" onClick={onClose}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
}

export function ToastStack({ toasts, onDismiss }) {
  if (!toasts.length) return null;
  return (
    <div className="toast-stack no-print">
      {toasts.map((toast) => (
        <div key={toast.id} className={`toast ${toast.type || ''}`}>
          {toast.type === 'error' ? (
            <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
          ) : (
            <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: 2 }} />
          )}
          <div style={{ flex: 1 }}>{toast.message}</div>
          <button
            type="button"
            onClick={() => onDismiss(toast.id)}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#fff',
              cursor: 'pointer',
              padding: 0
            }}
            aria-label="Dismiss notification"
          >
            <X size={15} />
          </button>
        </div>
      ))}
    </div>
  );
}
