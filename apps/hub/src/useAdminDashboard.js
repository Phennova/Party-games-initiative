import { useEffect, useState } from "react";
import { platformRequest } from "./platformApi";

/**
 * Loads the owner dashboard and exposes its planning mutations. Shared by the Recess dashboard
 * and the previous one so both read and write through exactly the same requests.
 */
export function useAdminDashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async (retry = true) => {
      try {
        const payload = await platformRequest("/api/admin/dashboard");
        if (!payload?.stats || !Array.isArray(payload.feedback) || !payload.planning || !Array.isArray(payload.members) || !Array.isArray(payload.permissions)) {
          throw new Error("The local preview server needs a restart before the owner dashboard can load.");
        }
        setDashboard(payload);
      } catch (loadError) {
        // A hard refresh of the local preview can briefly race its explicit
        // preview-session bootstrap. Retry once; normal unauthorized users still
        // receive the server's 403 response and never receive dashboard data.
        if (retry && loadError.status === 403) {
          await new Promise((resolve) => window.setTimeout(resolve, 150));
          return load(false);
        }
        throw loadError;
      }
    };
    load().catch((loadError) => setError(loadError.message || "Unable to load admin dashboard."));
  }, []);

  const updatePlanning = async (path, body, method = "POST") => {
    const payload = await platformRequest(path, { method, body });
    setDashboard((current) => ({ ...current, planning: payload.planning }));
  };

  return {
    dashboard,
    error,
    saveNote: (text) => updatePlanning("/api/admin/planning/notes", { text }),
    addTodo: (text) => updatePlanning("/api/admin/planning/todos", { text }),
    toggleTodo: (id, completed) => updatePlanning(`/api/admin/planning/todos/${id}`, { completed }, "PATCH"),
  };
}
