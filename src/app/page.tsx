"use client";

import { useState } from "react";
import { EmployeeDashboard } from "@/components/EmployeeDashboard";
import { ManagerDashboard } from "@/components/ManagerDashboard";
import { ToastContainer } from "@/components/ToastContainer";

export default function Home() {
  const [view, setView] = useState<'employee' | 'manager'>('employee');

  return (
    <main className="flex-1 flex flex-col items-center min-h-screen p-8 pb-20 sm:p-12 relative overflow-hidden">
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-primary/20 blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-emerald-500/10 blur-[120px] pointer-events-none"></div>

      <header className="w-full max-w-4xl flex justify-between items-center mb-12 z-10">
        <h1 className="text-3xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
          ExampleHR
        </h1>
        <div className="flex bg-surface p-1 rounded-lg">
          <button 
            className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${view === 'employee' ? 'bg-primary text-white shadow-sm' : 'text-slate-400 hover:text-white'}`}
            onClick={() => setView('employee')}
          >
            Employee View
          </button>
          <button 
            className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${view === 'manager' ? 'bg-primary text-white shadow-sm' : 'text-slate-400 hover:text-white'}`}
            onClick={() => setView('manager')}
          >
            Manager View
          </button>
        </div>
      </header>

      <div className="w-full max-w-4xl z-10">
        {view === 'employee' ? <EmployeeDashboard /> : <ManagerDashboard />}
      </div>
      
      <ToastContainer />
    </main>
  );
}
