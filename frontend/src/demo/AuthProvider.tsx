import type { ReactNode } from "react";
import { AuthContext } from "@/features/auth/context/AuthContext";
import { visitor } from "./seed";
import { resetDemo } from "./apiClients";

async function reset() {
  if (!window.confirm("Reset all changes in this demo tab?")) return;
  resetDemo();
  window.location.hash = "/teams";
  window.location.reload();
}

export function AuthProvider({ children }: { children: ReactNode }) {
  return (
    <AuthContext.Provider
      value={{
        user: visitor,
        isAuthenticated: true,
        isBootstrapping: false,
        isGlobalAdmin: false,
        isLoading: false,
        isLoggingOut: false,
        logout: reset,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
