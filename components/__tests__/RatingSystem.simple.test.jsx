// components/__tests__/RatingSystem.simple.test.jsx
import React from 'react';
import { render } from '@testing-library/react-native';
import RatingSystem from '../RatingSystem';

// Simple mock of Ionicons component to avoid dependency errors
jest.mock('@expo/vector-icons', () => ({
  Ionicons: ({ name, size, color }) => `Icon: ${name} (${size}, ${color})`,
}));

describe('RatingSystem Component', () => {
  // Basic rendering test
  test('renders correctly with initial props', () => {
    const { getByText } = render(
      <RatingSystem
        initialRating={4}
        currentRating={4}
        ratingCount={10}
        title="Test Restaurant Rating"
        onRatingChange={() => {}}
      />
    );
    
    // Verify title renders correctly
    const titleElement = getByText('Test Restaurant Rating');
    expect(titleElement).toBeTruthy();
    
    // Verify rating count renders correctly
    const countElement = getByText('(10 reviews)');
    expect(countElement).toBeTruthy();
  });

  // Singular review text test
  test('shows singular "review" when ratingCount is 1', () => {
    const { getByText } = render(
      <RatingSystem
        initialRating={4}
        currentRating={4}
        ratingCount={1}
        title="Single Review Test"
        onRatingChange={() => {}}
      />
    );
    
    const countElement = getByText('(1 review)');
    expect(countElement).toBeTruthy();
  });

  // Not logged in state test
  test('hides rating UI when user is not logged in', () => {
    const { queryByText } = render(
      <RatingSystem
        initialRating={4}
        currentRating={4}
        ratingCount={10}
        title="Login Status Test"
        onRatingChange={() => {}}
        isLoggedIn={false}
      />
    );
    
    // Verify "Rate this:" text doesn't exist
    const rateTextElement = queryByText('Rate this:');
    expect(rateTextElement).toBeNull();
  });
  
  // Already rated state test
  test('shows thank you message after rating', () => {
    const { getByText } = render(
      <RatingSystem
        initialRating={4}
        currentRating={4}
        ratingCount={10}
        title="Rated Status Test"
        onRatingChange={() => {}}
        userRating={5}
      />
    );
    
    // Verify thank you message is displayed
    const thankYouElement = getByText('Thank you for your rating!');
    expect(thankYouElement).toBeTruthy();
    
    // Verify user rating is displayed
    const ratingElement = getByText('Your rating: 5.0');
    expect(ratingElement).toBeTruthy();
  });
});