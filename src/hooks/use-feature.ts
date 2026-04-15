'use client';

import { useEffect, useState } from 'react';
import { hasFeature, getMinimumPlan, getPlanLimits, type Feature } from '@/lib/feature-gate';

interface OrgPlanInfo {
  plan: string;
  subscriptionStatus: string;
  trialEndsAt: string | null;
  maxUnits: number;
  maxProjects: number;
  maxUsers: number;
  unitCount: number;
}

let cachedPlanInfo: OrgPlanInfo | null = null;
let fetchPromise: Promise<OrgPlanInfo | null> | null = null;

async function fetchPlanInfo(): Promise<OrgPlanInfo | null> {
  try {
    const res = await fetch('/api/subscription/plan');
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

export function useFeature(feature: Feature): {
  allowed: boolean;
  loading: boolean;
  plan: string;
  requiredPlan: string;
} {
  const [planInfo, setPlanInfo] = useState<OrgPlanInfo | null>(cachedPlanInfo);
  const [loading, setLoading] = useState(!cachedPlanInfo);

  useEffect(() => {
    if (cachedPlanInfo) {
      setPlanInfo(cachedPlanInfo);
      setLoading(false);
      return;
    }
    if (!fetchPromise) {
      fetchPromise = fetchPlanInfo();
    }
    fetchPromise.then((info) => {
      cachedPlanInfo = info;
      setPlanInfo(info);
      setLoading(false);
    });
  }, []);

  const plan = planInfo?.plan ?? 'STARTER';
  const allowed = hasFeature(plan, feature);
  const requiredPlan = getMinimumPlan(feature);

  return { allowed, loading, plan, requiredPlan };
}

export function usePlanInfo(): {
  plan: string;
  subscriptionStatus: string;
  trialEndsAt: string | null;
  limits: ReturnType<typeof getPlanLimits>;
  unitCount: number;
  loading: boolean;
} {
  const [planInfo, setPlanInfo] = useState<OrgPlanInfo | null>(cachedPlanInfo);
  const [loading, setLoading] = useState(!cachedPlanInfo);

  useEffect(() => {
    if (cachedPlanInfo) {
      setPlanInfo(cachedPlanInfo);
      setLoading(false);
      return;
    }
    if (!fetchPromise) {
      fetchPromise = fetchPlanInfo();
    }
    fetchPromise.then((info) => {
      cachedPlanInfo = info;
      setPlanInfo(info);
      setLoading(false);
    });
  }, []);

  const plan = planInfo?.plan ?? 'STARTER';
  return {
    plan,
    subscriptionStatus: planInfo?.subscriptionStatus ?? 'TRIAL',
    trialEndsAt: planInfo?.trialEndsAt ?? null,
    limits: getPlanLimits(plan),
    unitCount: planInfo?.unitCount ?? 0,
    loading,
  };
}
