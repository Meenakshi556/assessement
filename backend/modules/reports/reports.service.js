const model = require('./reports.model');

const getAnalytics = async () => {
  const [registrationTrend, roundPerformance, studentStats] = await Promise.all([
    model.getRegistrationTrend(),
    model.getRoundPerformance(),
    model.getStudentStats()
  ]);

  return { registrationTrend, roundPerformance, studentStats };
};

module.exports = { getAnalytics };
