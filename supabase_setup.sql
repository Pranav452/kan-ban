-- Run this in Supabase SQL Editor
-- https://lylvevidzefratcqjsaz.supabase.co

-- 1. Create table
CREATE TABLE IF NOT EXISTS cards (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  status TEXT NOT NULL DEFAULT 'todo' CHECK (status IN ('backlog', 'todo', 'doing', 'done')),
  priority TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('high', 'medium', 'low')),
  due_date DATE,
  project TEXT,
  order_index INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. RLS: allow all (no auth)
ALTER TABLE cards ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow all" ON cards;
CREATE POLICY "Allow all" ON cards FOR ALL USING (true) WITH CHECK (true);

-- 3. Seed initial tasks
INSERT INTO cards (title, description, status, priority, project, due_date, order_index) VALUES

-- HIGH PRIORITY - ERP Frontend
('Complete Login module', 'ERP Frontend Update - Login module implementation', 'todo', 'high', 'ERP Frontend', '2026-06-01', 10),
('Complete Branch module', 'ERP Frontend Update - Branch module implementation', 'todo', 'high', 'ERP Frontend', '2026-06-01', 20),

-- HIGH PRIORITY - WMS Dashboard
('Integrate Stock Status Report API', 'Integrate API: Stock Status Report As On Date. Allow user-selected date with default current date option.', 'todo', 'high', 'WMS Dashboard', '2026-06-01', 30),
('Display stock report in WMS Dashboard', 'Display the Stock Status Report in WMS Dashboard after API integration', 'todo', 'high', 'WMS Dashboard', '2026-06-01', 40),
('Integrate Stock Report Download API', 'Verify API details from WhatsApp image and integrate stock report download', 'todo', 'high', 'WMS Dashboard', '2026-06-01', 50),

-- HIGH PRIORITY - Finance Dashboard
('Rebuild Finance calculation engine', 'Current UI completed but logic/calculations are incorrect. Rebuild calculation engine from scratch.', 'todo', 'high', 'Finance Dashboard', '2026-06-07', 60),
('Validate all financial calculations', 'Validate all financial calculations after rebuild', 'todo', 'high', 'Finance Dashboard', '2026-06-07', 70),
('Finance Dashboard end-to-end testing', 'End-to-end testing for Finance Dashboard rebuild', 'todo', 'high', 'Finance Dashboard', '2026-06-07', 80),

-- HIGH PRIORITY - Sales Bridge
('Upload June Rate Sheet', 'Upload June Rate Sheet provided by Shraddha', 'todo', 'high', 'Sales Bridge', '2026-06-01', 90),

-- HIGH PRIORITY - Devanshi Documents
('Review Devanshi Ma''am documents', 'Review all documents received via email from Devanshi Ma''am', 'todo', 'high', 'Devanshi Documents', '2026-06-01', 100),
('Analyze Devanshi Ma''am requirements', 'Analyze requirements from documents', 'todo', 'high', 'Devanshi Documents', '2026-06-01', 110),
('Prepare findings/report for Devanshi', 'Prepare findings/report based on document analysis', 'todo', 'high', 'Devanshi Documents', '2026-06-01', 120),

-- HIGH PRIORITY - Client Dashboard
('Verify CO2 API integration', 'Verify whether CO2 API attachment/integration is completed. Complete if pending.', 'todo', 'high', 'Client Dashboard', '2026-06-07', 130),

-- MEDIUM PRIORITY - Bajaj Dashboard (90% complete, in progress)
('Bajaj Dashboard - Final cleanup', '90% complete. Final cleanup pass.', 'doing', 'medium', 'Bajaj Dashboard', '2026-06-07', 140),
('Bajaj Dashboard - End-to-end testing', 'Full E2E testing for all modules', 'doing', 'medium', 'Bajaj Dashboard', '2026-06-07', 150),
('Bajaj Dashboard - Bug fixing', 'Fix any bugs found during testing', 'doing', 'medium', 'Bajaj Dashboard', '2026-06-07', 160),
('Bajaj Dashboard - Module validation', 'Validate all modules in Bajaj Dashboard', 'doing', 'medium', 'Bajaj Dashboard', '2026-06-07', 170),

