import { API_ENDPOINTS } from "../constants/api";
import {
  ChildRequestPayload,
  MemberReportPayload,
  MemberUpdatePayload,
  PageResponse,
  PrimaryFamilyDTO,
} from "../types/family";
import { apiRequest } from "./apiClient";

export const familyService = {
  getPrimaryFamilies: (params: {
    page: number;
    size?: number;
    search?: string;
    signal?: AbortSignal;
  }): Promise<PageResponse<PrimaryFamilyDTO>> => {
    const { page, size = 10, search, signal } = params;
    let url = `${API_ENDPOINTS.primaryFamilies}?page=${page}&size=${size}`;
    if (search && search.trim().length > 0) {
      url += `&search=${encodeURIComponent(search.trim())}`;
    }
    return apiRequest<PageResponse<PrimaryFamilyDTO>>(url, { signal });
  },

  getPrimaryFamilyById: (id: number): Promise<PrimaryFamilyDTO> =>
    apiRequest<PrimaryFamilyDTO>(API_ENDPOINTS.primaryFamilyById(id)),

  getChildren: (id: number): Promise<PrimaryFamilyDTO[]> =>
    apiRequest<PrimaryFamilyDTO[]>(API_ENDPOINTS.primaryFamilyChildren(id)),

  getSiblings: (id: number): Promise<PrimaryFamilyDTO[]> =>
    apiRequest<PrimaryFamilyDTO[]>(API_ENDPOINTS.primaryFamilySiblings(id)),

  updateMemberDetails: (
    id: number,
    payload: MemberUpdatePayload,
  ): Promise<PrimaryFamilyDTO> =>
    apiRequest<PrimaryFamilyDTO>(API_ENDPOINTS.primaryFamilyDetails(id), {
      method: "PATCH",
      body: payload,
    }),

  updateMemberAvatar: (
    id: number,
    avatarPath: string,
  ): Promise<PrimaryFamilyDTO> =>
    apiRequest<PrimaryFamilyDTO>(API_ENDPOINTS.primaryFamilyAvatar(id), {
      method: "PATCH",
      body: { avatarPath },
    }),

  addChildToMember: (
    parentId: number,
    payload: MemberUpdatePayload,
  ): Promise<PrimaryFamilyDTO> =>
    apiRequest<PrimaryFamilyDTO>(API_ENDPOINTS.addPrimaryFamilyChild(parentId), {
      method: "POST",
      body: payload,
    }),

  deleteMember: (id: number): Promise<void> =>
    apiRequest<void>(API_ENDPOINTS.deletePrimaryFamilyMember(id), {
      method: "DELETE",
    }),

  submitMemberReport: (payload: MemberReportPayload): Promise<string> =>
    apiRequest<string>(API_ENDPOINTS.reportMemberDetails, {
      method: "POST",
      body: payload,
    }),

  submitChildRequest: (payload: ChildRequestPayload): Promise<string> =>
    apiRequest<string>(API_ENDPOINTS.requestAddChild, {
      method: "POST",
      body: payload,
    }),
};
