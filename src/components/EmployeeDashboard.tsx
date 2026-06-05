"use client";

import { useStore } from '@/store/useStore';
import { BalanceCard } from './BalanceCard';
import { RequestTimeOffForm } from './RequestTimeOffForm';

export const EmployeeDashboard = () => {
  const { currentEmployeeId, currentLocationId, setEmployee } = useStore();

  return (
    <div className="max-w-md mx-auto w-full pt-10">
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-2xl font-bold text-white">Employee Portal</h2>
        
        <select 
          className="bg-surface border border-slate-700 rounded text-sm px-2 py-1 outline-none text-white focus:border-primary"
          value={`${currentEmployeeId}|${currentLocationId}`}
          onChange={(e) => {
            const [empId, locId] = e.target.value.split('|');
            setEmployee(empId, locId);
          }}
        >
          <option value="emp_1|loc_sf">Emp 1 (SF)</option>
          <option value="emp_1|loc_ny">Emp 1 (NY)</option>
          <option value="emp_2|loc_sf">Emp 2 (SF)</option>
        </select>
      </div>

      <BalanceCard employeeId={currentEmployeeId} locationId={currentLocationId} />
      <RequestTimeOffForm employeeId={currentEmployeeId} locationId={currentLocationId} />
    </div>
  );
};
