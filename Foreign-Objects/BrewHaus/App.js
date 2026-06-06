import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import { AuthProvider, useAuth } from './src/hooks/useAuth';
import { colors } from './src/utils/theme';

// Auth screens
import LoginScreen    from './src/screens/auth/LoginScreen';
import RegisterScreen from './src/screens/auth/RegisterScreen';

// Customer screens
import CustomerDashboard from './src/screens/customer/DashboardScreen';
import MenuScreen        from './src/screens/customer/MenuScreen';
import ChatScreen        from './src/screens/customer/ChatScreen';
import OrderDetailScreen from './src/screens/customer/OrderDetailScreen';

// Staff screens
import StaffDashboard from './src/screens/staff/StaffDashboard';

const Stack = createNativeStackNavigator();
const Tab   = createBottomTabNavigator();

const NAV_OPTS = { headerShown: false, contentStyle: { backgroundColor: colors.espresso } };

// ── Customer Tab Navigator ──
function CustomerTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: { backgroundColor: colors.roast, borderTopColor: colors.divider, borderTopWidth: 1, height: 64, paddingBottom: 10 },
        tabBarActiveTintColor: colors.gold,
        tabBarInactiveTintColor: colors.textLight,
        tabBarLabelStyle: { fontSize: 9, letterSpacing: 2, textTransform: 'uppercase', marginTop: 2 },
        tabBarIcon: ({ color }) => {
          const icons = { Dashboard: '⌂', Menu: '☕', Barista: '✦' };
          return <Text style={{ color, fontSize: 18 }}>{icons[route.name]}</Text>;
        },
      })}
    >
      <Tab.Screen name="Dashboard" component={CustomerDashboard} />
      <Tab.Screen name="Menu"      component={MenuScreen} />
      <Tab.Screen name="Barista"   component={ChatScreen} />
    </Tab.Navigator>
  );
}

// ── Customer Stack (tabs + order detail) ──
function CustomerStack() {
  return (
    <Stack.Navigator screenOptions={NAV_OPTS}>
      <Stack.Screen name="CustomerTabs"  component={CustomerTabs} />
      <Stack.Screen name="OrderDetail"   component={OrderDetailScreen} />
    </Stack.Navigator>
  );
}

// ── Staff Stack ──
function StaffStack() {
  return (
    <Stack.Navigator screenOptions={NAV_OPTS}>
      <Stack.Screen name="StaffDashboard" component={StaffDashboard} />
    </Stack.Navigator>
  );
}

// ── Auth Stack ──
function AuthStack() {
  return (
    <Stack.Navigator screenOptions={NAV_OPTS}>
      <Stack.Screen name="Login"    component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
    </Stack.Navigator>
  );
}

// ── Root: gate by session + role ──
function RootNavigator() {
  const { session, profile, loading } = useAuth();

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.espresso, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color={colors.gold} size="large" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      {!session ? (
        <AuthStack />
      ) : profile?.role === 'staff' ? (
        <StaffStack />
      ) : (
        <CustomerStack />
      )}
    </NavigationContainer>
  );
}

// Missing Text import fix for tab icons
import { Text } from 'react-native';

export default function App() {
  return (
    <AuthProvider>
      <RootNavigator />
    </AuthProvider>
  );
}
