import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { View, Text, ActivityIndicator } from 'react-native';
import SearchScreen from './screens/SearchScreen';
import FavoritesScreen from './screens/FavoritesScreen';
import ProfileScreen from './screens/ProfileScreen';
import { AuthProvider } from './utils/AuthContext';
import { FavoritesProvider } from './utils/FavoritesContext';
import { checkFirebaseData } from './utils/dataFunctions';

const Tab = createBottomTabNavigator();

export default function App() {
  const [firebaseReady, setFirebaseReady] = useState(false);
  const [initializing, setInitializing] = useState(true);

  // Initialize Firebase connection and check data
  useEffect(() => {
    const initializeFirebase = async () => {
      try {
        // Check if restaurant data already exists in Firebase
        const hasData = await checkFirebaseData();
        console.log('Firebase has restaurant data:', hasData);
        
        // Continue app initialization regardless of data presence
        setFirebaseReady(true);
      } catch (error) {
        console.error('Error initializing Firebase:', error);
        // Continue app initialization even if there's an error
        setFirebaseReady(true);
      } finally {
        setInitializing(false);
      }
    };

    initializeFirebase();
  }, []);

  // Display loading indicator
  if (initializing) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#f4511e" />
        <Text style={{ marginTop: 10 }}>Initializing app...</Text>
      </View>
    );
  }

  return (
    <AuthProvider>
      <FavoritesProvider>
        <NavigationContainer>
          <Tab.Navigator
            screenOptions={({ route }) => ({
              tabBarIcon: ({ focused, color, size }) => {
                let iconName;

                if (route.name === 'Search') {
                  iconName = focused ? 'search' : 'search-outline';
                } else if (route.name === 'Favorites') {
                  iconName = focused ? 'heart' : 'heart-outline';
                } else if (route.name === 'Profile') {
                  iconName = focused ? 'person' : 'person-outline';
                }

                return <Ionicons name={iconName} size={size} color={color} />;
              },
              tabBarActiveTintColor: '#f4511e',
              tabBarInactiveTintColor: 'gray',
              headerStyle: {
                backgroundColor: '#f4511e',
              },
              headerTintColor: '#fff',
              headerTitleStyle: {
                fontWeight: 'bold',
              },
            })}
          >
            <Tab.Screen
              name="Search"
              component={SearchScreen}
              options={{
                title: 'Find Restaurants'
              }}
            />
            <Tab.Screen
              name="Favorites"
              component={FavoritesScreen}
              options={{
                title: 'Saved'
              }}
            />
            <Tab.Screen
              name="Profile"
              component={ProfileScreen}
              options={{
                title: 'My Profile'
              }}
            />
          </Tab.Navigator>
        </NavigationContainer>
      </FavoritesProvider>
    </AuthProvider>
  );
}