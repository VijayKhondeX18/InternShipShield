import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from 'react';

import { authAPI } from '../services/api';
import { useToast } from './ToastContext';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const toast = useToast();

  const checkAuth = useCallback(async () => {
    try {
      const res = await authAPI.getMe();

      if (res.data.success) {
        setUser(res.data.user);
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  const login = async (email, password) => {
    try {
      const res = await authAPI.login({
        email: email.trim(),
        password,
      });

      if (!res.data.success) {
        const message = res.data.message || 'Login failed.';
        toast.error(message);

        return { success: false, message };
      }

      setUser(res.data.user);

      toast.success(
        `Welcome back, ${res.data.user.name}!`
      );

      return {
        success: true,
        data: res.data,
      };
    } catch (error) {
      const message =
        error.extractedMessage ||
        error.response?.data?.message ||
        'Login failed. Please check your credentials.';

      toast.error(message);

      return {
        success: false,
        message,
      };
    }
  };

  const register = async (name, email, password) => {
    try {
      const res = await authAPI.register({
        name: name.trim(),
        email: email.trim(),
        password,
      });

      if (!res.data.success) {
        const message = res.data.message || 'Registration failed.';
        toast.error(message);

        return {
          success: false,
          message,
        };
      }

      setUser(res.data.user);

      toast.success('Registration successful!');

      return {
        success: true,
        data: res.data,
      };
    } catch (error) {
      const message =
        error.extractedMessage ||
        error.response?.data?.message ||
        'Registration failed.';

      toast.error(message);

      return {
        success: false,
        message,
      };
    }
  };

  const logout = async () => {
    try {
      await authAPI.logout();
    } catch {
      // Clear local authentication state even if the request fails.
    } finally {
      setUser(null);
      toast.info('You have been logged out.');
    }
  };

  const verifyEmail = async (token) => {
    try {
      const res = await authAPI.verifyEmail(token);

      if (!res.data.success) {
        const message =
          res.data.message || 'Email verification failed.';

        toast.error(message);

        return { success: false, message };
      }

      if (user) {
        setUser((prev) => ({
          ...prev,
          isVerified: true,
        }));
      }

      toast.success(res.data.message || 'Email verified successfully.');

      return {
        success: true,
        data: res.data,
      };
    } catch (error) {
      const message =
        error.extractedMessage ||
        error.response?.data?.message ||
        'Email verification failed.';

      toast.error(message);

      return {
        success: false,
        message,
      };
    }
  };

  const resendVerification = async () => {
    try {
      const res = await authAPI.resendVerification();

      toast.success(
        res.data.message || 'Verification email resent.'
      );

      return {
        success: true,
        data: res.data,
      };
    } catch (error) {
      const message =
        error.extractedMessage ||
        error.response?.data?.message ||
        'Failed to resend verification email.';

      toast.error(message);

      return {
        success: false,
        message,
      };
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        isVerified: Boolean(user?.isVerified),
        login,
        register,
        logout,
        verifyEmail,
        resendVerification,
        checkAuth,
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
      'useAuth must be used within an AuthProvider'
    );
  }

  return context;
};