
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from 'react';

import api, { refreshSessionRequest } from '../api/axios';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout');
    } catch (error) {
      console.error('Logout request failed:', error);
    } finally {
      setUser(null);
    }
  }, []);

  const login = async (credentials) => {
    const response = await api.post('/auth/login', credentials);

    setUser(response.data.data.user);

    return response.data.data.user;
  };

  const register = async (details) => {
    const response = await api.post('/auth/register', details);

    return response.data.data.user;
  };

  const refreshSession = useCallback(async () => {
    try {
      const response = await api.post('/auth/refresh');

      setUser(response.data.data.user);
      return true;
    } catch {
      setUser(null);
      return false;
    }
  }, []);

  const updateProfile = useCallback(async (details) => {
    const response = await api.patch('/auth/profile', details);

    setUser(response.data.data.user);

    return response.data.data.user;
  }, []);

  useEffect(() => {
    let active = true;

    const initialize = async () => {
      try {
        const response = await refreshSessionRequest();

        if (active) {
          setUser(response.data.data.user);
        }
      } catch {
        if (active) {
          setUser(null);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    initialize();

    const handleExpired = () => {
      setUser(null);
    };

    window.addEventListener(
      'flowpilot:session-expired',
      handleExpired
    );

    return () => {
      active = false;

      window.removeEventListener(
        'flowpilot:session-expired',
        handleExpired
      );
    };
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        refreshSession,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      'useAuth must be used inside AuthProvider'
    );
  }

  return context;
};
