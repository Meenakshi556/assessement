from pathlib import Path

from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import inch
from reportlab.platypus import Image, PageBreak, Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle


ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "output" / "pdf" / "AmivelTech_Hiring_Assessment_Platform_Documentation.pdf"
LOGO = ROOT / "frontend" / "src" / "images" / "logo.png"


styles = getSampleStyleSheet()

styles.add(
    ParagraphStyle(
        name="CoverTitle",
        parent=styles["Title"],
        fontName="Helvetica-Bold",
        fontSize=28,
        leading=34,
        alignment=TA_CENTER,
        textColor=colors.HexColor("#0b1f47"),
        spaceAfter=14,
    )
)
styles.add(
    ParagraphStyle(
        name="CoverSub",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=12,
        leading=18,
        alignment=TA_CENTER,
        textColor=colors.HexColor("#53657f"),
        spaceAfter=8,
    )
)
styles.add(
    ParagraphStyle(
        name="H1Custom",
        parent=styles["Heading1"],
        fontName="Helvetica-Bold",
        fontSize=18,
        leading=23,
        textColor=colors.HexColor("#0b1f47"),
        spaceBefore=10,
        spaceAfter=9,
    )
)
styles.add(
    ParagraphStyle(
        name="H2Custom",
        parent=styles["Heading2"],
        fontName="Helvetica-Bold",
        fontSize=13,
        leading=17,
        textColor=colors.HexColor("#16428f"),
        spaceBefore=8,
        spaceAfter=6,
    )
)
styles.add(
    ParagraphStyle(
        name="BodyCustom",
        parent=styles["BodyText"],
        fontName="Helvetica",
        fontSize=9.4,
        leading=13.2,
        textColor=colors.HexColor("#1f2f46"),
        spaceAfter=6,
    )
)
styles.add(
    ParagraphStyle(
        name="Small",
        parent=styles["BodyText"],
        fontName="Helvetica",
        fontSize=8.2,
        leading=11.4,
        textColor=colors.HexColor("#384963"),
    )
)
styles.add(
    ParagraphStyle(
        name="TableHeader",
        parent=styles["BodyText"],
        fontName="Helvetica-Bold",
        fontSize=8.2,
        leading=10.5,
        textColor=colors.white,
        alignment=TA_LEFT,
    )
)
styles.add(
    ParagraphStyle(
        name="TableCell",
        parent=styles["BodyText"],
        fontName="Helvetica",
        fontSize=7.7,
        leading=10.2,
        textColor=colors.HexColor("#1f2f46"),
    )
)


def p(text, style="BodyCustom"):
    return Paragraph(text, styles[style])


def bullet(items):
    rows = []
    for item in items:
        rows.append([p("-", "BodyCustom"), p(item, "BodyCustom")])
    t = Table(rows, colWidths=[0.16 * inch, 6.05 * inch], hAlign="LEFT")
    t.setStyle(
        TableStyle(
            [
                ("VALIGN", (0, 0), (-1, -1), "TOP"),
                ("LEFTPADDING", (0, 0), (-1, -1), 0),
                ("RIGHTPADDING", (0, 0), (-1, -1), 2),
                ("TOPPADDING", (0, 0), (-1, -1), 0),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 1),
            ]
        )
    )
    return t


def table(headers, rows, widths=None):
    data = [[p(h, "TableHeader") for h in headers]]
    for row in rows:
        data.append([p(str(cell), "TableCell") for cell in row])
    if widths is None:
        widths = [None] * len(headers)
    t = Table(data, colWidths=widths, repeatRows=1, hAlign="LEFT")
    t.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#16428f")),
                ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
                ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
                ("GRID", (0, 0), (-1, -1), 0.35, colors.HexColor("#d8e3f5")),
                ("BACKGROUND", (0, 1), (-1, -1), colors.HexColor("#fbfdff")),
                ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#f6f9ff")]),
                ("VALIGN", (0, 0), (-1, -1), "TOP"),
                ("LEFTPADDING", (0, 0), (-1, -1), 5),
                ("RIGHTPADDING", (0, 0), (-1, -1), 5),
                ("TOPPADDING", (0, 0), (-1, -1), 5),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
            ]
        )
    )
    return t


def section(title):
    return p(title, "H1Custom")


def sub(title):
    return p(title, "H2Custom")


def page_footer(canvas, doc):
    canvas.saveState()
    width, height = A4
    canvas.setStrokeColor(colors.HexColor("#d8e3f5"))
    canvas.line(doc.leftMargin, 0.58 * inch, width - doc.rightMargin, 0.58 * inch)
    canvas.setFont("Helvetica", 7.5)
    canvas.setFillColor(colors.HexColor("#53657f"))
    canvas.drawString(doc.leftMargin, 0.38 * inch, "AmivelTech Hiring Assessment Platform - Complete Project Documentation")
    canvas.drawRightString(width - doc.rightMargin, 0.38 * inch, f"Page {doc.page}")
    canvas.restoreState()


