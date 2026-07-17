/**
 * API Service for TIFT Management
 * 
 * Instructions for Backend Developer:
 * Replace the mock implementations in this file with real fetch/axios calls 
 * to your REST API or GraphQL endpoints. 
 * The UI components are already wired up to call these functions!
 */

export interface LoginCredentials {
  idOrEmail: string;
  passwordOrPin: string;
  role: "teacher" | "student" | "library";
}

export interface AuthResponse {
  success: boolean;
  token?: string;
  message?: string;
  user?: any;
}

export const api = {
  /**
   * Authenticate a user
   */
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    console.log("Mock API Call: login", credentials);
    
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 800));

    // TODO: Replace with actual backend fetch
    /*
    const response = await fetch('https://api.yourbackend.com/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials)
    });
    return response.json();
    */

    return {
      success: true,
      token: "mock_jwt_token_12345",
      message: "Login successful"
    };
  }
};
