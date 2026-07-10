import { apiClient } from "@/api/client";
import type { User } from "@/types";

export interface LoginResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export async function loginRequest(email: string, password: string): Promise<LoginResponse> {
  const form = new URLSearchParams();
  form.append("username", email);
  form.append("password", password);
  const res = await apiClient.post<LoginResponse>("/auth/login", form, {
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
  });
  return res.data;
}

export async function forgotPasswordRequest(email: string) {
  const res = await apiClient.post("/auth/forgot-password", { email });
  return res.data as { message: string; reset_token: string };
}

export async function fetchCurrentUser(): Promise<User> {
  const res = await apiClient.get<User>("/auth/me");
  return res.data;
}

export async function logoutRequest() {
  return apiClient.post("/auth/logout");
}
