import { useEffect, useState } from 'react';
import DoctorDirectory from '../../components/DoctorDirectory';
import api from '../../services/api';

const DoctorsPage = () => {
  const [doctors, setDoctors] = useState([]);

  useEffect(() => {
    api.get('/doctors').then((res) => setDoctors(res.data.data)).catch(() => setDoctors([]));
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <DoctorDirectory
        doctors={doctors}
        title="Medical Staff"
        subtitle="Explore our specialists, compare experience, and find the right doctor for your care."
      />
    </div>
  );
};

export default DoctorsPage;
