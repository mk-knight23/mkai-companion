import { Sidebar } from "@/components/Sidebar";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-base relative">
      {/* Ambient glow blobs */}
      <div className="fixed inset-0 pointer-events-none" aria-hidden="true">
        <div className="ambient-blob w-80 h-80 bg-pink-500 -top-20 -left-20" />
        <div className="ambient-blob w-96 h-96 bg-violet-600 top-1/3 -right-32" style={{ animationDelay: "-5s" }} />
        <div className="ambient-blob w-72 h-72 bg-blue-600 bottom-0 left-1/4" style={{ animationDelay: "-9s" }} />
      </div>

      <div className="relative flex min-h-dvh">
        <Sidebar />
        <main className="flex-1 min-w-0 pb-16 md:pb-0">{children}</main>
      </div>
    </div>
  );
}