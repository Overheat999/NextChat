import { createContext, useContext } from "react";

export const MobileSidebarContext = createContext<{
  open: () => void;
  close: () => void;
}>({
  open: () => {},
  close: () => {},
});

export function useMobileSidebar() {
  return useContext(MobileSidebarContext);
}
