import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
  Image,
  Dimensions
} from 'react-native';
import { router } from 'expo-router';
import { useFavorites } from '../../utils/FavoritesContext';
import { useAuth } from '../../utils/AuthContext';
import { Ionicons } from '@expo/vector-icons';
import { Restaurant } from '../../utils/data';

export default function Favorites() {
  const { favorites, removeFavorite } = useFavorites();
  const { currentUser } = useAuth();
  const isLoggedIn = !!currentUser;

  // Format the rating, keep two decimal places
const formatRating = (rating: number): string => {
  return Number(rating).toFixed(2);
};

  const renderRestaurantCard = ({ item: restaurant }: { item: Restaurant }) => (
    <Pressable
      style={styles.card}
      onPress={() => router.push({
        pathname: "/(tabs)/restaurant-details",
        params: { id: restaurant.id }
      })}
    >
      <Image
        source={restaurant.images[0]}
        style={styles.cardImage}
      />
      <View style={styles.cardContent}>
        <View style={styles.cardHeader}>
          <View style={styles.cardTitleContainer}>
            <Text style={styles.cardTitle}>{restaurant.name}</Text>
            <Text style={styles.cardRating}>
              {formatRating(restaurant.rating)}⭐ {'🐾'.repeat(restaurant.dogFriendlyLevel)}
            </Text>
          </View>
          <Pressable
            style={styles.removeButton}
            onPress={() => removeFavorite(restaurant.id)}
          >
            <Ionicons name="heart" size={24} color="#FF3B30" />
          </Pressable>
        </View>
        <Text style={styles.cardAddress}>{restaurant.address}</Text>
      </View>
    </Pressable>
  );

  // Display login prompt when user is not logged in
  if (!isLoggedIn) {
    return (
      <View style={styles.container}>
        <View style={styles.emptyState}>
          <Ionicons name="person-outline" size={64} color="#999" />
          <Text style={styles.emptyTitle}>Please sign in</Text>
          <Text style={styles.emptySubtitle}>
            Sign in to view and save your favorite dog-friendly restaurants
          </Text>
          <Pressable 
            style={styles.loginButton}
            onPress={() => router.push('/(tabs)/profile')}
          >
            <Text style={styles.loginButtonText}>Sign In</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  // User is logged in but has no favorites
  if (favorites.length === 0) {
    return (
      <View style={styles.container}>
        <View style={styles.emptyState}>
          <Ionicons name="heart-outline" size={64} color="#999" />
          <Text style={styles.emptyTitle}>No saved restaurants yet</Text>
          <Text style={styles.emptySubtitle}>
            Your favorite dog-friendly restaurants will appear here
          </Text>
        </View>
      </View>
    );
  }

  // User is logged in and has favorites
  return (
    <View style={styles.container}>
      <FlatList
        data={favorites}
        renderItem={renderRestaurantCard}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  list: {
    padding: 16,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    overflow: 'hidden',
  },
  cardImage: {
    width: '100%',
    height: 200,
    resizeMode: 'cover',
  },
  cardContent: {
    padding: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  cardTitleContainer: {
    flex: 1,
    marginRight: 16,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  cardRating: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  cardAddress: {
    fontSize: 14,
    color: '#666',
  },
  removeButton: {
    padding: 4,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 16,
    color: '#333',
  },
  emptySubtitle: {
    fontSize: 16,
    color: '#666',
    marginTop: 8,
    textAlign: 'center',
    marginBottom: 24,
  },
  loginButton: {
    backgroundColor: '#FF6B6B',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 25,
  },
  loginButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});