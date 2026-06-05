"use client";

import { useRequests, useReviewRequest } from '@/hooks/useRequests';
import { useQuery } from '@tanstack/react-query';
import { Balance } from '@/lib/mockDb';

export const ManagerDashboard = () => {
  const { data: requests, isLoading } = useRequests();
  const reviewRequest = useReviewRequest();

  // Fetch all balances for context
  const { data: balances } = useQuery<Balance[]>({
    queryKey: ['balances_all'],
    queryFn: async () => {
      const res = await fetch('/api/balances');
      return res.json();
    },
    refetchInterval: 10000,
  });

  const pendingRequests = requests?.filter(r => r.status === 'pending') || [];

  return (
    <div className="max-w-2xl mx-auto w-full pt-10">
      <h2 className="text-2xl font-bold text-white mb-8">Manager Approvals</h2>
      
      {isLoading ? (
        <div className="animate-pulse flex flex-col gap-4">
          <div className="h-32 bg-surface rounded-md"></div>
          <div className="h-32 bg-surface rounded-md"></div>
        </div>
      ) : pendingRequests.length === 0 ? (
        <div className="text-center py-12 glass-panel text-slate-400">
          No pending requests to review.
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {pendingRequests.map(request => {
            const contextBalance = balances?.find(
              b => b.employeeId === request.employeeId && b.locationId === request.locationId
            );

            return (
              <div key={request.id} className="glass-panel p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h4 className="text-white font-medium">Employee: {request.employeeId}</h4>
                  <p className="text-sm text-slate-400">Location: {request.locationId}</p>
                  <p className="text-lg text-primary mt-2">Requested: {request.requestedDays} days</p>
                  <p className="text-sm text-slate-500 mt-1">
                    Balance context: {contextBalance ? `${contextBalance.availableDays} days remaining` : 'Loading...'}
                  </p>
                </div>
                
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => reviewRequest.mutate({ id: request.id, status: 'denied' })}
                    disabled={reviewRequest.isPending}
                    className="px-4 py-2 border border-red-500/50 text-red-400 hover:bg-red-500/10 rounded-md transition-colors disabled:opacity-50"
                  >
                    Deny
                  </button>
                  <button 
                    onClick={() => reviewRequest.mutate({ id: request.id, status: 'approved' })}
                    disabled={reviewRequest.isPending}
                    className="btn-primary bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50"
                  >
                    Approve
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
