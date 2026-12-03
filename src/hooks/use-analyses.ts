import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { deleteAnalysis, getAnalysis, listAnalyses } from "@/lib/analyses.functions";
import type { AnalysisRecord } from "@/lib/analysis-store";
import type { AnalysisRow } from "@/lib/analysis-types";
import { getOwnerToken } from "@/lib/owner-token";

/** Owner token lives in browser storage, so these queries run only after hydration. */
export function useOwnerToken() {
  const [t, setT] = useState<string | null>(null);
  useEffect(() => setT(getOwnerToken()), []);
  return t;
}

export function toRecord(r: AnalysisRow): AnalysisRecord {
  return { id: r.id, fileName: r.fileName, fileType: r.fileType, fileSize: r.fileSize, width: r.width, height: r.height, lastModified: null, createdAt: r.createdAt, mode: r.mode, classification: r.classification, isSample: false, imageUrl: r.imageUrl, status: r.status };
}

export function useAnalyses() {
  const token = useOwnerToken();
  const list = useServerFn(listAnalyses);
  return useQuery({ queryKey: ["analyses"], enabled: !!token, queryFn: () => list({ data: { token: token! } }), staleTime: 60_000 });
}

export function useAnalysis(id: string, enabled: boolean) {
  const token = useOwnerToken();
  const get = useServerFn(getAnalysis);
  return useQuery({ queryKey: ["analyses", id], enabled: enabled && !!token, queryFn: () => get({ data: { token: token!, id } }) });
}

export function useDeleteAnalysis() {
  const qc = useQueryClient();
  const del = useServerFn(deleteAnalysis);
  return useMutation({
    mutationFn: (id: string) => del({ data: { token: getOwnerToken(), id } }),
    onSuccess: (_d, id) => { qc.removeQueries({ queryKey: ["analyses", id] }); void qc.invalidateQueries({ queryKey: ["analyses"] }); },
  });
}
