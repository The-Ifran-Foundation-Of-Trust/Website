/**
 * API Service for TIFT Management
 */

export interface Student {
  id: number;
  rollNo?: string;
  name: string;
  username: string;
  email: string;
  class: string;
}

export interface Application {
  id: number;
  username: string;
  description: string;
  class: string;
  date: string;
  status: "pending" | "accepted" | "rejected";
}

export interface VerificationRequest {
  id: number;
  name: string;
  username: string;
  email: string;
  role: string;
  status: string;
}

export interface Announcement {
  id: number;
  title: string;
  content: string;
  createdAt: string;
}

export interface LibraryStats {
  streak: number;
  rank: number;
  weeklyStats: Array<{ name: string; hours: number }>;
}

const getBaseUrl = (): string => {
  if (process.env.NEXT_PUBLIC_API_URL) {
    return process.env.NEXT_PUBLIC_API_URL;
  }
  if (typeof window !== "undefined") {
    const host = window.location.hostname;
    if (host.includes("github.dev")) {
      if (host.includes("-3000.")) {
        return `${window.location.protocol}//${host.replace("-3000.", "-8080.")}/api/v1`;
      }
      return `${window.location.protocol}//${host.replace(/\.(app\.)?github\.dev$/, "-8080.app.github.dev")}/api/v1`;
    }
  }
  return "http://localhost:8080/api/v1";
};

const getHeaders = () => {
  const token = typeof window !== "undefined" ? sessionStorage.getItem("token") : null;
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

const handleResponse = async (response: Response) => {
  if (response.status === 401) {
    if (typeof window !== "undefined") {
      sessionStorage.removeItem("token");
      window.location.href = "/";
    }
    throw new Error("Unauthorized");
  }
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
  }
  return response.json();
};

