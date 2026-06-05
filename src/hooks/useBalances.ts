import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Balance } from '@/lib/mockDb';
import { useStore } from '@/store/useStore';

export const useBalance = (employeeId: string, locationId: string) => {
  return useQuery<Balance>({
    queryKey: ['balance', employeeId, locationId],
    queryFn: async () => {
      const res = await fetch(`/api/balances/${employeeId}/${locationId}`);
      if (!res.ok) throw new Error('Failed to fetch balance');
      return res.json();
    },
    refetchInterval: 5000, // Short polling to simulate real-time updates and anniversary bonuses
  });
};

export const useSubmitRequest = () => {
  const queryClient = useQueryClient();
  const addToast = useStore((state) => state.addToast);

  return useMutation({
    mutationFn: async ({ employeeId, locationId, requestedDays }: { employeeId: string, locationId: string, requestedDays: number }) => {
      const res = await fetch('/api/requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ employeeId, locationId, requestedDays }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to submit request');
      }
      return res.json();
    },
    onMutate: async (newRequest) => {
      // Cancel any outgoing refetches so they don't overwrite our optimistic update
      await queryClient.cancelQueries({ queryKey: ['balance', newRequest.employeeId, newRequest.locationId] });

      // Snapshot the previous value
      const previousBalance = queryClient.getQueryData<Balance>(['balance', newRequest.employeeId, newRequest.locationId]);

      // Optimistically update to the new value
      if (previousBalance) {
        queryClient.setQueryData<Balance>(['balance', newRequest.employeeId, newRequest.locationId], {
          ...previousBalance,
          availableDays: previousBalance.availableDays - newRequest.requestedDays,
        });
      }

      return { previousBalance };
    },
    onError: (err, newRequest, context) => {
      // If the mutation fails, use the context returned from onMutate to roll back
      if (context?.previousBalance) {
        queryClient.setQueryData(
          ['balance', newRequest.employeeId, newRequest.locationId],
          context.previousBalance
        );
      }
      addToast(err.message, 'error');
    },
    onSettled: (data, error, variables) => {
      // Always refetch after error or success to reconcile with the HCM source of truth
      queryClient.invalidateQueries({ queryKey: ['balance', variables.employeeId, variables.locationId] });
      queryClient.invalidateQueries({ queryKey: ['requests'] });
      
      if (!error && data) {
        addToast('Time off requested successfully', 'success');
      }
    },
  });
};
