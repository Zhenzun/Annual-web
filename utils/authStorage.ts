import AsyncStorage from '@react-native-async-storage/async-storage';

interface UserData {
  token: string;
  user: {
    id: number;
    name: string;
    email: string;
    role: 'admin' | 'employee';
    position?: string;
  };
}

export const authStorage = {
  // Save user data to storage
  setUserData: async (userData: UserData) => {
    try {
      await AsyncStorage.setItem('userData', JSON.stringify(userData));
    } catch (error) {
      console.log('Error saving user data:', error);
    }
  },

  // Get user data from storage
  getUserData: async (): Promise<UserData | null> => {
    try {
      const userData = await AsyncStorage.getItem('userData');
      return userData ? JSON.parse(userData) : null;
    } catch (error) {
      console.log('Error getting user data:', error);
      return null;
    }
  },

  // Remove user data (logout)
  clearUserData: async () => {
    try {
      await AsyncStorage.removeItem('userData');
    } catch (error) {
      console.log('Error clearing user data:', error);
    }
  },

  // Check if user is authenticated
  isAuthenticated: async (): Promise<boolean> => {
    const userData = await authStorage.getUserData();
    return !!(userData && userData.token);
  },
};