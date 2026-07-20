import { Sidebar } from "@/components/sidebar";

// Authenticated app shell (sidebar + content). /login lives outside this group.
export default function AppLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="flex-1 overflow-x-auto">{children}</main>
    </div>
  );
}
