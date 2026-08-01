// services/ratingService.ts
import { doc, updateDoc, getDoc, setDoc, collection, addDoc, query, where, getDocs, serverTimestamp } from 'firebase/firestore';
import { db } from '../utils/firebaseConfig';
import { auth } from '../utils/firebaseConfig';

// Update restaurant rating
export const updateRestaurantRating = async (
  restaurantId: string,
  newRating: number,
  isDogFriendly: boolean = false
) => {
  try {
    const restaurantRef = doc(db, 'restaurants', restaurantId);
    const restaurantSnap = await getDoc(restaurantRef);
    
    if (restaurantSnap.exists()) {
      const data = restaurantSnap.data();
      
      if (isDogFriendly) {
        // Update dog-friendly rating
        const newCount = (data.dogFriendlyCount || 0) + 1;
        const currentRating = data.dogFriendlyLevel || 0;
        const currentCount = data.dogFriendlyCount || 0;
        const newAverage = ((currentRating * currentCount) + newRating) / newCount;
        
        await updateDoc(restaurantRef, {
          dogFriendlyLevel: newAverage,
          dogFriendlyCount: newCount
        });
      } else {
        // Update overall rating
        const newCount = (data.ratingCount || 0) + 1;
        const currentRating = data.rating || 0;
        const currentCount = data.ratingCount || 0;
        const newAverage = ((currentRating * currentCount) + newRating) / newCount;
        
        await updateDoc(restaurantRef, {
          rating: newAverage,
          ratingCount: newCount
        });
      }
      
      // If user is logged in, save user rating record
      const currentUser = auth.currentUser;
      if (currentUser) {
        await saveUserRating(currentUser.uid, restaurantId, newRating, isDogFriendly);
      }
      
      return true;
    }
    
    return false;
  } catch (error) {
    console.error('Error updating rating:', error);
    throw error;
  }
};

// Save user rating record - modified version, using subcollection instead of array
export const saveUserRating = async (
  userId: string,
  restaurantId: string,
  rating: number,
  isDogFriendly: boolean = false
) => {
  try {
    // Create a unique rating document ID
    const ratingType = isDogFriendly ? 'dogFriendly' : 'general';
    const ratingsCollectionRef = collection(db, 'userRatings', userId, 'ratings');
    
    // Check if this type of rating for this restaurant already exists
    const q = query(
      ratingsCollectionRef, 
      where('restaurantId', '==', restaurantId),
      where('type', '==', ratingType)
    );
    
    const querySnapshot = await getDocs(q);
    
    if (!querySnapshot.empty) {
      // If rating already exists, update it
      const ratingDoc = querySnapshot.docs[0];
      await updateDoc(doc(ratingsCollectionRef, ratingDoc.id), {
        rating: rating,
        updatedAt: serverTimestamp()
      });
    } else {
      // unique userrating ids
      await addDoc(ratingsCollectionRef, {
        restaurantId,
        rating,
        type: ratingType,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
    }
    
    return true;
  } catch (error) {
    console.error('Error saving user rating:', error);
    throw error;
  }
};

// In ratingService.ts - Check if user has already rated
export const checkUserRated = async (
  restaurantId: string,
  isDogFriendly: boolean = false
) => {
  try {
    const currentUser = auth.currentUser;
    if (!currentUser) return false;
    
    const ratingType = isDogFriendly ? 'dogFriendly' : 'general';
    const ratingsCollectionRef = collection(db, 'userRatings', currentUser.uid, 'ratings');
    
    // Query for existing rating of this type for this restaurant
    const q = query(
      ratingsCollectionRef, 
      where('restaurantId', '==', restaurantId),
      where('type', '==', ratingType)
    );
    
    const querySnapshot = await getDocs(q);
    return !querySnapshot.empty; // Return whether rating exists
  } catch (error) {
    console.error('Error checking user rating:', error);
    return false;
  }
};

// Get user rating for a specific restaurant - modified version
export const getUserRating = async (
  restaurantId: string,
  isDogFriendly: boolean = false
) => {
  try {
    const currentUser = auth.currentUser;
    if (!currentUser) return null;
    
    const ratingType = isDogFriendly ? 'dogFriendly' : 'general';
    const ratingsCollectionRef = collection(db, 'userRatings', currentUser.uid, 'ratings');
    
    // Query for this type of rating for this restaurant
    const q = query(
      ratingsCollectionRef, 
      where('restaurantId', '==', restaurantId),
      where('type', '==', ratingType)
    );
    
    const querySnapshot = await getDocs(q);
    
    if (!querySnapshot.empty) {
      return querySnapshot.docs[0].data().rating;
    }
    
    return null;
  } catch (error) {
    console.error('Error getting user rating:', error);
    return null;
  }
};