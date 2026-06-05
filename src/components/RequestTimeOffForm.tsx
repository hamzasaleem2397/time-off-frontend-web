"use client";

import { useState } from 'react';
import { useSubmitRequest, useBalance } from '@/hooks/useBalances';

export const RequestTimeOffForm = ({ employeeId, locationId }: { employeeId: string; locationId: string }) => {
  const [days, setDays] = useState<number | ''>('');
  const submitRequest = useSubmitRequest();
  const { data: balance } = useBalance(employeeId, locationId);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!days || isNaN(Number(days)) || Number(days) <= 0) return;
    
    // Prevent submitting more days than available based on local cache
    if (balance && Number(days) > balance.availableDays) {
      alert("You cannot request more days than available.");
      return;
    }

    submitRequest.mutate({
      employeeId,
      locationId,
      requestedDays: Number(days),
    });
    setDays('');
  };

  return (
    <form onSubmit={handleSubmit} className="glass-panel p-6 mt-6">
      <h3 className="text-xl font-semibold mb-4 text-white">Request Time Off</h3>
      
      <div className="flex flex-col gap-4">
        <div>
          <label className="block text-sm text-slate-400 mb-1">Days Requested</label>
          <input 
            type="number" 
            min="1"
            value={days}
            onChange={(e) => setDays(e.target.value === '' ? '' : Number(e.target.value))}
            className="w-full bg-slate-800/50 border border-slate-700 rounded-md px-4 py-2 text-white outline-none focus:border-primary transition-colors"
            placeholder="e.g. 2"
          />
        </div>
        
        <button 
          type="submit" 
          disabled={submitRequest.isPending || !days}
          className="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed mt-2"
        >
          {submitRequest.isPending ? 'Submitting...' : 'Submit Request'}
        </button>
      </div>
    </form>
  );
};
