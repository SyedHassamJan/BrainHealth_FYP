import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import api from '@/api';
import type {
  ActivityAnswers,
  ActivityEntry,
  CbtExercise,
  ErpPlan,
  ErpProgress,
  MoodLog,
  ThinkingPattern,
  Pathway,
  PathwayAnswer,
  PathwayAssessmentItem,
  PathwayDefinition,
  PathwaySummary,
} from '@/types';

export const pathwayKeys = {
  all: ['pathway'] as const,
  definition: (p: Pathway) => [...pathwayKeys.all, 'definition', p] as const,
  assessments: () => [...pathwayKeys.all, 'assessments'] as const,
  summary: (id: string) => [...pathwayKeys.all, 'summary', id] as const,
  activities: (p: Pathway) => [...pathwayKeys.all, 'activities', p] as const,
  entries: (exerciseId?: string) => [...pathwayKeys.all, 'entries', exerciseId ?? 'all'] as const,
  erp: () => [...pathwayKeys.all, 'erp'] as const,
  sleep: () => [...pathwayKeys.all, 'sleep'] as const,
};

export function usePathwayDefinition(pathway: Pathway | undefined) {
  return useQuery({
    queryKey: pathwayKeys.definition(pathway as Pathway),
    queryFn: async () => (await api.get<PathwayDefinition>(`/pathway/${pathway}`)).data,
    enabled: !!pathway,
    staleTime: Infinity,
  });
}

export function useMyPathwayAssessments() {
  return useQuery({
    queryKey: pathwayKeys.assessments(),
    queryFn: async () => (await api.get<PathwayAssessmentItem[]>('/pathway/assessments/my')).data,
  });
}

export function usePathwaySummary(id: string | undefined) {
  return useQuery({
    queryKey: pathwayKeys.summary(id as string),
    queryFn: async () => (await api.get<PathwaySummary>(`/pathway/assessments/${id}/summary`)).data,
    enabled: !!id,
  });
}

export function useSubmitPathway(pathway: Pathway) {
  const queryClient = useQueryClient();
  return useMutation({
    /** `assisted`: someone the patient chose helped read or enter the patient's own answers. */
    mutationFn: async ({ answers, assisted = false }: { answers: PathwayAnswer[]; assisted?: boolean }) =>
      (await api.post<PathwaySummary>(`/pathway/${pathway}/assessments`, { answers, assisted })).data,
    onSuccess: (summary) => {
      queryClient.setQueryData(pathwayKeys.summary(summary.id), summary);
      queryClient.invalidateQueries({ queryKey: pathwayKeys.assessments() });
      queryClient.invalidateQueries({ queryKey: ['cbt', 'suggestions'] });
    },
  });
}

/** The structured activities of a pathway, in their intended order. */
export function usePathwayActivities(pathway: Pathway) {
  return useQuery({
    queryKey: pathwayKeys.activities(pathway),
    queryFn: async () => (await api.get<CbtExercise[]>('/cbt', { params: { pathway } })).data,
  });
}

export function useActivityEntries(exerciseId?: string) {
  return useQuery({
    queryKey: pathwayKeys.entries(exerciseId),
    queryFn: async () => (await api.get<ActivityEntry[]>('/cbt/entries/my', { params: exerciseId ? { exerciseId } : {} })).data,
  });
}

export function useAddActivityEntry(exerciseId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (answers: ActivityAnswers) => (await api.post<ActivityEntry>(`/cbt/${exerciseId}/entries`, { answers })).data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [...pathwayKeys.all, 'entries'] }),
  });
}

/** Suggests common thinking patterns for one written thought. Nothing is stored. */
export function useSpotThinkingPattern() {
  return useMutation({
    mutationFn: async (input: { thought: string; situation?: string }) =>
      (await api.post<{ patterns: ThinkingPattern[]; crisisSupport?: string }>('/cbt/thinking-pattern', input, { timeout: 25_000 })).data,
  });
}

export function useMyErpPlans() {
  return useQuery({
    queryKey: pathwayKeys.erp(),
    queryFn: async () => (await api.get<ErpPlan[]>('/erp/my')).data,
  });
}

export function useRecordErpPractice(planId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: { stepIndex: number; distressBefore: number; distressAfter: number; note?: string }) =>
      (await api.post<ErpProgress>(`/erp/${planId}/progress`, input)).data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: pathwayKeys.erp() }),
  });
}

/** Check-ins from the last 14 days, oldest first, for the mood, energy and sleep chart. */
export function useRecentCheckIns(days = 14) {
  return useQuery({
    queryKey: [...pathwayKeys.sleep(), days],
    queryFn: async () => {
      const from = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
      const logs = (await api.get<MoodLog[]>('/mood/my', { params: { from } })).data;
      return [...logs].reverse();
    },
  });
}
