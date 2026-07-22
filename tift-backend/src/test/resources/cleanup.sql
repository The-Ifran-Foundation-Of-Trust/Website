-- Truncate all tables in reverse FK order before each integration test
-- This ensures a completely clean slate even when running against a real datasource
TRUNCATE TABLE library_visit RESTART IDENTITY CASCADE;
TRUNCATE TABLE attendance_record RESTART IDENTITY CASCADE;
TRUNCATE TABLE "Announcement" RESTART IDENTITY CASCADE;
TRUNCATE TABLE student RESTART IDENTITY CASCADE;
TRUNCATE TABLE enrollment_application RESTART IDENTITY CASCADE;
TRUNCATE TABLE "VerificationRequest" RESTART IDENTITY CASCADE;
TRUNCATE TABLE "User" RESTART IDENTITY CASCADE;
