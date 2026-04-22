import { useEffect, useMemo, useState } from 'react';
import api from '../../services/api';

const statusFilters = ['all', 'paid', 'partial', 'unpaid', 'overdue'];

const toneByStatus = {
  paid: 'teal',
  partial: 'blue',
  unpaid: 'amber',
  pending: 'amber',
  overdue: 'rose'
};

const initialInvoice = {
  patient_id: '',
  invoice_number: '',
  services_summary: 'Consultation + Lab + Medicines',
  amount: 3200,
  tax_amount: 0,
  discount_amount: 0,
  insurance_provider: '',
  insurance_policy_number: '',
  insurance_coverage_amount: 0,
  currency_code: 'INR',
  payment_terms_days: 0,
  preferred_payment_method: '',
  due_date: '',
  notes: ''
};

const AdminBillingPage = () => {
  const currencySymbol = import.meta.env.VITE_CURRENCY_SYMBOL || 'Rs';
  const [status, setStatus] = useState('all');
  const [summary, setSummary] = useState(null);
  const [invoices, setInvoices] = useState([]);
  const [patients, setPatients] = useState([]);
  const [paymentMethods, setPaymentMethods] = useState([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(initialInvoice);
  const [message, setMessage] = useState('');

  const loadSummary = () => {
    api.get('/billing/summary').then((res) => setSummary(res.data.data)).catch(() => setSummary(null));
  };

  const loadInvoices = () => {
    api
      .get('/billing', { params: status === 'all' ? {} : { status } })
      .then((res) => setInvoices(res.data.data))
      .catch(() => setInvoices([]));
  };

  useEffect(() => {
    loadSummary();
    api.get('/patients').then((res) => setPatients(res.data.data)).catch(() => setPatients([]));
    api.get('/billing/payment-methods').then((res) => setPaymentMethods(res.data.data)).catch(() => setPaymentMethods([]));
  }, []);

  useEffect(() => {
    loadInvoices();
  }, [status]);

  const stats = useMemo(() => ([
    { label: 'Revenue Today', value: `${currencySymbol}${Number(summary?.revenue_today || 120000).toLocaleString('en-IN')}`, note: '22% vs yesterday', tone: 'teal', icon: 'RV' },
    { label: 'Paid Invoices', value: summary?.paid_invoices ?? 41, note: 'Settled and closed', tone: 'blue', icon: 'PD' },
    { label: 'Pending', value: summary?.pending_invoices ?? 12, note: 'Awaiting payment', tone: 'amber', icon: 'PN' },
    { label: 'Overdue', value: summary?.overdue_invoices ?? 3, note: 'Needs follow up', tone: 'rose', icon: 'OD' }
  ]), [currencySymbol, summary]);

  const totalNet = Number(form.amount || 0) + Number(form.tax_amount || 0) - Number(form.discount_amount || 0) - Number(form.insurance_coverage_amount || 0);

  const updateField = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const openModal = () => {
    setForm((current) => ({
      ...current,
      invoice_number: `INV-${Date.now().toString().slice(-5)}`,
      due_date: new Date().toISOString().slice(0, 10)
    }));
    setOpen(true);
  };

  const submit = async (e) => {
    e.preventDefault();
    setMessage('');

    try {
      await api.post('/billing', {
        ...form,
        patient_id: Number(form.patient_id),
        amount: Number(form.amount),
        tax_amount: Number(form.tax_amount),
        discount_amount: Number(form.discount_amount),
        insurance_coverage_amount: Number(form.insurance_coverage_amount),
        payment_terms_days: Number(form.payment_terms_days)
      });
      setMessage('Invoice generated successfully.');
      setOpen(false);
      setForm(initialInvoice);
      loadSummary();
      loadInvoices();
    } catch (error) {
      setMessage(error?.response?.data?.message || 'Could not generate invoice.');
    }
  };

  return (
    <div className="dashboard-page-stack">
      <section className="dashboard-section-head">
        <div>
          <div className="dashboard-section-title">Billing & Payments</div>
          <div className="dashboard-section-copy">Flexible invoices, insurance-aware billing, and payment tracking for hospital operations.</div>
        </div>
        <button type="button" className="dashboard-action-button" onClick={openModal}>+ Generate Invoice</button>
      </section>

      <section className="diagnostics-stat-grid">
        {stats.map((item) => (
          <article key={item.label} className={`diagnostics-stat-card ${item.tone}`}>
            <div className={`diagnostics-stat-icon ${item.tone}`}>{item.icon}</div>
            <div className="diagnostics-stat-label">{item.label}</div>
            <div className="diagnostics-stat-value">{item.value}</div>
            <div className="billing-stat-note">{item.note}</div>
          </article>
        ))}
      </section>

      <section className="dashboard-panel-card">
        <div className="dashboard-panel-head">
          <div className="dashboard-panel-title">Invoices</div>
          <div className="billing-filter-row">
            {statusFilters.map((filter) => (
              <button
                key={filter}
                type="button"
                onClick={() => setStatus(filter)}
                className={`billing-filter-chip ${status === filter ? 'active' : ''}`}
              >
                {filter === 'all' ? 'All' : filter.charAt(0).toUpperCase() + filter.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div className="dashboard-table-wrap">
          <table className="dashboard-table diagnostics-table">
            <thead>
              <tr>
                <th>Invoice #</th>
                <th>Patient</th>
                <th>Services</th>
                <th>Amount</th>
                <th>Insurance</th>
                <th>Net Due</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((invoice) => {
                const invoiceStatus = invoice.computed_status || invoice.status;
                const insuranceLabel = invoice.insurance_coverage_amount > 0
                  ? `${currencySymbol}${Number(invoice.insurance_coverage_amount).toLocaleString('en-IN')}`
                  : '-';

                return (
                  <tr key={invoice.id}>
                    <td className="dashboard-table-main">#{invoice.invoice_number}</td>
                    <td>{invoice.patient_name}</td>
                    <td>{invoice.services_summary || 'Hospital Services'}</td>
                    <td>{currencySymbol}{Number(invoice.amount).toLocaleString('en-IN')}</td>
                    <td>{insuranceLabel}</td>
                    <td className="dashboard-table-main">{currencySymbol}{Number(invoice.net_due || invoice.net_amount).toLocaleString('en-IN')}</td>
                    <td>
                      <span className={`diagnostics-pill ${toneByStatus[invoiceStatus] || 'slate'}`}>{invoiceStatus}</span>
                    </td>
                    <td>
                      <button
                        type="button"
                        className={invoiceStatus === 'paid' ? 'diagnostics-pending-button' : invoiceStatus === 'overdue' ? 'billing-followup-button' : 'diagnostics-view-button'}
                      >
                        {invoiceStatus === 'paid' ? 'Print' : invoiceStatus === 'overdue' ? 'Follow Up' : 'Pay Now'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {message && <div className="dashboard-inline-message">{message}</div>}

      {open && (
        <div className="dashboard-modal-backdrop" onClick={() => setOpen(false)}>
          <div className="dashboard-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="dashboard-modal-head">
              <div>
                <div className="dashboard-panel-title">Generate Invoice</div>
                <div className="dashboard-panel-subtitle">Build a bill with patient, insurance, and payment preferences.</div>
              </div>
              <button type="button" className="dashboard-modal-close" onClick={() => setOpen(false)}>X</button>
            </div>
            <form onSubmit={submit} className="dashboard-modal-form">
              <div className="dashboard-modal-grid">
                <select className="dashboard-form-control dashboard-modal-span" value={form.patient_id} onChange={(e) => updateField('patient_id', e.target.value)}>
                  <option value="">Select patient...</option>
                  {patients.map((patient) => (
                    <option key={patient.id} value={patient.id}>{patient.full_name}</option>
                  ))}
                </select>
                <input className="dashboard-form-control" placeholder="Invoice Number" value={form.invoice_number} onChange={(e) => updateField('invoice_number', e.target.value)} />
                <input className="dashboard-form-control" placeholder="Services Summary" value={form.services_summary} onChange={(e) => updateField('services_summary', e.target.value)} />
                <input className="dashboard-form-control" type="number" placeholder="Amount" value={form.amount} onChange={(e) => updateField('amount', e.target.value)} />
                <input className="dashboard-form-control" type="number" placeholder="Insurance Covered" value={form.insurance_coverage_amount} onChange={(e) => updateField('insurance_coverage_amount', e.target.value)} />
                <select className="dashboard-form-control" value={form.preferred_payment_method} onChange={(e) => updateField('preferred_payment_method', e.target.value)}>
                  <option value="">Select payment method...</option>
                  {paymentMethods.map((method) => (
                    <option key={method.id} value={method.name}>{method.name}</option>
                  ))}
                </select>
              </div>
              <div className="dashboard-invoice-preview">
                <div className="dashboard-invoice-line"><span>Total</span><strong>{currencySymbol}{totalNet.toLocaleString('en-IN')}</strong></div>
              </div>
              <div className="dashboard-modal-actions">
                <button type="button" className="dashboard-secondary-button" onClick={() => setOpen(false)}>Cancel</button>
                <button type="submit" className="dashboard-action-button">Generate & Print</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminBillingPage;
