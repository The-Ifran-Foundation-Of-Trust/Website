-- Disable referential integrity for clean table truncation in tests
SET REFERENTIAL_INTEGRITY FALSE;
TRUNCATE TABLE "LibraryVisit";
TRUNCATE TABLE "AttendanceRecord";
TRUNCATE TABLE "Announcement";
TRUNCATE TABLE "Student";
TRUNCATE TABLE "EnrollmentApplication";
TRUNCATE TABLE "VerificationRequest";
TRUNCATE TABLE "User";
TRUNCATE TABLE class_cancellations;
TRUNCATE TABLE otp_verifications;
TRUNCATE TABLE password_resets;
TRUNCATE TABLE library_operating_schedules;
SET REFERENTIAL_INTEGRITY TRUE;
