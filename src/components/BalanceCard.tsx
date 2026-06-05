"use client";

import { useBalance } from '@/hooks/useBalances';

export const BalanceCard = ({ employeeId, locationId }: { employeeId: string; locationId: string }) => {
  const { data: balance, isLoading, isError, error } = useBalance(employeeId, locationId);

  return (
    <div className="glass-panel p-6 flex flex-col items-center justify-center min-h-[150px] relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-400 to-emerald-400"></div>
      
      <h3 className="text-lg text-slate-300 mb-2 font-medium">Available Balance</h3>
      
      {isLoading ? (
        <div className="animate-pulse h-12 w-24 bg-white/10 rounded-md"></div>
      ) : isError ? (
        <div className="text-red-400 text-sm">{error.message}</div>
      ) : (
        <div className="flex items-end gap-2">
          <span className="text-5xl font-bold text-white tracking-tight">
            {balance?.availableDays}
          </span>
          <span className="text-slate-400 mb-1">days</span>
        </div>
      )}
      
      <p className="text-xs text-slate-500 mt-4 uppercase tracking-wider">
        Location: {locationId === 'loc_sf' ? 'San Francisco' : 'New York'}
      </p>
    </div>
  );
};
