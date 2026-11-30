"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { APIClient } from "@/lib/api-client";
import { LandingOverview, User } from "@/types";

interface LandingLiveContextValue {
  overview: LandingOverview | null;
  currentUser: User | null;
  loading: boolean;
  refreshOverview: () => Promise<void>;
}

const LandingLiveContext = createContext<LandingLiveContextValue>({
  overview: null,
  currentUser: null,
  loading: true,
  refreshOverview: async () => {},
});

export function LandingLiveProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [overview, setOverview] = useState<LandingOverview | null>(null);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshOverview = useCallback(async () => {
    try {
      const data = await APIClient.get<LandingOverview>("/landing/overview");
      setOverview(data);
    } catch {
      setOverview(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshOverview();
    if (APIClient.getToken()) {
      APIClient.get<User>("/profile/me")
        .then((u) => setCurrentUser(u))
        .catch(() => setCurrentUser(null));
    }
  }, [refreshOverview]);

  return (
    <LandingLiveContext.Provider
      value={{ overview, currentUser, loading, refreshOverview }}
    >
      {children}
    </LandingLiveContext.Provider>
  );
}

export function useLandingLive() {
  return useContext(LandingLiveContext);
}
