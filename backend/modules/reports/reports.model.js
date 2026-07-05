const getRegistrationTrend = async () => [
  { day: 'Mon', registrations: 210 },
  { day: 'Tue', registrations: 360 },
  { day: 'Wed', registrations: 420 },
  { day: 'Thu', registrations: 390 },
  { day: 'Fri', registrations: 510 }
];

const getRoundPerformance = async () => [
  { round_name: 'Aptitude', pass_rate: 68 },
  { round_name: 'JAM', pass_rate: 74 },
  { round_name: 'Technical Test', pass_rate: 53 },
  { round_name: 'Technical Interview', pass_rate: 61 },
  { round_name: 'HR Interview', pass_rate: 82 }
];

const getStudentStats = async () => ({
  total_students: 2847,
  approved_students: 1934,
  selected_students: 128
});

module.exports = { getRegistrationTrend, getRoundPerformance, getStudentStats };
