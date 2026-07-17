import { api } from "../lib/api";

export const mockAuthService = {
  async verifyAdminPassword(password: string): Promise<{ success: boolean; message?: string; token?: string }> {
    console.log("Auth Service: verifyAdminPassword");
    return api.login({ username: "admin", password, role: "admin" });
  }
};
