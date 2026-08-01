import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  Pressable, 
  Image, 
  Linking,
  Dimensions,
  Alert,
  ActivityIndicator 
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { restaurants } from '../../utils/data';
import { useFavorites } from '../../utils/FavoritesContext';
import RatingSystem from '../../components/RatingSystem';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../../utils/firebaseConfig';
import { updateRestaurantRating, checkUserRated, getUserRating } from '../../services/ratingService';
import { useAuth } from '../../utils/AuthContext';
import { DocumentData } from 'firebase/firestore';

// Define rating state interface
interface RatingState {
  rating: number;
  count: number;
  userRated: boolean;
  userRating: number;
}

export default function RestaurantDetails() {
  const { id } = useLocalSearchParams();
  const [restaurant, setRestaurant] = useState(restaurants.find(r => r.id === id));
  const { isFavorite, addFavorite, removeFavorite, checkAuthAndProceed } = useFavorites();
  const { currentUser } = useAuth();
  
  // State management
  const [loading, setLoading] = useState(false);
  const [firestoreData, setFirestoreData] = useState<DocumentData | null>(null);
  const [generalRating, setGeneralRating] = useState({
    rating: restaurant?.rating || 0,
    count: restaurant?.ratingCount || 0,
    userRated: false,
    userRating: 0
  });
  const [dogFriendlyRating, setDogFriendlyRating] = useState({
    rating: restaurant?.dogFriendlyLevel || 0,
    count: restaurant?.dogFriendlyCount || 0,
    userRated: false,
    userRating: 0
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // In RestaurantDetails.tsx - Reset state when ID changes
  useEffect(() => {
    console.log(`ID changed to ${id}, resetting ratings state`);
    
    // Reset all rating-related states
    setGeneralRating({
      rating: restaurant?.rating || 0,
      count: restaurant?.ratingCount || 0,
      userRated: false,
      userRating: 0
    });
    
    setDogFriendlyRating({
      rating: restaurant?.dogFriendlyLevel || 0,
      count: restaurant?.dogFriendlyCount || 0,
      userRated: false,
      userRating: 0
    });
    
    setIsSubmitting(false);
  }, [id]);

// Add debug logs to check received ID and found restaurant
useEffect(() => {
  console.log('=========== Restaurant Details Page ===========');
  console.log('Received ID parameter:', id);
  console.log('ID parameter type:', typeof id);
  
  // Try to find the restaurant
  const foundRestaurant = restaurants.find(r => r.id === id);
  
  if (foundRestaurant) {
    console.log('Found restaurant:', foundRestaurant.name);
    console.log('Restaurant ID:', foundRestaurant.id);
    console.log('Restaurant coordinates:', foundRestaurant.latitude, foundRestaurant.longitude);
  } else {
    console.warn('⚠️ Could not find restaurant with ID', id);
    
    // Check if there's a string/number type conversion issue
    const stringMatch = restaurants.find(r => r.id.toString() === id.toString());
    if (stringMatch) {
      console.log('Found restaurant using string comparison:', stringMatch.name);
      console.log('Restaurant ID type:', typeof stringMatch.id);
    }
    
    // Output all restaurant IDs for comparison
    console.log('All restaurant IDs:');
    restaurants.forEach(r => {
      console.log(`- ${r.id} (${typeof r.id}): ${r.name}`);
      });
    }
    console.log('================================');
  }, [id]);

  // Fetch data from Firestore again, refresh state
  useEffect(() => {
    const fetchFirestoreData = async () => {
      if (!id) return;
      
      try {
        setLoading(true);
        console.log('Fetching restaurant data from Firestore, ID:', id);
        
        const restaurantRef = doc(db, 'restaurants', id.toString());
        const restaurantSnap = await getDoc(restaurantRef);
        
        if (restaurantSnap.exists()) {
          const data = restaurantSnap.data();
          console.log('Data from Firestore:', data);
          setFirestoreData(data);
          
          //  Update restaurant state using Firestore data
          // To ensure UI uses the latest data, merge local data and Firestore data
          const localRestaurant = restaurants.find(r => r.id === id);
          if (localRestaurant) {
            // Merge local data (such as images) and Firestore data
            setRestaurant({
              ...localRestaurant,
              name: data.name || localRestaurant.name,
              rating: data.rating || localRestaurant.rating,
              ratingCount: data.ratingCount || localRestaurant.ratingCount,
              dogFriendlyLevel: data.dogFriendlyLevel || localRestaurant.dogFriendlyLevel,
              dogFriendlyCount: data.dogFriendlyCount || localRestaurant.dogFriendlyCount,
            });
          }
          
          // Update rating states
          setGeneralRating(prev => ({
            ...prev,
            rating: data.rating || 0,
            count: data.ratingCount || 0
          }));
          
          setDogFriendlyRating(prev => ({
            ...prev,
            rating: data.dogFriendlyLevel || 0,
            count: data.dogFriendlyCount || 0
          }));
        } else {
          console.log('No data for this restaurant in Firestore, using local data');
        }
      } catch (error) {
        console.error('Error fetching data from Firestore:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchFirestoreData();
  }, [id]);

  // In RestaurantDetails.tsx - Check and update user rating status
  useEffect(() => {
    const checkRatingStatus = async () => {
      if (!currentUser || !id) return;
      
      try {
        console.log('Checking if user has rated, User:', currentUser.uid, 'Restaurant:', id);
        
        // Check general rating status
        const hasRatedGeneral = await checkUserRated(id.toString(), false);
        console.log('User has submitted general rating:', hasRatedGeneral);
        
        const generalUserRating = await getUserRating(id.toString(), false);
        console.log('User general rating:', generalUserRating);
        
        setGeneralRating(prev => ({
          ...prev,
          userRated: hasRatedGeneral,
          userRating: generalUserRating || 0
        }));
        
        // Check dog-friendly rating status
        const hasRatedDogFriendly = await checkUserRated(id.toString(), true);
        console.log('User has submitted dog friendly rating:', hasRatedDogFriendly);
        
        const dogFriendlyUserRating = await getUserRating(id.toString(), true);
        console.log('User dog friendly rating:', dogFriendlyUserRating);
        
        setDogFriendlyRating(prev => ({
          ...prev,
          userRated: hasRatedDogFriendly,
          userRating: dogFriendlyUserRating || 0
        }));
      } catch (error) {
        console.error('Error checking user rating status:', error);
      }
    };
    
    checkRatingStatus();
  }, [currentUser, id]);


  if (!restaurant) {
    console.warn(`Restaurant with ID ${id} not found in details page!`);
    return (
      <View style={[styles.container, styles.centerContent]}>
        <Text>Restaurant not found</Text>
        <Text>Requested ID: {id}</Text>
        <Pressable 
          style={styles.backButton} 
          onPress={() => router.back()}
        >
          <Text style={styles.backButtonText}>Back</Text>
        </Pressable>
      </View>
    );
  }

  // Handle general rating
const handleRateRestaurant = async (rating: number) => {
  checkAuthAndProceed(async () => {
    try {
      console.log('Submitting general rating:', rating, 'Restaurant ID:', id);
      setIsSubmitting(true);
      await updateRestaurantRating(id.toString(), rating, false);
      
      // Update local state
      setGeneralRating(prev => {
        const newCount = prev.count + 1;
        const newRating = ((prev.rating * prev.count) + rating) / newCount;
        return {
          rating: newRating,
          count: newCount,
          userRated: true,
          userRating: rating
        };
      });
      
      Alert.alert("Rating Successful", "Thank you for your rating!");
    } catch (error) {
      console.error('Error submitting rating:', error);
      Alert.alert("Rating Failed", "There was an error submitting your rating. Please try again later.");
    } finally {
      setIsSubmitting(false);
    }
  });
};

  // Handle dog-friendly rating
const handleRateDogFriendly = async (rating: number) => {
  checkAuthAndProceed(async () => {
    try {
      console.log('Submitting dog friendly rating:', rating, 'Restaurant ID:', id);
      setIsSubmitting(true);
      await updateRestaurantRating(id.toString(), rating, true);
      
      // Update local state
      setDogFriendlyRating(prev => {
        const newCount = prev.count + 1;
        const newRating = ((prev.rating * prev.count) + rating) / newCount;
        return {
          rating: newRating,
          count: newCount,
          userRated: true,
          userRating: rating
        };
      });
        
        Alert.alert("Rating Successful", "Thank you for your dog-friendly rating!");
      } catch (error) {
        console.error('Error submitting dog-friendly rating:', error);
        Alert.alert("Rating Failed", "There was an error submitting your dog-friendly rating. Please try again later.");
      } finally {
        setIsSubmitting(false);
      }
    });
  };

  // Handle phone call
  const handleCall = () => {
    Linking.openURL(`tel:${restaurant.phone}`);
  };

  // Handle email
  const handleEmail = () => {
    Linking.openURL(`mailto:${restaurant.email}`);
  };

  return (
    <ScrollView style={styles.container}>
      {/* Floating buttons at the top */}
      <View style={styles.floatingButtons}>
        <Pressable 
          style={styles.backButton} 
          onPress={() => router.back()}
        >
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </Pressable>

        <Pressable 
          style={styles.topFavoriteButton}
          onPress={() => {
            if (restaurant) {
              if (isFavorite(restaurant.id)) {
                removeFavorite(restaurant.id);
              } else {
                addFavorite(restaurant);
              }
            }
          }}
        >
          <Ionicons 
            name={isFavorite(restaurant.id) ? "heart" : "heart-outline"} 
            size={28} 
            color={isFavorite(restaurant.id) ? "#FF3B30" : "#fff"} 
          />
        </Pressable>
      </View>

      {/* Image carousel */}
      <ScrollView 
        horizontal 
        pagingEnabled 
        showsHorizontalScrollIndicator={false}
        style={styles.imageContainer}
      >
        {restaurant.images.map((image, index) => (
          <Image
            key={index}
            source={image}
            style={styles.image}
          />
        ))}
      </ScrollView>

      {/* Restaurant basic information */}
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Text style={styles.name}>{restaurant.name}</Text>
          <Pressable 
            style={styles.headerFavoriteButton}
            onPress={() => {
              if (restaurant) {
                if (isFavorite(restaurant.id)) {
                  removeFavorite(restaurant.id);
                } else {
                  addFavorite(restaurant);
                }
              }
            }}
          >
            <Ionicons 
              name={isFavorite(restaurant.id) ? "heart" : "heart-outline"} 
              size={24} 
              color={isFavorite(restaurant.id) ? "#FF3B30" : "#000"} 
            />
          </Pressable>
        </View>
        
        {/* Loading state */}
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="small" color="#007AFF" />
            <Text style={styles.loadingText}>Loading restaurant information...</Text>
          </View>
        ) : (
          <>
            {/* Rating system */}
            {/* Force component recreation with key property */}
            <View style={styles.ratingsContainer}>
              {/*  Critical: Use ID to ensure complete component reset */}
              <RatingSystem
                key={`general-${id}`}
                initialRating={generalRating.rating}
                currentRating={generalRating.rating}
                ratingCount={generalRating.count}
                title="Restaurant Rating"
                onRatingChange={handleRateRestaurant}
                userRating={generalRating.userRated ? generalRating.userRating : null}
                isLoading={isSubmitting}
                isLoggedIn={!!currentUser}
              />
              
              {/* Dog-friendly rating - add restaurant ID as key */}
              <RatingSystem
                key={`dogfriendly-${id}`}
                initialRating={dogFriendlyRating.rating}
                currentRating={dogFriendlyRating.rating}
                ratingCount={dogFriendlyRating.count}
                title="Dog-Friendly Rating"
                onRatingChange={handleRateDogFriendly}
                userRating={dogFriendlyRating.userRated ? dogFriendlyRating.userRating : null}
                isLoading={isSubmitting}
                isLoggedIn={!!currentUser}
              />
            </View>
            
            <Text style={styles.address}>{restaurant.address}</Text>
          </>
        )}
      </View>

      {/* Contact information */}
      <View style={styles.contactContainer}>
        <Pressable style={styles.contactButton} onPress={handleCall}>
          <Ionicons name="call" size={20} color="#007AFF" />
          <Text style={styles.contactText}>{restaurant.phone}</Text>
        </Pressable>
        <Pressable style={styles.contactButton} onPress={handleEmail}>
          <Ionicons name="mail" size={20} color="#007AFF" />
          <Text style={styles.contactText}>{restaurant.email}</Text>
        </Pressable>
      </View>

      {/* Opening hours */}
      <View style={styles.sectionContainer}>
        <Text style={styles.sectionTitle}>Opening Hours</Text>
        {Object.entries(restaurant.openingHours).map(([day, hours]) => (
          <View key={day} style={styles.timeRow}>
            <Text style={styles.day}>{day}</Text>
            <Text style={styles.hours}>{hours}</Text>
          </View>
        ))}
      </View>

      {/* Features */}
      <View style={styles.sectionContainer}>
        <Text style={styles.sectionTitle}>Features</Text>
        {restaurant.features.map((feature, index) => (
          <View key={index} style={styles.featureItem}>
            <Ionicons name="checkmark-circle" size={20} color="#4CAF50" />
            <Text style={styles.featureText}>{feature}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  centerContent: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  backButtonText: {
    color: '#007AFF',
    fontSize: 16,
    marginTop: 10,
  },
  floatingButtons: {
    position: 'absolute',
    top: 20,
    left: 20,
    right: 20,
    zIndex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  backButton: {
    padding: 10,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 20,
  },
  topFavoriteButton: {
    padding: 10,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 20,
  },
  imageContainer: {
    height: 300,
  },
  image: {
    width: Dimensions.get('window').width,
    height: 300,
    resizeMode: 'cover',
  },
  header: {
    padding: 20,
    backgroundColor: '#fff',
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  name: {
    fontSize: 24,
    fontWeight: 'bold',
    flex: 1,
    marginRight: 10,
  },
  headerFavoriteButton: {
    padding: 8,
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 10,
  },
  loadingText: {
    marginLeft: 10,
    color: '#666',
  },
  ratingsContainer: {
    marginVertical: 10,
  },
  address: {
    fontSize: 14,
    color: '#666',
    marginTop: 10,
  },
  contactContainer: {
    padding: 20,
    flexDirection: 'row',
    justifyContent: 'space-around',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  contactButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
  },
  contactText: {
    marginLeft: 8,
    color: '#007AFF',
  },
  sectionContainer: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  timeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  day: {
    fontWeight: '500',
  },
  hours: {
    color: '#666',
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  featureText: {
    marginLeft: 10,
    fontSize: 16,
  },
});