project_files = [
    ["Root", "README.md, package.json", "Project notes and root dependency metadata."],
    ["Backend", "backend/app.js, server.js, common/, modules/", "Express API, middleware, configuration, models, services, controllers, routes."],
    ["Frontend", "frontend/src/App.jsx, pages/, components/, layouts/, styles/", "React/Vite single page application and responsive UI styling."],
    ["Database", "database/schema.sql, seed.sql", "PostgreSQL tables, indexes, seed roles, colleges, templates, subjects, and sample questions."],
    ["Assets", "frontend/src/images/logo.png, main.png", "Brand and visual assets used in public and dashboard pages."],
]

tech_stack = [
    ["Frontend framework", "React 18.3.1", "Component-based UI and stateful dashboard pages."],
    ["Build tool", "Vite 5.4.8", "Fast local development and production build bundling."],
    ["Routing", "react-router-dom 6.26.2", "Public routes, dashboard nested routes, redirects, and protected routing."],
    ["HTTP client", "Axios 1.7.7", "Central API client with Bearer token interceptor."],
    ["Charts", "Chart.js 4.4.4 and react-chartjs-2 5.2.0", "Analytics dashboards with bar and doughnut charts."],
    ["Styling", "Tailwind CSS, PostCSS, custom CSS", "Utility classes plus large custom stylesheet for public pages and dashboards."],
    ["Backend runtime", "Node.js with Express 4.19.2", "REST API server and middleware pipeline."],
    ["Security", "Helmet, CORS, bcryptjs, JWT", "HTTP hardening, allowed origins, password hashing, stateless sessions."],
    ["Validation", "Zod", "Schema validation on API payloads and query params."],
    ["Database", "PostgreSQL with pg", "Relational persistence for users, drives, rounds, questions, attempts, logs, and exports."],
]

roles = [
    ["Admin", "Complete platform control: users, students, recruiters, drives, reviews, analytics, exports, question bank, publication decisions."],
    ["Recruiter", "Creates or manages assigned hiring drives, controls candidate progression, reviews submissions, exports decisions, and uses the question bank."],
    ["Coordinator", "College-focused operational role that can view/control students and drive activity where allowed."],
    ["Evaluator", "Evaluation-focused role for review boards and candidate assessment operations."],
    ["Student", "Candidate account that registers for published drives, attends online rounds, and views permitted progress/results."],
]

frontend_pages = [
    ["HomePage.jsx", "/", "Public landing page with AmivelTech branding, hero copy, platform metrics, round engine cards, and module list. The hero title/kicker received the polished font update and the assessment progress card was removed."],
    ["DrivesPage.jsx", "/drives", "Loads published hiring drives from /drives/public and presents drive cards with college, location, schedule, company, role, assessment type, and registration link."],
    ["AssessmentFlowPage.jsx", "/assessment-flow", "Explains the assessment flow with a mock test shell and checklist style module list."],
    ["LoginPage.jsx", "/login", "Authenticates users through AuthContext and routes them to dashboard experience."],
    ["RegisterPage.jsx", "/register?drive=:id", "Registers students only through a published drive, including personal details, college, branch, academic year, and password."],
    ["AdminDashboardPage.jsx", "/dashboard/admin", "Command center with stats, quick actions, pass-rate chart, timeline, weighted scoring, audit activity, registration trend, and live activity polling."],
    ["AdminDrivesPage.jsx", "/dashboard/admin/drives", "Create, edit, delete, publish/hide drives, publish/hide results, assign recruiter, and manage drive metadata."],
    ["AdminStudentsPage.jsx", "/dashboard/admin/students", "Student registry with search/status filters, create student flow, temporary password display, and progress badges."],
    ["AdminRecruitersPage.jsx", "/dashboard/admin/recruiters", "Recruiter CRUD with company/team data and temporary password generation."],
    ["AdminUsersPage.jsx", "/dashboard/admin/users", "User listing and admin password reset workflow."],
    ["AdminReviewsPage.jsx", "/dashboard/admin/reviews", "Review CRUD with status/rating/comment tracking."],
    ["AdminExportsPage.jsx", "/dashboard/admin/exports", "Downloads export datasets from /exports/:type."],
    ["AdminAnalyticsPage.jsx", "/dashboard/admin/reports", "Analytics page with cards, branch chart, selection chart, and live analytics polling."],
    ["QuestionBankPage.jsx", "/dashboard/*/question-bank", "Question create/edit/delete/import page with JSON bulk import, exam type, marks, negative marks, difficulty, and active status."],
    ["RecruiterDashboardPage.jsx", "/dashboard/recruiter", "Recruiter workspace with assigned drives, create-drive modal, candidate round control, performance modal, question coverage, and export controls."],
    ["CandidateRoundControlPage.jsx", "/dashboard/recruiter/round-control", "Candidate table by round, action controls, Excel export, and question-level performance details."],
    ["CandidateDashboardPage.jsx", "/dashboard/candidate", "Student assessment portal with fullscreen start, timer, question navigation, answers, submit flow, and anti-cheating violation logging."],
    ["CandidateResultsPage.jsx", "Imported but not routed in App.jsx", "Displays candidate results from /drives/candidate/results when a route is added or linked."],
    ["CandidateOfferPage.jsx", "Imported file present but not routed in App.jsx", "Offer related dashboard page available in source structure."],
    ["InterviewNotesPage.jsx", "/dashboard/recruiter/interview-notes", "Structured recruiter feedback UI and recent note timeline."],
]

