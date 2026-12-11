import Constants from "expo-constants";
import { Platform } from "react-native";

// PROD API (uncomment when targeting Cloud Run directly)
// export const API_BASE_URL = "https://painal-village-938317456401.asia-south1.run.app/api/v1";

const resolveDevApiBaseUrl = (): string => {
  if (process.env.EXPO_PUBLIC_API_BASE_URL) {
    return process.env.EXPO_PUBLIC_API_BASE_URL.replace(/\/+$/, "");
  }

  if (Platform.OS === "web") {
    return "http://localhost:8080/api/v1";
  }

  // In Expo Dev Client / Expo Go, hostUri contains the Metro host IP (works on physical devices & simulators)
  const hostUri = Constants.expoConfig?.hostUri;
  if (hostUri) {
    const host = hostUri.split(":")[0];
    if (host) {
      return `http://${host}:8080/api/v1`;
    }
  }

  return Platform.OS === "android"
    ? "http://10.0.2.2:8080/api/v1"
    : "http://localhost:8080/api/v1";
};

export const API_BASE_URL = resolveDevApiBaseUrl();

export const API_ENDPOINTS = {
  // Primary Families & Members
  primaryFamilies: `${API_BASE_URL}/primary-families`,
  primaryFamilyById: (id: number) => `${API_BASE_URL}/primary-families/${id}`,
  primaryFamilyChildren: (id: number) =>
    `${API_BASE_URL}/primary-families/${id}/children`,
  primaryFamilySiblings: (id: number) =>
    `${API_BASE_URL}/primary-families/${id}/siblings`,
  primaryFamilyAvatar: (id: number) =>
    `${API_BASE_URL}/primary-families/members/${id}/avatar`,
  primaryFamilyDetails: (id: number) =>
    `${API_BASE_URL}/primary-families/members/${id}/details`,
  addPrimaryFamilyChild: (id: number) =>
    `${API_BASE_URL}/primary-families/members/${id}/children`,
  deletePrimaryFamilyMember: (id: number) =>
    `${API_BASE_URL}/primary-families/members/${id}`,

  // Auth
  authLogin: `${API_BASE_URL}/auth/login`,
  authSignup: `${API_BASE_URL}/auth/signup`,

  // Community Reports & Child Requests
  reportMemberDetails: `${API_BASE_URL}/members/reports`,
  requestAddChild: `${API_BASE_URL}/members/requests/child`,
};
