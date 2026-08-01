import React, { useEffect, useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  Dimensions, 
  TextInput, 
  TouchableOpacity,
  Keyboard,
  TouchableWithoutFeedback,
  FlatList,
  Image,
  TextStyle,
  ScrollView
} from 'react-native';
import MapView, { Marker, Callout } from 'react-native-maps';
import * as Location from 'expo-location';
import { restaurants, Restaurant } from '../../utils/data';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';

interface HighlightTextProps {
  text: string;
  highlight: string;
  style: TextStyle | TextStyle[];
}

const HighlightText = ({ text, highlight, style }: HighlightTextProps) => {
  if (!highlight.trim()) {
    return <Text style={style}>{text}</Text>;
  }
  
  // Case-insensitive regular expressions
  const regex = new RegExp(`(${highlight.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&')})`, 'gi');
  const parts = text.split(regex);
  
  return (
    <Text style={style}>
      {parts.map((part, i) => {
        return regex.test(part) ? (
          <Text key={i} style={[style, { fontWeight: 'bold', color: '#FF6B6B' }]}>
            {part}
          </Text>
        ) : (
          <Text key={i} style={style}>
            {part}
          </Text>
        );
      })}
    </Text>
  );
};

export default function Search() {
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [selectedRestaurant, setSelectedRestaurant] = useState<Restaurant | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredRestaurants, setFilteredRestaurants] = useState(restaurants);
  const [showList, setShowList] = useState(false);
  const [matchedFeatures, setMatchedFeatures] = useState<{[key: string]: string[]}>({});
  const [suggestions, setSuggestions] = useState<string[]>([]);

// Collect all possible search suggestions
const getAllSuggestions = () => {
  // Use Set to avoid duplicates
  const allSuggestions = new Set<string>();
  
  // Add restaurant names
  restaurants.forEach(restaurant => {
    // Split restaurant name into words
    const nameParts = restaurant.name.toLowerCase().split(' ');
    nameParts.forEach(part => {
      if (part.length > 2) { // Only add meaningful words
        allSuggestions.add(part);
      }
    });
    
    // Add features
    restaurant.features.forEach(feature => {
      allSuggestions.add(feature.toLowerCase());
      
      // Split features into words
      const featureParts = feature.toLowerCase().split(' ');
      featureParts.forEach(part => {
        if (part.length > 2) { // Only add meaningful words
          allSuggestions.add(part);
        }
      });
    });
    
    // Add address keywords
    const addressParts = restaurant.address.toLowerCase().split(' ');
    addressParts.forEach(part => {
      if (part.length > 3) { 
        allSuggestions.add(part);
      }
    });
  });
    
    return Array.from(allSuggestions);
  };

  const allPossibleSuggestions = getAllSuggestions();

  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        console.log('Permission to access location was denied');
        return;
      }

      let currentLocation = await Location.getCurrentPositionAsync({});
      setLocation(currentLocation);
    })();
  }, []);

  useEffect(() => {
    if (!searchQuery.trim()) {
      setFilteredRestaurants(restaurants);
      setMatchedFeatures({});
      setShowList(false);
      setSuggestions([]);
      return;
    }
  
    const searchLower = searchQuery.toLowerCase();
    
// Update search suggestions - only match words that start with the search term
const filteredSuggestions = allPossibleSuggestions
  .filter(suggestion => suggestion.startsWith(searchLower))
  .slice(0, 5); // Limit suggestion count to 5
    
setSuggestions(filteredSuggestions);
    
// Record matched features for each restaurant
const matched: {[key: string]: string[]} = {};
    
const filtered = restaurants.filter(restaurant => {
  // Check if name or address matches
  const nameMatch = restaurant.name.toLowerCase().includes(searchLower);
  const addressMatch = restaurant.address.toLowerCase().includes(searchLower);
  
  // Check if features match
  const matchingFeatures = restaurant.features.filter(feature => 
    feature.toLowerCase().includes(searchLower)
  );
  
  // If there are matching features, record them
  if (matchingFeatures.length > 0) {
    matched[restaurant.id] = matchingFeatures;
  }
  
  // If any item matches, return this restaurant
  return nameMatch || addressMatch || matchingFeatures.length > 0;
});
    
setFilteredRestaurants(filtered);
setMatchedFeatures(matched);
setShowList(searchQuery.length > 0);
}, [searchQuery]);

