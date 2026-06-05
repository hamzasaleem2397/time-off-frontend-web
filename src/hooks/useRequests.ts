import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { TimeOffRequest } from '@/lib/mockDb';
import { useStore } from '@/store/useStore';

export const useRequests = () => {
  return useQuery<TimeOffRequest[]>({
    queryKey: ['requests'],
    queryFn: async () => {
      const res = await fetch('/api/requests');
      if (!res.ok) throw new Error('Failed to fetch requests');
      return res.json();
    },
  });
};

export const useReviewRequest = () => {
  const queryClient = useQueryClient();
  const addToast = useStore((state) => state.addToast);

  return useMutation({
    mutationFn: async ({ id, status }: { id: string, status: 'approved' | 'denied' }) => {
      const res = await fetch(`/api/requests/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to review request');
      }
      return res.json();
    },
    onMutate: async (variables) => {
      await queryClient.cancelQueries({ queryKey: ['requests'] });
      const previousRequests = queryClient.getQueryData<TimeOffRequest[]>(['requests']);

      if (previousRequests) {
        queryClient.setQueryData<TimeOffRequest[]>(['requests'], previousRequests.map(req => 
          req.id === variables.id ? { ...req, status: variables.status } : req
        ));
      }

      return { previousRequests };
    },
    onError: (err, variables, context) => {
      if (context?.previousRequests) {
        queryClient.setQueryData(['requests'], context.previousRequests);
      }
      addToast(err.message, 'error');
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['requests'] });
      // Invalidate balances in case a deny triggers a refund
      queryClient.invalidateQueries({ queryKey: ['balance'] });
    },
  });
};
