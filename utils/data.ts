// utils/data.ts
export interface Restaurant {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  initialRating: number; // Initial rating
  rating: number; // Current average rating
  ratingCount: number; // Number of ratings
  initialDogFriendlyLevel: number; // Initial dog-friendly level
  dogFriendlyLevel: number; // Current average dog-friendly level
  dogFriendlyCount: number; // Number of dog-friendly ratings
  address: string;
  features: string[];
  images: number[];
  openingHours: {
    [key: string]: string;
  };
  phone: string;
  email: string;
}

// Helper function to generate random scores (generates a random number between 4.0 and 4.9)
const generateRandomRating = (): number => {
  return parseFloat((4.0 + Math.random() * 0.9).toFixed(1));
};

// Generate random number of reviewers (random integer between 10-50)
const generateRandomRatingCount = (): number => {
  return Math.floor(10 + Math.random() * 41);
};

export const restaurants: Restaurant[] = [
  {
    id: '1',
    name: 'Greek Taverna Bold Street',
    latitude: 53.4024,
    longitude: -2.9805,
    initialRating: generateRandomRating(),
    rating: 0, // Will be set during initialization
    ratingCount: generateRandomRatingCount(), // Randomly generate initial number of ratings
    initialDogFriendlyLevel: generateRandomRating(),
    dogFriendlyLevel: 0, 
    dogFriendlyCount: generateRandomRatingCount(), 
    address: '76 Bold Street, Liverpool',
    features: ['outdoor seating', 'water bowls', 'dog treats'],
    images: [
      require('../assets/restaurants/Greek Taverna-1.jpg'),
      require('../assets/restaurants/Greek Taverna-2.jpg'),
      require('../assets/restaurants/Greek Taverna-3.jpg')
    ],
    openingHours: {
      Monday: '11:00 AM - 10:00 PM',
      Tuesday: '11:00 AM - 10:00 PM',
      Wednesday: '11:00 AM - 10:00 PM',
      Thursday: '11:00 AM - 10:00 PM',
      Friday: '11:00 AM - 11:00 PM',
      Saturday: '11:00 AM - 11:00 PM',
      Sunday: '12:00 PM - 9:00 PM'
    },
    phone: '+44 151 707 3999',
    email: 'info@greektaverna.com'
  },
  {
    id: '2',
    name: 'Maray Bold Street',
    latitude: 53.4084,
    longitude: -2.9916,
    initialRating: generateRandomRating(),
    rating: 0, 
    ratingCount: generateRandomRatingCount(), 
    initialDogFriendlyLevel: generateRandomRating(),
    dogFriendlyLevel: 0, 
    dogFriendlyCount: generateRandomRatingCount(), 
    address: '91 Bold Street, Liverpool',
    features: ['indoor welcome', 'water bowls', 'friendly staff'],
    images: [
      require('../assets/restaurants/Maray-1.jpg'),
      require('../assets/restaurants/Maray-2.jpg'),
      require('../assets/restaurants/Maray-3.jpg')
    ],
    openingHours: {
      Monday: '12:00 PM - 10:00 PM',
      Tuesday: '12:00 PM - 10:00 PM',
      Wednesday: '12:00 PM - 10:00 PM',
      Thursday: '12:00 PM - 10:00 PM',
      Friday: '12:00 PM - 11:00 PM',
      Saturday: '12:00 PM - 11:00 PM',
      Sunday: '12:00 PM - 9:00 PM'
    },
    phone: '+44 151 709 5820',
    email: 'hello@maray.co.uk'
  },
  {
    id: '3',
    name: 'The Florist',
    latitude: 53.4037,
    longitude: -2.9846,
    initialRating: generateRandomRating(),
    rating: 0, 
    ratingCount: generateRandomRatingCount(), 
    initialDogFriendlyLevel: generateRandomRating(),
    dogFriendlyLevel: 0, 
    dogFriendlyCount: generateRandomRatingCount(), 
    address: '24 Hardman Street, Liverpool',
    features: ['outdoor garden', 'water bowls', 'treats available', 'spacious seating'],
    images: [
      require('../assets/restaurants/Florist-1.jpg'),
      require('../assets/restaurants/Florist-2.jpg')
    ],
    openingHours: {
      Monday: '12:00 PM - 11:00 PM',
      Tuesday: '12:00 PM - 11:00 PM',
      Wednesday: '12:00 PM - 11:00 PM',
      Thursday: '12:00 PM - 11:00 PM',
      Friday: '12:00 PM - 1:00 AM',
      Saturday: '12:00 PM - 1:00 AM',
      Sunday: '12:00 PM - 10:00 PM'
    },
    phone: '+44 151 707 3536',
    email: 'liverpoolreservations@theflorist.uk.com'
  },
  {
    id: '4',
    name: 'Baltic Market',
    latitude: 53.3947,
    longitude: -2.9819,
    initialRating: generateRandomRating(),
    rating: 0, 
    ratingCount: generateRandomRatingCount(), 
    initialDogFriendlyLevel: generateRandomRating(),
    dogFriendlyLevel: 0, 
    dogFriendlyCount: generateRandomRatingCount(), 
    address: '107 Stanhope Street, Liverpool',
    features: ['indoor welcome', 'food hall', 'water bowls', 'relaxed atmosphere'],
    images: [
      require('../assets/restaurants/Baltic-1.jpg'),
      require('../assets/restaurants/Baltic-2.jpg')
    ],
    openingHours: {
      Monday: 'Closed',
      Tuesday: 'Closed',
      Wednesday: '5:00 PM - 10:00 PM',
      Thursday: '5:00 PM - 10:00 PM',
      Friday: '12:00 PM - 11:00 PM',
      Saturday: '11:00 AM - 11:00 PM',
      Sunday: '11:00 AM - 8:00 PM'
    },
    phone: '+44 151 708 5105',
    email: 'info@balticmarket.co.uk'
  },
  {
    id: '5',
    name: 'Alma de Cuba',
    latitude: 53.4012,
    longitude: -2.9789,
    initialRating: generateRandomRating(),
    rating: 0, // Will be set during initialization
    ratingCount: generateRandomRatingCount(), 
    initialDogFriendlyLevel: generateRandomRating(),
    dogFriendlyLevel: 0, 
    dogFriendlyCount: generateRandomRatingCount(), 
    address: 'St Peters Church, Seel Street, Liverpool',
    features: ['outdoor patio', 'water bowls', 'treats available', 'historic setting'],
    images: [
      require('../assets/restaurants/Alma-1.jpg'),
      require('../assets/restaurants/Alma-2.jpg')
    ],
    openingHours: {
      Monday: '12:00 PM - 1:00 AM',
      Tuesday: '12:00 PM - 1:00 AM',
      Wednesday: '12:00 PM - 1:00 AM',
      Thursday: '12:00 PM - 1:00 AM',
      Friday: '12:00 PM - 2:00 AM',
      Saturday: '12:00 PM - 2:00 AM',
      Sunday: '12:00 PM - 12:00 AM'
    },
    phone: '+44 151 305 3744',
    email: 'bookings@almadecuba.com'
  },
  {
    id: '6',
    name: 'Leaf on Bold Street',
    latitude: 53.4034,
    longitude: -2.9783,
    initialRating: generateRandomRating(),
    rating: 0, // Will be set during initialization
    ratingCount: generateRandomRatingCount(), // Randomly generate initial number of ratings
    initialDogFriendlyLevel: generateRandomRating(),
    dogFriendlyLevel: 0, // Will be set during initialization
    dogFriendlyCount: generateRandomRatingCount(), // Randomly generate initial number of ratings
    address: '65-67 Bold Street, Liverpool',
    features: ['dog friendly cafe', 'water bowls', 'cozy seating', 'tea specialists'],
    images: [
      require('../assets/restaurants/Leaf-1.jpg'),
      require('../assets/restaurants/Leaf-2.jpg')
    ],
    openingHours: {
      Monday: '9:00 AM - 9:00 PM',
      Tuesday: '9:00 AM - 9:00 PM',
      Wednesday: '9:00 AM - 9:00 PM',
      Thursday: '9:00 AM - 9:00 PM',
      Friday: '9:00 AM - 10:00 PM',
      Saturday: '9:00 AM - 10:00 PM',
      Sunday: '10:00 AM - 8:00 PM'
    },
    phone: '+44 151 707 7747',
    email: 'info@thisisleaf.co.uk'
  },
  {
    id: '7',
    name: 'The Quarter',
    latitude: 53.4032,
    longitude: -2.9831,
    initialRating: generateRandomRating(),
    rating: 0, // Will be set during initialization
    ratingCount: generateRandomRatingCount(), // Randomly generate initial number of ratings
    initialDogFriendlyLevel: generateRandomRating(),
    dogFriendlyLevel: 0, // Will be set during initialization
    dogFriendlyCount: generateRandomRatingCount(), // Randomly generate initial number of ratings
    address: '7 Falkner Street, Liverpool',
    features: ['italian cuisine', 'outdoor terrace', 'water for dogs', 'relaxed atmosphere'],
    images: [
      require('../assets/restaurants/Quarter-1.jpg'),
      require('../assets/restaurants/Quarter-2.jpg')
    ],
    openingHours: {
      Monday: '8:30 AM - 10:30 PM',
      Tuesday: '8:30 AM - 10:30 PM',
      Wednesday: '8:30 AM - 10:30 PM',
      Thursday: '8:30 AM - 10:30 PM',
      Friday: '8:30 AM - 11:00 PM',
      Saturday: '9:00 AM - 11:00 PM',
      Sunday: '9:00 AM - 10:00 PM'
    },
    phone: '+44 151 707 1965',
    email: 'thequarter@tqliverpool.co.uk'
  }
];

// Initialize rating data
restaurants.forEach(restaurant => {
  restaurant.rating = restaurant.initialRating;
  restaurant.dogFriendlyLevel = restaurant.initialDogFriendlyLevel;
});