const { StatusCodes } = require('http-status-codes');
const asyncHandler = require('../../common/utils/asyncHandler');
const sendResponse = require('../../common/utils/response');
const service = require('./questions.service');

const listQuestions = asyncHandler(async (req, res) => {
  const data = await service.listQuestions(req.query);
  return sendResponse(res, StatusCodes.OK, 'Questions fetched', data);
});

const getQuestionCoverage = asyncHandler(async (req, res) => {
  const data = await service.getQuestionCoverage();
  return sendResponse(res, StatusCodes.OK, 'Question coverage fetched', data);
});

const createQuestion = asyncHandler(async (req, res) => {
  const data = await service.createQuestion(req.body);
  return sendResponse(res, StatusCodes.CREATED, 'Question created', data);
});

const updateQuestion = asyncHandler(async (req, res) => {
  const data = await service.updateQuestion(Number(req.params.questionId), req.body);
  return sendResponse(res, StatusCodes.OK, 'Question updated', data);
});

const deleteQuestion = asyncHandler(async (req, res) => {
  const data = await service.deleteQuestion(Number(req.params.questionId));
  return sendResponse(res, StatusCodes.OK, 'Question deleted', data);
});

const importQuestions = asyncHandler(async (req, res) => {
  const data = await service.importQuestions(req.body.questions);
  return sendResponse(res, StatusCodes.CREATED, 'Questions imported', data);
});

const getExam = asyncHandler(async (req, res) => {
  const data = await service.getExam(req.user.id);
  return sendResponse(res, StatusCodes.OK, 'Exam fetched', data);
});

const submitExam = asyncHandler(async (req, res) => {
  const data = await service.submitExam(req.user.id, req.body.answers, req.body.round_type);
  return sendResponse(res, StatusCodes.OK, 'Exam submitted', data);
});
const logViolation=asyncHandler(async(req,res)=>sendResponse(res,StatusCodes.CREATED,'Violation logged',await service.logViolation(req.user.id,req.body)));
const startExam=asyncHandler(async(req,res)=>sendResponse(res,StatusCodes.CREATED,'Assessment started',await service.logAssessmentStarted(req.user.id)));

const listSubmittedAttempts = asyncHandler(async (req, res) => {
  const data = await service.listSubmittedAttempts(req.query,req.user);
  return sendResponse(res, StatusCodes.OK, 'Submitted assessments fetched', data);
});

const actOnAttempt = asyncHandler(async (req, res) => {
  const data = await service.actOnAttempt(Number(req.params.attemptId), req.body, req.user);
  return sendResponse(res, StatusCodes.OK, 'Recruiter action saved', data);
});

const escapeCell = (value) => {
  const text = value === undefined || value === null ? '' : String(value);
  return `"${text.replace(/"/g, '""')}"`;
};

const escapeHtml = (value) => {
  const text = value === undefined || value === null ? '' : String(value);
  return text.replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[char]));
};

const decisionLabel = (status) => (status === 'rejected' ? 'Rejected' : 'Selected');

const toColumnName = (index) => {
  let value = index + 1;
  let name = '';
  while (value > 0) {
    const remainder = (value - 1) % 26;
    name = String.fromCharCode(65 + remainder) + name;
    value = Math.floor((value - 1) / 26);
  }
  return name;
};

const crcTable = (() => {
  const table = [];
  for (let index = 0; index < 256; index += 1) {
    let crc = index;
    for (let bit = 0; bit < 8; bit += 1) {
      crc = crc & 1 ? 0xedb88320 ^ (crc >>> 1) : crc >>> 1;
    }
    table[index] = crc >>> 0;
  }
  return table;
})();