export const api = {
  /**
   * Authenticate a user
   */
  async submitTeacherRegistration(data: any) {
    console.log("API: submitTeacherRegistration", data);
    try {
      return await fetch(`${getBaseUrl()}/auth/register/teacher`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      }).then(handleResponse);
    } catch (err: any) {
      console.warn("Backend error in submitTeacherRegistration:", err);
      return { success: false, message: err.message || "Failed to submit teacher registration." };
    }
  },

  async submitLibraryStudentRegistration(data: any) {
    console.log("API: submitLibraryStudentRegistration", data);
    try {
      return await fetch(`${getBaseUrl()}/auth/register/library`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      }).then(handleResponse);
    } catch (err: any) {
      console.warn("Backend error in submitLibraryStudentRegistration:", err);
      return { success: false, message: err.message || "Failed to submit library registration." };
    }
  },

  async login(credentials: any): Promise<{ success: boolean; token?: string; message?: string }> {
    console.log("API Call: login", credentials);
    try {
      const response = await fetch(`${getBaseUrl()}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(credentials),
      });
      const data = await handleResponse(response);
      if (data.token) {
        sessionStorage.setItem("token", data.token);
      }
      return { success: true, token: data.token };
    } catch (err: any) {
      console.warn("Backend offline or error, falling back to mock login");
      await new Promise(resolve => setTimeout(resolve, 800));
      const roleLower = credentials.role ? credentials.role.toLowerCase() : "";
      if (["teacher", "student", "library_student", "admin"].includes(roleLower)) {
        const mockToken = `mock-${roleLower}-token`;
        sessionStorage.setItem("token", mockToken);
        return { success: true, token: mockToken };
      }
      return { success: false, message: err.message || "Invalid credentials provided." };
    }
  },

  /**
   * Submit student registration application
   */
  async submitRegistrationApplication(data: any) {
    console.log("API Call: submitRegistrationApplication", data);
    try {
      return await fetch(`${getBaseUrl()}/auth/register/student`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      }).then(handleResponse);
    } catch (err) {
      console.warn("Backend offline, falling back to mock student application");
      await new Promise(resolve => setTimeout(resolve, 800));
      return { success: true };
    }
  },

  /**
   * Get pending student applications (Teacher Portal)
   */
  async getApplications(): Promise<Application[]> {
    console.log("API Call: getApplications");
    try {
      return await fetch(`${getBaseUrl()}/teacher/applications`, {
        headers: getHeaders(),
      }).then(handleResponse);
    } catch (err) {
      console.warn("Backend offline, falling back to mock applications");
      await new Promise(resolve => setTimeout(resolve, 600));
      return [
        { id: 101, username: "new_student_1", description: "I want to join class VI for maths.", class: "Class VI", date: "Oct 24, 2026", status: "pending" },
        { id: 102, username: "test_prep", description: "Enrolling for Jamia Entrance preparation.", class: "Class IX", date: "Oct 23, 2026", status: "pending" },
      ];
    }
  },

  /**
   * Approve application and create student
   */
  async approveApplication(applicationId: number, data: any) {
    console.log("API Call: approveApplication", applicationId, data);
    try {
      return await fetch(`${getBaseUrl()}/teacher/applications/${applicationId}/approve`, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify(data),
      }).then(handleResponse);
    } catch (err) {
      console.warn("Backend offline, falling back to mock approval");
      await new Promise(resolve => setTimeout(resolve, 800));
      return { success: true };
    }
  },

  /**
   * Reject student application
   */
  async rejectApplication(applicationId: number) {
    console.log("API Call: rejectApplication", applicationId);
    try {
      return await fetch(`${getBaseUrl()}/teacher/applications/${applicationId}/reject`, {
        method: "POST",
        headers: getHeaders(),
      }).then(handleResponse);
    } catch (err) {
      console.warn("Backend offline, falling back to mock rejection");
      await new Promise(resolve => setTimeout(resolve, 800));
      return { success: true };
    }
  },

  /**
   * Get Student Dashboard Stats
   */
  async getStudentDashboardStats() {
    console.log("API Call: getStudentDashboardStats");
    try {
      return await fetch(`${getBaseUrl()}/student/dashboard/stats`, {
        headers: getHeaders(),
      }).then(handleResponse);
    } catch (err) {
      console.warn("Backend offline, falling back to mock student stats");
      await new Promise(resolve => setTimeout(resolve, 600));
      return {
        name: "Rohan Sharma",
        class: "Class IX",
        monthlyClassesAttended: 18,
        currentStreak: 12,
        pieChart: {
          attended: 60,
          absent: 15,
          upcoming: 25
        }
      };
    }
  },

  /**
   * Get Student Information
   */
  async getStudentInfo() {
    console.log("API Call: getStudentInfo");
    try {
      return await fetch(`${getBaseUrl()}/student/profile`, {
        headers: getHeaders(),
      }).then(handleResponse);
    } catch (err) {
      console.warn("Backend offline, falling back to mock student profile");
      await new Promise(resolve => setTimeout(resolve, 600));
      return {
        username: "rohan_ix",
        name: "Rohan Sharma",
        class: "Class IX",
        email: "rohan@tift.edu",
        attendancePercentage: 85,
        attendanceHistory: [
          { month: "Jun", percentage: 80 },
          { month: "Jul", percentage: 85 },
          { month: "Aug", percentage: 82 },
          { month: "Sep", percentage: 88 },
          { month: "Oct", percentage: 85 },
        ]
      };
    }
  },

  /**
   * Change Student Password
   */
  async changeStudentPassword(data: any) {
    console.log("API Call: changeStudentPassword", data);
    try {
      return await fetch(`${getBaseUrl()}/student/change-password`, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify(data),
      }).then(handleResponse);
    } catch (err) {
      console.warn("Backend offline, falling back to mock change password");
      await new Promise(resolve => setTimeout(resolve, 1000));
      return { success: true };
    }
  },

  /**
   * Get Student Attendance Calendar
   */
  async getStudentAttendanceCalendar(period: "week" | "month") {
    console.log("API Call: getStudentAttendanceCalendar", period);
    try {
      return await fetch(`${getBaseUrl()}/student/attendance/calendar?period=${period}`, {
        headers: getHeaders(),
      }).then(handleResponse);
    } catch (err) {
      console.warn("Backend offline, falling back to mock attendance calendar");
      await new Promise(resolve => setTimeout(resolve, 700));
      
      const data = [];
      const days = period === "week" ? 7 : 30;
      for (let i = 1; i <= days; i++) {
        const isFriday = (i % 7) === 5; // Rough mock for Fridays
        if (isFriday) {
          data.push({ day: i, status: "holiday" });
        } else {
          const random = Math.random();
          data.push({ 
            day: i, 
            status: i > 25 ? "future" : (random > 0.15 ? "present" : "absent") 
          });
        }
      }
      return data;
    }
  },

  /**
   * Get all students (for directory and management)
   */
  async getStudents(): Promise<Student[]> {
    console.log("API Call: getStudents");
    try {
      return await fetch(`${getBaseUrl()}/students`, {
        headers: getHeaders(),
      }).then(handleResponse);
    } catch (err) {
      console.warn("Backend offline, falling back to mock students directory");
      await new Promise(resolve => setTimeout(resolve, 600));
      return [
        { id: 1, rollNo: "01", name: "Aarav Sharma", username: "aarav_vi", email: "aarav@tift.edu", class: "Class VI" },
        { id: 2, rollNo: "01", name: "Diya Patel", username: "diya_ix", email: "diya@tift.edu", class: "Class IX" },
        { id: 3, rollNo: "01", name: "Rohan Kumar", username: "rohan_xi", email: "rohan@tift.edu", class: "Class XI" },
        { id: 4, rollNo: "02", name: "Ananya Singh", username: "ananya_vi", email: "ananya@tift.edu", class: "Class VI" },
        { id: 5, rollNo: "02", name: "Ishaan Gupta", username: "ishaan_ix", email: "ishaan@tift.edu", class: "Class IX" },
      ];
    }
  },

  /**
   * Get students for a specific class (for marking attendance)
   */
  async getStudentsByClass(className: string): Promise<Student[]> {
    console.log("API Call: getStudentsByClass", className);
    try {
      return await fetch(`${getBaseUrl()}/classes/${className}/students`, {
        headers: getHeaders(),
      }).then(handleResponse);
    } catch (err) {
      console.warn("Backend offline, falling back to mock students by class");
      const all = await this.getStudents();
      return all.filter(s => s.class === className);
    }
  },

  /**
   * Create a new student
   */
  async createStudent(data: any) {
    console.log("API Call: createStudent", data);
    try {
      return await fetch(`${getBaseUrl()}/students`, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify(data),
      }).then(handleResponse);
    } catch (err) {
      console.warn("Backend offline, falling back to mock create student");
      await new Promise(resolve => setTimeout(resolve, 800));
      return { success: true };
    }
  },

  /**
   * Save attendance records for a class
   */
  async saveAttendance(className: string, attendanceData: Record<number, string>) {
    console.log(`API Call: saveAttendance for ${className}`, attendanceData);
    try {
      return await fetch(`${getBaseUrl()}/classes/${className}/attendance`, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify(attendanceData),
      }).then(handleResponse);
    } catch (err) {
      console.warn("Backend offline, falling back to mock save attendance");
      await new Promise(resolve => setTimeout(resolve, 1000));
      return { success: true };
    }
  },

  /**
   * Check if library attendance is marked for today
   */
  async checkLibraryAttendance() {
    console.log("API Call: checkLibraryAttendance");
    try {
      return await fetch(`${getBaseUrl()}/library/attendance/check`, {
        headers: getHeaders(),
      }).then(handleResponse);
    } catch (err) {
      console.warn("Backend offline, falling back to mock check library attendance");
      await new Promise(resolve => setTimeout(resolve, 300));
      const todayIST = new Date().toLocaleDateString("en-US", { timeZone: "Asia/Kolkata" });
      const marked = sessionStorage.getItem("mockLibraryAttendance") === todayIST;
      return { marked };
    }
  },

  /**
   * Mark library attendance for today
   */
  async markLibraryAttendance() {
    console.log("API Call: markLibraryAttendance");
    try {
      return await fetch(`${getBaseUrl()}/library/attendance/mark`, {
        method: "POST",
        headers: getHeaders(),
      }).then(handleResponse);
    } catch (err) {
      console.warn("Backend offline, falling back to mock mark library attendance");
      await new Promise(resolve => setTimeout(resolve, 500));
      const todayIST = new Date().toLocaleDateString("en-US", { timeZone: "Asia/Kolkata" });
      sessionStorage.setItem("mockLibraryAttendance", todayIST);
      return { success: true };
    }
  },

  /**
   * Get library stats for the authenticated library student
   */
  async getLibraryStats(): Promise<LibraryStats> {
    console.log("API Call: getLibraryStats");
    try {
      return await fetch(`${getBaseUrl()}/library/stats`, {
        headers: getHeaders(),
      }).then(handleResponse);
    } catch (err) {
      console.warn("Backend offline, falling back to mock library stats");
      await new Promise(resolve => setTimeout(resolve, 500));
      return {
        streak: 7,
        rank: 3,
        weeklyStats: [
          { name: "Mon", hours: 2 },
          { name: "Tue", hours: 3 },
          { name: "Wed", hours: 1.5 },
          { name: "Thu", hours: 4 },
          { name: "Fri", hours: 2.5 },
          { name: "Sat", hours: 0 },
          { name: "Sun", hours: 0 },
        ],
      };
    }
  },

  /**
   * Get pending teacher/library-staff verification requests (Admin)
   */
  async getPendingVerifications(): Promise<VerificationRequest[]> {
    console.log("API Call: getPendingVerifications");
    try {
      return await fetch(`${getBaseUrl()}/admin/verifications`, {
        headers: getHeaders(),
      }).then(handleResponse);
    } catch (err) {
      console.warn("Backend offline, falling back to mock verifications");
      await new Promise(resolve => setTimeout(resolve, 600));
      return [
        { id: 1, name: "Ali Hassan", username: "ali_teacher", email: "ali@tift.edu", role: "TEACHER", status: "PENDING" },
        { id: 2, name: "Sara Khan", username: "sara_lib", email: "sara@tift.edu", role: "LIBRARY_STAFF", status: "PENDING" },
      ];
    }
  },

  /**
   * Approve a verification request (Admin)
   */
  async approveVerification(id: number) {
    console.log("API Call: approveVerification", id);
    try {
      return await fetch(`${getBaseUrl()}/admin/verifications/${id}/approve`, {
        method: "POST",
        headers: getHeaders(),
      }).then(handleResponse);
    } catch (err) {
      console.warn("Backend offline, falling back to mock approve verification");
      await new Promise(resolve => setTimeout(resolve, 800));
      return { success: true };
    }
  },

  /**
   * Reject a verification request (Admin)
   */
  async rejectVerification(id: number) {
    console.log("API Call: rejectVerification", id);
    try {
      return await fetch(`${getBaseUrl()}/admin/verifications/${id}/reject`, {
        method: "POST",
        headers: getHeaders(),
      }).then(handleResponse);
    } catch (err) {
      console.warn("Backend offline, falling back to mock reject verification");
      await new Promise(resolve => setTimeout(resolve, 800));
      return { success: true };
    }
  },

  /**
   * Get latest announcements (all authenticated roles)
   */
  async getAnnouncements(): Promise<Announcement[]> {
    console.log("API Call: getAnnouncements");
    try {
      return await fetch(`${getBaseUrl()}/announcements`, {
        headers: getHeaders(),
      }).then(handleResponse);
    } catch (err) {
      console.warn("Backend offline, falling back to mock announcements");
      await new Promise(resolve => setTimeout(resolve, 500));
      return [
        { id: 1, title: "Midterm Exams Schedule", content: "Midterm examinations will begin on August 1st.", createdAt: new Date().toISOString() },
        { id: 2, title: "Library Hours Extended", content: "Library will remain open until 8 PM on weekdays.", createdAt: new Date().toISOString() },
      ];
    }
  },

  /**
   * Create and broadcast an announcement (Admin only)
   */
  async createAnnouncement(title: string, content: string): Promise<Announcement> {
    console.log("API Call: createAnnouncement", { title, content });
    try {
      return await fetch(`${getBaseUrl()}/admin/announcements`, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify({ title, content }),
      }).then(handleResponse);
    } catch (err) {
      console.warn("Backend offline, falling back to mock create announcement");
      await new Promise(resolve => setTimeout(resolve, 800));
      return { id: Date.now(), title, content, createdAt: new Date().toISOString() };
    }
  },

  /**
   * Clear JWT token from client session storage
   */
  clearToken() {
    if (typeof window !== "undefined") {
      sessionStorage.removeItem("token");
    }
  },
};

