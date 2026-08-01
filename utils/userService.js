import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  sendEmailVerification,
  sendPasswordResetEmail
} from 'firebase/auth';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { auth, storage } from './firebaseConfig';

// Register new user
export const registerUser = async (email, password, name) => {
  try {
    // Create user account
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    
    // Update user profile, add display name
    await updateProfile(userCredential.user, {
      displayName: name
    });
    
    // Send verification email
    await sendEmailVerification(userCredential.user);
    console.log('Verification email sent to:', email);
    
    return userCredential.user;
  } catch (error) {
    console.error('Registration error:', error);
    throw error;
  }
};

// User login
export const loginUser = async (email, password) => {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    return userCredential.user;
  } catch (error) {
    console.error('Login error:', error);
    throw error;
  }
};

// User logout
export const logoutUser = async () => {
  try {
    await signOut(auth);
  } catch (error) {
    console.error('Logout error:', error);
    throw error;
  }
};

// Upload user avatar (modified version)
export const uploadAvatar = async (uri) => {
  try {
    const currentUser = auth.currentUser;
    if (!currentUser) throw new Error('User not authenticated');
    
    // Get Blob data from URI
    const response = await fetch(uri);
    const blob = await response.blob();
    
    // Create storage reference
    const avatarRef = ref(storage, `avatars/${currentUser.uid}`);
    
    console.log('Uploading avatar...');
    // Upload image
    await uploadBytes(avatarRef, blob);
    console.log('Avatar uploaded successfully');
    
    // Get download URL
    const downloadURL = await getDownloadURL(avatarRef);
    console.log('Download URL:', downloadURL);
    
    // Update user profile
    await updateProfile(currentUser, {
      photoURL: downloadURL
    });
    
    return downloadURL;
  } catch (error) {
    console.error('Error uploading avatar:', error);
    throw error;
  }
};

// Update user profile (modified version)
export const updateUserProfile = async (displayName) => {
  try {
    const currentUser = auth.currentUser;
    if (!currentUser) throw new Error('User not authenticated');
    
    console.log('Updating profile with name:', displayName);
    await updateProfile(currentUser, {
      displayName: displayName
    });
    
    console.log('Profile updated successfully');
    return currentUser;
  } catch (error) {
    console.error('Error updating profile:', error);
    throw error;
  }
};

// Get current user
export const getCurrentUser = () => {
  return auth.currentUser;
};

// Resend verification email
export const resendVerificationEmail = async () => {
  try {
    const currentUser = auth.currentUser;
    if (!currentUser) throw new Error('User not authenticated');
    
    await sendEmailVerification(currentUser);
    console.log('Verification email resent to:', currentUser.email);
    return true;
  } catch (error) {
    console.error('Error resending verification email:', error);
    throw error;
  }
};

// Send password reset email
export const sendPasswordReset = async (email) => {
  try {
    await sendPasswordResetEmail(auth, email);
    console.log('Password reset email sent to:', email);
    return true;
  } catch (error) {
    console.error('Error sending password reset email:', error);
    throw error;
  }
};

export const refreshUserData = async () => {
  try {
    const currentUser = auth.currentUser;
    if (currentUser) {
      await currentUser.reload();
      return currentUser;
    }
    return null;
  } catch (error) {
    console.error("Error refreshing user data:", error);
    throw error;
  }
}

// Check if user email is verified
export const isEmailVerified = () => {
  const currentUser = auth.currentUser;
  return currentUser ? currentUser.emailVerified : false;
};