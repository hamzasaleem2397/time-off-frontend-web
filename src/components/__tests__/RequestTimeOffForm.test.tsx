import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { RequestTimeOffForm } from '../RequestTimeOffForm';

// Mock the TanStack Query hooks so we don't need a QueryClientProvider for this isolated component test
vi.mock('@/hooks/useBalances', () => ({
  useBalance: vi.fn(() => ({
    data: { availableDays: 10 }
  })),
  useSubmitRequest: vi.fn(() => ({
    mutate: vi.fn(),
    isPending: false
  }))
}));

describe('RequestTimeOffForm', () => {
  it('renders the form correctly', () => {
    render(<RequestTimeOffForm employeeId="emp_1" locationId="loc_sf" />);
    
    expect(screen.getByText('Request Time Off')).toBeDefined();
    expect(screen.getByPlaceholderText('e.g. 2')).toBeDefined();
    expect(screen.getByRole('button', { name: /Submit Request/i })).toBeDefined();
  });

  it('prevents submission if requesting more days than available in cache', () => {
    // Overriding window.alert since we use it to block submission
    const alertMock = vi.spyOn(window, 'alert').mockImplementation(() => {});
    
    render(<RequestTimeOffForm employeeId="emp_1" locationId="loc_sf" />);
    
    const input = screen.getByPlaceholderText('e.g. 2');
    const button = screen.getByRole('button', { name: /Submit Request/i });
    
    // Type 15 days (more than the mocked 10 available)
    fireEvent.change(input, { target: { value: '15' } });
    fireEvent.click(button);
    
    expect(alertMock).toHaveBeenCalledWith('You cannot request more days than available.');
    
    alertMock.mockRestore();
  });
});
