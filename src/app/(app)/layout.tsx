import { Sidebar } from "@/components/sidebar";
import { AppHeader } from "@/components/app-header";

// Authenticated app shell (sidebar + header + content). /login lives outside this group.
export default function AppLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <AppHeader />
        <main className="flex-1 overflow-x-auto">{children}</main>
      </div>
    </div>
  );
}
