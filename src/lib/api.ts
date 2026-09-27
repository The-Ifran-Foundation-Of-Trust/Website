/**
 * API Service for TIFT Management
 */

export interface Student {
  id: number;
  rollNo?: string;
  rollNumber?: string;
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
  requestedClass?: string;
  status: string;
}

export interface Announcement {
  id: number;
  title: string;
  content: string;
  targetAudience?: string;
  createdAt: string;
}

export interface LibraryStats {
  streak: number;
  rank: number;
  weeklyStats: Array<{ name: string; hours: number }>;
}

export interface LibraryMemberAnalytics {
  studentId: number;
  name: string;
  username: string;
  rollNo?: string;
  rank: number;
  currentStreak: number;
  longestStreak: number;
  totalDaysAttended: number;
  totalHoursStudied: number;
  averageSessionDuration: string;
  weeklyHours: Array<{ name: string; hours: number }>;
  recentVisits: Array<{
    id: number;
    date: string;
    entryTime: string;
    exitTime: string;
    durationMinutes: number;
    hoursStudied: number;
    attended: boolean;
  }>;
}

export interface StudentProfile {
  username: string;
  name: string;
  class?: string;
  className?: string;
  email: string;
  rollNo?: string;
  attendancePercentage: number;
  attendanceHistory?: Array<{ month: string; percentage: number }>;
}

export interface StudentAnalytics {
  attendancePercentage: number;
  currentStreak: number;
  longestStreak?: number;
  totalAttended?: number;
  totalClasses?: number;
  weeklyTrend?: Array<{
    week: string;
    present: number;
    absent: number;
  }>;
  monthlyDistribution?: Array<{
    month: string;
    percentage: number;
  }>;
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
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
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

  async login(credentials: { username: string; password: string; role: string }): Promise<{ success: boolean; token?: string; message?: string }> {
    console.log("API Call: login", { username: credentials.username, role: credentials.role });


    try {
      const response = await fetch(`${getBaseUrl()}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: credentials.username,
          password: credentials.password,
          role: credentials.role,
        }),
      });
      if (!response.ok) {
        const errJson = await response.json().catch(() => ({}));
        return { success: false, message: errJson.message || "Invalid credentials provided." };
      }
      const data = await response.json();
      if (data.token) {
        sessionStorage.setItem("token", data.token);
        sessionStorage.setItem("username", credentials.username);
      }
      return { success: true, token: data.token };
    } catch (err: any) {
      console.warn("Network error during login:", err);
      return { success: false, message: "Unable to connect to server. Is the backend running?" };
    }
  },

  /**
   * OTP and Recovery APIs
   */
  async requestOtp(email: string) {
    console.log("API Call: requestOtp", { email });
    return await fetch(`${getBaseUrl()}/auth/request-otp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    }).then(handleResponse);
  },

