import { API_ENDPOINTS } from "../constants/api";
import { UserSession } from "../context/AuthContext";
import { apiRequest } from "./apiClient";

export interface LoginPayload {
  email: string;
  password: string;
}

export interface SignupPayload {
  name: string;
  email: string;
  password: string;
}

export const authService = {
  login: (payload: LoginPayload): Promise<UserSession> =>
    apiRequest<UserSession>(API_ENDPOINTS.authLogin, {
      method: "POST",
      body: payload,
    }),

  signup: (payload: SignupPayload): Promise<UserSession> =>
    apiRequest<UserSession>(API_ENDPOINTS.authSignup, {
      method: "POST",
      body: payload,
    }),
};
