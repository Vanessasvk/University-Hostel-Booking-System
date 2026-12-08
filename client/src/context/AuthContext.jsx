import { createContext, useContext, useMemo, useState } from 'react';
import * as service from '../services/hostelService';

const AuthContext = createContext(null);

function readStoredUser() {
  try {
    return JSON.parse(localStorage.getItem('bhms_user'));
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser);

  const value = useMemo(() => {
    const save = ({ token, user: nextUser }) => {
      localStorage.setItem('bhms_token', token);
      localStorage.setItem('bhms_user', JSON.stringify(nextUser));
      setUser(nextUser);
      return nextUser;
    };

    return {
      user,
      login: (email, password) => service.login(email, password).then(save),
      register: (details) => service.register(details).then(save),
      logout: () => {
        localStorage.removeItem('bhms_token');
        localStorage.removeItem('bhms_user');
        setUser(null);
      },
    };
  }, [user]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
