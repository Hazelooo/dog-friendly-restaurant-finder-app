import React, { createContext, useState, useEffect, useContext } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from './firebaseConfig';
import { 
  registerUser, 
  loginUser, 
  logoutUser, 
  uploadAvatar, 
  updateUserProfile,
  resendVerificationEmail,
  sendPasswordReset,
  isEmailVerified
} from './userService';

// Create Context
const AuthContext = createContext();

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

const refreshUser = async () => {
  try {
    return await refreshUserData();
  } catch (error) {
    console.error("Refresh user error in context:", error);
    throw error;
  }
};

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Listen for authentication state changes
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  // Wrap authentication methods with error handling
  const register = async (email, password, name) => {
    try {
      console.log('Attempting registration for:', email);
      return await registerUser(email, password, name);
    } catch (error) {
      console.error('Register error in context:', error);
      throw error;
    }
  };

  const login = async (email, password) => {
    try {
      console.log('Attempting login with:', email);
      const user = await loginUser(email, password);
      console.log('Login successful');
      return user;
    } catch (error) {
      console.error('Login error in context:', error.code, error.message);
      throw error;
    }
  };

  const logout = async () => {
    try {
      await logoutUser();
      console.log('Logout successful');
    } catch (error) {
      console.error('Logout error in context:', error);
      throw error;
    }
  };

  const handleUploadAvatar = async (uri) => {
    try {
      return await uploadAvatar(uri);
    } catch (error) {
      console.error('Upload avatar error in context:', error);
      throw error;
    }
  };

  const handleUpdateProfile = async (displayName) => {
    try {
      return await updateUserProfile(displayName);
    } catch (error) {
      console.error('Update profile error in context:', error);
      throw error;
    }
  };

  // Resend verification email
  const handleResendVerificationEmail = async () => {
    try {
      return await resendVerificationEmail();
    } catch (error) {
      console.error('Resend verification error in context:', error);
      throw error;
    }
  };

  // Send password reset email
  const handleSendPasswordReset = async (email) => {
    try {
      return await sendPasswordReset(email);
    } catch (error) {
      console.error('Password reset error in context:', error);
      throw error;
    }
  };

  // Package all authentication functions into one object
  const value = {
    currentUser,
    register,
    login,
    logout,
    uploadAvatar: handleUploadAvatar,
    updateProfile: handleUpdateProfile,
    resendVerificationEmail: handleResendVerificationEmail,
    sendPasswordReset: handleSendPasswordReset,
    isEmailVerified: currentUser ? currentUser.emailVerified : false
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}