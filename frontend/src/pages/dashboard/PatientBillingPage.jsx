import { useEffect, useState } from 'react';
import api from '../../services/api';
import usePatientProfile from '../../hooks/usePatientProfile';

const PatientBillingPage = () => {
  const { patientProfile } = usePatientProfile(true);
  const currencySymbol = import.meta.env.VITE_CURRENCY_SYMBOL || 'Rs';
  const [bills, setBills] = useState([]);
  const [paymentMethods, setPaymentMethods] = useState([]);

  useEffect(() => {
    api.get('/billing/payment-methods').then((res) => setPaymentMethods(res.data.data)).catch(() => setPaymentMethods([]));
  }, []);

  useEffect(() => {
    if (!patientProfile?.id) return;
    api.get(`/billing/${patientProfile.id}`).then((res) => setBills(res.data.data)).catch(() => setBills([]));
  }, [patientProfile?.id]);

  return (
    <div className="dashboard-page-stack">
      <section className="dashboard-section-head">
        <div>
          <div className="dashboard-section-title">Billing Center</div>
          <div className="dashboard-section-copy">Track invoices, balances, and available payment methods in one place.</div>
        </div>
      </section>

      <section className="dashboard-panel-card">
        <div className="dashboard-panel-head">
          <div className="dashboard-panel-title">Available Payment Methods</div>
        </div>
        <div className="dashboard-panel-body">
          <div className="billing-filter-row">
            {paymentMethods.map((method) => (
              <span key={method.id} className="billing-filter-chip active">{method.name}</span>
            ))}
          </div>
        </div>
      </section>

      <section className="dashboard-grid-two">
        {bills.map((bill) => (
          <article key={bill.id} className="dashboard-panel-card">
            <div className="dashboard-panel-head">
              <div>
                <div className="dashboard-panel-title">Invoice {bill.invoice_number}</div>
                <div className="dashboard-panel-subtitle">Due {bill.due_date || 'TBD'} | {bill.services_summary || 'Hospital Services'}</div>
              </div>
              <span className={`diagnostics-pill ${bill.computed_status === 'paid' ? 'teal' : bill.computed_status === 'overdue' ? 'rose' : 'amber'}`}>
                {bill.computed_status || bill.status}
              </span>
            </div>
            <div className="dashboard-panel-body">
              <div className="dashboard-billing-amount">{currencySymbol}{Number(bill.net_due || bill.net_amount).toLocaleString('en-IN')}</div>
              <div className="dashboard-mini-copy">
                Base: {currencySymbol}{bill.amount} | Insurance: {currencySymbol}{bill.insurance_coverage_amount || 0} | Paid: {currencySymbol}{bill.amount_paid_total || 0}
              </div>
            </div>
          </article>
        ))}
      </section>
    </div>
  );
};

export default PatientBillingPage;
