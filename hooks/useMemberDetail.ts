import { useState, useEffect, useCallback } from "react";
import { DeviceEventEmitter } from "react-native";
import { PrimaryFamilyDTO } from "../types/family";
import { familyService } from "../services/familyService";

interface UseMemberDetailResult {
  member: PrimaryFamilyDTO | null;
  parent: PrimaryFamilyDTO | null;
  children: PrimaryFamilyDTO[];
  siblings: PrimaryFamilyDTO[];
  loading: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
}

export const useMemberDetail = (memberId: number): UseMemberDetailResult => {
  const [member, setMember] = useState<PrimaryFamilyDTO | null>(null);
  const [parent, setParent] = useState<PrimaryFamilyDTO | null>(null);
  const [children, setChildren] = useState<PrimaryFamilyDTO[]>([]);
  const [siblings, setSiblings] = useState<PrimaryFamilyDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchMemberDetail = useCallback(async () => {
    if (!memberId || Number.isNaN(memberId)) {
      setError(new Error("Invalid member ID"));
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const memberData = await familyService.getPrimaryFamilyById(memberId);
      setMember(memberData);

      const [parentResult, childrenResult, siblingsResult] = await Promise.all([
        memberData.parentId
          ? familyService
              .getPrimaryFamilyById(memberData.parentId)
              .catch(() => null)
          : Promise.resolve(null),
        memberData.hasChildren
          ? familyService.getChildren(memberId).catch(() => [])
          : Promise.resolve([]),
        memberData.parentId
          ? familyService.getSiblings(memberId).catch(() => [])
          : Promise.resolve([]),
      ]);

      setParent(parentResult);
      setChildren(childrenResult);
      setSiblings(siblingsResult);
    } catch (err) {
      console.error("Failed to fetch member detail", err);
      setError(err instanceof Error ? err : new Error("Unknown error"));
    } finally {
      setLoading(false);
    }
  }, [memberId]);

  useEffect(() => {
    fetchMemberDetail();
  }, [fetchMemberDetail]);

  useEffect(() => {
    const subscription = DeviceEventEmitter.addListener(
      "membersUpdated",
      (payload?: { deletedId?: number }) => {
        // Skip refetching a record that was just deleted (we are navigating back)
        if (payload?.deletedId === memberId) {
          return;
        }
        fetchMemberDetail();
      },
    );

    return () => {
      subscription.remove();
    };
  }, [fetchMemberDetail, memberId]);

  return {
    member,
    parent,
    children,
    siblings,
    loading,
    error,
    refetch: fetchMemberDetail,
  };
};