frontend_components = [
    ["App.jsx", "Defines all public and dashboard routes, nested dashboard layout, role-based ProtectedRoute wrappers, and fallback redirect."],
    ["Navbar.jsx", "Public sticky navigation with logo, Platform, Hiring Drives, Assessment Flow, Login, Candidate Register, Dashboard, and Logout controls."],
    ["Sidebar.jsx", "Role-specific dashboard navigation for admin, recruiter, student, coordinator, and evaluator."],
    ["DashboardLayout.jsx", "Shared dashboard shell with sidebar, topbar, search field, date, notifications, user menu, settings modal, password change form, and Outlet."],
    ["ProtectedRoute.jsx", "Redirects unauthenticated users to login and users without required roles to home."],
    ["AuthContext.jsx", "Stores token/user in localStorage, exposes login, register, logout, and isAuthenticated."],
    ["api.js", "Axios instance using VITE_API_BASE_URL or localhost:5000/api/v1; attaches Authorization Bearer token."],
    ["downloads.js", "Utility layer for downloaded export blobs."],
    ["index.css", "Central CSS for public assessment site, dashboard layout, cards, tables, modals, charts, forms, responsiveness, and recently updated hero typography."],
]

backend_modules = [
    ["auth", "/api/v1/auth", "Register, login, change password, JWT session creation, password hashing, student registration handling."],
    ["users", "/api/v1/users", "User listing, student list/create, recruiter list/create/update/delete, admin password reset."],
    ["drives", "/api/v1/drives", "Public and protected drive listing, create/update/delete, publish/hide drive, publish/hide results, candidate result visibility."],
    ["questions", "/api/v1/questions", "Question bank CRUD, JSON import, coverage counts, student exam generation, exam start, submit, violation logging, submitted attempts, round decisions, exports."],
    ["reports", "/api/v1/reports", "Analytics endpoint for dashboard reporting."],
    ["reviews", "/api/v1/reviews", "Review list/create/update/delete with rating, comments, and status."],
    ["jam", "/api/v1/jam", "JAM schedule listing/creation and attendance marking."],
    ["notifications", "/api/v1/notifications", "Notification listing, create, mark read, live activity feed, live analytics."],
    ["exports", "/api/v1/exports", "CSV/Excel-style export endpoint by export type."],
    ["posts", "/api/v1/posts", "Website/admin post routes remain in the codebase for compatibility."],
]

