import React, { useState } from 'react';
import {
  BookOpen,
  ClipboardList,
  Globe,
  GraduationCap,
  Landmark,
  RotateCcw,
  Settings2,
  Shield,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { useSchool } from '../context/SchoolContext';
import { AppRoute } from '../types';

interface DemoSwitcherProps {
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
}

export const DemoSwitcher: React.FC<DemoSwitcherProps> = ({ currentRoute, onNavigate }) => {
  const { setActiveStudentId, resetDemoData } = useSchool();
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);

  if (hidden) {
    return null;
  }

  const jumpStudent = (id: string) => {
    setActiveStudentId(id);
    onNavigate('student');
    setOpen(false);
  };

  return (
    <div className="fixed bottom-4 left-4 z-[90]">
      {open ? (
        <div className="animate-modal-in w-72 bg-[#062C22]/96 backdrop-blur-md text-white rounded-2xl border border-white/15 shadow-2xl overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
            <div>
              <p className="text-xs font-semibold text-[#EAD282]">Demo Mode Only</p>
              <p className="text-[11px] text-slate-300">Direct portal route switcher</p>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="p-1 text-slate-400 hover:text-white rounded-md cursor-pointer"
              aria-label="Close demo switcher"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-2 space-y-1 text-xs">
            <button
              onClick={() => {
                onNavigate('public');
                setOpen(false);
              }}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-left transition-colors cursor-pointer ${
                currentRoute === 'public'
                  ? 'bg-white/15 text-white font-semibold'
                  : 'text-slate-200 hover:bg-white/10'
              }`}
            >
              <Globe className="w-4 h-4 text-[#EAD282]" />
              <span>Public School Website</span>
            </button>

            <div className="px-3 pt-2 pb-1 text-[10px] font-medium text-slate-400">
              Hidden Staff Routes
            </div>
            <button
              onClick={() => {
                onNavigate('principal-desk');
                setOpen(false);
              }}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-left transition-colors cursor-pointer ${
                currentRoute === 'principal-desk'
                  ? 'bg-white/15 text-white font-semibold'
                  : 'text-slate-200 hover:bg-white/10'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Landmark className="w-4 h-4 text-emerald-400" />
                Principal Panel
              </span>
              <span className="font-mono text-[10px] text-slate-400">#/principal-desk</span>
            </button>

            <button
              onClick={() => {
                onNavigate('sys-admin');
                setOpen(false);
              }}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-left transition-colors cursor-pointer ${
                currentRoute === 'sys-admin'
                  ? 'bg-white/15 text-white font-semibold'
                  : 'text-slate-200 hover:bg-white/10'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Shield className="w-4 h-4 text-sky-400" />
                Admin Panel
              </span>
              <span className="font-mono text-[10px] text-slate-400">#/sys-admin</span>
            </button>

            <button
              onClick={() => {
                onNavigate('office-clerk');
                setOpen(false);
              }}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-left transition-colors cursor-pointer ${
                currentRoute === 'office-clerk'
                  ? 'bg-white/15 text-white font-semibold'
                  : 'text-slate-200 hover:bg-white/10'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <ClipboardList className="w-4 h-4 text-amber-400" />
                Clerk Panel
              </span>
              <span className="font-mono text-[10px] text-slate-400">#/office-clerk</span>
            </button>

            <div className="px-3 pt-2 pb-1 text-[10px] font-medium text-slate-400">
              Academic Portals
            </div>
            <button
              onClick={() => {
                onNavigate('teacher');
                setOpen(false);
              }}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-left transition-colors cursor-pointer ${
                currentRoute === 'teacher'
                  ? 'bg-white/15 text-white font-semibold'
                  : 'text-slate-200 hover:bg-white/10'
              }`}
            >
              <BookOpen className="w-4 h-4 text-indigo-300" />
              <span>Teacher Panel (Class X-A)</span>
            </button>

            <button
              onClick={() => jumpStudent('stu-1')}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-left text-slate-200 hover:bg-white/10 transition-colors cursor-pointer"
            >
              <GraduationCap className="w-4 h-4 text-emerald-300" />
              <span>Student: Aarav (Regular Paid)</span>
            </button>

            <button
              onClick={() => jumpStudent('stu-15')}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-left text-slate-200 hover:bg-white/10 transition-colors cursor-pointer"
            >
              <Settings2 className="w-4 h-4 text-red-300" />
              <span>Student: Rohan (Fee Delayed)</span>
            </button>

            <div className="pt-2 mt-1 border-t border-white/10 flex items-center justify-between px-1">
              <button
                onClick={resetDemoData}
                className="flex items-center gap-1.5 text-[11px] text-slate-300 hover:text-white px-2 py-1.5 rounded-md hover:bg-white/10 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Demo
              </button>
              <button
                onClick={() => setHidden(true)}
                className="text-[11px] text-slate-400 hover:text-white px-2 py-1.5 rounded-md hover:bg-white/10 cursor-pointer"
              >
                Hide Toggle
              </button>
            </div>
          </div>
        </div>
      ) : (
        <button
          onClick={() => setOpen(true)}
          className="flex items-center gap-2 px-3 py-2 rounded-full bg-[#062C22]/85 hover:bg-[#062C22] text-white/90 text-xs font-medium border border-white/15 backdrop-blur-md shadow-lg transition-all cursor-pointer"
          title="Open Demo Switcher (Demo Mode Only)"
        >
          <SlidersHorizontal className="w-3.5 h-3.5 text-[#EAD282]" />
          <span className="whitespace-nowrap">Demo Mode Only</span>
        </button>
      )}
    </div>
  );
};
