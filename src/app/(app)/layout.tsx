import { AppShell } from "@/components/app-shell";

// Authenticated app shell (responsive sidebar + header + content).
export default function AppLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return <AppShell>{children}</AppShell>;
}