api_routes = [
    ["POST", "/auth/register", "Public", "Create account; student payload also creates student profile."],
    ["POST", "/auth/login", "Public", "Validate credentials and return JWT plus user profile."],
    ["POST", "/auth/change-password", "Authenticated", "Change password and return refreshed session."],
    ["GET", "/drives/public", "Public", "List published drives for public registration."],
    ["GET", "/drives", "Admin, coordinator, evaluator, recruiter, student", "List drives, scoped by backend model/user."],
    ["POST", "/drives", "Admin, coordinator, recruiter", "Create a hiring drive and notify recruiter."],
    ["PUT", "/drives/:driveId", "Admin, coordinator, recruiter", "Update drive fields and activity log."],
    ["DELETE", "/drives/:driveId", "Admin", "Delete drive."],
    ["POST", "/drives/:driveId/publish", "Admin, coordinator, recruiter", "Set drive visibility to published."],
    ["POST", "/drives/:driveId/hide", "Admin, coordinator, recruiter", "Set drive visibility to hidden."],
    ["POST", "/drives/:driveId/publish-results", "Admin, coordinator", "Allow candidates to view results."],
    ["POST", "/drives/:driveId/hide-results", "Admin, coordinator", "Hide candidate result visibility."],
    ["GET", "/drives/candidate/results", "Student", "Return candidate results only when published."],
    ["GET", "/users", "Admin", "List users."],
    ["GET", "/users/students", "Admin, coordinator, evaluator, recruiter", "List/search students."],
    ["POST", "/users/students", "Admin, coordinator", "Create student and temporary password."],
    ["GET", "/users/recruiters", "Admin, coordinator", "List/search recruiters."],
    ["POST", "/users/recruiters", "Admin", "Create recruiter and temporary password."],
    ["PUT", "/users/recruiters/:recruiterId", "Admin", "Update recruiter user/company data."],
    ["DELETE", "/users/recruiters/:recruiterId", "Admin", "Delete recruiter account."],
    ["POST", "/users/:userId/reset-password", "Admin", "Generate or set temporary password for another user."],
    ["GET", "/questions", "Admin, coordinator, evaluator, recruiter", "List/search/filter questions."],
    ["POST", "/questions", "Admin, coordinator, recruiter", "Create a question."],
    ["PUT", "/questions/:questionId", "Admin, coordinator, recruiter", "Update a question."],
    ["DELETE", "/questions/:questionId", "Admin, coordinator, recruiter", "Delete a question."],
    ["POST", "/questions/import", "Admin, coordinator, recruiter", "Bulk import JSON question array."],
    ["GET", "/questions/coverage", "Admin, coordinator, evaluator, recruiter", "Return missing/available counts for aptitude and technical formats."],
    ["GET", "/questions/exam", "Student", "Return current exam state or next available questions."],
    ["POST", "/questions/exam/start", "Student", "Log assessment start."],
    ["POST", "/questions/exam/submit", "Student", "Submit answers and calculate score."],
    ["POST", "/questions/exam/violation", "Student", "Log anti-cheating violation."],
    ["GET", "/questions/attempts", "Admin, coordinator, evaluator, recruiter", "List submitted attempts for review."],
    ["POST", "/questions/attempts/:attemptId/action", "Admin, coordinator, evaluator, recruiter", "Move, hold, fail, or bypass a candidate."],
    ["GET", "/questions/round-decisions/export", "Admin, recruiter", "Export round decision report."],
    ["GET", "/questions/selected-next-round/export", "Admin, recruiter", "Export selected students for the next round."],
    ["GET", "/reports/analytics", "Admin, recruiter, evaluator", "Analytics data for dashboards."],
    ["GET/POST/PUT/DELETE", "/reviews", "Admin/coordinator/evaluator/recruiter, delete admin only", "Review management."],
    ["GET/POST", "/jam/schedules", "Mixed protected roles", "List and create JAM schedules."],
    ["POST", "/jam/attendance", "Admin, coordinator, recruiter, evaluator", "Mark JAM attendance."],
    ["GET/POST", "/notifications", "Authenticated, create admin/coordinator", "Notifications."],
    ["GET", "/notifications/activity-feed/live", "Admin, coordinator", "Live activity feed."],
    ["GET", "/notifications/analytics/live", "Admin, coordinator", "Live analytics."],
    ["GET", "/exports/:type", "Admin, coordinator, evaluator, recruiter", "Download report/export data by type."],
]

database_tables = [
    ["roles", "Role master records: admin, recruiter, coordinator, evaluator, student."],
    ["users", "Common account table with name, email, password_hash, phone, role, active flag, must_change_password."],
    ["colleges", "Approved colleges with coordinator assignment."],
    ["students", "Student profile linked to users, registration number, college, branch, academic year, gender, resume, approval status."],
    ["recruiters", "Recruiter profile linked to users, company and team."],
    ["hiring_drives", "Company/job/college/schedule/visibility/result publication data for recruitment drives."],
    ["drive_colleges", "Many-to-many link between drives and colleges."],
    ["drive_registrations", "Student registration per drive."],
    ["assessment_rounds", "Round metadata, order, duration, marks, weight, bypass/mandatory flags."],
    ["question_categories", "Question category master data."],
    ["question_subjects", "Subject master linked to categories."],
    ["questions", "Question bank with type, difficulty, text, options, correct answer, marks, negative marks, active flag, exam_type."],
    ["student_round_attempts", "Attempt lifecycle, score, status, evaluator, feedback, attendance, remarks, evaluation state, expiry."],
    ["answers", "Student response per question with awarded score."],
    ["jam_schedules", "JAM venue, reporting time, instructions, creator."],
    ["interviews", "Interview schedule, meeting link, feedback, rubric scores, status."],
    ["round_bypass_logs", "Audit trail for bypassed rounds with actor and reason."],
    ["activity_logs", "Action audit log with entity and metadata."],
    ["violation_logs", "Anti-cheating logs by attempt, type, severity, details."],
    ["reviews", "Reviewer notes, rating, status, comments against student/drive."],
    ["notifications", "User or role notifications, read flag, type, title/body."],
    ["email_templates", "Reusable message templates for registration, pass, interview, and final selection."],
]

