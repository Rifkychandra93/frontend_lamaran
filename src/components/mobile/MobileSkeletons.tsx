"use client";

function SkeletonBox({
  className = "",
}: {
  className?: string;
}) {
  return (
    <div className={`bg-[#E2E8F0] animate-pulse rounded-[10px] ${className}`} />
  );
}

export function DashboardSkeleton() {
  return (
    <div className="p-4 flex flex-col gap-3.5">
      <div className="bg-white rounded-[24px] p-[18px] border border-[#F1F5F9] shadow-sm">
        <div className="flex justify-between items-center">
          <SkeletonBox className="w-32 h-6 rounded-full" />
          <SkeletonBox className="w-24 h-6 rounded-full" />
        </div>
        <div className="flex justify-between items-center mt-3.5 gap-3">
          <div className="flex-1">
            <SkeletonBox className="w-1/2 h-3.5" />
            <SkeletonBox className="w-2/5 h-8 mt-2" />
          </div>
          <SkeletonBox className="w-20 h-[52px] rounded-[14px]" />
        </div>
        <SkeletonBox className="w-full h-2 rounded-full mt-3.5" />
        <div className="flex justify-between gap-2 mt-3.5">
          <SkeletonBox className="w-[30%] h-11 rounded-[12px]" />
          <SkeletonBox className="w-[30%] h-11 rounded-[12px]" />
          <SkeletonBox className="w-[30%] h-11 rounded-[12px]" />
        </div>
      </div>

      <div className="flex gap-2.5">
        <SkeletonBox className="w-32 h-9 rounded-full" />
        <SkeletonBox className="w-28 h-9 rounded-full" />
        <SkeletonBox className="w-24 h-9 rounded-full" />
      </div>

      <div className="bg-white rounded-[22px] p-4 border border-[#F1F5F9] shadow-sm">
        <div className="flex justify-between items-center">
          <div className="flex-1">
            <SkeletonBox className="w-3/5 h-4" />
            <SkeletonBox className="w-2/5 h-3 mt-1.5" />
          </div>
          <SkeletonBox className="w-20 h-6 rounded-full" />
        </div>
        <SkeletonBox className="w-full h-36 rounded-[14px] mt-3.5" />
      </div>

      <div className="bg-white rounded-[22px] p-4 border border-[#F1F5F9] shadow-sm">
        <SkeletonBox className="w-1/2 h-4" />
        {[0, 1, 2].map((idx) => (
          <div key={idx} className="flex items-center gap-2.5 mt-3.5">
            <SkeletonBox className="w-7 h-7 rounded-[10px]" />
            <div className="flex-1">
              <SkeletonBox className="w-2/3 h-3.5" />
              <SkeletonBox className="w-2/5 h-3 mt-1.5" />
            </div>
            <SkeletonBox className="w-16 h-6 rounded-full" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function JobsSkeleton() {
  return (
    <div className="p-4 flex flex-col gap-3.5">
      {[0, 1, 2, 3].map((idx) => (
        <div key={idx} className="bg-white rounded-[22px] p-4 border border-[#F1F5F9] shadow-sm">
          <div className="flex items-center gap-2.5">
            <SkeletonBox className="w-10 h-10 rounded-[13px]" />
            <div className="flex-1">
              <SkeletonBox className="w-3/4 h-4" />
              <SkeletonBox className="w-1/2 h-3 mt-1.5" />
            </div>
            <SkeletonBox className="w-16 h-6 rounded-full" />
          </div>
          <SkeletonBox className="w-full h-3 mt-3" />
          <SkeletonBox className="w-4/5 h-3 mt-1.5" />
          <div className="flex items-center justify-between gap-2 mt-3.5">
            <SkeletonBox className="flex-1 h-[42px] rounded-[13px]" />
            <SkeletonBox className="w-[42px] h-[42px] rounded-[13px]" />
            <SkeletonBox className="w-[42px] h-[42px] rounded-[13px]" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function InterviewsSkeleton() {
  return (
    <div className="p-4 flex flex-col gap-3.5">
      {[0, 1, 2, 3].map((idx) => (
        <div key={idx} className="bg-white rounded-[22px] p-4 border border-[#F1F5F9] shadow-sm">
          <div className="flex items-center gap-2.5">
            <SkeletonBox className="w-[52px] h-[56px] rounded-[15px]" />
            <div className="flex-1">
              <SkeletonBox className="w-2/3 h-4" />
              <SkeletonBox className="w-1/2 h-3 mt-1.5" />
              <SkeletonBox className="w-24 h-5 rounded-full mt-2" />
            </div>
          </div>
          <SkeletonBox className="w-full h-9 rounded-[12px] mt-3" />
          <div className="flex items-center justify-between gap-2 mt-3.5">
            <SkeletonBox className="flex-1 h-[41px] rounded-[12px]" />
            <SkeletonBox className="w-20 h-[41px] rounded-[12px]" />
            <SkeletonBox className="w-[41px] h-[41px] rounded-[12px]" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function UsersSkeleton() {
  return (
    <div className="p-4 flex flex-col gap-3">
      {[0, 1, 2, 3, 4].map((idx) => (
        <div key={idx} className="bg-white rounded-[20px] p-4 border border-[#F1F5F9] shadow-sm">
          <div className="flex items-center gap-3">
            <SkeletonBox className="w-[46px] h-[46px] rounded-[15px]" />
            <div className="flex-1">
              <SkeletonBox className="w-3/5 h-4" />
              <SkeletonBox className="w-3/4 h-3 mt-1.5" />
              <div className="flex gap-2 mt-2">
                <SkeletonBox className="w-[74px] h-5 rounded-full" />
                <SkeletonBox className="w-[88px] h-5 rounded-full" />
              </div>
            </div>
            <SkeletonBox className="w-9 h-9 rounded-[12px]" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function AuditSkeleton() {
  return (
    <div className="p-4 flex flex-col gap-3">
      {[0, 1, 2, 3, 4].map((idx) => (
        <div key={idx} className="flex items-start gap-2.5">
          <SkeletonBox className="w-3 h-3 rounded-full mt-4" />
          <div className="flex-1 bg-white rounded-[18px] p-3.5 border border-[#F1F5F9] shadow-sm">
            <div className="flex justify-between items-center">
              <SkeletonBox className="w-24 h-5 rounded-[8px]" />
              <SkeletonBox className="w-16 h-3" />
            </div>
            <SkeletonBox className="w-11/12 h-3.5 mt-2.5" />
            <SkeletonBox className="w-1/2 h-3 mt-2" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function ApplicationsSkeleton() {
  return (
    <div className="p-4 flex flex-col gap-3">
      {[0, 1, 2, 3, 4].map((idx) => (
        <div key={idx} className="bg-white rounded-[22px] p-4 border border-[#F1F5F9] shadow-sm">
          <div className="flex items-center gap-3">
            <SkeletonBox className="w-11 h-11 rounded-[14px]" />
            <div className="flex-1">
              <SkeletonBox className="w-3/5 h-4" />
              <SkeletonBox className="w-3/4 h-3 mt-1.5" />
            </div>
            <SkeletonBox className="w-14 h-10 rounded-[12px]" />
          </div>
          <div className="flex gap-2 mt-3">
            <SkeletonBox className="w-16 h-6 rounded-full" />
            <SkeletonBox className="w-20 h-6 rounded-full" />
            <SkeletonBox className="w-14 h-6 rounded-full" />
          </div>
          <div className="flex justify-between items-center mt-3.5">
            <SkeletonBox className="w-24 h-6 rounded-full" />
            <SkeletonBox className="w-24 h-4" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function CandidateDetailSkeleton() {
  return (
    <div className="p-4 flex flex-col gap-3.5">
      <div className="bg-white rounded-[24px] p-[18px] border border-[#F1F5F9] shadow-sm">
        <div className="flex items-center gap-3">
          <SkeletonBox className="w-[52px] h-[52px] rounded-[17px]" />
          <div className="flex-1">
            <SkeletonBox className="w-2/3 h-4" />
            <SkeletonBox className="w-3/4 h-3 mt-1.5" />
            <SkeletonBox className="w-1/2 h-3 mt-1.5" />
          </div>
          <SkeletonBox className="w-14 h-11 rounded-[14px]" />
        </div>
        <div className="flex justify-between items-center mt-3.5">
          <SkeletonBox className="w-26 h-6 rounded-full" />
          <SkeletonBox className="w-28 h-8 rounded-[11px]" />
        </div>
      </div>

      <div className="bg-white rounded-[22px] p-4 border border-[#F1F5F9] shadow-sm">
        <SkeletonBox className="w-1/2 h-4" />
        <SkeletonBox className="w-2/5 h-3 mt-1.5" />
        <SkeletonBox className="w-full h-11 rounded-[12px] mt-3.5" />
        <SkeletonBox className="w-full h-11 rounded-[13px] mt-3" />
      </div>
    </div>
  );
}
