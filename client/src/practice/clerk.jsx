/* eslint-disable react-refresh/only-export-components */
// Stands in for @clerk/clerk-react when the site runs with `npm run practice`.
// You choose one of two sample users instead of signing in. See server/practice.
import { createContext, useContext, useState } from "react";

const USERS = [
  { id: "user_practice_customer", firstName: "Asha", lastName: "Practice", role: "Customer: search, book, cancel" },
  { id: "user_demo_patna", firstName: "Patliputra", lastName: "Self Drive", role: "Agency: dashboard, cars, bookings" },
];
const STORAGE_KEY = "rentroo-practice-user";

const PracticeContext = createContext(null);

export const ClerkProvider = ({ children }) => {
  const [user, setUser] = useState(() => USERS.find((u) => u.id === localStorage.getItem(STORAGE_KEY)) || null);
  const [choosing, setChoosing] = useState(false);

  const choose = (next) => {
    if (next) localStorage.setItem(STORAGE_KEY, next.id);
    else localStorage.removeItem(STORAGE_KEY);
    setUser(next);
    setChoosing(false);
  };

  return (
    <PracticeContext.Provider value={{ user, choose, openSignIn: () => setChoosing(true) }}>
      {children}
      {choosing && (
        <div className="fixed inset-0 z-[100] flexCenter bg-black/50 p-4" onClick={() => setChoosing(false)}>
          <div role="dialog" aria-label="Practice login" className="bg-white rounded-2xl p-6 w-full max-w-sm" onClick={(e) => e.stopPropagation()}>
            <h4>Practice login</h4>
            <p className="mt-1">No password needed. This works only on your own computer.</p>
            {USERS.map((u) => (
              <button key={u.id} onClick={() => choose(u)} className="mt-3 w-full text-left rounded-xl ring-1 ring-slate-900/10 p-3 hover:bg-primary cursor-pointer">
                <span className="block font-bold">{u.firstName} {u.lastName}</span>
                <span className="block text-sm">{u.role}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </PracticeContext.Provider>
  );
};

export const useUser = () => ({ user: useContext(PracticeContext).user, isLoaded: true });

export const useAuth = () => {
  const { user } = useContext(PracticeContext);
  return { getToken: async () => (user ? `practice:${user.id}` : null) };
};

export const useClerk = () => ({ openSignIn: useContext(PracticeContext).openSignIn });

export const SignInButton = ({ children }) => {
  const { openSignIn } = useContext(PracticeContext);
  return <span onClick={openSignIn}>{children}</span>;
};

export const UserButton = ({ children }) => {
  const { user, choose, openSignIn } = useContext(PracticeContext);
  const [open, setOpen] = useState(false);
  const item = "block w-full text-left px-4 py-2 hover:bg-primary cursor-pointer";
  return (
    <div className="relative">
      <button aria-label="Account" onClick={() => setOpen(!open)} className="h-[42px] w-[42px] rounded-full bg-solid text-white font-bold cursor-pointer">
        {user?.firstName[0]}
      </button>
      {open && (
        <div className="absolute right-0 z-50 mt-2 w-48 rounded-xl bg-white py-2 text-sm shadow-lg ring-1 ring-slate-900/10" onClick={() => setOpen(false)}>
          {children}
          <button className={item} onClick={openSignIn}>Change user</button>
          <button className={item} onClick={() => choose(null)}>Sign out</button>
        </div>
      )}
    </div>
  );
};
UserButton.MenuItems = ({ children }) => children;
UserButton.Action = ({ label, onClick }) => (
  <button className="block w-full text-left px-4 py-2 hover:bg-primary cursor-pointer" onClick={onClick}>{label}</button>
);
