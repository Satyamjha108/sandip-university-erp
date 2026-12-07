import { useEffect, useState } from "react";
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

  useEffect(() => {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota / private mode failures gracefully
    }
  }, [state]);

  const updateField = (key, updater) => {
    setState((prev) => ({
      ...prev,
      [key]: typeof updater === "function" ? updater(prev[key]) : updater,
    }));
  };

  function resetAll() {
    const fresh = createDefaultState();
    setState(fresh);
    try {
      localStorage.removeItem(STORE_KEY);
    } catch {
      // ignore
    }
  }

  return { state, updateField, resetAll };
}