features = [
    "Professional public AmivelTech platform landing page with logo, hero title, assessment metrics, round engine, admin-controlled modules, and polished typography.",
    "Published hiring drive listing and drive-specific student registration.",
    "Authentication with JWT, bcrypt password hashing, localStorage session persistence, and protected frontend routes.",
    "Role-based access control for admin, recruiter, coordinator, evaluator, and student workflows.",
    "Admin command center with stats, quick actions, charts, weighted scoring display, audit activity, live activity polling, and registration trend.",
    "Hiring drive CRUD with visibility controls, result publication controls, recruiter assignment, company/job/college/schedule metadata, and activity logging.",
    "Student registry with duplicate email/registration checks and temporary password generation.",
    "Recruiter management with company/team details and temporary password generation.",
    "Question bank with create, edit, delete, JSON import, MCQ/multiple/coding/subjective support, marks, negative marks, and exam type separation.",
    "Question coverage report for aptitude and technical formats.",
    "Candidate exam portal with fullscreen start, timer, answer capture, submission, and anti-cheating violation logging.",
    "Five-round assessment design: aptitude, offline JAM, technical assessment, technical interview, and HR interview.",
    "Recruiter/candidate round control with move-next, hold, fail, bypass, performance review, and export reports.",
    "Candidate result visibility controlled by drive publication state.",
    "JAM scheduling and attendance endpoints.",
    "Review management for ratings, comments, and status tracking.",
    "Notifications, live analytics, live activity feed, and dashboard notification UI.",
    "Exports for operational reports and round decision data.",
    "Responsive dashboard shell with sidebar, topbar, user menu, settings/password modal, tables, cards, charts, and modals.",
]

workflows = [
    ["Student registration", "Student opens published drive from /drives, registers from /register?drive=id, backend creates user and student profile, student can log in and access candidate dashboard."],
    ["Login/session", "Login calls /auth/login, backend verifies bcrypt hash, signs JWT, frontend stores amivel_token and amivel_user, Axios attaches Bearer token to protected calls."],
    ["Drive management", "Admin/recruiter creates drive, can keep hidden or publish, public page only shows published drives, results are separately published/hidden."],
    ["Question management", "Admin/recruiter creates or imports questions with category, subject, type, options, correct answer, marks, negative marks, and exam_type."],
    ["Assessment attempt", "Candidate starts fullscreen exam, /questions/exam/start logs start, /questions/exam returns active round questions, submit calculates score and stores answers."],
    ["Anti-cheating", "Candidate dashboard logs events such as fullscreen denial or assessment violations through /questions/exam/violation into violation_logs."],
    ["Recruiter review", "Recruiter/admin lists attempts, inspects performance, then moves to next round, holds, fails, or bypasses with reason."],
    ["Results", "Candidate results remain hidden until /drives/:id/publish-results is used; /drives/candidate/results filters accordingly."],
]

rounds = [
    ["1", "Aptitude and Reasoning", "30 minutes", "25 questions", "Quantitative Aptitude 10, Logical Reasoning 8, Verbal Ability 7."],
    ["2", "Offline JAM Round", "Offline/manual", "0 online questions", "Attendance/manual review path; can move or bypass to technical."],
    ["3", "Technical Assessment", "60 minutes", "25 questions", "Technical MCQs 20, Subjective Questions 3, Coding Problems 2."],
    ["4", "Technical Interview", "Manual", "Interview rubric", "Technical knowledge, problem solving, communication, feedback."],
    ["5", "HR Interview", "Manual", "Final review", "Leadership, cultural fit, final recruiter decision."],
]

setup_steps = [
    ["Database", "Create PostgreSQL database amivel_assessment; run database/schema.sql, then database/seed.sql."],
    ["Backend env", "Copy backend/.env.example to backend/.env and set DATABASE_URL, JWT_SECRET, CORS_ORIGIN, PORT, JWT_EXPIRES_IN."],
    ["Backend install/run", "cd backend; npm install; npm run seed:admin; npm run seed:recruiter if needed; npm run dev or npm start."],
    ["Frontend env", "Optionally set VITE_API_BASE_URL; default is http://localhost:5000/api/v1."],
    ["Frontend install/run", "cd frontend; npm install; npm run dev for local development; npm run build for production."],
]