  async verifyOtp(email: string, otp: string) {
    console.log("API Call: verifyOtp", { email, otp });
    return await fetch(`${getBaseUrl()}/auth/verify-otp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, otp }),
    }).then(handleResponse);
  },

  async forgotPassword(email: string) {
    console.log("API Call: forgotPassword", { email });
    return await fetch(`${getBaseUrl()}/auth/forgot-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    }).then(handleResponse);
  },

  async resetPassword(token: string, newPassword: string) {
    console.log("API Call: resetPassword");
    return await fetch(`${getBaseUrl()}/auth/reset-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, newPassword }),
    }).then(handleResponse);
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
      throw err;
    }
  },

  /**
   * Get Teacher Dashboard Stats
   */
  async getTeacherDashboardStats() {
    try {
      return await fetch(`${getBaseUrl()}/teacher/dashboard/stats`, {
        headers: getHeaders(),
      }).then(handleResponse);
    } catch (err) {
      throw err;
    }
  },

  /**
   * Get Teacher Dashboard Graph
   */
  async getTeacherDashboardGraph() {
    try {
      return await fetch(`${getBaseUrl()}/teacher/dashboard/graph`, {
        headers: getHeaders(),
      }).then(handleResponse);
    } catch (err) {
      throw err;
    }
  },

  /**
   * Declare a class off (Teacher)
   */
  async declareClassOff(className: string, cancellationDate: string, reason: string = "Class off declared by teacher") {
    console.log("API Call: declareClassOff", { className, cancellationDate, reason });
    try {
      return await fetch(`${getBaseUrl()}/teacher/class-off`, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify({ className, cancellationDate, reason }),
      }).then(handleResponse);
    } catch (err) {
      throw err;
    }
  },

  /**
   * Teacher Profile & Verifications (From TeacherVerificationController)
   */
  async getTeacherProfile() {
    console.log("API Call: getTeacherProfile");
    try {
      return await fetch(`${getBaseUrl()}/teacher/profile`, {
        headers: getHeaders(),
      }).then(handleResponse);
    } catch (err) {
      throw err;
    }
  },

  async getTeacherVerifications() {
    console.log("API Call: getTeacherVerifications");
    try {
      return await fetch(`${getBaseUrl()}/teacher/verifications`, {
        headers: getHeaders(),
      }).then(handleResponse);
    } catch (err) {
      throw err;
    }
  },

  async acceptTeacherVerification(id: number) {
    console.log("API Call: acceptTeacherVerification", id);
    try {
      return await fetch(`${getBaseUrl()}/teacher/verifications/${id}/accept`, {
        method: "POST",
        headers: getHeaders(),
      }).then(handleResponse);
    } catch (err) {
      throw err;
    }
  },

  async rejectTeacherVerification(id: number) {
    console.log("API Call: rejectTeacherVerification", id);
    try {
      return await fetch(`${getBaseUrl()}/teacher/verifications/${id}/reject`, {
        method: "POST",
        headers: getHeaders(),
      }).then(handleResponse);
    } catch (err) {
      throw err;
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
      throw err;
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
      throw err;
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
      throw err;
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
      throw err;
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
      throw err;
    }
  },

  async getStudentProfile() {
    return await this.getStudentInfo();
  },

  /**
   * Change Authenticated User Password
   */
  async changePassword(currentPassword: string, newPassword: string) {
    console.log("API Call: changePassword");
    try {
      return await fetch(`${getBaseUrl()}/auth/password/change`, {
        method: "PUT",
        headers: getHeaders(),
        body: JSON.stringify({ currentPassword, newPassword }),
      }).then(handleResponse);
    } catch (err) {
      throw err;
    }
  },

  /**
   * Update User Profile (Name and Email)
   */
  async updateProfile(data: { name?: string; email?: string }) {
    console.log("API Call: updateProfile", data);
    try {
      return await fetch(`${getBaseUrl()}/auth/profile`, {
        method: "PUT",
        headers: getHeaders(),
        body: JSON.stringify(data),
      }).then(handleResponse);
    } catch (err) {
      throw err;
    }
  },

  /**
   * Get Student Attendance Calendar
   */
  async getStudentAttendanceCalendar(
    period: "week" | "month" = "month",
    year?: number,
    month?: number
  ) {
    console.log("API Call: getStudentAttendanceCalendar", { period, year, month });
    const params = new URLSearchParams({ period });
    if (year !== undefined && year !== null) {
      params.append("year", String(year));
    }
    if (month !== undefined && month !== null) {
      params.append("month", String(month));
    }
    try {
      return await fetch(`${getBaseUrl()}/student/attendance/calendar?${params.toString()}`, {
        headers: getHeaders(),
      }).then(handleResponse);
    } catch (err) {
      throw err;
    }
  },

  /**
   * Get all students (for directory and management)
   */
  async getStudents() {
    console.log("API Call: getStudents");
    try {
      return await fetch(`${getBaseUrl()}/students`, {
        headers: getHeaders(),
      }).then(handleResponse);
    } catch (err) {
      throw err;
    }
  },

  /**
   * Get student attendance analytics
   */
  async getStudentAnalytics(studentId: number): Promise<StudentAnalytics> {
    console.log("API Call: getStudentAnalytics", studentId);
    try {
      return await fetch(`${getBaseUrl()}/students/${studentId}/analytics`, {
        headers: getHeaders(),
      }).then(handleResponse);
    } catch (err) {
      throw err;
    }
  },

  async getLibraryStudents() {
    console.log("API Call: getLibraryStudents");
    try {
      return await fetch(`${getBaseUrl()}/academic/library-students`, {
        headers: getHeaders(),
      }).then(handleResponse);
    } catch (err) {
      throw err;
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
      throw err;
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
      throw err;
    }
  },

  /**
   * Save attendance records for a class
   */
  async saveAttendance(className: string, attendanceData: Record<number, string>) {
    console.log(`API Call: saveAttendance for ${className}`, attendanceData);
    // Backend expects string keys e.g. { "1": "PRESENT", "2": "ABSENT" }
    const stringKeyedData: Record<string, string> = {};
    for (const [id, status] of Object.entries(attendanceData)) {
      stringKeyedData[String(id)] = String(status).toUpperCase();
    }
    try {
      return await fetch(`${getBaseUrl()}/classes/${className}/attendance`, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify(stringKeyedData),
      }).then(handleResponse);
    } catch (err) {
      throw err;
    }
  },

  /**
   * Download Class Attendance CSV statement (Teacher / Admin)
   */
  async downloadClassAttendanceCsv(
    className: string,
    timeframe: "month" | "week" = "month",
    year?: number,
    month?: number
  ): Promise<void> {
    const params = new URLSearchParams({
      className,
      timeframe,
    });
    if (year !== undefined && year !== null) {
      params.append("year", String(year));
    }
    if (month !== undefined && month !== null) {
      params.append("month", String(month));
    }

    const token = typeof window !== "undefined" ? sessionStorage.getItem("token") : null;
    const headers: Record<string, string> = {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };

    const res = await fetch(`${getBaseUrl()}/attendance/export/class?${params.toString()}`, {
      method: "GET",
      headers,
    });

    if (res.status === 401) {
      if (typeof window !== "undefined") {
        sessionStorage.removeItem("token");
        // eslint-disable-next-line @next/next/no-location-assign-relative-destination
        window.location.href = "/";
      }
      throw new Error("Unauthorized");
    }

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || `Failed to download class attendance CSV (${res.status})`);
    }

    const disposition = res.headers.get("content-disposition");
    let filename = `attendance_${className.replace(/\s+/g, "_")}_${timeframe}.csv`;
    if (disposition && disposition.includes("filename=")) {
      const match = disposition.match(/filename=["']?([^"';]+)["']?/);
      if (match && match[1]) {
        filename = match[1].trim();
      }
    }

    const blob = await res.blob();
    if (typeof window !== "undefined") {
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    }
  },

  /**
   * Download Student Attendance CSV statement (Student / Admin)
   */
  async downloadStudentAttendanceCsv(
    timeframe: "month" | "week" = "month",
    year?: number,
    month?: number,
    username?: string
  ): Promise<void> {
    const params = new URLSearchParams({
      timeframe,
    });
    if (year !== undefined && year !== null) {
      params.append("year", String(year));
    }
    if (month !== undefined && month !== null) {
      params.append("month", String(month));
    }
    if (username) {
      params.append("username", username);
    }

    const token = typeof window !== "undefined" ? sessionStorage.getItem("token") : null;
    const headers: Record<string, string> = {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };

    const res = await fetch(`${getBaseUrl()}/attendance/export/student?${params.toString()}`, {
      method: "GET",
      headers,
    });

    if (res.status === 401) {
      if (typeof window !== "undefined") {
        sessionStorage.removeItem("token");
        // eslint-disable-next-line @next/next/no-location-assign-relative-destination
        window.location.href = "/";
      }
      throw new Error("Unauthorized");
    }

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || `Failed to download student attendance CSV (${res.status})`);
    }

    const disposition = res.headers.get("content-disposition");
    let filename = `attendance_student_${timeframe}.csv`;
    if (disposition && disposition.includes("filename=")) {
      const match = disposition.match(/filename=["']?([^"';]+)["']?/);
      if (match && match[1]) {
        filename = match[1].trim();
      }
    }

    const blob = await res.blob();
    if (typeof window !== "undefined") {
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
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
      throw err;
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
      throw err;
    }
  },

  /**
   * Get Current Library Session
   */
  async getCurrentLibrarySession() {
    try {
      return await fetch(`${getBaseUrl()}/library/session/current`, {
        headers: getHeaders(),
      }).then(handleResponse);
    } catch (err) {
      throw err;
    }
  },

  /**
   * Enter Library Session
   */
  async enterLibrarySession() {
    try {
      return await fetch(`${getBaseUrl()}/library/session/enter`, {
        method: "POST",
        headers: getHeaders(),
      }).then(handleResponse);
    } catch (err) {
      throw err;
    }
  },

  /**
   * Exit Library Session
   */
  async exitLibrarySession() {
    try {
      return await fetch(`${getBaseUrl()}/library/session/exit`, {
        method: "POST",
        headers: getHeaders(),
      }).then(handleResponse);
    } catch (err) {
      throw err;
    }
  },

  /**
   * Get Library Operating Hours
   */
  async getLibraryOperatingHours() {
    try {
      return await fetch(`${getBaseUrl()}/library/operating-hours`, {
        headers: getHeaders(),
      }).then(handleResponse);
    } catch (err) {
      throw err;
    }
  },

  /**
   * Update Library Operating Hours (Admin only)
   */
  async updateLibraryOperatingHours(openTime: string, closeTime: string) {
    try {
      return await fetch(`${getBaseUrl()}/library/admin/operating-hours`, {
        method: "PUT",
        headers: getHeaders(),
        body: JSON.stringify({ openTime, closeTime }),
      }).then(handleResponse);
    } catch (err) {
      throw err;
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
      throw err;
    }
  },

  /**
   * Get Admin Dashboard Stats
   */
  async getAdminDashboardStats() {
    return await fetch(`${getBaseUrl()}/admin/dashboard/stats`, {
      headers: getHeaders(),
    }).then(handleResponse);
  },

  /**
   * Get Admin Dashboard Analytics Graphs
   */
  async getAdminDashboardGraphs() {
    return await fetch(`${getBaseUrl()}/admin/dashboard/graphs`, {
      headers: getHeaders(),
    }).then(handleResponse);
  },

  /**
   * Get Admin Teachers
   */
  async getAdminTeachers() {
    return await fetch(`${getBaseUrl()}/admin/teachers`, {
      headers: getHeaders(),
    }).then(handleResponse);
  },

  async getTeachers() {
    return this.getAdminTeachers();
  },
  
  /**
   * Update Teacher
   */
  async updateTeacher(id: number, data: any) {
    return await fetch(`${getBaseUrl()}/admin/teachers/${id}`, {
      method: "PUT",
      headers: getHeaders(),
      body: JSON.stringify(data),
    }).then(handleResponse);
  },

  /**
   * Delete Teacher
   */
  async deleteTeacher(id: number) {
    return await fetch(`${getBaseUrl()}/admin/teachers/${id}`, {
      method: "DELETE",
      headers: getHeaders(),
    }).then(handleResponse);
  },

  /**
   * Get Teacher Performance Analytics
   */
  async getTeacherAnalytics(id: number) {
    return await fetch(`${getBaseUrl()}/admin/teachers/${id}/analytics`, {
      headers: getHeaders(),
    }).then(handleResponse);
  },

  /**
   * Get Admin Library Attendance Logs
   */
  async getAdminLibraryAttendance() {
    return await fetch(`${getBaseUrl()}/library/admin/attendance`, {
      headers: getHeaders(),
    }).then(handleResponse);
  },

  /**
   * Get Library Leaderboard
   */
  async getLibraryLeaderboard() {
    return await fetch(`${getBaseUrl()}/library/leaderboard`, {
      headers: getHeaders(),
    }).then(handleResponse);
  },

  /**
   * Get Library Member Analytics
   */
  async getLibraryMemberAnalytics(id: number): Promise<LibraryMemberAnalytics> {
    return await fetch(`${getBaseUrl()}/library/students/${id}/analytics`, {
      headers: getHeaders(),
    }).then(handleResponse);
  },
  
  /**
   * Update Student
   */
  async updateStudent(id: number, data: any) {
    return await fetch(`${getBaseUrl()}/students/${id}`, {
      method: "PUT",
      headers: getHeaders(),
      body: JSON.stringify(data),
    }).then(handleResponse);
  },

  /**
   * Delete Student
   */
  async deleteStudent(id: number) {
    return await fetch(`${getBaseUrl()}/students/${id}`, {
      method: "DELETE",
      headers: getHeaders(),
    }).then(handleResponse);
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
      throw err;
    }
  },

  /**
   * Approve a verification request (Admin)
   */
  async approveVerification(id: number, assignedClass?: string | string[]) {
    console.log("API Call: approveVerification", id, assignedClass);
    try {
      const payload: Record<string, any> = {};
      if (Array.isArray(assignedClass)) {
        payload.assignedClasses = assignedClass;
        payload.class = assignedClass[0] || "";
      } else if (assignedClass) {
        payload.assignedClasses = [assignedClass];
        payload.class = assignedClass;
      }
      return await fetch(`${getBaseUrl()}/admin/verifications/${id}/approve`, {
        method: "POST",
        headers: getHeaders(),
        body: Object.keys(payload).length > 0 ? JSON.stringify(payload) : undefined,
      }).then(handleResponse);
    } catch (err) {
      throw err;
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
      throw err;
    }
  },

  /**
   * Get latest announcements (all authenticated roles)
   */
  async getAnnouncements(role?: string, className?: string): Promise<Announcement[]> {
    console.log("API Call: getAnnouncements", { role, className });
    try {
      const params = new URLSearchParams();
      if (role) params.set("role", role);
      if (className) params.set("className", className);
      const query = params.toString() ? `?${params.toString()}` : "";
      return await fetch(`${getBaseUrl()}/announcements${query}`, {
        headers: getHeaders(),
      }).then(handleResponse);
    } catch (err) {
      throw err;
    }
  },

  /**
   * Get Student Class Announcements / Class Off Declarations
   */
  async getStudentClassAnnouncements(): Promise<any[]> {
    console.log("API Call: getStudentClassAnnouncements");
    try {
      return await fetch(`${getBaseUrl()}/student/class-announcements`, {
        headers: getHeaders(),
      }).then(handleResponse);
    } catch (err) {
      throw err;
    }
  },

  /**
   * Create and broadcast an announcement (Admin only)
   */
  async createAnnouncement(title: string, content: string, expiryHours?: number, targetAudience: string = "ALL") {
    console.log("API Call: createAnnouncement");
    try {
      return await fetch(`${getBaseUrl()}/admin/announcements`, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify({ title, content, expiryHours, targetAudience }),
      }).then(handleResponse);
    } catch (err) {
      throw err;
    }
  },

  /**
   * Delete an announcement (Admin only)
   */
  async deleteAnnouncement(id: number) {
    try {
      return await fetch(`${getBaseUrl()}/admin/announcements/${id}`, {
        method: "DELETE",
        headers: getHeaders(),
      }).then(handleResponse);
    } catch (err) {
      throw err;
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

