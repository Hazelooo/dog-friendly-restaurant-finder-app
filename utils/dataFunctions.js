// utils/dataFunctions.js
import { Alert } from 'react-native';
import { db } from './firebaseConfig';
import { restaurants } from './data';
import { 
  collection, 
  doc, 
  getDocs, 
  getDoc,
  setDoc, 
  writeBatch, 
  serverTimestamp
} from 'firebase/firestore';

// Check if Firebase already contains restaurant data
export const checkFirebaseData = async () => {
  try {
    const restaurantsRef = collection(db, 'restaurants');
    const snapshot = await getDocs(restaurantsRef);
    return !snapshot.empty;
  } catch (error) {
    console.error('Error checking Firebase data:', error);
    return false;
  }
};

// Import local restaurant data to Firebase
export const importRestaurantsToFirebase = async () => {
  try {
    // Check if Firebase already has data
    const hasData = await checkFirebaseData();
    
    if (hasData) {
      Alert.alert(
        "Data Already Exists",
        "Restaurant data already exists in Firebase. Do you want to reimport? This will overwrite existing data.",
        [
          {
            text: "Cancel",
            style: "cancel"
          },
          {
            text: "Reimport",
            onPress: () => performImport()
          }
        ]
      );
    } else {
      await performImport();
    }
  } catch (error) {
    console.error('Error in importRestaurantsToFirebase:', error);
    Alert.alert("Error", "Error checking data: " + error.message);
  }
};

// Perform data import operation
const performImport = async () => {
  try {
    console.log('Starting restaurant data import...');
    Alert.alert("Importing", "Importing restaurant data, please wait...");
    
    // Use batch processing to optimize writing
    let batch = writeBatch(db);
    let count = 0;
    let totalImported = 0;
    
    for (const restaurant of restaurants) {
      const restaurantRef = doc(db, 'restaurants', restaurant.id);
      
      // Prepare data to be saved
      const restaurantData = {
        ...restaurant,
        // Ensure rating fields exist
        rating: restaurant.rating || 0,
        ratingCount: restaurant.ratingCount || 0,
        dogFriendlyLevel: restaurant.dogFriendlyLevel || 0,
        dogFriendlyCount: restaurant.dogFriendlyCount || 0,
        // Add timestamps
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      };
      
      // Remove fields that cannot be stored directly (e.g., images may contain require objects)
      if (restaurantData.images) {
        // If images is an array of require() objects, it needs to be converted to URL strings
        // In production, you should upload these images to Firebase Storage
        restaurantData.imageUrls = restaurantData.images.map((_, i) => 
          `https://example.com/restaurant_${restaurant.id}_${i}.jpg`
        );
        delete restaurantData.images;
      }
      
      batch.set(restaurantRef, restaurantData);
      count++;
      totalImported++;
      
      // Firestore limits each batch to a maximum of 500 writes
      if (count >= 400) {
        await batch.commit();
        console.log(`Imported ${totalImported} restaurants`);
        batch = writeBatch(db);
        count = 0;
      }
    }
    
    // Commit remaining restaurant data
    if (count > 0) {
      await batch.commit();
      console.log(`Imported remaining ${count} restaurants`);
    }
    
    console.log('Restaurant data import complete!');
    Alert.alert("Import Successful", `Successfully imported ${totalImported} restaurant data to Firebase!`);
    
    return totalImported;
  } catch (error) {
    console.error('Error importing restaurants:', error);
    Alert.alert("Import Failed", "Error importing restaurant data: " + error.message);
    throw error;
  }
};

// Check if a single restaurant already exists in Firebase
export const checkRestaurantExists = async (restaurantId) => {
  try {
    const restaurantRef = doc(db, 'restaurants', restaurantId);
    const restaurantSnap = await getDoc(restaurantRef);
    return restaurantSnap.exists();
  } catch (error) {
    console.error('Error checking restaurant:', error);
    return false;
  }
};

// Sync a single restaurant to Firebase (if it doesn't exist)
export const syncRestaurantToFirebase = async (restaurantId) => {
  try {
    const exists = await checkRestaurantExists(restaurantId);
    
    if (!exists) {
      const restaurant = restaurants.find(r => r.id === restaurantId);
      
      if (restaurant) {
        const restaurantRef = doc(db, 'restaurants', restaurantId);
        
        // Prepare data to be saved
        const restaurantData = {
          ...restaurant,
          rating: restaurant.rating || 0,
          ratingCount: restaurant.ratingCount || 0,
          dogFriendlyLevel: restaurant.dogFriendlyLevel || 0,
          dogFriendlyCount: restaurant.dogFriendlyCount || 0,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        };
        
        // Handle images field
        if (restaurantData.images) {
          restaurantData.imageUrls = restaurantData.images.map((_, i) => 
            `https://example.com/restaurant_${restaurant.id}_${i}.jpg`
          );
          delete restaurantData.images;
        }
        
        await setDoc(restaurantRef, restaurantData);
        console.log(`Synced restaurant: ${restaurant.name}`);
        return true;
      }
    }
    
    return false;
  } catch (error) {
    console.error('Error syncing restaurant:', error);
    return false;
  }
};