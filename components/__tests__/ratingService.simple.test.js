// services/__tests__/ratingService.simple.test.js
import {
    updateRestaurantRating,
    getUserRating
} from '../ratingService';

// Simple mock of Firebase module to avoid actual API calls
jest.mock('firebase/firestore', () => ({
    doc: jest.fn(() => 'mocked-doc-ref'),
    getDoc: jest.fn(() => ({
        exists: () => true,
        data: () => ({
            rating: 4.0,
            ratingCount: 10,
            dogFriendlyLevel: 3.5,
            dogFriendlyCount: 5
        })
    })),
    updateDoc: jest.fn(() => Promise.resolve()),
    collection: jest.fn(() => 'mocked-collection-ref'),
    query: jest.fn(() => 'mocked-query-ref'),
    where: jest.fn(() => 'mocked-where-condition'),
    getDocs: jest.fn(() => ({
        empty: false,
        docs: [{ data: () => ({ rating: 4.5 }) }]
    })),
    serverTimestamp: jest.fn(() => 'mocked-timestamp')
}));

// Mock Firebase Auth
jest.mock('../utils/firebaseConfig', () => ({
    db: {},
    auth: {
        currentUser: { uid: 'test-user-id' }
    }
}));

describe('RatingService Functions', () => {
    // Reset all mocks
    beforeEach(() => {
        jest.clearAllMocks();
    });

    test('updates restaurant rating successfully', async () => {
        const result = await updateRestaurantRating('test-restaurant-id', 5);
        
        // Verify function returned successfully
        expect(result).toBe(true);
        
        // Verify Firebase update was called
        const { updateDoc } = require('firebase/firestore');
        expect(updateDoc).toHaveBeenCalled();
    });

    test('gets user rating when user has rated', async () => {
        const rating = await getUserRating('test-restaurant-id');
        
        // Verify correct rating value is returned
        expect(rating).toBe(4.5);
        
        // Verify Firebase query was called
        const { getDocs } = require('firebase/firestore');
        expect(getDocs).toHaveBeenCalled();
    });

    test('updates dog-friendly rating successfully', async () => {
        const result = await updateRestaurantRating('test-restaurant-id', 5, true);
        
        // Verify function returned successfully
        expect(result).toBe(true);
        
        // Verify Firebase update was called
        const { updateDoc } = require('firebase/firestore');
        expect(updateDoc).toHaveBeenCalled();
    });
});