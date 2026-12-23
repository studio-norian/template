import type { ReactNode } from "react";
import { WorkspaceShell } from "@/starter/tour";

export default function WorkspaceLayout({ children }: { children: ReactNode }) {
  return <WorkspaceShell>{children}</WorkspaceShell>;
}
