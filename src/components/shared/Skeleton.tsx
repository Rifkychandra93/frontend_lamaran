export function Skeleton({ className = "" }: { className?: string }) {
  return (
    <div
      className={`animate-pulse bg-slate-200/80 rounded-xl ${className}`}
    />
  );
}

export function JobCardSkeleton() {
  return (
    <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
      <div>
        <div className="flex items-start justify-between gap-3 mb-4">
          <Skeleton className="h-9 w-9 rounded-lg" />
          <Skeleton className="h-6 w-16 rounded-full" />
        </div>
        <Skeleton className="h-6 w-3/4 mb-2" />
        <Skeleton className="h-4 w-1/2 mb-4" />
        <Skeleton className="h-4 w-full mb-1.5" />
        <Skeleton className="h-4 w-5/6" />
      </div>

      <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-9 w-28 rounded-xl" />
      </div>
    </div>
  );
}

export function HomePageSkeleton() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <section className="relative border-b border-blue-100 bg-gradient-to-b from-blue-50/80 via-blue-50/30 to-slate-50 py-16 sm:py-20 px-6">
        <div className="mx-auto max-w-6xl flex flex-col items-center space-y-5">
          <Skeleton className="h-12 w-3/4 max-w-2xl rounded-2xl" />
          <Skeleton className="h-5 w-2/3 max-w-xl" />
          <Skeleton className="h-14 w-full max-w-xl rounded-2xl mt-3" />
        </div>
      </section>

      <main className="mx-auto max-w-6xl px-6 py-12 flex-1 w-full">
        <div className="mb-8 flex items-center justify-between">
          <div className="space-y-2">
            <Skeleton className="h-7 w-48" />
            <Skeleton className="h-4 w-64" />
          </div>
          <Skeleton className="h-8 w-24 rounded-full" />
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <JobCardSkeleton key={i} />
          ))}
        </div>
      </main>
    </div>
  );
}

export function JobDetailSkeleton() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <main className="mx-auto max-w-6xl px-6 py-10 flex-1 w-full">
        <Skeleton className="h-5 w-48 mb-8" />

        <div className="grid gap-8 lg:grid-cols-[1fr_400px]">
          <section className="rounded-2xl border border-slate-200 bg-white p-8 shadow-xs space-y-6">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <Skeleton className="h-10 w-10 rounded-xl" />
                <div className="space-y-1.5">
                  <Skeleton className="h-3.5 w-32" />
                  <Skeleton className="h-3 w-20" />
                </div>
              </div>
              <Skeleton className="h-6 w-20 rounded-full" />
            </div>

            <Skeleton className="h-9 w-2/3" />
            <hr className="border-slate-100" />

            <div className="space-y-3">
              <Skeleton className="h-6 w-44" />
              <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-4 space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-11/12" />
                <Skeleton className="h-4 w-4/5" />
                <Skeleton className="h-4 w-3/4" />
              </div>
            </div>

            <div className="space-y-3 pt-2">
              <Skeleton className="h-6 w-52" />
              <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-4 space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
                <Skeleton className="h-4 w-2/3" />
              </div>
            </div>
          </section>

          <aside className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-5 self-start">
            <div className="space-y-2">
              <Skeleton className="h-6 w-40" />
              <Skeleton className="h-4 w-full" />
            </div>
            <Skeleton className="h-36 w-full rounded-2xl" />
            <Skeleton className="h-11 w-full rounded-xl" />
          </aside>
        </div>
      </main>
    </div>
  );
}

