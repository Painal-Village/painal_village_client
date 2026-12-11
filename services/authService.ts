import { API_ENDPOINTS } from "../constants/api";
import { UserSession } from "../context/AuthContext";
import { apiRequest } from "./apiClient";

export interface LoginPayload {
  email: string;
  password: string;
}

export const authService = {
  login: (payload: LoginPayload): Promise<UserSession> =>
    apiRequest<UserSession>(API_ENDPOINTS.authLogin, {
      method: "POST",
      body: payload,
    }),
};
