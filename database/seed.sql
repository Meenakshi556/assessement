INSERT INTO roles (name, description) VALUES
('admin', 'System administrator'),
('doctor', 'Medical doctor'),
('nurse', 'Nursing staff'),
('receptionist', 'Front desk team'),
('lab_technician', 'Diagnostics staff'),
('patient', 'Public patient user')
ON CONFLICT (name) DO NOTHING;

INSERT INTO permissions (code, description) VALUES
('manage_users', 'Manage user accounts'),
('manage_doctors', 'Manage doctors'),
('manage_appointments', 'Manage appointments'),
('manage_billing', 'Manage billing and payments'),
('manage_diagnostics', 'Manage diagnostics and reports'),
('view_reports', 'View analytics reports')
ON CONFLICT (code) DO NOTHING;

INSERT INTO departments (name, description) VALUES
('Cardiology', 'Heart and vascular care'),
('Neurology', 'Brain and nervous system care'),
('Orthopedics', 'Bones and joints care'),
('General Medicine', 'Primary internal medicine')
ON CONFLICT (name) DO NOTHING;

INSERT INTO beds (bed_number, ward, room_number, status) VALUES
('B-101', 'General Ward', 'G-1', 'available'),
('B-102', 'General Ward', 'G-1', 'available'),
('B-201', 'ICU', 'I-2', 'available')
ON CONFLICT (bed_number) DO NOTHING;

INSERT INTO payment_methods (code, name, category, metadata) VALUES
('cash', 'Cash', 'offline', '{"settlement":"instant"}'),
('upi', 'UPI', 'digital', '{"provider":"any"}'),
('card', 'Credit / Debit Card', 'digital', '{"supports":"visa,mastercard,amex,rupay"}'),
('bank_transfer', 'Bank Transfer', 'digital', '{"mode":"neft,rtgs,imps"}'),
('insurance', 'Insurance', 'coverage', '{"requiresPolicy":true}')
ON CONFLICT (code) DO NOTHING;

-- Create users through /api/v1/auth/register so passwords are bcrypt-compatible.
