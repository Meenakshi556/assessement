import { useEffect, useState } from 'react';
import api from '../services/api';

const usePatientProfile = (enabled = true) => {
  const [patientProfile, setPatientProfile] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!enabled) return;

    const fetchProfile = async () => {
      setLoading(true);
      try {
        const { data } = await api.get('/patients/me');
        setPatientProfile(data.data);
      } catch {
        setPatientProfile(null);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [enabled]);

  return { patientProfile, loading };
};

export default usePatientProfile;