-- Disable referential integrity for clean table truncation in tests
SET REFERENTIAL_INTEGRITY FALSE;
TRUNCATE TABLE "LibraryVisit";
TRUNCATE TABLE "AttendanceRecord";
TRUNCATE TABLE "Announcement";
TRUNCATE TABLE "Student";
TRUNCATE TABLE "EnrollmentApplication";
TRUNCATE TABLE "VerificationRequest";
TRUNCATE TABLE "User";
SET REFERENTIAL_INTEGRITY TRUE;
