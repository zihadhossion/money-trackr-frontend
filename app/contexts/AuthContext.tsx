import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import { useGoogleLogin } from '@react-oauth/google';
import api from '../services/api';
import type { User } from '../types/user.d';
import type { AuthContextType } from '../types/auth.d';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') {
      setLoading(false);
      return;
    }

    // Check if user is already logged in via cookie or refresh token
    const checkAuth = async () => {
      try {
        // Try to verify existing access token cookie
        const response = await api.get('/auth/verify');
        if (response.data.user) {
          setUser(response.data.user);
        }
      } catch (err) {
        // Access token expired or missing, attempt to refresh token via cookie
        try {
          const refreshResponse = await api.post('/auth/refresh');
          if (refreshResponse.data.user) {
            setUser(refreshResponse.data.user);
          }
        } catch (refreshErr) {
          setUser(null);
        }
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  const googleLogin = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      try {
        setLoading(true);
        setError(null);
        // Send Google access token to backend
        const response = await api.post('/auth/login', { accessToken: tokenResponse.access_token });

        if (response.data.success) {
          setUser(response.data.user);
        }
      } catch (err: any) {
        console.error('Sign in API error:', err);
        setError(err.response?.data?.message || err.message || 'Failed to authenticate with server');
      } finally {
        setLoading(false);
      }
    },
    onError: (errorResponse) => {
      console.error('Google login error:', errorResponse);
      setError('Failed to sign in with Google');
      setLoading(false);
    }
  });

  const signIn = async () => {
    setLoading(true);
    setError(null);
    try {
      googleLogin();
    } catch (err: any) {
      console.error('Sign in trigger error:', err);
      setError(err.message || 'Failed to trigger sign in');
      setLoading(false);
    }
  };

  const updateUser = async (profile: { displayName?: string }) => {
    try {
      setLoading(true);
      const response = await api.put('/users/profile', profile);
      if (response.data.user) {
        setUser(response.data.user);
      }
    } catch (err: any) {
      console.error('Update profile error:', err);
      setError(err.response?.data?.message || err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const uploadProfileImage = async (image: File) => {
    try {
      setLoading(true);
      const formData = new FormData();
      formData.append('image', image);

      const response = await api.post('/users/profile/image', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (response.data.user) {
        setUser(response.data.user);
      }
    } catch (err: any) {
      console.error('Upload profile image error:', err);
      setError(err.response?.data?.message || err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    setLoading(true);
    try {
      await api.post('/auth/logout');
      setUser(null);
    } catch (err: any) {
      console.error('Sign out error:', err);
      setError(err.message || 'Failed to sign out');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        error,
        signIn,
        signOut,
        updateUser,
        uploadProfileImage,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
