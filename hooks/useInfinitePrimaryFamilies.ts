import { useState, useEffect, useCallback, useRef } from "react";
import { DeviceEventEmitter } from "react-native";
import { PrimaryFamilyDTO } from "../types/family";
import { familyService } from "../services/familyService";

interface UseInfinitePrimaryFamiliesResult {
  data: PrimaryFamilyDTO[];
  loading: boolean;
  refreshing: boolean;
  loadingMore: boolean;
  hasMore: boolean;
  error: Error | null;
  totalElements: number;
  loadMore: () => void;
  refresh: () => void;
}

const PAGE_SIZE = 10;

export const useInfinitePrimaryFamilies = (
  searchQuery: string = "",
): UseInfinitePrimaryFamiliesResult => {
  const [data, setData] = useState<PrimaryFamilyDTO[]>([]);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [totalElements, setTotalElements] = useState(0);
  const [error, setError] = useState<Error | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const fetchFamilies = useCallback(
    async (pageToFetch: number, mode: "initial" | "refresh" | "more" = "initial") => {
      if (mode !== "more" && abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      const controller = new AbortController();
      if (mode !== "more") {
        abortControllerRef.current = controller;
      }

      try {
        if (mode === "initial") {
          setLoading(true);
        } else if (mode === "refresh") {
          setRefreshing(true);
        } else {
          setLoadingMore(true);
        }

        const result = await familyService.getPrimaryFamilies({
          page: pageToFetch,
          size: PAGE_SIZE,
          search: searchQuery,
          signal: controller.signal,
        });

        setData((prev) =>
          mode === "more" ? [...prev, ...result.content] : result.content,
        );
        setHasMore(!result.last);
        setTotalElements(result.totalElements || 0);
        setError(null);
      } catch (err: any) {
        if (err?.message === "Request aborted") {
          return;
        }
        console.error("Failed to fetch primary families", err);
        setError(err instanceof Error ? err : new Error("Unknown error"));
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
          setRefreshing(false);
          setLoadingMore(false);
        }
      }
    },
    [searchQuery],
  );

  useEffect(() => {
    setPage(0);
    setHasMore(true);
    fetchFamilies(0, "initial");

    return () => {
      abortControllerRef.current?.abort();
    };
  }, [fetchFamilies]);

  useEffect(() => {
    const subscription = DeviceEventEmitter.addListener("membersUpdated", () => {
      setPage(0);
      setHasMore(true);
      fetchFamilies(0, "refresh");
    });

    return () => {
      subscription.remove();
    };
  }, [fetchFamilies]);

  const loadMore = useCallback(() => {
    if (!loadingMore && !refreshing && hasMore && !loading) {
      const nextPage = page + 1;
      setPage(nextPage);
      fetchFamilies(nextPage, "more");
    }
  }, [loadingMore, refreshing, hasMore, loading, page, fetchFamilies]);

  const refresh = useCallback(() => {
    setPage(0);
    setHasMore(true);
    fetchFamilies(0, "refresh");
  }, [fetchFamilies]);

  return {
    data,
    loading,
    refreshing,
    loadingMore,
    hasMore,
    totalElements,
    error,
    loadMore,
    refresh,
  };
};
