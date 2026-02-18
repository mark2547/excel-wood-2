import { create } from "zustand";
import { getMe } from "../services/auth-api";

const useAuthStore = create((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,

  // Actions
  setUser: (userData) =>
    set({
      user: userData,
      isAuthenticated: !!userData,
    }),

  login: (userData) => {
    // HttpOnly cookie is set by backend
    set({ user: userData, isAuthenticated: true });
  },

  logout: () => {
    // HttpOnly cookie is cleared by backend
    set({ user: null, isAuthenticated: false });
  },

  // Verify authentication with backend (source of truth)
  verifyAuth: async () => {
    set({ isLoading: true, error: null });

    try {
      const response = await getMe();
      const userData = response.user;

      // Update state with fresh data from backend
      set({
        user: userData,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      });

      return { success: true, user: userData };
    } catch (error) {
      console.error("Auth verification failed:", error);

      // Clear auth state on verification failure
      set({
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: error.message,
      });

      return { success: false, error: error.message };
    }
  },

  initAuth: async () => {
    await useAuthStore.getState().verifyAuth();
  },
}));

export default useAuthStore;
