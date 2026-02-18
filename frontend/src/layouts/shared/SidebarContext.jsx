import { createContext, useContext } from "react";

/**
 * Sidebar Context
 * Shared context for sidebar state management across all layouts
 */
const SidebarContext = createContext({ sidebarOpen: false });

/**
 * Custom hook to use sidebar context
 * @returns {Object} Context value with sidebarOpen state
 *
 * @example
 * const { sidebarOpen } = useSidebarContext();
 */
export const useSidebarContext = () => useContext(SidebarContext);

export default SidebarContext;
