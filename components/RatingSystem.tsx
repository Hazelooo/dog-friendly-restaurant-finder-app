// components/RatingSystem.tsx
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface RatingSystemProps {
  initialRating: number;
  currentRating: number;
  ratingCount: number;
  title: string;
  onRatingChange: (rating: number) => void;
  userRating?: number | null; // User's previous rating, used for display
  isLoading?: boolean; // Loading state when submitting rating
  isLoggedIn?: boolean; // Whether the user is logged in
}

const RatingSystem = ({ 
  initialRating,
  currentRating,
  ratingCount,
  title,
  onRatingChange,
  userRating = null,
  isLoading = false,
  isLoggedIn = true // Default to logged in
}: RatingSystemProps) => {
  const [selectedRating, setSelectedRating] = useState(0);
  const [hasRated, setHasRated] = useState(false);
  
  // In RatingSystem.tsx - Update component state based on rating status
  useEffect(() => {
    console.log(`RatingSystem: userRating changed to ${userRating} for ${title}`);
    if (userRating) {
      setSelectedRating(userRating);
      setHasRated(true); // Mark user as having rated
    } else {
      // If userRating is null, reset the state
      setSelectedRating(0);
      setHasRated(false);
    }
  }, [userRating, title]);

  const handleRating = (rating: number) => {
    // If loading or already rated, don't allow rating again
    if (isLoading || hasRated) return;
    
    setSelectedRating(rating);
    setHasRated(true);
    onRatingChange(rating);
  };

  // Render rating stars
  const renderStars = (rating: number, interactive: boolean) => {
    const stars = [];
    
    // Handle decimal ratings, e.g. 4.5 stars
    const fullStars = Math.floor(rating);
    const halfStar = rating % 1 >= 0.5;
    
    for (let i = 1; i <= 5; i++) {
      let starName: "star" | "star-outline" | "star-half" = "star-outline";
      
      if (i <= fullStars) {
        starName = "star";
      } else if (i === fullStars + 1 && halfStar) {
        starName = "star-half";
      }
      
      stars.push(
        // Disable star interaction for users who have already rated
        <TouchableOpacity
          key={i}
          onPress={() => interactive && handleRating(i)}
          // Disable interaction for users who have rated
          disabled={!interactive || hasRated || isLoading} 
          style={{ padding: 2 }}
        >
          <Ionicons 
            name={starName}
            size={interactive ? 28 : 20}
            color={interactive ? (hasRated ? '#FF6B6B' : '#666') : '#FFD700'}
          />
        </TouchableOpacity>
      );
    }
    return stars;
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      
      <View style={styles.ratingInfo}>
        <View style={styles.stars}>
          {renderStars(currentRating, false)}
        </View>
        <Text style={styles.count}>({ratingCount} {ratingCount === 1 ? 'review' : 'reviews'})</Text>
      </View>
      
      {/* Only display rating actions when user is logged in */}
      {isLoggedIn ? (
        !hasRated ? (
          <View>
            <Text style={styles.rateText}>Rate this:</Text>
            <View style={styles.ratingStars}>
              {renderStars(selectedRating, true)}
            </View>
          </View>
        ) : (
          <View style={styles.feedbackContainer}>
            {isLoading ? (
              <ActivityIndicator size="small" color="#FF6B6B" />
            ) : (
              <>
                <Text style={styles.thankYou}>Thank you for your rating!</Text>
                <Text style={styles.yourRating}>
                  Your rating: {selectedRating.toFixed(1)}
                </Text>
              </>
            )}
          </View>
        )
      ) : null /* Don't show rating component for users who are not logged in */}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  ratingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  stars: {
    flexDirection: 'row',
  },
  count: {
    marginLeft: 5,
    color: '#666',
  },
  rateText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  ratingStars: {
    flexDirection: 'row',
  },
  feedbackContainer: {
    marginTop: 10,
  },
  thankYou: {
    color: '#4CAF50',
    marginBottom: 5,
  },
  yourRating: {
    color: '#666',
    fontSize: 14,
  }
});

export default RatingSystem;