// Select search suggestion
const selectSuggestion = (suggestion: string) => {
  setSearchQuery(suggestion);
  setSuggestions([]);
  Keyboard.dismiss();
};

// Click restaurant card to jump to details page
const handleRestaurantPress = (restaurant: Restaurant) => {
  // Add debug log
  console.log(`Clicked restaurant card - ID: ${restaurant.id}, Name: ${restaurant.name}`);
  console.log(`Navigation parameters: { id: ${restaurant.id} }`);
  
  router.push({
    pathname: "/(tabs)/restaurant-details",
    params: { id: restaurant.id, _refresh: Date.now() } // Add timestamp to force refresh
  });
};

  // Render restaurant card
  const renderRestaurantItem = ({ item }: { item: Restaurant }) => {
    const hasMatchedFeatures = matchedFeatures[item.id] && matchedFeatures[item.id].length > 0;
    
    return (
      <TouchableOpacity 
        style={styles.restaurantCard}
        onPress={() => handleRestaurantPress(item)}
      >
        <Image source={item.images[0]} style={styles.cardImage} />
        <View style={styles.cardContent}>
          <HighlightText 
            text={item.name} 
            highlight={searchQuery} 
            style={styles.cardTitle} 
          />
          <Text style={styles.cardRating}>
            Rating: {item.rating}⭐ • Dog-Friendly: {'🐾'.repeat(item.dogFriendlyLevel)}
          </Text>
          <HighlightText 
            text={item.address} 
            highlight={searchQuery} 
            style={styles.cardAddress} 
          />
          
          {hasMatchedFeatures && (
            <View style={styles.featuresContainer}>
              {matchedFeatures[item.id].map((feature, index) => (
                <View key={index} style={styles.featureTag}>
                  <HighlightText 
                    text={feature} 
                    highlight={searchQuery} 
                    style={styles.featureText} 
                  />
                </View>
              ))}
            </View>
          )}
          
          {/* Display all features */}
          {!hasMatchedFeatures && item.features.length > 0 && (
            <View style={styles.featuresContainer}>
              {item.features.slice(0, 2).map((feature, index) => (
                <View key={index} style={styles.featureTag}>
                  <Text style={styles.featureText}>{feature}</Text>
                </View>
              ))}
              {item.features.length > 2 && (
                <View style={styles.featureTag}>
                  <Text style={styles.featureText}>+{item.features.length - 2} more</Text>
                </View>
              )}
            </View>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Ionicons name="search" size={20} color="#666" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search restaurants or features..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            returnKeyType="search"
            onSubmitEditing={Keyboard.dismiss}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity 
              onPress={() => {
                setSearchQuery('');
                Keyboard.dismiss();
              }}
            >
              <Ionicons name="close-circle" size={20} color="#666" />
            </TouchableOpacity>
          )}
        </View>
        
        {/* Search suggestions */}
        {suggestions.length > 0 && (
          <View style={styles.suggestionsContainer}>
            {suggestions.map((suggestion, index) => (
              <TouchableOpacity 
                key={index} 
                style={styles.suggestionItem}
                onPress={() => selectSuggestion(suggestion)}
              >
                <Ionicons name="search-outline" size={16} color="#666" style={styles.suggestionIcon} />
                <HighlightText 
                  text={suggestion} 
                  highlight={searchQuery} 
                  style={styles.suggestionText} 
                />
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>

      <MapView 
        style={styles.map}
        initialRegion={{
          latitude: location?.coords.latitude || 53.4084,
          longitude: location?.coords.longitude || -2.9916,
          latitudeDelta: 0.0922,
          longitudeDelta: 0.0421,
        }}
        showsUserLocation={true}
      >
        {filteredRestaurants.map((restaurant) => (
          <Marker
            key={restaurant.id}
            coordinate={{
              latitude: restaurant.latitude,
              longitude: restaurant.longitude
            }}
            onPress={() => {
              // Add debug log, show which restaurant is selected
console.log(`Marker clicked - ID: ${restaurant.id}, Name: ${restaurant.name}`);
console.log(`Restaurant coordinates: Latitude=${restaurant.latitude}, Longitude=${restaurant.longitude}`);
setSelectedRestaurant(restaurant);
}}
>
<Ionicons name="restaurant" size={24} color="#FF6B6B" />
<Callout onPress={() => {
  // Add debug log, show which restaurant details page to navigate to
  console.log(`Clicked restaurant info window - ID: ${restaurant.id}, Name: ${restaurant.name}`);
  console.log(`Navigation parameters: { id: ${restaurant.id} }`);
  
  router.push({
    pathname: "/(tabs)/restaurant-details",
    params: { id: restaurant.id }
  });
}}>
              <View style={styles.callout}>
                <Text style={styles.calloutTitle}>{restaurant.name}</Text>
                <Text>Rating: {restaurant.rating}⭐</Text>
                <Text>Dog-Friendly Level: {'🐾'.repeat(restaurant.dogFriendlyLevel)}</Text>
                <Text style={styles.address}>{restaurant.address}</Text>
              </View>
            </Callout>
          </Marker>
        ))}
      </MapView>
      
      {/* Search results list */}
      {showList && (
        <View style={styles.listContainer}>
          <View style={styles.listHeader}>
            <Text style={styles.listTitle}>
              Found {filteredRestaurants.length} result{filteredRestaurants.length !== 1 ? 's' : ''}
            </Text>
            <TouchableOpacity onPress={() => setShowList(false)}>
              <Ionicons name="chevron-down" size={24} color="#666" />
            </TouchableOpacity>
          </View>
          <FlatList
            data={filteredRestaurants}
            renderItem={renderRestaurantItem}
            keyExtractor={item => item.id}
            style={styles.list}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 20 }}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  searchContainer: {
    position: 'absolute',
    top: 20,
    left: 20,
    right: 20,
    zIndex: 10,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 25,
    paddingHorizontal: 15,
    height: 50,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    height: '100%',
    fontSize: 16,
  },
  suggestionsContainer: {
    backgroundColor: 'white',
    borderBottomLeftRadius: 15,
    borderBottomRightRadius: 15,
    marginTop: 2,
    maxHeight: 200,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
    zIndex: 10,
  },
  suggestionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  suggestionIcon: {
    marginRight: 10,
  },
  suggestionText: {
    fontSize: 16,
    color: '#333',
  },
  map: {
    width: Dimensions.get('window').width,
    height: Dimensions.get('window').height,
  },
  callout: {
    width: 200,
    padding: 10,
  },
  calloutTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  address: {
    fontSize: 12,
    color: '#666',
    marginTop: 5,
  },
  listContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'white',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    height: Dimensions.get('window').height * 0.6, // Takes up 60% of screen height
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: -3,
    },
    shadowOpacity: 0.27,
    shadowRadius: 4.65,
    elevation: 6,
    zIndex: 2,
  },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  listTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  list: {
    paddingHorizontal: 20,
  },
  restaurantCard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 10,
    marginVertical: 10,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.22,
    shadowRadius: 2.22,
    elevation: 3,
    overflow: 'hidden',
  },
  cardImage: {
    width: 100,
    height: 100,
  },
  cardContent: {
    flex: 1,
    padding: 12,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  cardRating: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  cardAddress: {
    fontSize: 12,
    color: '#666',
    marginBottom: 6,
  },
  featuresContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 4,
  },
  featureTag: {
    backgroundColor: '#f0f0f0',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 2,
    marginRight: 6,
    marginBottom: 4,
  },
  featureText: {
    fontSize: 10,
    color: '#666',
  }
});