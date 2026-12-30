export default function AdminSkeleton({ variant = "table" }: { variant?: "dashboard" | "table" | "settings" }) {
  return (
    <div className="mt-5 animate-pulse space-y-4" aria-label="Memuat data">
      {variant === "dashboard" ? (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-24 rounded-2xl border border-slate-200 bg-white p-4">
                <div className="h-3 w-2/3 rounded bg-slate-200" />
                <div className="mt-4 h-6 w-1/2 rounded bg-slate-200" />
              </div>
            ))}
          </div>
          <div className="h-56 rounded-2xl border border-slate-200 bg-white" />
        </>
      ) : variant === "settings" ? (
        <>
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="h-60 rounded-2xl border border-slate-200 bg-white" />
            <div className="h-60 rounded-2xl border border-slate-200 bg-white" />
          </div>
          <div className="h-40 rounded-2xl border border-slate-200 bg-white" />
        </>
      ) : (
        <>
          <div className="h-10 w-44 rounded-full bg-slate-200" />
          <div className="h-80 rounded-2xl border border-slate-200 bg-white" />
        </>
      )}
    </div>
  );
}
