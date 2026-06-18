import { createContext, useContext, useState, useCallback, useEffect, ReactNode } from 'react';
import { User, getSession, login as authLogin, logout as authLogout, register as authRegister } from '../utils/auth';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (username: string, password: string) => boolean;
  register: (username: string, password: string, email: string, displayName: string) => string | null;
  logout: () => void;
  isBuilder: boolean;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  isLoading: true,
  login: () => false,
  register: () => 'Not initialized',
  logout: () => {},
  isBuilder: false,
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const session = getSession();
    setUser(session);
    setIsLoading(false);
  }, []);

  const login = useCallback((username: string, password: string): boolean => {
    const u = authLogin(username, password);
    if (u) {
      setUser(u);
      return true;
    }
    return false;
  }, []);

  const register = useCallback((username: string, password: string, email: string, displayName: string): string | null => {
    const u = authRegister(username, password, email, displayName);
    if (u) {
      setUser(u);
      return null;
    }
    return 'Username atau email sudah digunakan';
  }, []);

  const logout = useCallback(() => {
    authLogout();
    setUser(null);
  }, []);

  const isBuilder = user?.role === 'builder';

  return (
    <AuthContext.Provider value={{ user, isLoading, login, register, logout, isBuilder }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
