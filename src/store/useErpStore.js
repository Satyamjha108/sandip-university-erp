import { useEffect, useRef, useState } from "react";
import {
  initialAdvisees,
  initialAssignments,
  initialCondonationRequests,
  initialCourseRosters,
  initialDocRequests,
  initialFacultyCIA,
  initialFees,
  initialGatePasses,
  initialGrievances,
  initialLeaveBalances,
  initialLeaveHistory,
  initialLibraryBooks,
  initialPlacementDrives,
  initialStudentAttendance,
  initialStudentCourses,
  initialTransactions,
} from "../data.js";

const STORE_KEY = "sandip-erp-v2-store";
const PROD_API_ORIGIN = "https://sandip-university-erp-portal.netlify.app";

function apiUrl(path) {
  const clean = path.startsWith("/") ? path : `/${path}`;
  if (typeof window !== "undefined" && window.location?.protocol === "file:") {
    return `${PROD_API_ORIGIN}${clean}`;
  }
  return `.${clean}`;
}

function createDefaultState() {
  return {
    courses: initialStudentCourses,
    assignments: initialAssignments,
    studentAttendance: initialStudentAttendance,
    rosters: initialCourseRosters,
    ciaMarks: initialFacultyCIA,
    publishedCia: { CS301: true, CS305: true },
    condonations: initialCondonationRequests,
    gatePasses: initialGatePasses,
    fees: initialFees,
    transactions: initialTransactions,
    docRequests: initialDocRequests,
    grievances: initialGrievances,
    advisees: initialAdvisees,
    leaveBalances: initialLeaveBalances,
    leaveHistory: initialLeaveHistory,
    drives: initialPlacementDrives,
    libraryBooks: initialLibraryBooks,
  };
}

function loadStore() {
  const fallback = createDefaultState();
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return { ...fallback, ...parsed };
  } catch {
    return fallback;
  }
}

export function useErpStore() {
  const [state, setState] = useState(loadStore);
  const [syncBackend, setSyncBackend] = useState("local");
  const apiAvailableRef = useRef(false);
  const dirtyUntilRef = useRef(0);

  useEffect(() => {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota / private mode failures gracefully
    }
  }, [state]);

  useEffect(() => {
    let active = true;

    async function pullRemoteState() {
      if (Date.now() < dirtyUntilRef.current) return;
      try {
        const res = await fetch(apiUrl("/api/erp/state"), {
          headers: { Accept: "application/json" },
        });
        const ct = res.headers.get("content-type") || "";
        if (!res.ok || !ct.includes("application/json")) return;
        const data = await res.json();
        if (active && data?.state) {
          apiAvailableRef.current = true;
          if (data.database) setSyncBackend(data.database);
          setState((prev) => ({ ...prev, ...data.state }));
        }
      } catch {
        // Offline / localStorage fallback
      }
    }

    pullRemoteState();
    const timer = setInterval(pullRemoteState, 8000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, []);

  const updateField = (key, updater) => {
    dirtyUntilRef.current = Date.now() + 2500;
    setState((prev) => {
      const nextValue = typeof updater === "function" ? updater(prev[key]) : updater;
      fetch(apiUrl(`/api/erp/state/${encodeURIComponent(key)}`), {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ value: nextValue }),
      }).catch(() => {});
      return {
        ...prev,
        [key]: nextValue,
      };
    });
  };

  function resetAll() {
    dirtyUntilRef.current = Date.now() + 2500;
    const fresh = createDefaultState();
    setState(fresh);
    try {
      localStorage.removeItem(STORE_KEY);
    } catch {
      // ignore
    }
    fetch(apiUrl("/api/erp/reset"), { method: "POST" }).catch(() => {});
  }

  return { state, updateField, resetAll, syncBackend };
}
