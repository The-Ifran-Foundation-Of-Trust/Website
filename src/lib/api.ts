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

export const api = {
  /**
   * Authenticate a user
   */
  async login(credentials: any) {
    console.log("Mock API Call: login", credentials);
    await new Promise(resolve => setTimeout(resolve, 800));
    return { success: true, token: "mock_jwt_token_12345" };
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