export function CandidateTableSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
      <div className="p-6 space-y-4">
        {[1, 2, 3, 4, 5].map((i) => (
          <div
            key={i}
            className="flex items-center justify-between gap-4 py-3 border-b border-slate-100 last:border-0"
          >
            <div className="space-y-2 flex-1">
              <Skeleton className="h-5 w-48" />
              <Skeleton className="h-3.5 w-64" />
            </div>
            <Skeleton className="h-8 w-28 rounded-lg" />
            <Skeleton className="h-6 w-24 rounded-full" />
            <Skeleton className="h-6 w-20 rounded-full" />
            <Skeleton className="h-8 w-24 rounded-xl" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function CandidateDetailSkeleton() {
  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 space-y-4">
        <Skeleton className="h-8 w-1/3" />
        <Skeleton className="h-4 w-1/2" />
        <div className="flex gap-3 pt-4">
          <Skeleton className="h-10 w-32 rounded-xl" />
          <Skeleton className="h-10 w-32 rounded-xl" />
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3">
        <Skeleton className="h-6 w-1/4" />
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <Skeleton className="h-10 rounded-xl" />
          <Skeleton className="h-10 rounded-xl" />
          <Skeleton className="h-10 rounded-xl" />
          <Skeleton className="h-10 rounded-xl" />
        </div>
      </div>
    </div>
  );
}

export function StatCardSkeleton() {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs flex items-start justify-between gap-3">
      <div className="space-y-2.5 flex-1">
        <Skeleton className="h-3 w-28" />
        <Skeleton className="h-8 w-16" />
        <Skeleton className="h-3 w-32" />
      </div>
      <Skeleton className="h-10 w-10 sm:h-12 sm:w-12 rounded-xl shrink-0" />
    </div>
  );
}

export function ChartCardSkeleton() {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-xs h-full flex flex-col justify-between space-y-4">
      <div className="space-y-1.5">
        <Skeleton className="h-4 w-44" />
        <Skeleton className="h-3 w-24" />
      </div>
      <div className="flex items-end gap-3 h-[240px] pt-6">
        <Skeleton className="flex-1 h-24 rounded-lg" />
        <Skeleton className="flex-1 h-36 rounded-lg" />
        <Skeleton className="flex-1 h-28 rounded-lg" />
        <Skeleton className="flex-1 h-44 rounded-lg" />
        <Skeleton className="flex-1 h-32 rounded-lg" />
        <Skeleton className="flex-1 h-48 rounded-lg" />
        <Skeleton className="flex-1 h-40 rounded-lg" />
      </div>
    </div>
  );
}

