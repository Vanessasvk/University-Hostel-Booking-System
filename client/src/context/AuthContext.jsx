import { createContext, useContext, useMemo, useState } from 'react';
import * as service from '../services/hostelService';
import { USE_MOCK } from '../services/api';
import { getRecord } from '../services/mockDb';

const AuthContext = createContext(null);

function readStoredUser() {
  try {
    const user = JSON.parse(localStorage.getItem('bhms_user'));
    // A saved session whose account no longer exists (e.g. browser data cleared) is dropped.
    if (USE_MOCK && user?.role === 'student' && !getRecord(user.email?.toLowerCase())) {
      localStorage.removeItem('bhms_user');
      localStorage.removeItem('bhms_token');
      return null;
    }
    return user;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser);

  const value = useMemo(() => {
    const store = (nextUser, token) => {
      if (token) localStorage.setItem('bhms_token', token);
      localStorage.setItem('bhms_user', JSON.stringify(nextUser));
      setUser(nextUser);
      return nextUser;
    };

    return {
      user,
      login: (email, password) => service.login(email, password).then((res) => store(res.user, res.token)),
      register: (details) =>
        service.register(details).then((res) => {
          store(res.user, res.token);
          return res;
        }),
      verify: (code) => service.verifyCode(code).then((res) => store(res.user)),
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