const crc32 = (buffer) => {
  let crc = 0xffffffff;
  for (const byte of buffer) {
    crc = crcTable[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
};

const getDosDateTime = () => {
  const now = new Date();
  const time = (now.getHours() << 11) | (now.getMinutes() << 5) | Math.floor(now.getSeconds() / 2);
  const date = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate();
  return { date, time };
};

const createZip = (files) => {
  const localParts = [];
  const centralParts = [];
  const { date, time } = getDosDateTime();
  let offset = 0;

  files.forEach((file) => {
    const name = Buffer.from(file.name);
    const content = Buffer.from(file.content);
    const crc = crc32(content);

    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(0, 6);
    local.writeUInt16LE(0, 8);
    local.writeUInt16LE(time, 10);
    local.writeUInt16LE(date, 12);
    local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(content.length, 18);
    local.writeUInt32LE(content.length, 22);
    local.writeUInt16LE(name.length, 26);
    local.writeUInt16LE(0, 28);
    localParts.push(local, name, content);

    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50, 0);
    central.writeUInt16LE(20, 4);
    central.writeUInt16LE(20, 6);
    central.writeUInt16LE(0, 8);
    central.writeUInt16LE(0, 10);
    central.writeUInt16LE(time, 12);
    central.writeUInt16LE(date, 14);
    central.writeUInt32LE(crc, 16);
    central.writeUInt32LE(content.length, 20);
    central.writeUInt32LE(content.length, 24);
    central.writeUInt16LE(name.length, 28);
    central.writeUInt16LE(0, 30);
    central.writeUInt16LE(0, 32);
    central.writeUInt16LE(0, 34);
    central.writeUInt16LE(0, 36);
    central.writeUInt32LE(0, 38);
    central.writeUInt32LE(offset, 42);
    centralParts.push(central, name);

    offset += local.length + name.length + content.length;
  });

  const centralDirectory = Buffer.concat(centralParts);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(0, 4);
  end.writeUInt16LE(0, 6);
  end.writeUInt16LE(files.length, 8);
  end.writeUInt16LE(files.length, 10);
  end.writeUInt32LE(centralDirectory.length, 12);
  end.writeUInt32LE(offset, 16);
  end.writeUInt16LE(0, 20);

  return Buffer.concat([...localParts, centralDirectory, end]);
};

const buildXlsxWorkbook = (worksheets) => {
  const worksheetFiles = worksheets.map((sheet, sheetIndex) => {
    const rows = [sheet.headers, ...sheet.rows];
    const rowXml = rows.map((row, rowIndex) => {
      const cells = row.map((value, cellIndex) => {
        const ref = `${toColumnName(cellIndex)}${rowIndex + 1}`;
        return `<c r="${ref}" t="inlineStr"><is><t>${escapeHtml(value)}</t></is></c>`;
      }).join('');
      return `<row r="${rowIndex + 1}">${cells}</row>`;
    }).join('');
    return {
      name: `xl/worksheets/sheet${sheetIndex + 1}.xml`,
      content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <sheetData>${rowXml}</sheetData>
</worksheet>`
    };
  });

  const contentTypes = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  ${worksheets.map((_, index) => `<Override PartName="/xl/worksheets/sheet${index + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}
</Types>`;

  const rootRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`;

  const workbook = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets>
    ${worksheets.map((sheet, index) => `<sheet name="${escapeHtml(sheet.name)}" sheetId="${index + 1}" r:id="rId${index + 1}"/>`).join('')}
  </sheets>
</workbook>`;

  const workbookRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  ${worksheets.map((_, index) => `<Relationship Id="rId${index + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${index + 1}.xml"/>`).join('')}
</Relationships>`;

  return createZip([
    { name: '[Content_Types].xml', content: contentTypes },
    { name: '_rels/.rels', content: rootRels },
    { name: 'xl/workbook.xml', content: workbook },
    { name: 'xl/_rels/workbook.xml.rels', content: workbookRels },
    ...worksheetFiles
  ]);
};

const exportRoundDecisionReport = asyncHandler(async (req, res) => {
  const rows = await service.listRoundDecisionReport();
  const roundSheets = [
    { key: 'aptitude', round: 'Aptitude and Reasoning', selected: 'Aptitude Selected', rejected: 'Aptitude Rejected' },
    { key: 'jam', round: 'Offline JAM Round', selected: 'JAM Selected', rejected: 'JAM Rejected' },
    { key: 'technical', round: 'Technical Assessment', selected: 'Technical Selected', rejected: 'Technical Rejected' },
    { key: 'technical_interview', round: 'Technical Interview', selected: 'Tech Interview Selected', rejected: 'Tech Interview Rejected' },
    { key: 'hr_interview', round: 'HR Interview', selected: 'HR Interview Selected', rejected: 'HR Interview Rejected' }
  ];
  const headers = [
    'Student Name',
    'Email',
    'Phone',
    'Registration Number',
    'College',
    'Branch',
    'Academic Year',
    'Company',
    'Job Role',
    'Round',
    'Decision',
    'Score',
    'Submitted At',
    'Recruiter Remarks'
  ];

  const rowValues = (row) => [
    row.student_name,
    row.email,
    row.phone,
    row.registration_number,
    row.college_name,
    row.branch,
    row.academic_year,
    row.company_name,
    row.job_role,
    row.round_name,
    decisionLabel(row.status),
    row.score,
    row.submitted_at ? new Date(row.submitted_at).toISOString() : '',
    row.recruiter_remarks
  ];

  const selectedOnlySheet = roundSheets.find((sheet) => sheet.key === req.query.sheet);
  const worksheets = selectedOnlySheet ? [
    {
      name: selectedOnlySheet.selected,
      headers,
      rows: rows
        .filter((row) => row.round_name === selectedOnlySheet.round && row.status !== 'rejected')
        .map(rowValues)
    }
  ] : roundSheets.flatMap((sheet) => [
    {
      name: sheet.selected,
      headers,
      rows: rows
        .filter((row) => row.round_name === sheet.round && row.status !== 'rejected')
        .map(rowValues)
    },
    {
      name: sheet.rejected,
      headers,
      rows: rows
        .filter((row) => row.round_name === sheet.round && row.status === 'rejected')
        .map(rowValues)
    }
  ]);

  const workbook = buildXlsxWorkbook(worksheets);

  const filename = selectedOnlySheet
    ? `${selectedOnlySheet.key.replace(/_/g, '-')}-selected-students.xlsx`
    : 'candidate-stage-wise-selection-report.xlsx';

  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  return res.status(StatusCodes.OK).send(workbook);
});

const exportSelectedStudents = asyncHandler(async (req, res) => {
  const rows = await service.listSelectedForNextRound();
  const headers = [
    'Student Name',
    'Email',
    'Phone',
    'Registration Number',
    'College',
    'Branch',
    'Academic Year',
    'Company',
    'Job Role',
    'Cleared Round',
    'Submitted At',
    'Recruiter Remarks'
  ];
  const csv = [
    headers.map(escapeCell).join(','),
    ...rows.map((row) => [
      row.student_name,
      row.email,
      row.phone,
      row.registration_number,
      row.college_name,
      row.branch,
      row.academic_year,
      row.company_name,
      row.job_role,
      row.cleared_round,
      row.submitted_at ? new Date(row.submitted_at).toISOString() : '',
      row.recruiter_remarks
    ].map(escapeCell).join(','))
  ].join('\r\n');

  res.setHeader('Content-Type', 'application/vnd.ms-excel; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="selected-next-round-students.csv"');
  return res.status(StatusCodes.OK).send(csv);
});

module.exports = {
  listQuestions,
  getQuestionCoverage,
  createQuestion,
  updateQuestion,
  deleteQuestion,
  importQuestions,
  getExam,
  submitExam,
  listSubmittedAttempts,
  actOnAttempt,
  exportSelectedStudents,
  exportRoundDecisionReport
  ,logViolation
  ,startExam
};