export function TopJobsCardSkeleton() {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs h-full flex flex-col justify-between space-y-4">
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Skeleton className="h-4 w-36" />
          <Skeleton className="h-5 w-14 rounded-full" />
        </div>
        <Skeleton className="h-3 w-48" />
      </div>

      <div className="flex items-center justify-center py-4">
        <Skeleton className="h-40 w-40 rounded-full" />
      </div>

      <div className="space-y-3 pt-2 border-t border-slate-100">
        {[1, 2, 3].map((i) => (
          <div key={i} className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Skeleton className="h-3.5 w-32" />
              <Skeleton className="h-3.5 w-12" />
            </div>
            <Skeleton className="h-1.5 w-full rounded-full" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function TableRowsSkeleton({
  rows = 5,
  cols = 5,
}: {
  rows?: number;
  cols?: number;
}) {
  return (
    <>
      {Array.from({ length: rows }, (_, rowIndex) => (
        <tr key={rowIndex}>
          {Array.from({ length: cols }, (_, colIndex) => (
            <td key={colIndex} className="py-3.5 px-4">
              <Skeleton
                className={`h-4 ${
                  colIndex === 0
                    ? "w-28"
                    : colIndex === cols - 1
                    ? "w-20 ml-auto"
                    : "w-32"
                }`}
              />
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}

export function DashboardContentSkeleton({
  withAuditTable = false,
}: {
  withAuditTable?: boolean;
}) {
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
        {[1, 2, 3, 4].map((i) => (
          <StatCardSkeleton key={i} />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-5">
        <div className="lg:col-span-2">
          <ChartCardSkeleton />
        </div>
        <div className="lg:col-span-1">
          <TopJobsCardSkeleton />
        </div>
      </div>

      {withAuditTable ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="space-y-1.5">
              <Skeleton className="h-5 w-44" />
              <Skeleton className="h-3 w-64" />
            </div>
            <Skeleton className="h-8 w-36 rounded-xl" />
          </div>
          <div className="overflow-x-auto rounded-xl border border-slate-100">
            <table className="w-full text-left border-collapse">
              <tbody className="divide-y divide-slate-100">
                <TableRowsSkeleton rows={5} cols={5} />
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-4"
            >
              <Skeleton className="h-4 w-48" />
              <Skeleton className="h-3 w-64" />
              <Skeleton className="h-12 w-full rounded-xl" />
              <Skeleton className="h-12 w-full rounded-xl" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function SidebarSkeleton({ itemCount = 3 }: { itemCount?: number }) {
  return (
    <aside className="hidden lg:flex w-64 shrink-0 flex-col border-r border-slate-200 bg-white h-screen sticky top-0 p-4 justify-between">
      <div className="space-y-6">
        <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100">
          <Skeleton className="h-9 w-9 rounded-xl shrink-0" />
          <div className="space-y-1.5 flex-1">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-2.5 w-20" />
          </div>
        </div>
        <div className="space-y-2">
          {Array.from({ length: itemCount }, (_, i) => (
            <Skeleton key={i} className="h-10 w-full rounded-xl" />
          ))}
        </div>
      </div>
      <div className="border-t border-slate-100 pt-4 space-y-3">
        <div className="flex items-center gap-3">
          <Skeleton className="h-9 w-9 rounded-full shrink-0" />
          <div className="space-y-1.5 flex-1">
            <Skeleton className="h-3.5 w-24" />
            <Skeleton className="h-3 w-16 rounded-full" />
          </div>
        </div>
        <Skeleton className="h-9 w-full rounded-xl" />
      </div>
    </aside>
  );
}

export function AdminDashboardPageSkeleton({
  superAdmin = false,
}: {
  superAdmin?: boolean;
}) {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col lg:flex-row">
      <SidebarSkeleton itemCount={superAdmin ? 5 : 3} />
      <main className="flex-1 min-w-0 w-full overflow-y-auto">
        <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-2">
              <Skeleton className="h-7 w-40" />
              <Skeleton className="h-3.5 w-72" />
            </div>
            <Skeleton className="h-10 w-32 rounded-xl" />
          </div>
          <DashboardContentSkeleton withAuditTable={superAdmin} />
        </div>
      </main>
    </div>
  );
}

export function AdminJobsGridSkeleton() {
  return (
    <div className="grid gap-5 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
      {[1, 2, 3, 4, 5, 6].map((n) => (
        <div
          key={n}
          className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-4"
        >
          <div className="space-y-3">
            <div className="flex items-start justify-between gap-3">
              <Skeleton className="h-6 w-3/4" />
              <Skeleton className="h-6 w-16 rounded-full" />
            </div>
            <Skeleton className="h-6 w-32 rounded-full" />
            <div className="space-y-1.5">
              <Skeleton className="h-3.5 w-full" />
              <Skeleton className="h-3.5 w-5/6" />
            </div>
            <Skeleton className="h-3 w-28 pt-2" />
          </div>
          <div className="space-y-2 pt-2">
            <Skeleton className="h-10 w-full rounded-xl" />
            <div className="grid grid-cols-2 gap-2">
              <Skeleton className="h-9 w-full rounded-xl" />
              <Skeleton className="h-9 w-full rounded-xl" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function AdminJobsPageSkeleton({
  superAdmin = false,
}: {
  superAdmin?: boolean;
}) {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col lg:flex-row">
      <SidebarSkeleton itemCount={superAdmin ? 5 : 3} />
      <main className="flex-1 min-w-0 w-full overflow-y-auto">
        <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-2">
              <Skeleton className="h-7 w-48" />
              <Skeleton className="h-3.5 w-80" />
            </div>
            <div className="flex items-center gap-2.5">
              <Skeleton className="h-9 w-24 rounded-xl" />
              <Skeleton className="h-9 w-40 rounded-xl" />
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-2"
              >
                <Skeleton className="h-3 w-28" />
                <Skeleton className="h-8 w-14" />
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5 flex-1">
              <Skeleton className="h-9 w-64 rounded-xl" />
              <Skeleton className="h-9 w-36 rounded-xl" />
              <Skeleton className="h-9 w-36 rounded-xl" />
            </div>
            <Skeleton className="h-4 w-28" />
          </div>

          <AdminJobsGridSkeleton />
        </div>
      </main>
    </div>
  );
}

export function CalendarGridSkeleton() {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
      <div className="grid grid-cols-7 border-b border-slate-200 bg-slate-50">
        {[1, 2, 3, 4, 5, 6, 7].map((d) => (
          <div key={d} className="p-3 flex justify-center">
            <Skeleton className="h-3.5 w-10" />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7 divide-x divide-y divide-slate-100">
        {Array.from({ length: 35 }, (_, idx) => (
          <div key={idx} className="min-h-[96px] p-2.5 space-y-2">
            <Skeleton className="h-4 w-6 rounded-md" />
            {idx % 4 === 0 && <Skeleton className="h-5 w-full rounded-lg" />}
            {idx % 7 === 2 && <Skeleton className="h-5 w-4/5 rounded-lg" />}
          </div>
        ))}
      </div>
    </div>
  );
}

export function CalendarPageSkeleton({
  superAdmin = false,
}: {
  superAdmin?: boolean;
}) {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col lg:flex-row">
      <SidebarSkeleton itemCount={superAdmin ? 5 : 3} />
      <main className="flex-1 min-w-0 w-full overflow-y-auto">
        <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-2">
                <Skeleton className="h-7 w-52" />
                <Skeleton className="h-3.5 w-72" />
              </div>
              <Skeleton className="h-10 w-44 rounded-xl" />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <div className="flex items-center gap-2">
                <Skeleton className="h-9 w-24 rounded-xl" />
                <Skeleton className="h-9 w-36 rounded-xl" />
              </div>
              <div className="flex items-center gap-2">
                <Skeleton className="h-9 w-48 rounded-xl" />
                <Skeleton className="h-9 w-32 rounded-xl" />
              </div>
            </div>
          </div>
          <CalendarGridSkeleton />
        </div>
      </main>
    </div>
  );
}

export function ApplicationsPageSkeleton({
  superAdmin = false,
}: {
  superAdmin?: boolean;
}) {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col lg:flex-row">
      <SidebarSkeleton itemCount={superAdmin ? 5 : 3} />
      <main className="flex-1 min-w-0 w-full overflow-y-auto">
        <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6">
          <Skeleton className="h-4 w-48" />
          <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-2">
              <Skeleton className="h-7 w-56" />
              <Skeleton className="h-3.5 w-44" />
            </div>
            <div className="flex items-center gap-2.5">
              <Skeleton className="h-10 w-28 rounded-xl" />
              <Skeleton className="h-10 w-32 rounded-xl" />
            </div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4 flex flex-wrap items-center justify-between gap-3">
            <Skeleton className="h-10 w-64 rounded-xl" />
            <div className="flex items-center gap-2">
              <Skeleton className="h-9 w-32 rounded-xl" />
              <Skeleton className="h-9 w-32 rounded-xl" />
              <Skeleton className="h-9 w-32 rounded-xl" />
            </div>
          </div>
          <CandidateTableSkeleton />
        </div>
      </main>
    </div>
  );
}

export function CandidateDetailPageSkeleton({
  superAdmin = false,
}: {
  superAdmin?: boolean;
}) {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col lg:flex-row">
      <SidebarSkeleton itemCount={superAdmin ? 5 : 3} />
      <main className="flex-1 min-w-0 w-full overflow-y-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        <CandidateDetailSkeleton />
      </main>
    </div>
  );
}

export function UsersPageSkeleton() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      <SidebarSkeleton itemCount={5} />
      <main className="flex-1 min-w-0 w-full overflow-y-auto">
        <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-2">
              <Skeleton className="h-7 w-44" />
              <Skeleton className="h-3.5 w-72" />
            </div>
            <div className="flex items-center gap-2.5">
              <Skeleton className="h-9 w-24 rounded-xl" />
              <Skeleton className="h-9 w-40 rounded-xl" />
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
            <table className="w-full text-left border-collapse">
              <tbody className="divide-y divide-slate-100">
                <TableRowsSkeleton rows={5} cols={6} />
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}

export function AuditPageSkeleton() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      <SidebarSkeleton itemCount={5} />
      <main className="flex-1 min-w-0 w-full overflow-y-auto">
        <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-2">
              <Skeleton className="h-7 w-64" />
              <Skeleton className="h-3.5 w-96 max-w-full" />
            </div>
            <Skeleton className="h-9 w-32 rounded-xl" />
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Skeleton className="h-9 w-64 rounded-xl" />
              <Skeleton className="h-9 w-36 rounded-xl" />
            </div>
            <Skeleton className="h-4 w-32" />
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
            <table className="w-full text-left border-collapse">
              <tbody className="divide-y divide-slate-100">
                <TableRowsSkeleton rows={7} cols={5} />
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}

export function CandidateFormSkeleton() {
  return (
    <div className="min-h-screen bg-slate-100/80 py-8 px-4 sm:px-6">
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-3">
            <Skeleton className="h-11 w-11 rounded-2xl shrink-0" />
            <div className="space-y-2 flex-1">
              <Skeleton className="h-6 w-64" />
              <Skeleton className="h-3.5 w-48" />
            </div>
          </div>
          <div className="grid grid-cols-4 gap-2 pt-2">
            <Skeleton className="h-2 rounded-full" />
            <Skeleton className="h-2 rounded-full" />
            <Skeleton className="h-2 rounded-full" />
            <Skeleton className="h-2 rounded-full" />
          </div>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs space-y-5">
          <Skeleton className="h-6 w-48" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="space-y-2">
                <Skeleton className="h-3.5 w-28" />
                <Skeleton className="h-11 w-full rounded-xl" />
              </div>
            ))}
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <Skeleton className="h-10 w-28 rounded-xl" />
            <Skeleton className="h-10 w-36 rounded-xl" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function InterviewResponseSkeleton() {
  return (
    <div className="min-h-screen bg-slate-100/70 py-10 px-4 sm:px-6">
      <div className="max-w-xl mx-auto space-y-6">
        <div className="flex flex-col items-center space-y-3">
          <Skeleton className="h-12 w-12 rounded-2xl" />
          <Skeleton className="h-6 w-52" />
          <Skeleton className="h-3.5 w-64" />
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs space-y-5">
          <div className="space-y-2">
            <Skeleton className="h-5 w-44" />
            <Skeleton className="h-4 w-72" />
          </div>

          <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4 space-y-3">
            <Skeleton className="h-4 w-56" />
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-4 w-64" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2">
            <Skeleton className="h-11 w-full rounded-xl" />
            <Skeleton className="h-11 w-full rounded-xl" />
            <Skeleton className="h-11 w-full rounded-xl" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function VerifyCardSkeleton() {
  return (
    <main className="min-h-screen bg-slate-50 flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white shadow-xl p-8 sm:p-10 space-y-5">
        <div className="space-y-2">
          <Skeleton className="h-6 w-36 rounded-full" />
          <Skeleton className="h-7 w-56" />
          <Skeleton className="h-3.5 w-full" />
        </div>
        <div className="space-y-3 pt-2">
          <Skeleton className="h-11 w-full rounded-xl" />
          <Skeleton className="h-11 w-full rounded-xl" />
          <Skeleton className="h-12 w-full rounded-xl" />
        </div>
      </div>
    </main>
  );
}
