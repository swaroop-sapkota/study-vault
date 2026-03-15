"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useMemo,
  useState,
} from "react";
import type { Subject } from "../data/types";
import { createClient } from "../lib/supabase/client";
import { logSupabaseError } from "../lib/supabase-error";
import {
  fetchSubjectsFromSupabase,
  insertSubjectToSupabase,
  removeSubjectFromSupabase,
  updateSubjectInSupabase,
} from "../lib/supabase-subjects";

type AppState = {
  subjects: Subject[];
  setSubjects: React.Dispatch<React.SetStateAction<Subject[]>>;
  addSubject: (data: { code: string; title: string; description: string }) => Promise<void>;
  updateSubject: (
    subjectId: string,
    data: Partial<Pick<Subject, "code" | "title" | "description">>
  ) => Promise<void>;
  removeSubject: (subjectId: string) => Promise<void>;
  reloadSubjects: () => Promise<void>;
};

const AppContext = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [supabase] = useState(() => createClient());
  const lastUserIdRef = useRef<string | null>(null);

  const reloadSubjects = useCallback(async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setSubjects([]);
        lastUserIdRef.current = null;
        return;
      }
      const fresh = await fetchSubjectsFromSupabase(supabase, user.id);
      console.log("[AppContext] fetchSubjects for user", user.id, "→", fresh.length, "subjects");
      setSubjects(fresh);
      lastUserIdRef.current = user.id;
    } catch (error) {
      logSupabaseError("[AppContext] reloadSubjects", error);
      setSubjects([]);
      lastUserIdRef.current = null;
    }
  }, [supabase]);

  useEffect(() => {
    const clearSubjects = () => {
      setSubjects([]);
      lastUserIdRef.current = null;
      console.log("[AppContext] subjects cleared (sign out)");
    };

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      const userId = session?.user?.id ?? null;
      if (event === "SIGNED_OUT" || !userId) {
        clearSubjects();
        return;
      }
      if (lastUserIdRef.current !== userId) {
        clearSubjects();
        void reloadSubjects();
      }
    });

    void supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) {
        setSubjects([]);
        return;
      }
      if (lastUserIdRef.current !== user.id) {
        void reloadSubjects();
      }
    });

    return () => subscription.unsubscribe();
  }, [supabase, reloadSubjects]);

  const addSubject = useCallback(
    async (data: { code: string; title: string; description: string }) => {
      console.log("[AppContext] addSubject called with", data);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not signed in");
      try {
        await insertSubjectToSupabase(supabase, user.id, data);
      } catch (error) {
        logSupabaseError("[AppContext] addSubject", error);
        throw error;
      }
      await reloadSubjects();
    },
    [supabase, reloadSubjects]
  );

  const updateSubject = useCallback(
    async (
      subjectId: string,
      data: Partial<Pick<Subject, "code" | "title" | "description">>
    ) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not signed in");
      try {
        await updateSubjectInSupabase(supabase, user.id, subjectId, data);
      } catch (error) {
        logSupabaseError("[AppContext] updateSubject", error);
        throw error;
      }
      await reloadSubjects();
    },
    [supabase, reloadSubjects]
  );

  const removeSubject = useCallback(
    async (subjectId: string) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not signed in");
      try {
        await removeSubjectFromSupabase(supabase, user.id, subjectId);
      } catch (error) {
        logSupabaseError("[AppContext] removeSubject", error);
        throw error;
      }
      await reloadSubjects();
    },
    [supabase, reloadSubjects]
  );

  const value = useMemo(
    () => ({
      subjects,
      setSubjects,
      addSubject,
      updateSubject,
      removeSubject,
      reloadSubjects,
    }),
    [subjects, addSubject, updateSubject, removeSubject, reloadSubjects]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
