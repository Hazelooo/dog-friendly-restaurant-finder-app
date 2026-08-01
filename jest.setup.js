// jest.setup.js

global.console = {
    ...console,
    log: jest.fn(),
    error: jest.fn(),
    warn: jest.fn(),
    info: jest.fn(),
    debug: jest.fn(),
  };
  
  
  jest.mock('react-native/Libraries/Animated/NativeAnimatedHelper', () => ({
    
  }));
  
  
  expect.extend({
    /**
     
     * @param {number} received 
     * @param {number} expected 
     * @param {number} precision 
     */
    toBeCloseTo(received, expected, precision = 2) {
      const pass = Math.abs(received - expected) < Math.pow(10, -precision) / 2;
      if (pass) {
        return {
          message: () => `Expected ${received} not to be close to ${expected} (precision: ${precision} decimal places)`,
          pass: true,
        };
      } else {
        return {
          message: () => `Expected ${received} to be close to ${expected} (precision: ${precision} decimal places)`,
          pass: false,
        };
      }
    },
  });
  
  
  jest.mock('@react-native-async-storage/async-storage', () => ({
    setItem: jest.fn(() => Promise.resolve()),
    getItem: jest.fn(() => Promise.resolve(null)),
    removeItem: jest.fn(() => Promise.resolve()),
    clear: jest.fn(() => Promise.resolve()),
  }));
  
  
  global.waitFor = (ms) => new Promise(resolve => setTimeout(resolve, ms));