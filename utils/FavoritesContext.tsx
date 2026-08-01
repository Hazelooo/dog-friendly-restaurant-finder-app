// utils/FavoritesContext.tsx
import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import { restaurants, Restaurant } from './data'; // Ensure correct import of restaurant data
import { useAuth } from './AuthContext';
import { router } from 'expo-router';
import { doc, setDoc, getDoc, updateDoc, arrayUnion, arrayRemove } from 'firebase/firestore';
import { db } from './firebaseConfig';

interface FavoritesContextType {
  favorites: Restaurant[];
  addFavorite: (restaurant: Restaurant) => void;
  removeFavorite: (restaurantId: string) => void;
  isFavorite: (restaurantId: string) => boolean;
  checkAuthAndProceed: (action: () => void) => void;
}

const FavoritesContext = createContext<FavoritesContextType | undefined>(undefined);

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const [favorites, setFavorites] = useState<Restaurant[]>([]);
  const { currentUser } = useAuth();
  const isLoggedIn = !!currentUser;

  // When user login status changes, load favorites data
  useEffect(() => {
    const loadFavorites = async () => {
      if (isLoggedIn && currentUser) {
        try {
          console.log('Loading favorites for user:', currentUser.uid);
          
          // Get user favorites from Firestore
          const userFavoritesRef = doc(db, 'userFavorites', currentUser.uid);
          
          try {
            const userFavoritesDoc = await getDoc(userFavoritesRef);
            
            if (userFavoritesDoc.exists()) {
              const favoriteIds = userFavoritesDoc.data().restaurantIds || [];
              console.log('Found favorite IDs:', favoriteIds);
              
              // Get complete restaurant data based on favorite IDs
              const userFavorites = restaurants.filter(restaurant => 
                favoriteIds.includes(restaurant.id)
              );
              
              console.log('Loaded user favorites:', userFavorites.map(r => r.name));
              setFavorites(userFavorites);
            } else {
              console.log('No favorites document exists, creating empty one');
              // If document doesn't exist, create an empty favorites record
              try {
                await setDoc(userFavoritesRef, { restaurantIds: [] });
              } catch (e) {
                console.warn('Failed to create empty favorites doc:', e);
                // Continue, don't interrupt the flow
              }
              setFavorites([]);
            }
          } catch (error) {
            console.warn('Network error loading favorites:', error);
            // Don't clear existing favorites, allow using local data
          }
        } catch (error) {
          console.error('Error in loadFavorites:', error);
          // Don't clear existing favorites
        }
      } else if (!isLoggedIn) {
        // User not logged in, clear favorites list
        setFavorites([]);
      }
    };
    
    loadFavorites();
  }, [currentUser, isLoggedIn]);

  // Verify if user is logged in, execute action if logged in, otherwise redirect to login page
  const checkAuthAndProceed = (action: () => void) => {
    if (isLoggedIn) {
      action();
    } else {
      // If not logged in, redirect to login page
      router.push('/(tabs)/profile');
    }
  };

  const addFavorite = async (restaurant: Restaurant) => {
    checkAuthAndProceed(async () => {
      try {
        if (!currentUser) return;
        
        // Check if restaurant is already in favorites list
        if (!favorites.some(r => r.id === restaurant.id)) {
          // Update local state
          setFavorites(prev => [...prev, restaurant]);
          
          // Update Firestore
          const userFavoritesRef = doc(db, 'userFavorites', currentUser.uid);
          
          try {
            // Try to update document
            await updateDoc(userFavoritesRef, {
              restaurantIds: arrayUnion(restaurant.id)
            });
          } catch (error) {
            // If document doesn't exist, create a new one
            await setDoc(userFavoritesRef, {
              restaurantIds: [restaurant.id]
            });
          }
          
          console.log('Restaurant added to favorites:', restaurant.id);
        }
      } catch (error) {
        console.error('Error adding favorite:', error);
        // If error occurs, restore local state
        setFavorites(prev => prev.filter(r => r.id !== restaurant.id));
      }
    });
  };

  const removeFavorite = async (restaurantId: string) => {
    checkAuthAndProceed(async () => {
      try {
        if (!currentUser) return;
        
        // Update local state
        setFavorites(prev => prev.filter(r => r.id !== restaurantId));
        
        // Update Firestore
        const userFavoritesRef = doc(db, 'userFavorites', currentUser.uid);
        
        await updateDoc(userFavoritesRef, {
          restaurantIds: arrayRemove(restaurantId)
        });
        
        console.log('Restaurant removed from favorites:', restaurantId);
      } catch (error) {
        console.error('Error removing favorite:', error);
        // Try to restore local state
        const restoredRestaurant = restaurants.find(r => r.id === restaurantId);
        if (restoredRestaurant) {
          setFavorites(prev => [...prev, restoredRestaurant]);
        }
      }
    });
  };

  const isFavorite = (restaurantId: string) => {
    return favorites.some(r => r.id === restaurantId);
  };

  return (
    <FavoritesContext.Provider value={{ favorites, addFavorite, removeFavorite, isFavorite, checkAuthAndProceed }}>
      {children}
    </FavoritesContext.Provider>
  );
}

export function useFavorites() {
  const context = useContext(FavoritesContext);
  if (context === undefined) {
    throw new Error('useFavorites must be used within a FavoritesProvider');
  }
  return context;
}