import { useMemo, useState } from 'react';

const fallbackDoctors = [
  { id: 1, full_name: 'Rajesh Kumar', specialization: 'Cardiologist', experience_years: 12, consultation_fee: 1200, patients_count: 142, rating: 4.9, status: 'Available', tone: 'teal' },
  { id: 2, full_name: 'Meera Nair', specialization: 'Neurologist', experience_years: 8, consultation_fee: 1500, patients_count: 98, rating: 4.8, status: 'Available', tone: 'blue' },
  { id: 3, full_name: 'Vikram Singh', specialization: 'Orthopaedics', experience_years: 15, consultation_fee: 1600, patients_count: 211, rating: 4.9, status: 'In Surgery', tone: 'amber' },
  { id: 4, full_name: 'Anjali Desai', specialization: 'Oncologist', experience_years: 10, consultation_fee: 1800, patients_count: 76, rating: 4.7, status: 'Available', tone: 'rose' },
  { id: 5, full_name: 'Suresh Pillai', specialization: 'Paediatrician', experience_years: 9, consultation_fee: 1100, patients_count: 189, rating: 4.8, status: 'Available', tone: 'purple' },
  { id: 6, full_name: 'Priya Ghosh', specialization: 'Gynaecologist', experience_years: 11, consultation_fee: 1300, patients_count: 134, rating: 4.9, status: 'Off Duty', tone: 'teal' },
  { id: 7, full_name: 'Amar Trivedi', specialization: 'General Surgeon', experience_years: 18, consultation_fee: 1700, patients_count: 267, rating: 4.6, status: 'Available', tone: 'blue' },
  { id: 8, full_name: 'Sonia Reddy', specialization: 'Dermatologist', experience_years: 6, consultation_fee: 950, patients_count: 90, rating: 4.7, status: 'Available', tone: 'amber' }
];

const toneByIndex = ['teal', 'blue', 'amber', 'rose', 'purple', 'teal', 'blue', 'amber'];

const DoctorDirectory = ({
  doctors = [],
  title,
  subtitle,
  dashboard = false,
  showActions = false,
  onFilter,
  onAction,
  actionLabel = '+ Add Doctor'
}) => {
  const [query, setQuery] = useState('');

  const directoryDoctors = useMemo(() => {
    const source = doctors.length ? doctors : fallbackDoctors;

    return source
      .map((doctor, index) => ({
        ...doctor,
        tone: doctor.tone || toneByIndex[index % toneByIndex.length],
        patients_count: doctor.patients_count || 70 + index * 24,
        rating: doctor.rating || (4.6 + ((index % 4) * 0.1)).toFixed(1),
        status: doctor.status || 'Available'
      }))
      .filter((doctor) => {
        if (!query.trim()) return true;
        const haystack = `${doctor.full_name} ${doctor.specialization}`.toLowerCase();
        return haystack.includes(query.toLowerCase());
      });
  }, [doctors, query]);

  return (
    <div className={dashboard ? 'doctor-directory-dashboard' : 'doctor-directory-public'}>
      <div className="doctor-directory-head">
        <div>
          <div className={dashboard ? 'dashboard-section-title' : 'doctor-directory-title'}>{title}</div>
          {subtitle && <div className={dashboard ? 'dashboard-section-copy' : 'doctor-directory-copy'}>{subtitle}</div>}
        </div>
        <div className="doctor-directory-tools">
          <input
            className={dashboard ? 'dashboard-form-control doctor-directory-search' : 'input doctor-directory-search'}
            placeholder="Search doctors or specializations"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {showActions && (
            <>
              <button type="button" className="dashboard-secondary-button" onClick={onFilter}>Filter</button>
              <button type="button" className="dashboard-action-button" onClick={onAction}>{actionLabel}</button>
            </>
          )}
        </div>
      </div>

      <div className="doctor-directory-grid">
        {directoryDoctors.map((doctor) => {
          const initials = doctor.full_name
            .split(' ')
            .map((part) => part[0])
            .join('')
            .slice(0, 2)
            .toUpperCase();

          return (
            <article key={doctor.id} className="doctor-directory-card">
              <div className={`doctor-directory-avatar ${doctor.tone}`}>{initials}</div>
              <div className="doctor-directory-name">Dr. {doctor.full_name}</div>
              <div className="doctor-directory-specialization">{doctor.specialization}</div>
              <div className={`doctor-directory-status ${doctor.status === 'Available' ? 'teal' : doctor.status === 'Off Duty' ? 'rose' : 'amber'}`}>
                {doctor.status}
              </div>
              <div className="doctor-directory-stats">
                <div>
                  <div className="doctor-directory-stat-value">{doctor.patients_count}</div>
                  <div className="doctor-directory-stat-label">Patients</div>
                </div>
                <div>
                  <div className="doctor-directory-stat-value">{doctor.rating}</div>
                  <div className="doctor-directory-stat-label">Rating</div>
                </div>
                <div>
                  <div className="doctor-directory-stat-value">{doctor.experience_years}y</div>
                  <div className="doctor-directory-stat-label">Exp</div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};

export default DoctorDirectory;
