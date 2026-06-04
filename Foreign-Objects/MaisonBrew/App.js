import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import HomeScreen        from './src/screens/HomeScreen';
import RecipeDetailScreen from './src/screens/RecipeDetailScreen';
import RecipeFormScreen  from './src/screens/RecipeFormScreen';
import ChatScreen        from './src/screens/ChatScreen';
import { colors }        from './src/utils/theme';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.espresso },
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="Home"         component={HomeScreen} />
        <Stack.Screen name="RecipeDetail" component={RecipeDetailScreen} />
        <Stack.Screen name="RecipeForm"   component={RecipeFormScreen} />
        <Stack.Screen name="Chat"         component={ChatScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
