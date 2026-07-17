/**
 * API Service for TIFT Management
 * 
 * Instructions for Backend Developer:
 * Replace the mock implementations in this file with real fetch/axios calls 
 * to your REST API endpoints. 
 * The UI components are already wired up to call these functions asynchronously!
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

export const api = {
  /**
   * Authenticate a user
   */
  async submitTeacherRegistration(data: any) {
    console.log("Mock API: submitTeacherRegistration", data);
    await new Promise(r => setTimeout(r, 800));
    return { success: true };
  },

  async submitLibraryStudentRegistration(data: any) {
    console.log("Mock API: submitLibraryStudentRegistration", data);
    await new Promise(r => setTimeout(r, 800));
    return { success: true };
  },

  async login(credentials: any): Promise<{ success: boolean; token?: string; message?: string }> {
    console.log("Mock API Call: login", credentials);
    await new Promise(resolve => setTimeout(resolve, 800));
    
    // Mock successful login for any of the 3 roles as long as they provided something
    if (["teacher", "student", "library_student"].includes(credentials.role)) {
      return { success: true, token: `mock-${credentials.role}-token` };
    }
    
    // Fallback error
    return { success: false, message: "Invalid credentials provided." };
  },

  /**
   * Submit student registration application
   */
  async submitRegistrationApplication(data: any) {
    console.log("Mock API Call: submitRegistrationApplication", data);
    await new Promise(resolve => setTimeout(resolve, 800));
    return { success: true };
  },

  /**
   * Get pending student applications (Teacher Portal)
   */
  async getApplications(): Promise<Application[]> {
    console.log("Mock API Call: getApplications");
    await new Promise(resolve => setTimeout(resolve, 600));
    return [
      { id: 101, username: "new_student_1", description: "I want to join class VI for maths.", class: "Class VI", date: "Oct 24, 2026", status: "pending" },
      { id: 102, username: "test_prep", description: "Enrolling for Jamia Entrance preparation.", class: "Class IX", date: "Oct 23, 2026", status: "pending" },
    ];
  },

  /**
   * Approve application and create student
   */
  async approveApplication(applicationId: number, data: any) {
    console.log("Mock API Call: approveApplication", applicationId, data);
    await new Promise(resolve => setTimeout(resolve, 800));
    return { success: true };
  },

  /**
   * Reject student application
   */
  async rejectApplication(applicationId: number) {
    console.log("Mock API Call: rejectApplication", applicationId);
    await new Promise(resolve => setTimeout(resolve, 800));
    return { success: true };
  },

  /**
   * Get Student Dashboard Stats
   */
  async getStudentDashboardStats() {
    console.log("Mock API Call: getStudentDashboardStats");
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
  },

  /**
   * Get Student Information
   */
  async getStudentInfo() {
    console.log("Mock API Call: getStudentInfo");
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
  },

  /**
   * Change Student Password
   */
  async changeStudentPassword(data: any) {
    console.log("Mock API Call: changeStudentPassword", data);
    await new Promise(resolve => setTimeout(resolve, 1000));
    return { success: true };
  },

  /**
   * Get Student Attendance Calendar
   */
  async getStudentAttendanceCalendar(period: "week" | "month") {
    console.log("Mock API Call: getStudentAttendanceCalendar", period);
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
  },

  /**
   * Get all students (for directory and management)
   */
  async getStudents(): Promise<Student[]> {
    console.log("Mock API Call: getStudents");
    await new Promise(resolve => setTimeout(resolve, 600)); // Network delay
    
    // BACKEND DEV: return fetch('/api/students').then(res => res.json())
    return [
      { id: 1, rollNo: "01", name: "Aarav Sharma", username: "aarav_vi", email: "aarav@tift.edu", class: "Class VI" },
      { id: 2, rollNo: "01", name: "Diya Patel", username: "diya_ix", email: "diya@tift.edu", class: "Class IX" },
      { id: 3, rollNo: "01", name: "Rohan Kumar", username: "rohan_xi", email: "rohan@tift.edu", class: "Class XI" },
      { id: 4, rollNo: "02", name: "Ananya Singh", username: "ananya_vi", email: "ananya@tift.edu", class: "Class VI" },
      { id: 5, rollNo: "02", name: "Ishaan Gupta", username: "ishaan_ix", email: "ishaan@tift.edu", class: "Class IX" },
    ];
  },

  /**
   * Get students for a specific class (for marking attendance)
   */
  async getStudentsByClass(className: string): Promise<Student[]> {
    console.log("Mock API Call: getStudentsByClass", className);
    const all = await this.getStudents();
    return all.filter(s => s.class === className);
  },

  /**
   * Create a new student
   */
  async createStudent(data: any) {
    console.log("Mock API Call: createStudent", data);
    await new Promise(resolve => setTimeout(resolve, 800));
    return { success: true };
  },

  /**
   * Save attendance records for a class
   */
  async saveAttendance(className: string, attendanceData: Record<number, string>) {
    console.log(`Mock API Call: saveAttendance for ${className}`, attendanceData);
    await new Promise(resolve => setTimeout(resolve, 1000));
    return { success: true };
  }
};
