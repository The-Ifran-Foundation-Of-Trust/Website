export const mockAuthService = {
  async verifyAdminPassword(password: string): Promise<{ success: boolean; message?: string; token?: string }> {
    console.log("Mock Auth Service: verifyAdminPassword");
    await new Promise(resolve => setTimeout(resolve, 800));
    
    if (password === "TIFT_60") {
      return { success: true, token: "mock-admin-token" };
    }
    
    return { success: false, message: "Incorrect Password. Please try again." };
  }
};
