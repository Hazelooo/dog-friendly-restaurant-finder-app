import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  Image, 
  Pressable,
  ScrollView,
  Modal,
  TextInput,
  Alert,
  TouchableOpacity,
  ActivityIndicator,
  ImageBackground,
  RefreshControl
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useAuth } from '../../utils/AuthContext';
import { useFavorites } from '../../utils/FavoritesContext';
import { router } from 'expo-router';
// Comment out the import for the Firebase function
// import { importRestaurantsToFirebase } from '../../utils/dataFunctions';

export default function ProfileScreen() {
  // Fetch authentication and favorites context
  const { 
    currentUser, 
    login, 
    register, 
    logout, 
    uploadAvatar, 
    updateProfile,
    resendVerificationEmail,
    sendPasswordReset
  } = useAuth();
  const { favorites } = useFavorites(); 
  
  const isLoggedIn = !!currentUser;
  const isEmailVerified = currentUser ? currentUser.emailVerified : false;

  // User state
  const [user, setUser] = useState({
    name: 'Dog Lover',
    email: 'doglover@example.com',
    avatar: require('../../assets/images/user-avatar.jpg'),
    joinDate: 'March 2025',
    savedRestaurants: 0
  });
  
  // Modal window state
  const [editProfileVisible, setEditProfileVisible] = useState(false);
  const [registerVisible, setRegisterVisible] = useState(false);
  const [loginVisible, setLoginVisible] = useState(false);
  const [resetPasswordVisible, setResetPasswordVisible] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  
  // Form state
  const [newName, setNewName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [resetEmail, setResetEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [cooldownTime, setCooldownTime] = useState(60);
  const [resendTimer, setResendTimer] = useState<number | null>(null); // Cooldown timer

// Listen for user and favorites changes
// Complete useEffect for listening to user and favorites changes
useEffect(() => {
  // Check for any non-logged-out sessions when the component loads
  const checkExistingSessions = async () => {
    if (currentUser) {
      try {
        // Force refresh user information to get the latest status
        await currentUser.reload();
        
        // If this is an unverified account, log but don't show popup
        if (!currentUser.emailVerified) {
          console.log("User logged in but email not verified");
          // Don't display prompt window, handle unverified user interface through conditional rendering
        } else {
          // Email is verified, update user information
          const avatarUri = currentUser.photoURL 
            ? { uri: currentUser.photoURL } 
            : require('../../assets/images/user-avatar.jpg');

          setUser({
            name: currentUser.displayName || 'Dog Lover',
            email: currentUser.email || 'doglover@example.com',
            avatar: avatarUri,
            joinDate: 'March 2025',
            savedRestaurants: favorites.length
          });
          
          // Pre-fill edit form
          setNewName(currentUser.displayName || '');
        }
      } catch (error) {
        console.error("Error checking user session:", error);
      }
    }
  };
  
  checkExistingSessions();
}, [currentUser, favorites]);

// Start timer on component initialization - added between existing useEffects
useEffect(() => {
  // Only start when email is unverified and there's no active timer
  if (currentUser && !currentUser.emailVerified && !resendTimer && cooldownTime > 0) {
    // Create countdown timer
    const timer = setInterval(() => {
      setCooldownTime((prevTime) => {
        if (prevTime <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prevTime - 1;
      });
    }, 1000) as unknown as number;
    
    setResendTimer(timer);
  }
}, [currentUser, resendTimer, cooldownTime]); // Add dependencies

// Clear timer when component unmounts
useEffect(() => {
  return () => {
    if (resendTimer) {
      clearInterval(resendTimer);
    }
  };
}, [resendTimer]);

  // Modify onRefresh function to ensure complete re-login after verification
const onRefresh = async () => {
  setRefreshing(true);
  try {
    // Retrieve user information from Firebase again
    if (currentUser) {
      const prevVerificationStatus = currentUser.emailVerified;
      
      // Force refresh user information
      await currentUser.reload();
      
      // Get the latest verification status
      const currentVerificationStatus = currentUser.emailVerified;
      console.log("Previous verification status:", prevVerificationStatus);
      console.log("Current verification status:", currentVerificationStatus);
      
      // Check if verification status changed from unverified to verified
      if (!prevVerificationStatus && currentVerificationStatus) {
        // User just completed email verification, force logout and require re-login
        Alert.alert(
          "Email Verification Successful",
          "Your email has been successfully verified. Please log in again to continue.",
          [
            {
              text: "OK",
              onPress: async () => {
                // Force logout, don't automatically pop up login modal
                await handleLogout();
              }
            }
          ]
        );
      } else if (!currentVerificationStatus) {
        // User's email is still not verified, provide a hint
        console.log("Email still not verified. Waiting for verification.");
      }
    }
  } catch (error) {
    console.error("Error refreshing user data:", error);
    Alert.alert("Refresh Failed", "Unable to get the latest user information. Please try again later.");
  } finally {
    setRefreshing(false);
  }
};

// Handle resending verification email
const handleResendVerification = async () => {
  if (!currentUser) {
    Alert.alert("Error", "You must be logged in to verify your email");
    return;
  }
  
  // If cooldown time is greater than 0, we're still in the cooldown period
  if (cooldownTime > 0) {
    Alert.alert(
      "Please Wait",
      `You can request another email in ${cooldownTime} seconds.`
    );
    return;
  }
  
  setIsLoading(true);
  try {
    await resendVerificationEmail();
    
    // Set 60 seconds cooldown time
    setCooldownTime(60);
    
    // Create countdown timer
    const timer = setInterval(() => {
      setCooldownTime((prevTime) => {
        if (prevTime <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prevTime - 1;
      });
    }, 1000) as unknown as number;
    
    setResendTimer(timer);
      
      Alert.alert(
        "Verification Email Sent",
        "Please check your inbox and click the verification link. After verification, pull down to refresh the page, then follow the prompts to log in again.",
        [{ text: "I Understand" }]
      );
    } catch (error: any) {
      console.error("Error resending verification:", error);
      
      
      if (error.code === 'auth/too-many-requests') {
        Alert.alert(
          "Rate Limit Exceeded",
          "You've requested too many emails in a short time. Please wait a few minutes before trying again."
        );
        
        setCooldownTime(60);
        
        // Create countdown timer
        const timer = setInterval(() => {
          setCooldownTime((prevTime) => {
            if (prevTime <= 1) {
              clearInterval(timer);
              return 0;
            }
            return prevTime - 1;
          });
        }, 1000)as unknown as number;
        
        setResendTimer(timer);
      } else {
        Alert.alert("Error", "Failed to send verification email. Please try again later.");
      }
    } finally {
      setIsLoading(false);
    }
  };
  
  // Handle password reset
  const handlePasswordReset = async () => {
    if (!resetEmail.trim()) {
      Alert.alert("Error", "Please enter your email address");
      return;
    }
    
    setIsLoading(true);
    try {
      await sendPasswordReset(resetEmail);
      setResetPasswordVisible(false);
      setResetEmail('');
      Alert.alert(
        "Password Reset Email Sent",
        "Please check your inbox for instructions to reset your password."
      );
    } catch (error) {
      console.error("Error sending password reset:", error);
      Alert.alert("Error", "Failed to send password reset email. Please try again later.");
    } finally {
      setIsLoading(false);
    }
  };

  // Modify login function to maintain login state without requiring re-entry each time
const handleLogin = async () => {
  if (!email || !password) {
    Alert.alert("Error", "Email and password are required");
    return;
  }

  setIsLoading(true);
  try {
    await login(email, password);
    
    // Clear login form but keep email for future use
    const savedEmail = email;
    setLoginVisible(false);
    setPassword('');
    
    // Check if user has verified their email
    if (currentUser && !currentUser.emailVerified) {
      // If not verified, show verification prompt
      console.log("User logged in but email not verified");
    } else {
      // Email is verified, show welcome back message
      Alert.alert("Login Successful", "Welcome back!");
    }
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "An unknown error occurred";
    Alert.alert("Login Failed", errorMessage);
  } finally {
    setIsLoading(false);
  }
};

const handleRegister = async () => {
  if (!email || !password || !confirmPassword || !newName) {
    Alert.alert("Error", "All fields are required");
    return;
  }
  
  if (password !== confirmPassword) {
    Alert.alert("Error", "Passwords do not match");
    return;
  }

  setIsLoading(true);
  try {
    // Register new user but don't force logout, allowing us to remain in "logged in but not verified" state
    await register(email, password, newName);
    
    // Close the registration modal
    setRegisterVisible(false);
    
    // Clear form data but don't log out
    setPassword('');
    setConfirmPassword('');
    
    // Show registration success message
    Alert.alert(
      "Registration Successful",
      "We've sent a verification email to your address. Please check your inbox and verify your email to continue.",
      [{ text: "OK" }]
    );
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "An unknown error occurred";
    Alert.alert("Error", "Registration failed: " + errorMessage);
  } finally {
    setIsLoading(false);
  }
};

  const handleLogout = async () => {
    setIsLoading(true);
    try {
      await logout();
      // Clear all state and form data
      setEmail('');
      setPassword('');
      setNewName('');
      setConfirmPassword('');
      setResetEmail('');
      // Ensure all modal windows are closed
      setLoginVisible(false);
      setRegisterVisible(false);
      setEditProfileVisible(false);
      setResetPasswordVisible(false);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "An unknown error occurred";
      Alert.alert("Error", "Logout failed: " + errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  // Comment out the data import handler

  /* const handleImportData = () => {
    Alert.alert(
      "Import Data",
      "Are you sure you want to import restaurant data to Firebase? This may overwrite existing data.",
      [
        {
          text: "Cancel",
          style: "cancel"
        },
        {
          text: "Import",
          onPress: importRestaurantsToFirebase
        }
      ]
    );
  };
  */


  // When user clicks the login button, ensure they are completely logged out first
const openLoginModal = () => {
  // If there's a current user, log out first
  if (currentUser) {
    Alert.alert(
      "Session Found",
      "You appear to be logged in with another account. Would you like to log out and continue?",
      [
        {
          text: "Cancel",
          style: "cancel"
        },
        {
          text: "Log Out & Continue",
          onPress: async () => {
            await handleLogout();
            setLoginVisible(true);
          }
        }
      ]
    );
  } else {
    // No current user, directly show login interface
    setLoginVisible(true);
  }
};

  // Handle profile update
  const handleUpdateProfile = async () => {
    if (!newName.trim()) {
      Alert.alert("Error", "Name cannot be empty");
      return;
    }
    
    setIsLoading(true);
    try {
      await updateProfile({ displayName: newName });
      setEditProfileVisible(false);
      Alert.alert("Success", "Profile updated successfully");
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "An unknown error occurred";
      Alert.alert("Error", "Failed to update profile: " + errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle avatar selection
  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (status !== 'granted') {
      Alert.alert("Permission Denied", "We need camera roll permissions to change your profile picture");
      return;
    }
    
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    
    if (!result.canceled && result.assets && result.assets.length > 0) {
      setIsLoading(true);
      try {
        await uploadAvatar(result.assets[0].uri);
        Alert.alert("Success", "Profile picture updated successfully");
      } catch (error) {
        console.error("Error uploading avatar:", error);
        Alert.alert("Error", "Failed to upload profile picture");
      } finally {
        setIsLoading(false);
      }
    }
  };

  // Edit profile modal window
  const renderEditProfileModal = () => (
    <Modal
      visible={editProfileVisible}
      animationType="slide"
      transparent={true}
      onRequestClose={() => setEditProfileVisible(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>Edit Profile</Text>
          
          <View style={styles.avatarContainer}>
            <Image source={user.avatar} style={styles.editAvatar} />
            <TouchableOpacity 
              style={styles.uploadIconContainer}
              onPress={pickImage}
              disabled={isLoading}
            >
              <Ionicons name="camera" size={16} color="#fff" />
            </TouchableOpacity>
          </View>
          
          <Text style={styles.inputLabel}>Name</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter your name"
            value={newName}
            onChangeText={setNewName}
            editable={!isLoading}
          />
          
          <View style={styles.modalButtons}>
            <Pressable 
              style={[styles.modalButton, styles.cancelButton]}
              onPress={() => setEditProfileVisible(false)}
              disabled={isLoading}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </Pressable>
            <Pressable 
              style={[styles.modalButton, styles.saveButton, isLoading && styles.disabledButton]}
              onPress={handleUpdateProfile}
              disabled={isLoading}
            >
              {isLoading ? (
                <ActivityIndicator color="#fff" size="small" />
              ) : (
                <Text style={styles.saveButtonText}>Save</Text>
              )}
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );

  // Reset password modal window
  const renderResetPasswordModal = () => (
    <Modal
      visible={resetPasswordVisible}
      animationType="slide"
      transparent={true}
      onRequestClose={() => setResetPasswordVisible(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>Reset Password</Text>
          
          <Text style={styles.inputLabel}>Email</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter your email address"
            value={resetEmail}
            onChangeText={setResetEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            editable={!isLoading}
          />
          
          <View style={styles.modalButtons}>
            <Pressable 
              style={[styles.modalButton, styles.cancelButton]}
              onPress={() => setResetPasswordVisible(false)}
              disabled={isLoading}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </Pressable>
            <Pressable 
              style={[styles.modalButton, styles.saveButton, isLoading && styles.disabledButton]}
              onPress={handlePasswordReset}
              disabled={isLoading}
            >
              {isLoading ? (
                <ActivityIndicator color="#fff" size="small" />
              ) : (
                <Text style={styles.saveButtonText}>Send Email</Text>
              )}
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );

  // Login modal window
  const renderLoginModal = () => (
    <Modal
      visible={loginVisible}
      animationType="slide"
      transparent={true}
      onRequestClose={() => setLoginVisible(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>Sign In</Text>
          
          <Text style={styles.inputLabel}>Email</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter your email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            editable={!isLoading}
          />
          
          <Text style={styles.inputLabel}>Password</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            editable={!isLoading}
          />
          
          {/* Add forgot password and resend verification */}
          <View style={styles.forgotPasswordRow}>
            <Pressable onPress={() => {
              setLoginVisible(false);
              setResetPasswordVisible(true);
            }}>
              <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
            </Pressable>
          </View>
          
          <View style={styles.modalButtons}>
            <Pressable 
              style={[styles.modalButton, styles.cancelButton]}
              onPress={() => setLoginVisible(false)}
              disabled={isLoading}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </Pressable>
            <Pressable 
              style={[styles.modalButton, styles.saveButton, isLoading && styles.disabledButton]}
              onPress={handleLogin}
              disabled={isLoading}
            >
              {isLoading ? (
                <ActivityIndicator color="#fff" size="small" />
              ) : (
                <Text style={styles.saveButtonText}>Sign In</Text>
              )}
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );

  // Registration modal window
  const renderRegisterModal = () => (
    <Modal
      visible={registerVisible}
      animationType="slide"
      transparent={true}
      onRequestClose={() => setRegisterVisible(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>Create Account</Text>
          
          <Text style={styles.inputLabel}>Name</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter your name"
            value={newName}
            onChangeText={setNewName}
            autoCapitalize="words"
            editable={!isLoading}
          />
          
          <Text style={styles.inputLabel}>Email</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter your email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            editable={!isLoading}
          />
          
          <Text style={styles.inputLabel}>Password</Text>
          <TextInput
            style={styles.input}
            placeholder="Create password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            editable={!isLoading}
          />
          
          <Text style={styles.inputLabel}>Confirm Password</Text>
          <TextInput
            style={styles.input}
            placeholder="Confirm password"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry
            editable={!isLoading}
          />
          
          <View style={styles.modalButtons}>
            <Pressable 
              style={[styles.modalButton, styles.cancelButton]}
              onPress={() => setRegisterVisible(false)}
              disabled={isLoading}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </Pressable>
            <Pressable 
              style={[styles.modalButton, styles.saveButton, isLoading && styles.disabledButton]}
              onPress={handleRegister}
              disabled={isLoading}
            >
              {isLoading ? (
                <ActivityIndicator color="#fff" size="small" />
              ) : (
                <Text style={styles.saveButtonText}>Sign Up</Text>
              )}
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );

  // If user is not logged in or email is not verified, show login screen
  if (!isLoggedIn || (currentUser && !isEmailVerified)) {
    return (
      <ScrollView
        style={{flex: 1}}
        contentContainerStyle={{flex: 1}}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={["#FF6B6B"]}
          />
        }
      >
        <ImageBackground 
          source={require('../../assets/images/dog-bg.jpg')} 
          style={styles.bgImage}
          resizeMode="cover"
        >
          <View style={styles.loginContainer}>
            <View style={styles.loginCard}>
              <Ionicons name="paw" size={80} color="#FF6B6B" />
              <Text style={styles.loginTitle}>Dog-Friendly Restaurant Finder</Text>
              
              {isLoggedIn && !isEmailVerified ? (
                // Logged in but email not verified
                <>
                  <View style={styles.verificationContainer}>
                    <Ionicons name="mail-unread" size={30} color="#FF9800" />
                    <Text style={styles.verificationTitle}>Email Verification Required</Text>
                    <Text style={styles.verificationText}>
  We've sent a verification link to your email address. Please check your inbox and click the link to verify.
  After verification, return to this app, pull down to refresh, and follow the prompts to log in again.
</Text>
                    <Text style={styles.emailDisplay}>{currentUser?.email}</Text>
                    
                    <Pressable 
  style={styles.verifyButton} 
  onPress={handleResendVerification}
  disabled={isLoading || cooldownTime > 0}
>
  {isLoading ? (
    <ActivityIndicator color="#fff" size="small" />
  ) : (
    <Text style={styles.verifyButtonText}>
      {cooldownTime > 0 
        ? `Resend Email (${cooldownTime}s)` 
        : "Resend Verification Email"}
    </Text>
  )}
</Pressable>
                    
                    <Pressable 
                      style={styles.logoutLink} 
                      onPress={handleLogout}
                    >
                      <Text style={styles.logoutLinkText}>Logout and use a different account</Text>
                    </Pressable>
                  </View>
                </>
              ) : (
                // Not logged in
                <>
                  <Text style={styles.loginSubtitle}>Sign in to save your favorite restaurants</Text>
                  
                  <Pressable 
                    style={styles.loginButton} 
                    onPress={openLoginModal}
                    disabled={isLoading}
                  >
                    <Text style={styles.loginButtonText}>Sign In</Text>
                  </Pressable>
                  
                  <Text style={styles.registerText}>
                    Don't have an account?{' '}
                    <Text 
                      style={styles.registerLink}
                      onPress={() => setRegisterVisible(true)}
                    >
                      Sign Up
                    </Text>
                  </Text>
                </>
              )}
            </View>
          </View>
        </ImageBackground>
        
        {renderRegisterModal()}
        {renderLoginModal()}
        {renderResetPasswordModal()}
      </ScrollView>
    );
  }

  // Below is the profile interface when user is logged in and email is verified
  return (
    <ScrollView 
      style={styles.container}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          colors={["#FF6B6B"]}
        />
      }
    >
      {/* Top background and user info card */}
      <View style={styles.headerSection}>
        <ImageBackground 
          source={require('../../assets/images/dog-banner.jpg')} 
          style={styles.headerBackground}
          resizeMode="cover"
        >
          <View style={styles.headerOverlay} />
        </ImageBackground>
        
        <View style={styles.profileCardContainer}>
          <View style={styles.profileCard}>
            <Image source={user.avatar} style={styles.avatar} />
            <View style={styles.profileInfo}>
              <Text style={styles.name}>{user.name}</Text>
              <Text style={styles.email}>{user.email}</Text>
              <View style={styles.emailVerifiedContainer}>
                <Ionicons 
                  name="checkmark-circle" 
                  size={14} 
                  color="#4CAF50" 
                />
                <Text style={[styles.emailVerifiedText, {color: "#4CAF50"}]}>
                  Email Verified
                </Text>
              </View>
              <Text style={styles.joinDate}>Member since {user.joinDate}</Text>
              <View style={styles.statsRow}>
                <Pressable 
                  style={styles.statItem}
                  onPress={() => router.push('/(tabs)/favorites')}
                >
                  <Text style={styles.statNumber}>{user.savedRestaurants}</Text>
                  <Text style={styles.statLabel}>Saved</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </View>
      </View>

      {/* Account section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Account</Text>

        <Pressable 
          style={styles.menuItem}
          onPress={() => {
            setNewName(user.name);
            setEditProfileVisible(true);
          }}
        >
          <View style={styles.menuItemContent}>
            <Ionicons name="person-outline" size={24} color="#333" style={styles.menuIcon} />
            <Text style={styles.menuLabel}>Edit Profile</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#999" />
        </Pressable>

        <Pressable 
          style={[styles.menuItem, styles.logoutButton]} 
          onPress={handleLogout}
          disabled={isLoading}
        >
          <View style={styles.menuItemContent}>
            {isLoading ? (
              <ActivityIndicator color="#FF3B30" size="small" style={styles.menuIcon} />
            ) : (
              <Ionicons name="log-out-outline" size={24} color="#FF3B30" style={styles.menuIcon} />
            )}
            <Text style={[styles.menuLabel, styles.logoutText]}>Log Out</Text>
          </View>
        </Pressable>
      </View>

      { /*     
      {__DEV__ && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Developer Options</Text>
          
          <Pressable 
            style={styles.menuItem}
            onPress={handleImportData}
          >
            <View style={styles.menuItemContent}>
              <Ionicons name="cloud-upload-outline" size={24} color="#333" style={styles.menuIcon} />
              <Text style={styles.menuLabel}>Import Restaurants to Firebase</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#999" />
          </Pressable>
        </View>
      )}
    */}
      
      
      <View style={styles.footer}>
        <Text style={styles.footerText}>Dog-Friendly Restaurant Finder v1.0.0</Text>
      </View>

      {renderEditProfileModal()}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  // Verification related styles
  verificationContainer: {
    alignItems: 'center',
    padding: 20,
  },
  verificationTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 16,
    marginBottom: 8,
    textAlign: 'center',
  },
  verificationText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 16,
  },
  emailDisplay: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 24,
  },
  verifyButton: {
    backgroundColor: '#FF9800',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 25,
    marginBottom: 16,
    width: '100%',
    alignItems: 'center',
  },
  verifyButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  logoutLink: {
    marginTop: 8,
  },
  logoutLinkText: {
    color: '#999',
    fontSize: 14,
    textDecorationLine: 'underline',
  },
  // Email verification status styles
  emailVerifiedContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  emailVerifiedText: {
    fontSize: 12,
    marginLeft: 4,
  },
  // Header background styles
  headerSection: {
    position: 'relative',
    marginBottom: 70, // Leave space for the protruding card
  },
  headerBackground: {
    height: 150,
  },
  headerOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  profileCardContainer: {
    position: 'absolute',
    width: '100%',
    bottom: -60,
    paddingHorizontal: 16,
  },
  profileCard: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 3,
    borderColor: '#fff',
    marginRight: 20,
  },
  profileInfo: {
    flex: 1,
  },
  name: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 4,
    color: '#333',
  },
  email: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  joinDate: {
    fontSize: 12,
    color: '#999',
    marginBottom: 10,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
  },
  statItem: {
    marginRight: 24,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FF6B6B',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
  },
  // Forgot password styles
  forgotPasswordRow: {
    alignItems: 'flex-end',
    marginBottom: 16,
  },
  forgotPasswordText: {
    color: '#FF6B6B',
    fontSize: 14,
  },
  // Login page styles
  bgImage: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  loginContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  loginCard: {
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: 16,
    padding: 30,
    width: '100%',
    maxWidth: 400,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  loginTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 20,
    marginBottom: 10,
    textAlign: 'center',
  },
  loginSubtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 40,
  },
  loginButton: {
    backgroundColor: '#FF6B6B',
    paddingVertical: 12,
    paddingHorizontal: 40,
    borderRadius: 25,
    marginBottom: 20,
    width: '100%',
    alignItems: 'center',
    shadowColor: '#FF6B6B',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  loginButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  registerText: {
    fontSize: 14,
    color: '#666',
  },
  registerLink: {
    color: '#FF6B6B',
    fontWeight: 'bold',
  },
  // General section styles
  section: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 16,
    padding: 16,
    marginHorizontal: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#333',
  },
  menuItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  menuItemContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuIcon: {
    marginRight: 12,
  },
  menuLabel: {
    fontSize: 16,
    color: '#333',
  },
  logoutButton: {
    borderBottomWidth: 0,
  },
  logoutText: {
    color: '#FF3B30',
  },
  footer: {
    padding: 20,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 12,
    color: '#999',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    width: '85%',
    maxWidth: 400,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 15,
    elevation: 8,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
    color: '#333',
  },
  avatarContainer: {
    alignSelf: 'center',
    marginBottom: 20,
    position: 'relative',
  },
  editAvatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 3,
    borderColor: '#f0f0f0',
  },
  uploadIconContainer: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#FF6B6B',
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 2,
    elevation: 3,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 6,
    color: '#666',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    padding: 12,
    marginBottom: 16,
    fontSize: 16,
    backgroundColor: '#f9f9f9',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  modalButton: {
    flex: 1,
    padding: 12,
    borderRadius: 25,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  cancelButton: {
    marginRight: 8,
    backgroundColor: '#f5f5f5',
  },
  saveButton: {
    marginLeft: 8,
    backgroundColor: '#FF6B6B',
  },
  disabledButton: {
    opacity: 0.7,
  },
  cancelButtonText: {
    color: '#666',
    fontWeight: '600',
  },
  saveButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
});