import React from 'react';

export const PageLoader: React.FC = () => {
  return (
    <div className="min-h-[400px] flex flex-col items-center justify-center gap-3">
      <div className="w-8 h-8 border-3 border-primary border-t-transparent rounded-full animate-spin" />
      <p className="text-fs-sm text-slate-500 font-medium">Loading system state...</p>
    </div>
  );
};
