import { QueryClient, QueryCache } from "@tanstack/react-query";
import useAuthStore from "../stores/auth-store";

// สร้าง QueryCache สำหรับ handle errors globally
const queryCache = new QueryCache({
  onError: (error) => {
    // Check if error is 401 Unauthorized
    if (
      error?.message?.includes("401") ||
      error?.message?.includes("Unauthorized") ||
      error?.message?.includes("auth") ||
      error?.message?.includes("Missing auth")
    ) {
      // Check if on public pages (no need to redirect)
      const publicPaths = ["/", "/login", "/login/central", "/login/facility"];
      const isPublicPage = publicPaths.some(
        (path) => window.location.pathname === path
      );

      if (!isPublicPage) {
        console.error("Auth Error - Redirecting to login:", error.message);
        // Clear auth state
        useAuthStore.getState().logout();
        // Redirect to login
        window.location.href = "/login";
      }
      // Silent fail for public pages - no log needed
    }
  },
});

// สร้าง QueryClient สำหรับ TanStack Query
const queryClient = new QueryClient({
  queryCache,
  defaultOptions: {
    queries: {
      // Cache data เป็นเวลา 5 นาที
      staleTime: 5 * 60 * 1000,
      // ลอง fetch ใหม่ 1 ครั้งเมื่อเกิด error
      retry: 1,
      // ไม่ refetch เมื่อ window focus (ลด load ไม่จำเป็น)
      refetchOnWindowFocus: false,
      // Refetch เมื่อ component mount ถ้า data stale
      refetchOnMount: true,
    },
    mutations: {
      // ลอง mutation ใหม่ 1 ครั้งเมื่อเกิด error
      retry: 1,
    },
  },
});

export default queryClient;