security_notes = [
    "Passwords are hashed with bcryptjs before storage.",
    "JWT contains id, email, role, and full_name; backend RBAC checks req.user.role.",
    "Protected frontend routes check user.role_name before rendering dashboard pages.",
    "Helmet is enabled for HTTP security headers.",
    "CORS origin is configurable through CORS_ORIGIN.",
    "Zod validation is applied to many route payloads and query params.",
    "Anti-cheating events are written to violation_logs.",
    "Activity logs capture drive creation, deletion, visibility changes, and related operations.",
]

known_notes = [
    "CandidateResultsPage.jsx and CandidateOfferPage.jsx exist but are not currently wired into App.jsx routes.",
    "The posts module remains in the backend source for compatibility with earlier website/post functionality.",
    "README mentions assessment aliases such as /api/v1/students and /api/v1/question-bank, while app.js currently mounts users and questions under /api/v1/users and /api/v1/questions.",
    "Root package.json contains only axios and dotenv; active application dependencies live in frontend/package.json and backend/package.json.",
    "The build was verified after the recent UI change using the Vite production build. Vite reported the standard large chunk warning for the JS bundle.",
]


def build_story():
    story = []

    story.append(Spacer(1, 0.55 * inch))
    if LOGO.exists():
        story.append(Image(str(LOGO), width=2.25 * inch, height=1.05 * inch, kind="proportional"))
        story.append(Spacer(1, 0.25 * inch))
    story.append(p("AmivelTech Hiring Assessment Platform", "CoverTitle"))
    story.append(p("Complete Project Documentation", "CoverTitle"))
    story.append(p("Professional assessment system for campus hiring", "CoverSub"))
    story.append(p("Full-stack technical and feature documentation covering frontend, backend, database, APIs, workflows, modules, setup, and implementation details.", "CoverSub"))
    story.append(Spacer(1, 0.45 * inch))
    story.append(table(["Document Item", "Value"], [["Project", "AmivelTech Professional Hiring Assessment System"], ["Architecture", "React/Vite frontend, Express API backend, PostgreSQL database"], ["Prepared from", "Current project source code in C:/Users/sures/OneDrive/Documents/New project"], ["Date", "2026-07-04"]], [1.7 * inch, 4.4 * inch]))
    story.append(PageBreak())

    story.append(section("1. Executive Summary"))
    story.append(p("The AmivelTech Hiring Assessment Platform is a full-stack campus recruitment and online assessment system. It supports public hiring drive discovery, drive-specific student registration, secure login, role-based dashboards, multi-round assessment control, question bank operations, online aptitude/technical exams, manual recruiter review, result publication, analytics, notifications, exports, and audit/violation tracking."))
    story.append(p("The system is designed around five recruitment stages: Aptitude and Reasoning, Offline JAM Round, Technical Assessment, Technical Interview, and HR Interview. Admins and recruiters control hiring drives and candidate progression, while students complete assigned rounds from a protected candidate portal."))

    story.append(sub("Project File Map"))
    story.append(table(["Area", "Important files", "Purpose"], project_files, [1.1 * inch, 2.1 * inch, 3.1 * inch]))

    story.append(section("2. Feature Inventory"))
    story.append(bullet(features))

    story.append(section("3. Technology Stack"))
    story.append(table(["Layer", "Technology", "Usage"], tech_stack, [1.35 * inch, 2.05 * inch, 2.95 * inch]))

    story.append(section("4. Architecture"))
    story.append(p("The frontend is a React single page application built with Vite. Routing is handled in App.jsx with public routes and a nested dashboard route protected by role checks. DashboardLayout provides the shared dashboard frame, and individual pages call the backend through the centralized Axios API service."))
    story.append(p("The backend is an Express application. app.js installs security and parsing middleware, exposes /health, mounts feature modules under /api/v1, serves /uploads statically, and ends with a centralized error handler. server.js verifies the database connection with SELECT 1 before listening."))
    story.append(p("The database is PostgreSQL. schema.sql defines the relational model and indexes; seed.sql installs roles, colleges, question categories/subjects, email templates, and starter questions."))

    story.append(sub("Logical Request Flow"))
    story.append(bullet([
        "User interacts with React page or dashboard component.",
        "Component calls frontend/src/services/api.js.",
        "Axios adds Authorization: Bearer <token> from localStorage when available.",
        "Express receives request under /api/v1/*.",
        "Route applies auth, RBAC, and validate middleware as needed.",
        "Controller delegates to service; service enforces business rules and calls model.",
        "Model reads/writes PostgreSQL using pg.",
        "Response helper returns success, message, and data to frontend.",
    ]))

    story.append(section("5. Roles And Access"))
    story.append(table(["Role", "Responsibilities"], roles, [1.25 * inch, 5.1 * inch]))

    story.append(section("6. Frontend Documentation"))
    story.append(sub("Pages And Routes"))
    story.append(table(["File", "Route", "What it does"], frontend_pages, [1.55 * inch, 1.35 * inch, 3.45 * inch]))
    story.append(sub("Shared Components, Context, Layout, Utilities"))
    story.append(table(["File", "Purpose"], frontend_components, [1.75 * inch, 4.6 * inch]))
    story.append(sub("Frontend State And Data Patterns"))
    story.append(bullet([
        "AuthContext owns current user, JWT token, login, register, logout, and isAuthenticated.",
        "Pages use useState for form state, loading state, messages, modals, table rows, filters, and selected candidates.",
        "Pages use useEffect for initial data loading, debounced search, live polling, and local UI lifecycle behavior.",
        "DashboardLayout uses useMemo for generated fallback notifications and useRef for outside-click handling.",
        "Tables, cards, dashboard panels, modals, chips, badges, alerts, and button classes are styled in index.css.",
    ]))

    story.append(section("7. Backend Documentation"))
    story.append(sub("Mounted Modules"))
    story.append(table(["Module", "Base path", "Responsibility"], backend_modules, [1.1 * inch, 1.4 * inch, 3.85 * inch]))
    story.append(sub("API Route Inventory"))
    story.append(table(["Method", "Path", "Access", "Purpose"], api_routes, [0.65 * inch, 1.8 * inch, 1.55 * inch, 2.35 * inch]))
    story.append(sub("Backend Common Layer"))
    story.append(bullet([
        "common/config/env.js loads backend/.env and provides port, database URL, JWT settings, CORS origin, currency settings, and optional Facebook/Instagram settings.",
        "common/config/db.js owns the pg database connection pool/query helpers.",
        "common/middleware/auth.js verifies JWT and attaches req.user.",
        "common/middleware/rbac.js rejects requests when req.user.role is not in the allowed role list.",
        "common/middleware/validate.js applies Zod validation schemas.",
        "common/middleware/errorHandler.js converts thrown errors into API responses.",
        "common/utils/ApiError.js, asyncHandler.js, and response.js standardize errors, async routing, and response shape.",
    ]))

    story.append(section("8. Database Documentation"))
    story.append(p("The schema uses normalized relational tables for identity, academic/recruitment data, assessment content, assessment attempts, answers, manual review, logs, and notifications. UUID extension is enabled, and indexes are added for common lookup fields such as student college, lower registration number, drive status, attempt status, activity logs, violation logs, review student, notification user, and JAM schedule drive."))
    story.append(table(["Table", "Purpose"], database_tables, [1.55 * inch, 4.8 * inch]))
    story.append(sub("Seed Data"))
    story.append(bullet([
        "Roles: admin, recruiter, coordinator, evaluator, student.",
        "Colleges: ABC Engineering College, XYZ Engineering College, Amivel Institute of Technology.",
        "Question categories: Aptitude and Reasoning, Technical Test, Interview Evaluation.",
        "Subjects: Quantitative Aptitude, Logical Reasoning, Verbal Ability, Java, Python, SQL, JavaScript, React, Node.js, Data Structures, Algorithms.",
        "Email templates: Registration Success, Round Pass, Interview Scheduled, Final Selection.",
        "Sample MCQ questions across aptitude, SQL, JavaScript, React, Node.js, Data Structures, Algorithms, and Python.",
    ]))

    story.append(section("9. Assessment Rounds"))
    story.append(table(["Round", "Name", "Duration", "Online question count", "Pattern / notes"], rounds, [0.55 * inch, 1.45 * inch, 1.1 * inch, 1.25 * inch, 2.0 * inch]))

    story.append(section("10. Main Workflows"))
    story.append(table(["Workflow", "Step-by-step behavior"], workflows, [1.45 * inch, 4.9 * inch]))

    story.append(section("11. UI And Styling Details"))
    story.append(bullet([
        "Public UI uses assessment-* classes for hero, metrics, cards, round grids, module lists, test shell, drive cards, buttons, and responsive sections.",
        "Dashboard UI uses dashboard-* classes for shell, sidebar, topbar, search, notifications, stat cards, quick cards, panels, charts, tables, forms, modals, badges, progress bars, and responsive behavior.",
        "The design palette is based on navy/blue variables in :root such as --blue-950, --blue-900, --blue-800, --blue-700, --blue-600, --blue-500, --blue-100, --blue-50, --line, --muted, --surface, and --page.",
        "Body font stack is DM Sans, Segoe UI, Arial, sans-serif. The latest hero update adds a more decorative serif title style for the main home heading and a refined sans-serif kicker style.",
        "Cards are generally 8px radius with soft border and shadow. Buttons use primary, secondary, and danger variants.",
        "Responsive breakpoints adjust assessment grids, dashboard grids, and hero layout at 1180px and 920px.",
    ]))

    story.append(section("12. Setup And Run Guide"))
    story.append(table(["Step", "Instructions"], setup_steps, [1.2 * inch, 5.15 * inch]))
    story.append(sub("Important Environment Variables"))
    story.append(table(["Variable", "Meaning"], [
        ["NODE_ENV", "Backend runtime mode; defaults to development."],
        ["PORT", "Backend port; defaults to 5000."],
        ["DATABASE_URL", "PostgreSQL connection string."],
        ["JWT_SECRET", "Secret used to sign JWT tokens; must be changed in production."],
        ["JWT_EXPIRES_IN", "JWT expiry; default is 1d."],
        ["CORS_ORIGIN", "Allowed frontend origin; local example is http://localhost:5173."],
        ["VITE_API_BASE_URL", "Frontend API base URL; defaults to http://localhost:5000/api/v1."],
    ], [1.65 * inch, 4.7 * inch]))

    story.append(section("13. Security, Validation, And Audit"))
    story.append(bullet(security_notes))

    story.append(section("14. Development And Verification"))
    story.append(bullet([
        "Frontend production build command: npm run build from frontend.",
        "Backend development command: npm run dev from backend.",
        "Backend start command: npm start from backend.",
        "Admin seed command: npm run seed:admin from backend.",
        "Recruiter seed command: npm run seed:recruiter from backend.",
        "Recent verification: Vite production build completed successfully after the home page typography/progress-card change; Vite emitted only a large bundle warning.",
    ]))

    story.append(section("15. What Was Developed"))
    story.append(bullet([
        "Converted the application into an AmivelTech hiring assessment platform with public hiring drive registration and role-based dashboards.",
        "Developed assessment-specific database schema with users, roles, colleges, students, recruiters, drives, registrations, rounds, question bank, attempts, answers, interviews, logs, reviews, notifications, and templates.",
        "Developed backend modules for auth, users, drives, questions, reports, reviews, JAM, notifications, exports, and compatibility posts.",
        "Developed React public pages for platform, drives, assessment flow, login, and candidate registration.",
        "Developed dashboard pages for admin control, analytics, drives, students, recruiters, users, reviews, exports, question bank, recruiter workspace, candidate round control, candidate assessment, results, offer, and interview notes.",
        "Developed RBAC route protection in both frontend and backend.",
        "Developed question bank import/management and candidate exam lifecycle.",
        "Developed recruiter/admin controls for moving candidates through rounds and exporting decisions.",
        "Developed notification/activity/live analytics support.",
        "Developed responsive custom CSS design system for public and dashboard screens.",
        "Most recent change: beautified the home hero typography for 'Professional assessment system for campus hiring' and 'AmivelTech Hiring Assessment Platform', and removed the assessment progress card from the home command panel.",
    ]))

    story.append(section("16. Known Notes And Future Scope"))
    story.append(sub("Current Notes"))
    story.append(bullet(known_notes))
    story.append(sub("Recommended Future Enhancements"))
    story.append(bullet([
        "Add routes/links for CandidateResultsPage.jsx and CandidateOfferPage.jsx if those screens should be reachable.",
        "Add automated tests for auth, drive visibility, question submission scoring, and round progression.",
        "Add file upload support for resumes if resume_url is meant to be managed from the UI.",
        "Add richer interview scheduling UI connected to the interviews table.",
        "Split large frontend bundle with dynamic imports if the Vite chunk warning becomes a production concern.",
        "Align README API aliases with the actual mounted Express routes or add compatibility aliases in app.js.",
        "Add production deployment notes for database migration, environment variables, HTTPS, and static frontend hosting.",
    ]))

    story.append(section("17. Conclusion"))
    story.append(p("This project is a complete campus hiring assessment platform with public drive discovery, candidate registration, secure authentication, role-specific dashboards, online assessment handling, recruiter review, analytics, exports, notifications, and PostgreSQL-backed operational data. The codebase is organized around clear frontend pages/components and backend feature modules, making it suitable for continued development into a production recruitment assessment system."))

    return story


def main():
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    doc = SimpleDocTemplate(
        str(OUTPUT),
        pagesize=A4,
        rightMargin=0.55 * inch,
        leftMargin=0.55 * inch,
        topMargin=0.62 * inch,
        bottomMargin=0.72 * inch,
        title="AmivelTech Hiring Assessment Platform Documentation",
        author="Codex",
    )
    doc.build(build_story(), onFirstPage=page_footer, onLaterPages=page_footer)
    print(OUTPUT)


if __name__ == "__main__":
    main()
