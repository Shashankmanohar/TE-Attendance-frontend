import React, { createContext, useContext, useState, useEffect } from 'react';

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'super_admin' | 'admin' | 'teacher' | 'scanner_operator';
  branchId: string | null;
}

export interface Branch {
  _id: string;
  name: string;
  address: string;
  active: boolean;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  branches: Branch[];
  currentBranch: Branch | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  setCurrentBranchById: (branchId: string) => void;
  apiRequest: (endpoint: string, options?: RequestInit) => Promise<any>;
  fetchBranches: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [currentBranch, setCurrentBranch] = useState<Branch | null>(null);

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

  const fetchBranches = async () => {
    try {
      const response = await fetch(`${API_URL}/branches`);
      const resData = await response.json();
      if (resData.success) {
        setBranches(resData.data);
      }
    } catch (error) {
      console.error('Error fetching branches:', error);
    }
  };

  // Helper for requests
  const apiRequest = async (endpoint: string, options: RequestInit = {}) => {
    const headers = new Headers(options.headers || {});
    
    // Inject Authorization Header
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
    
    // Don't set Content-Type if we're sending FormData (e.g. image uploads)
    if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers
    });

    const data = await response.json();

    if (response.status === 401) {
      logout();
      throw new Error(data.message || 'Unauthorized, logged out');
    }

    if (!response.ok) {
      throw new Error(data.message || 'Something went wrong');
    }

    return data;
  };

  useEffect(() => {
    fetchBranches();
  }, []);

  // Fetch current user details if token exists
  useEffect(() => {
    const checkUserSession = async () => {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const headers: HeadersInit = { 'Authorization': `Bearer ${token}` };
        const response = await fetch(`${API_URL}/auth/me`, { headers });
        const resData = await response.json();
        
        if (response.ok && resData.success) {
          setUser(resData.data);
          
          // Set current branch based on user branch
          if (resData.data.branchId) {
            setCurrentBranch(resData.data.branchId); // Populated by backend as branch details
          }
        } else {
          logout();
        }
      } catch (error) {
        console.error('Session verification failed:', error);
        logout();
      } finally {
        setLoading(false);
      }
    };
    checkUserSession();
  }, [token]);

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await response.json();
      
      if (response.ok && data.success) {
        localStorage.setItem('token', data.token);
        setToken(data.token);
        setUser(data.user);
        return true;
      } else {
        throw new Error(data.message || 'Login failed');
      }
    } catch (error: any) {
      alert(error.message);
      return false;
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
    setCurrentBranch(null);
  };

  const setCurrentBranchById = (branchId: string) => {
    const branch = branches.find(b => b._id === branchId);
    if (branch) {
      setCurrentBranch(branch);
    }
  };

  return (
    <AuthContext.Provider value={{
      user,
      token,
      loading,
      branches,
      currentBranch,
      login,
      logout,
      setCurrentBranchById,
      apiRequest,
      fetchBranches
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
