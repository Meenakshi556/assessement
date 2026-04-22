const model = require('./reports.model');

const getAnalytics = async () => {
  const [revenue, doctorPerformance, patientStats] = await Promise.all([
    model.getRevenueSummary(),
    model.getDoctorPerformance(),
    model.getPatientStats()
  ]);

  return { revenue, doctorPerformance, patientStats };
};

module.exports = { getAnalytics };