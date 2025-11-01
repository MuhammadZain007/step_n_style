import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';

// Define User type here
export interface User {
  email: string;
  role: 'admin' | 'customer';
  password?: string; // Should only exist here, not sent to client
  resetCode?: string | null;
  resetCodeExpiry?: Date | null;
}

interface AuthContextType {
  user: { email: string; role: 'admin' | 'customer' } | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  signup: (email: string, password: string) => Promise<void>;
  requestPasswordReset: (email: string) => Promise<void>;
  resetPassword: (email: string, code: string, newPassword: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

const USERS_STORAGE_KEY = 'stepnstyle_users';
const SESSION_STORAGE_KEY = 'stepnstyle_current_user';


// Default admin user
const defaultUsers: User[] = [
    { email: 'admin@stepnstyle.com', password: 'setpnstyle.com', role: 'admin' }
];

const getInitialUsers = (): User[] => {
    try {
        const storedUsers = window.localStorage.getItem(USERS_STORAGE_KEY);
        if (storedUsers) {
            const parsedUsers = JSON.parse(storedUsers);

            if (!Array.isArray(parsedUsers)) {
                console.warn("Stored users data is not an array, resetting to default.");
                return [...defaultUsers];
            }

            const adminIndex = parsedUsers.findIndex((u: User) => u.email === 'admin@stepnstyle.com');
            const adminUser = defaultUsers[0];
            
            if (adminIndex > -1) {
                parsedUsers[adminIndex] = { ...parsedUsers[adminIndex], ...adminUser };
            } else {
                parsedUsers.push(adminUser);
            }
            return parsedUsers;
        }
    } catch (error) {
        console.error("Error reading or parsing users from localStorage, resetting to default.", error);
    }
    
    return [...defaultUsers];
};

const getInitialSession = (): { email: string; role: 'admin' | 'customer' } | null => {
    try {
        const storedSession = window.localStorage.getItem(SESSION_STORAGE_KEY);
        if(storedSession) {
            return JSON.parse(storedSession);
        }
    } catch (error) {
        console.error("Error reading session from localStorage", error);
    }
    return null;
}


export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [users, setUsers] = useState<User[]>(getInitialUsers);
  const [user, setUser] = useState<{ email: string; role: 'admin' | 'customer' } | null>(getInitialSession);

  useEffect(() => {
    try {
        window.localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
    } catch (error) {
        console.error("Error saving users to localStorage", error);
    }
  }, [users]);
  
  const handleSuccessfulAuth = (authedUser: { email: string; role: 'admin' | 'customer' }) => {
    setUser(authedUser);
    window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(authedUser));
  };

  const signup = async (email: string, password: string): Promise<void> => {
    return new Promise((resolve, reject) => {
      if (users.find(u => u.email.toLowerCase() === email.toLowerCase())) {
        reject(new Error('User with this email already exists.'));
        return;
      }
      const newUser: User = { 
          email: email.toLowerCase(), 
          password, 
          role: 'customer' 
      };
      setUsers(prev => [...prev, newUser]);
      handleSuccessfulAuth({ email: newUser.email, role: newUser.role });
      resolve();
    });
  };

  const login = async (email: string, password: string): Promise<void> => {
     return new Promise((resolve, reject) => {
        const foundUser = users.find(u => u.email.toLowerCase() === email.toLowerCase());
        if (foundUser && foundUser.password === password) {
            handleSuccessfulAuth({ email: foundUser.email, role: foundUser.role });
            resolve();
        } else {
            reject(new Error('Invalid email or password.'));
        }
     });
  };

  const logout = () => {
    setUser(null);
    window.localStorage.removeItem(SESSION_STORAGE_KEY);
  };
  
  const requestPasswordReset = async (email: string): Promise<void> => {
    return new Promise((resolve, reject) => {
        const userExists = users.some(u => u.email.toLowerCase() === email.toLowerCase());
        if (!userExists) {
            // To prevent email enumeration, we resolve successfully even if the user doesn't exist.
            // A real app would behave this way.
            resolve();
            return;
        }

        const resetCode = Math.floor(100000 + Math.random() * 900000).toString();
        const expiry = new Date(new Date().getTime() + 15 * 60 * 1000); // 15 minutes
        
        setUsers(prev => prev.map(u => 
            u.email.toLowerCase() === email.toLowerCase() 
            ? { ...u, resetCode, resetCodeExpiry: expiry } 
            : u
        ));
        
        // In a real app, you would email this code. For this demo, we log it to the console.
        console.log(`Password Reset Code for ${email} (for demo purposes): ${resetCode}`);
        resolve();
    });
  };
  
  const resetPassword = async (email: string, code: string, newPassword: string): Promise<void> => {
     return new Promise((resolve, reject) => {
        const targetUser = users.find(u => u.email.toLowerCase() === email.toLowerCase());
        if (!targetUser) {
            reject(new Error("User not found."));
            return;
        }

        const expiryDate = targetUser.resetCodeExpiry ? new Date(targetUser.resetCodeExpiry) : null;

        if (targetUser.resetCode !== code || !expiryDate || new Date() > expiryDate) {
            reject(new Error("Invalid or expired reset code."));
            return;
        }

        setUsers(prev => prev.map(u => 
            u.email.toLowerCase() === email.toLowerCase() 
            ? { ...u, password: newPassword, resetCode: null, resetCodeExpiry: null }
            : u
        ));
        
        resolve();
     });
  };

  const value = { user, login, logout, signup, requestPasswordReset, resetPassword };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};