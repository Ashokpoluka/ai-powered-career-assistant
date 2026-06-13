
export const Skeleton = ({ className = '' }) => {
  return (
    <div className={`animate-pulse bg-slate-800/60 rounded-xl ${className}`} />
  )
}

export const SkeletonCard = () => {
  return (
    <div className="p-5 border border-slate-800/40 bg-slate-900/40 rounded-2xl flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <Skeleton className="w-10 h-10 rounded-lg" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 w-1/3" />
          <Skeleton className="h-3 w-1/2" />
        </div>
      </div>
      <div className="space-y-2">
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-5/6" />
        <Skeleton className="h-3 w-2/3" />
      </div>
      <div className="flex justify-between items-center pt-2">
        <Skeleton className="h-7 w-20 rounded-lg" />
        <Skeleton className="h-5 w-16" />
      </div>
    </div>
  )
}

export const SkeletonDashboard = () => {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-4 w-72" />
      </div>
      
      {/* 4 Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map(n => (
          <div key={n} className="p-5 border border-slate-800/40 bg-slate-900/40 rounded-2xl flex items-center gap-4">
            <Skeleton className="w-12 h-12 rounded-xl" />
            <div className="flex-grow space-y-2">
              <Skeleton className="h-3 w-1/2" />
              <Skeleton className="h-6 w-2/3" />
            </div>
          </div>
        ))}
      </div>

      {/* Primary Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="p-6 border border-slate-800/40 bg-slate-900/40 rounded-2xl space-y-4">
            <Skeleton className="h-6 w-32" />
            <div className="space-y-3">
              <Skeleton className="h-12 w-full rounded-xl" />
              <Skeleton className="h-12 w-full rounded-xl" />
              <Skeleton className="h-12 w-full rounded-xl" />
            </div>
          </div>
        </div>
        <div className="space-y-6">
          <div className="p-6 border border-slate-800/40 bg-slate-900/40 rounded-2xl space-y-4">
            <Skeleton className="h-6 w-24" />
            <div className="flex justify-center py-4">
              <Skeleton className="w-32 h-32 rounded-full" />
            </div>
            <div className="space-y-2">
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-5/6" />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Skeleton
