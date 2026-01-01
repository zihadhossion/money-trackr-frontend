import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import { initializeFirebase, signInWithGoogle, firebaseSignOut, getFirebaseAuth } from '../services/firebase';
import { onAuthStateChanged, type User as FirebaseUser } from 'firebase/auth';
import api from '../services/api';

interface User {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  error: string | null;
  signIn: () => Promise<void>;
  signOut: () => Promise<void>;
  isAuthenticated: boolean;
}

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

    initializeFirebase();
    
    // Check if user is already logged in via cookie or refresh token
    const checkAuth = async () => {
      try {
        // Try to verify existing access token cookie
        const response = await api.get('/auth/verify');
        if (response.data.user) {
          setUser(response.data.user);
        }
      } catch (err) {
        // Access token expired or missing, check for refresh token
        const refreshToken = localStorage.getItem('money-trackr-refreshToken');
        if (refreshToken) {
          try {
            const refreshResponse = await api.post('/auth/refresh', { refreshToken });
            if (refreshResponse.data.user) {
              setUser(refreshResponse.data.user);
            }
          } catch (refreshErr) {
            localStorage.removeItem('money-trackr-refreshToken');
            setUser(null);
          }
        } else {
          setUser(null);
        }
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  const signIn = async () => {
    setLoading(true);
    setError(null);

    try {
      // Sign in with Google via Firebase
      const { idToken} = await signInWithGoogle();

      // Send token to backend for verification and cookie creation
      const response = await api.post('/auth/login', { idToken });

      if (response.data.success) {
        setUser(response.data.user);
        // Save refresh token to local storage
        if (response.data.refreshToken) {
          localStorage.setItem('money-trackr-refreshToken', response.data.refreshToken);
        }
      }
    } catch (err: any) {
      console.error('Sign in error:', err);
      setError(err.message || 'Failed to sign in');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    setLoading(true);
    try {
      // Sign out from Firebase
      await firebaseSignOut();

      // Clear session cookie
      await api.post('/auth/logout');

      // Remove refresh token from local storage
      localStorage.removeItem('money-trackr-refreshToken');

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
