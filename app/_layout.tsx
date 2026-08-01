import { Stack } from 'expo-router';
import { FavoritesProvider } from '../utils/FavoritesContext';
import { AuthProvider } from '../utils/AuthContext';

export default function Layout() {
  return (
    <AuthProvider>
      <FavoritesProvider>
        <Stack screenOptions={{ headerShown: false }} />
      </FavoritesProvider>
    </AuthProvider>
  );
}