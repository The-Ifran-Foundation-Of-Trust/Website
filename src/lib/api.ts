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
  requestedClass?: string;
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

export interface TeacherRegistration { name: string; username: string; email: string; password?: string; phone?: string | null; }
export interface LibraryRegistration { name: string; username: string; email: string; password?: string; phone?: string | null; }
export interface StudentRegistration { name: string; username: string; email: string; password?: string; class?: string; requestedClass?: string; description?: string; }
export interface UpdateStudentDto { name?: string; rollNo?: string; class?: string; email?: string; }
export interface UpdateTeacherDto { name?: string; email?: string; role?: string; }
export interface ChangePasswordDto { oldPassword?: string; newPassword?: string; email?: string | null; }
export interface ApproveApplicationDto { status?: string; password?: string; email?: string | FormDataEntryValue | null; rollNo?: string; }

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
  getLibraryDate(): string {
    if (typeof window === 'undefined') return new Date().toISOString().split('T')[0];
    return localStorage.getItem('libraryAttendanceDate') ?? new Date().toISOString().split('T')[0];
  },
  setLibraryDate(date: string): void {
    if (typeof window !== 'undefined') {
      localStorage.setItem('libraryAttendanceDate', date);
    }
  },

  /**
   * Authenticate a user
   */
  async submitTeacherRegistration(data: TeacherRegistration) {
    console.log("API: submitTeacherRegistration", data);
    try {
      return await fetch(`${getBaseUrl()}/auth/register/teacher`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      }).then(handleResponse);
    } catch (err: unknown) {
      console.warn("Backend error in submitTeacherRegistration:", err);
      const message = err instanceof Error ? err.message : "Failed to submit teacher registration.";
      return { success: false, message };
    }
  },

  async submitLibraryStudentRegistration(data: LibraryRegistration) {
    console.log("API: submitLibraryStudentRegistration", data);
    try {
      return await fetch(`${getBaseUrl()}/auth/register/library`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      }).then(handleResponse);
    } catch (err: unknown) {
      console.warn("Backend error in submitLibraryStudentRegistration:", err);
      const message = err instanceof Error ? err.message : "Failed to submit library registration.";
      return { success: false, message };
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
    } catch (err: unknown) {
      console.warn("Network error during login:", err);
      return { success: false, message: "Unable to connect to server. Is the backend running?" };
    }
  },

  /**
   * Submit student registration application
   */
  async submitRegistrationApplication(data: StudentRegistration) {
    console.log("API Call: submitRegistrationApplication", data);
    const payload = {
      ...data,
      requestedClass: data.requestedClass || data.class,
    };
    try {
      return await fetch(`${getBaseUrl()}/auth/register/student`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }).then(handleResponse);
    } catch (err) {
      throw err;
    }
  },

  /**
<<<<<<< HEAD
   * Get teacher profile and assigned classes
   */
  async getTeacherProfile() {
    return await fetch(`${getBaseUrl()}/teacher/profile`, {
      headers: getHeaders(),
    }).then(handleResponse);
  },

  /**
   * Get pending verifications assigned to logged-in teacher
   */
  async getTeacherVerifications(): Promise<VerificationRequest[]> {
    return await fetch(`${getBaseUrl()}/teacher/verifications`, {
      headers: getHeaders(),
    }).then(handleResponse);
  },

  /**
   * Accept student verification (Teacher)
   */
  async acceptTeacherVerification(id: number) {
    return await fetch(`${getBaseUrl()}/teacher/verifications/${id}/accept`, {
      method: "POST",
      headers: getHeaders(),
    }).then(handleResponse);
  },

  /**
   * Reject student verification (Teacher)
   */
  async rejectTeacherVerification(id: number) {
    return await fetch(`${getBaseUrl()}/teacher/verifications/${id}/reject`, {
      method: "POST",
      headers: getHeaders(),
    }).then(handleResponse);
=======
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
>>>>>>> 638f579d2de093283737eb766929841a0eefb986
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
  async approveApplication(applicationId: number, data: ApproveApplicationDto) {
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

  /**
   * Change Student Password
   */
  async changeStudentPassword(data: ChangePasswordDto) {
    console.log("API Call: changeStudentPassword", data);
    try {
      return await fetch(`${getBaseUrl()}/student/change-password`, {
        method: "POST",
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
  async getStudentAttendanceCalendar(period: "week" | "month") {
    console.log("API Call: getStudentAttendanceCalendar", period);
    try {
      return await fetch(`${getBaseUrl()}/student/attendance/calendar?period=${period}`, {
        headers: getHeaders(),
      }).then(handleResponse);
    } catch (err) {
      throw err;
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
  async createStudent(data: StudentRegistration) {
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
   * Update student details (Admin)
   */
  async updateStudent(id: number, data: UpdateStudentDto) {
    console.log("API Call: updateStudent", { id, data });
    return await fetch(`${getBaseUrl()}/students/${id}`, {
      method: "PUT",
      headers: getHeaders(),
      body: JSON.stringify(data),
    }).then(handleResponse);
  },

  /**
   * Delete a student (Admin)
   */
  async deleteStudent(id: number) {
    console.log("API Call: deleteStudent", id);
    return await fetch(`${getBaseUrl()}/students/${id}`, {
      method: "DELETE",
      headers: getHeaders(),
    }).then(handleResponse);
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
<<<<<<< HEAD
   * Fetch library student leaderboard
   */
  async getLibraryLeaderboard(): Promise<Array<{ rank: number; id: number; name: string; username: string; streak: string; hours: number }>> {
    console.log("API Call: getLibraryLeaderboard");
    return await fetch(`${getBaseUrl()}/library/leaderboard`, {
=======
   * Get Admin Dashboard Stats
   */
  async getAdminDashboardStats() {
    return await fetch(`${getBaseUrl()}/admin/dashboard/stats`, {
>>>>>>> 638f579d2de093283737eb766929841a0eefb986
      headers: getHeaders(),
    }).then(handleResponse);
  },

  /**
<<<<<<< HEAD
   * Fetch global library attendance and activity monitoring (Admin)
   */
  async getAdminLibraryAttendance(): Promise<{
    todayVisits: number;
    weeklyVisits: number;
    liveActivity: Array<{ id: number; user: string; action: string; time: string; date: string }>;
    weeklyData: Array<{ name: string; visits: number }>;
  }> {
    console.log("API Call: getAdminLibraryAttendance");
    return await fetch(`${getBaseUrl()}/library/admin/attendance`, {
      headers: getHeaders(),
    }).then(handleResponse);
  },

  /**
   * Fetch all registered teachers (Admin)
   */
  async getAdminTeachers(): Promise<Array<{ id: number; name: string; username: string; email: string; role: string }>> {
    console.log("API Call: getAdminTeachers");
=======
   * Get Admin Teachers
   */
  async getAdminTeachers() {
>>>>>>> 638f579d2de093283737eb766929841a0eefb986
    return await fetch(`${getBaseUrl()}/admin/teachers`, {
      headers: getHeaders(),
    }).then(handleResponse);
  },
<<<<<<< HEAD

  /**
   * Update teacher details (Admin)
   */
  async updateTeacher(id: number, data: UpdateTeacherDto) {
    console.log("API Call: updateTeacher", { id, data });
=======
  
  /**
   * Update Teacher
   */
  async updateTeacher(id: number, data: any) {
>>>>>>> 638f579d2de093283737eb766929841a0eefb986
    return await fetch(`${getBaseUrl()}/admin/teachers/${id}`, {
      method: "PUT",
      headers: getHeaders(),
      body: JSON.stringify(data),
    }).then(handleResponse);
  },

  /**
<<<<<<< HEAD
   * Delete a teacher (Admin)
   */
  async deleteTeacher(id: number) {
    console.log("API Call: deleteTeacher", id);
=======
   * Delete Teacher
   */
  async deleteTeacher(id: number) {
>>>>>>> 638f579d2de093283737eb766929841a0eefb986
    return await fetch(`${getBaseUrl()}/admin/teachers/${id}`, {
      method: "DELETE",
      headers: getHeaders(),
    }).then(handleResponse);
  },

  /**
<<<<<<< HEAD
   * Fetch global admin dashboard summary stats
   */
  async getAdminDashboardStats(): Promise<{ totalTeachers: number; totalStudents: number; libraryStudents: number; attendanceTodayPercentage: number }> {
    console.log("API Call: getAdminDashboardStats");
    return await fetch(`${getBaseUrl()}/admin/dashboard/stats`, {
=======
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
>>>>>>> 638f579d2de093283737eb766929841a0eefb986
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
  async approveVerification(id: number, assignedClass?: string) {
    console.log("API Call: approveVerification", id, assignedClass);
    try {
      return await fetch(`${getBaseUrl()}/admin/verifications/${id}/approve`, {
        method: "POST",
        headers: getHeaders(),
        body: assignedClass ? JSON.stringify({ class: assignedClass }) : undefined,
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
  async getAnnouncements(): Promise<Announcement[]> {
    console.log("API Call: getAnnouncements");
    try {
      return await fetch(`${getBaseUrl()}/announcements`, {
        headers: getHeaders(),
      }).then(handleResponse);
    } catch (err) {
      throw err;
    }
  },

  /**
   * Create and broadcast an announcement (Admin only)
   */
<<<<<<< HEAD
  async createAnnouncement(
    data: { title: string; content: string; expiryHours?: number } | string,
    content?: string,
    expiryHours?: number
  ): Promise<Announcement> {
    const payload = typeof data === "object" ? data : { title: data, content, expiryHours };
    console.log("API Call: createAnnouncement", payload);
=======
  async createAnnouncement(title: string, content: string, expiryHours?: number) {
    console.log("API Call: createAnnouncement");
>>>>>>> 638f579d2de093283737eb766929841a0eefb986
    try {
      return await fetch(`${getBaseUrl()}/admin/announcements`, {
        method: "POST",
        headers: getHeaders(),
<<<<<<< HEAD
        body: JSON.stringify(payload),
=======
        body: JSON.stringify({ title, content, expiryHours }),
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
>>>>>>> 638f579d2de093283737eb766929841a0eefb986
      }).then(handleResponse);
    } catch (err) {
      throw err;
    }
  },

  /**
   * Delete an announcement (Admin)
   */
  async deleteAnnouncement(id: number) {
    console.log("API Call: deleteAnnouncement", id);
    return await fetch(`${getBaseUrl()}/admin/announcements/${id}`, {
      method: "DELETE",
      headers: getHeaders(),
    }).then(handleResponse);
  },

  /**
   * Fetch teacher dashboard overview stats
   */
  async getTeacherDashboardStats(): Promise<{ totalPresent: number; totalAbsent: number; overallAttendancePercentage: number }> {
    console.log("API Call: getTeacherDashboardStats");
    return await fetch(`${getBaseUrl()}/teacher/dashboard/stats`, {
      headers: getHeaders(),
    }).then(handleResponse);
  },

  /**
   * Fetch 7-day attendance trend data for teacher dashboard
   */
  async getTeacherAttendanceGraph(): Promise<Array<{ date: string; dayName: string; present: number; absent: number; attendancePercentage: number }>> {
    console.log("API Call: getTeacherAttendanceGraph");
    return await fetch(`${getBaseUrl()}/teacher/dashboard/graph`, {
      headers: getHeaders(),
    }).then(handleResponse);
  },

  /**
   * Fetch deep analytics for a specific student
   */
  async getStudentAnalytics(studentId: number | string): Promise<{
    attendancePercentage: number;
    currentStreak: number;
    longestStreak: number;
    totalAttended: number;
    totalClasses: number;
    weeklyTrend: Array<{ week: string; present: number; absent: number }>;
    monthlyDistribution: Array<{ month: string; percentage: number }>;
  }> {
    console.log("API Call: getStudentAnalytics", { studentId });
    return await fetch(`${getBaseUrl()}/students/${studentId}/analytics`, {
      headers: getHeaders(),
    }).then(handleResponse);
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

