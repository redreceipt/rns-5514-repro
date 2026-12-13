import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import {
  createNativeStackNavigator,
  type NativeStackScreenProps,
} from '@react-navigation/native-stack';
import { createStackNavigator } from '@react-navigation/stack';
import { createNativeBottomTabNavigator } from '@react-navigation/bottom-tabs/unstable';

type RootParamList = { Gate: undefined; Main: undefined };

const RootStack = createNativeStackNavigator<RootParamList>();
const JsStack = createStackNavigator();
const Tabs = createNativeBottomTabNavigator();
const FirstStack = createNativeStackNavigator();

function Loading() {
  return (
    <View style={styles.content}>
      <ActivityIndicator />
    </View>
  );
}

// A loading or auth gate: replaces itself with Main once it's done.
function Gate({ navigation }: NativeStackScreenProps<RootParamList, 'Gate'>) {
  useEffect(() => {
    const timeout = setTimeout(() => navigation.replace('Main'), 300);
    return () => clearTimeout(timeout);
  }, [navigation]);

  return <Loading />;
}

// Main hosts a JS stack (@react-navigation/stack), whose screen renders the native tabs.
function Main() {
  return (
    <JsStack.Navigator screenOptions={{ headerShown: false }}>
      <JsStack.Screen name="Home" component={TabsAfterDelay} />
    </JsStack.Navigator>
  );
}

// The tabs mount a moment after their screen, e.g. once their icons load. This lands while
// Main's native-stack push is still running.
function TabsAfterDelay() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const timeout = setTimeout(() => setReady(true), 150);
    return () => clearTimeout(timeout);
  }, []);

  if (!ready) {
    return <Loading />;
  }

  return (
    <Tabs.Navigator>
      <Tabs.Screen
        name="FirstTab"
        component={FirstTab}
        options={{ title: 'First', tabBarIcon: { type: 'sfSymbol', name: 'house' } }}
      />
      <Tabs.Screen
        name="SecondTab"
        component={SecondTab}
        options={{ title: 'Second', tabBarIcon: { type: 'sfSymbol', name: 'gear' } }}
      />
    </Tabs.Navigator>
  );
}

function FirstTab() {
  return (
    <FirstStack.Navigator>
      <FirstStack.Screen
        name="First"
        component={FirstScreen}
        options={{ headerShown: true, headerTransparent: true }}
      />
    </FirstStack.Navigator>
  );
}

function FirstScreen() {
  return (
    <View style={styles.content}>
      <Text style={styles.text}>The "First" header should sit below the status bar.</Text>
    </View>
  );
}

function SecondTab() {
  return (
    <View style={styles.content}>
      <Text style={styles.text}>Second tab</Text>
    </View>
  );
}

export default function App() {
  return (
    <NavigationContainer>
      <RootStack.Navigator screenOptions={{ headerShown: false }}>
        <RootStack.Screen name="Gate" component={Gate} />
        <RootStack.Screen name="Main" component={Main} />
      </RootStack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: '#dbeafe',
  },
  text: {
    fontSize: 17,
    textAlign: 'center',
  },
});
