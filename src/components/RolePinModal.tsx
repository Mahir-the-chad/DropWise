import {Delete, GraduationCap, Keyboard, Lock, ShieldCheck, Wrench, X} from 'lucide-react';
import {useEffect, useRef, useState} from 'react';
import type {UserRole} from '../types';

interface RolePinModalProps {
  isOpen: boolean;
  currentRole: UserRole;
  onClose: () => void;
  onSelectRole: (role: UserRole) => void;
}

const KEYPAD_ROWS = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
];

export function RolePinModal({
  isOpen,
  currentRole,
  onClose,
  onSelectRole,
}: RolePinModalProps) {
  const [passcode, setPasscode] = useState('');
  const [useKeyboardMode, setUseKeyboardMode] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      setPasscode('');
      setError(null);
      setUseKeyboardMode(false);
    }
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && useKeyboardMode) {
      window.setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [isOpen, useKeyboardMode]);

  if (!isOpen) return null;

  const verifyCode = (code: string) => {
    const trimmed = code.trim();
    if (trimmed === '1234') {
      navigator.vibrate?.(40);
      onSelectRole('plumber');
      onClose();
      return;
    }
    if (trimmed.toLowerCase() === 'admin123') {
      navigator.vibrate?.(40);
      onSelectRole('principal');
      onClose();
      return;
    }
    navigator.vibrate?.([40, 40, 40]);
    setError('Invalid access PIN. Please try again.');
    setPasscode('');
  };

  const handleDigit = (digit: string) => {
    setError(null);
    if (passcode.length >= 16) return;
    setPasscode((prev) => prev + digit);
  };

  const handleBackspace = () => {
    setError(null);
    setPasscode((prev) => prev.slice(0, -1));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!passcode.trim()) {
      setError('Enter your staff PIN to continue.');
      return;
    }
    verifyCode(passcode);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#0B1F33]/55 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[430px] rounded-t-3xl bg-white px-5 pt-3 pb-6 shadow-2xl border-t border-slate-200 max-h-[92dvh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1.5 bg-slate-300 rounded-full mx-auto mb-4" />

        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#0B1F33] text-white flex items-center justify-center shrink-0">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0B1F33] leading-tight">Staff Portal Access</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Plumber &amp; Principal authentication
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close staff access modal"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Active role indicator & quick return to Student view */}
        {currentRole !== 'student' && (
          <div className="mb-4 rounded-2xl bg-slate-50 border border-slate-200 p-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              {currentRole === 'plumber' ? (
                <Wrench className="w-4 h-4 text-[#0284C7] shrink-0" />
              ) : (
                <ShieldCheck className="w-4 h-4 text-[#0284C7] shrink-0" />
              )}
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#0B1F33] truncate">
                  {currentRole === 'plumber' ? 'Plumber Portal Active' : 'Principal Dashboard Active'}
                </p>
                <p className="text-[11px] text-slate-500">Universal High School, Ghatkopar</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                onSelectRole('student');
                onClose();
              }}
              className="min-h-[40px] px-3 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-[#0B1F33] flex items-center gap-1.5 hover:bg-slate-100 active:scale-[0.98] transition whitespace-nowrap shrink-0"
            >
              <GraduationCap className="w-3.5 h-3.5" />
              <span>Student View</span>
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* PIN / Passcode display field */}
          <div>
            <div className="relative">
              <input
                ref={inputRef}
                type="password"
                value={passcode}
                onChange={(e) => {
                  setError(null);
                  setPasscode(e.target.value);
                }}
                readOnly={!useKeyboardMode}
                autoComplete="off"
                placeholder={useKeyboardMode ? 'Type passcode on keyboard' : 'Tap PIN below'}
                aria-label="Enter staff PIN or passcode"
                className="w-full min-h-[54px] rounded-2xl bg-slate-50 border border-slate-200 px-4 text-center font-mono text-xl tracking-[0.3em] text-[#0B1F33] placeholder:text-sm placeholder:tracking-normal placeholder:font-sans placeholder:text-slate-400 focus:outline-none focus:border-[#0284C7] focus:ring-2 focus:ring-[#0284C7]/20"
              />
            </div>

            {error && (
              <p className="mt-2 text-center text-xs font-medium text-red-600" role="alert">
                {error}
              </p>
            )}
          </div>

          {/* Toggle between Numeric Keypad and Alphanumeric Keyboard */}
          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => setUseKeyboardMode((prev) => !prev)}
              className="min-h-[40px] px-3 rounded-xl text-xs font-medium text-[#0284C7] hover:bg-[#0284C7]/10 flex items-center gap-1.5 transition"
            >
              <Keyboard className="w-4 h-4" />
              <span>
                {useKeyboardMode
                  ? 'Switch to numeric keypad'
                  : 'Use full keyboard for alphanumeric passcode'}
              </span>
            </button>
          </div>

          {/* Numeric Keypad */}
          {!useKeyboardMode && (
            <div className="grid grid-cols-3 gap-2.5">
              {KEYPAD_ROWS.flat().map((digit) => (
                <button
                  key={digit}
                  type="button"
                  onClick={() => handleDigit(digit)}
                  className="min-h-[54px] rounded-2xl bg-slate-100/90 hover:bg-slate-200/80 active:scale-[0.96] text-xl font-semibold font-mono text-[#0B1F33] transition"
                >
                  {digit}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  setPasscode('');
                  setError(null);
                }}
                className="min-h-[54px] rounded-2xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-600 active:scale-[0.96] transition"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={() => handleDigit('0')}
                className="min-h-[54px] rounded-2xl bg-slate-100/90 hover:bg-slate-200/80 active:scale-[0.96] text-xl font-semibold font-mono text-[#0B1F33] transition"
              >
                0
              </button>
              <button
                type="button"
                onClick={handleBackspace}
                aria-label="Backspace"
                className="min-h-[54px] rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-700 active:scale-[0.96] transition"
              >
                <Delete className="w-5 h-5" />
              </button>
            </div>
          )}

          <button
            type="submit"
            disabled={!passcode.trim()}
            className="w-full min-h-[52px] rounded-2xl bg-[#0B1F33] text-white text-sm font-semibold disabled:opacity-40 active:scale-[0.98] transition"
          >
            Unlock Portal
          </button>
        </form>
      </div>
    </div>
  );
}