-- MEDIUM PRIORITY - Devanshi Dashboard
('Schedule Devanshi Dashboard discussion', 'Schedule discussion meeting for new Devanshi Dashboard project (similar to Bajaj Dashboard)', 'todo', 'medium', 'Devanshi Dashboard', NULL, 180),
('Gather Devanshi Dashboard requirements', 'Gather requirements after discussion meeting', 'backlog', 'medium', 'Devanshi Dashboard', NULL, 190),
('Create Devanshi Dashboard implementation plan', 'Create implementation plan and estimate effort/timeline', 'backlog', 'medium', 'Devanshi Dashboard', NULL, 200),

-- MEDIUM PRIORITY - Finance Enhancements (Nakul Sir)
('Finance - Negative transaction filters', 'Add negative filters to transaction page', 'backlog', 'medium', 'Finance Dashboard', NULL, 210),
('Finance - Positive transaction filters', 'Add positive filters to transaction page', 'backlog', 'medium', 'Finance Dashboard', NULL, 220),
('Finance - Transaction page updates', 'General transaction page updates per Nakul Sir requirements', 'backlog', 'medium', 'Finance Dashboard', NULL, 230),
('Finance - Exclude NIL expenses from revenue', 'Exclude expenses that are currently NIL from revenue calculations', 'backlog', 'medium', 'Finance Dashboard', NULL, 240),
('Finance - Count only jobs with sufficient data', 'Count only jobs with sufficient financial data for profitability', 'backlog', 'medium', 'Finance Dashboard', NULL, 250),
('Finance - Include jobs at least 1 month old', 'Design logic to include jobs at least one month old in calculations', 'backlog', 'medium', 'Finance Dashboard', NULL, 260),
('Finance Analytics - Client Revenue Breakdown', NULL, 'backlog', 'medium', 'Finance Dashboard', NULL, 270),
('Finance Analytics - Profit Analysis', NULL, 'backlog', 'medium', 'Finance Dashboard', NULL, 280),
('Finance Analytics - Last Year vs Current Year', NULL, 'backlog', 'medium', 'Finance Dashboard', NULL, 290),
('Finance Analytics - Revenue Trend', NULL, 'backlog', 'medium', 'Finance Dashboard', NULL, 300),
('Finance Analytics - Profit Trend', NULL, 'backlog', 'medium', 'Finance Dashboard', NULL, 310),
('Finance Analytics - Country-wise Trend', NULL, 'backlog', 'medium', 'Finance Dashboard', NULL, 320),
('Finance Analytics - City-wise Trend', NULL, 'backlog', 'medium', 'Finance Dashboard', NULL, 330),

-- PENDING VALIDATION (done column)
('Sales Bridge Contacts Page - User validation', 'Feature completed. Awaiting user validation/feedback.', 'done', 'medium', 'Sales Bridge', NULL, 340),
('Sales Bridge Weekly Report Option - User validation', 'Feature completed. Awaiting user validation/feedback.', 'done', 'medium', 'Sales Bridge', NULL, 350),
('Sales Bridge Quotation Page - Collect feedback', '100% complete. Collect user feedback and monitor functionality.', 'done', 'medium', 'Sales Bridge', NULL, 360),
('Sales Bridge Activity Tracker - Monitor post-deploy', 'Completed & Deployed. Added: Shipper, Line Visit Status, additional tracking fields. Monitor functionality.', 'done', 'medium', 'Sales Bridge', NULL, 370),

-- LOW PRIORITY
('Sales Bridge Invoice Page update', 'Update Invoice Page in Sales Bridge', 'backlog', 'low', 'Sales Bridge', NULL, 380),
('Crystal Reports to HTML migration', 'Convert Crystal Reports to HTML Reports. Maintain exact functionality and appearance. Legacy technology migration.', 'backlog', 'low', 'Crystal Reports Migration', NULL, 390);
