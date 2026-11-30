import { Ionicons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { ComponentProps } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { useAuth } from '../auth/AuthContext';
import BenefitsScreen from '../screens/BenefitsScreen';
import DirectoryScreen from '../screens/DirectoryScreen';
import HomeScreen from '../screens/HomeScreen';
import TimeOffScreen from '../screens/TimeOffScreen';
import ClaimDetailScreen from '../screens/mysp/ClaimDetailScreen';
import ClaimsScreen from '../screens/mysp/ClaimsScreen';
import CoverageScreen from '../screens/mysp/CoverageScreen';
import DashboardScreen from '../screens/mysp/DashboardScreen';
import FindCareScreen from '../screens/mysp/FindCareScreen';
import IdCardsScreen from '../screens/mysp/IdCardsScreen';
import LoginScreen from '../screens/mysp/LoginScreen';
import PharmacyScreen from '../screens/mysp/PharmacyScreen';
import { hub, mysp } from '../theme';
import type {
  BenefitsStackParamList,
  DirectoryStackParamList,
  HomeStackParamList,
  MyspStackParamList,
  RootTabParamList,
  TimeOffStackParamList,
} from './types';

const Tab = createBottomTabNavigator<RootTabParamList>();
const HomeStack = createNativeStackNavigator<HomeStackParamList>();
const TimeOffStack = createNativeStackNavigator<TimeOffStackParamList>();
const BenefitsStack = createNativeStackNavigator<BenefitsStackParamList>();
const DirectoryStack = createNativeStackNavigator<DirectoryStackParamList>();
const MyspStack = createNativeStackNavigator<MyspStackParamList>();

const hubHeader = {
  headerTintColor: hub.navy,
  headerStyle: { backgroundColor: hub.canvas },
  headerShadowVisible: false,
  headerLargeTitle: false,
};

const myspHeader = {
  headerTintColor: mysp.primary,
  headerTitleStyle: { color: mysp.navy },
  headerStyle: { backgroundColor: mysp.white },
  headerShadowVisible: false,
};

function HubTitle() {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      <View style={{ backgroundColor: hub.navy, borderRadius: 8, paddingHorizontal: 6, paddingVertical: 3 }}>
        <Text style={{ color: '#fff', fontSize: 12, fontWeight: '700' }}>S&P Global</Text>
      </View>
      <Text style={{ color: hub.navy, fontSize: 17, fontWeight: '700' }}>People Hub</Text>
    </View>
  );
}

function HomeStackScreen() {
  return (
    <HomeStack.Navigator screenOptions={hubHeader}>
      <HomeStack.Screen name="HomeMain" component={HomeScreen} options={{ headerTitle: () => <HubTitle /> }} />
    </HomeStack.Navigator>
  );
}

function TimeOffStackScreen() {
  return (
    <TimeOffStack.Navigator screenOptions={hubHeader}>
      <TimeOffStack.Screen name="TimeOffMain" component={TimeOffScreen} options={{ title: 'Time Off' }} />
    </TimeOffStack.Navigator>
  );
}

function BenefitsStackScreen() {
  return (
    <BenefitsStack.Navigator screenOptions={hubHeader}>
      <BenefitsStack.Screen name="BenefitsMain" component={BenefitsScreen} options={{ title: 'Benefits' }} />
    </BenefitsStack.Navigator>
  );
}

function DirectoryStackScreen() {
  return (
    <DirectoryStack.Navigator screenOptions={hubHeader}>
      <DirectoryStack.Screen name="DirectoryMain" component={DirectoryScreen} options={{ title: 'Directory' }} />
    </DirectoryStack.Navigator>
  );
}

function LogoutButton() {
  const { logout } = useAuth();
  return (
    <Pressable accessibilityRole="button" onPress={logout} hitSlop={8}>
      <Text style={{ color: mysp.primary, fontSize: 16, fontWeight: '600' }}>Log out</Text>
    </Pressable>
  );
}

function MyspStackScreen() {
  const { isReady, isAuthenticated } = useAuth();

  if (!isReady) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: mysp.white }}>
        <ActivityIndicator color={mysp.primary} />
      </View>
    );
  }

  return (
    <MyspStack.Navigator screenOptions={myspHeader}>
      {isAuthenticated ? (
        <>
          <MyspStack.Screen
            name="Dashboard"
            component={DashboardScreen}
            options={{ title: 'myS&P', headerRight: () => <LogoutButton /> }}
          />
          <MyspStack.Screen name="Claims" component={ClaimsScreen} />
          <MyspStack.Screen
            name="ClaimDetail"
            component={ClaimDetailScreen}
            options={({ route }) => ({ title: route.params.id })}
          />
          <MyspStack.Screen name="Coverage" component={CoverageScreen} />
          <MyspStack.Screen name="IdCards" component={IdCardsScreen} options={{ title: 'ID Cards' }} />
          <MyspStack.Screen name="FindCare" component={FindCareScreen} options={{ title: 'Find Care' }} />
          <MyspStack.Screen name="Pharmacy" component={PharmacyScreen} />
        </>
      ) : (
        <MyspStack.Screen name="Login" component={LoginScreen} options={{ title: 'myS&P' }} />
      )}
    </MyspStack.Navigator>
  );
}

type IconName = ComponentProps<typeof Ionicons>['name'];

const tabIcons: Record<keyof RootTabParamList, [IconName, IconName]> = {
  Home: ['home', 'home-outline'],
  TimeOff: ['calendar', 'calendar-outline'],
  Benefits: ['heart', 'heart-outline'],
  Directory: ['people', 'people-outline'],
  MySP: ['medkit', 'medkit-outline'],
};

const navTheme = { ...DefaultTheme, colors: { ...DefaultTheme.colors, background: hub.canvas, primary: hub.blue } };

export default function RootNavigator() {
  return (
    <NavigationContainer theme={navTheme}>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarActiveTintColor: route.name === 'MySP' ? mysp.primary : hub.blue,
          tabBarInactiveTintColor: hub.muted,
          tabBarIcon: ({ focused, color, size }) => (
            <Ionicons name={tabIcons[route.name][focused ? 0 : 1]} color={color} size={size} />
          ),
        })}
      >
        <Tab.Screen name="Home" component={HomeStackScreen} />
        <Tab.Screen name="TimeOff" component={TimeOffStackScreen} options={{ title: 'Time Off' }} />
        <Tab.Screen name="Benefits" component={BenefitsStackScreen} />
        <Tab.Screen name="Directory" component={DirectoryStackScreen} />
        <Tab.Screen name="MySP" component={MyspStackScreen} options={{ title: 'myS&P' }} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
