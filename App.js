import * as React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { SafeAreaProvider } from "react-native-safe-area-context";
import Home from "./Home";
import DailyRecap from "./DailyRecap";

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <Stack.Navigator
          screenOptions={{
            headerStyle: { backgroundColor: "#000" },
            headerTintColor: "#00e7ff",
            headerTitleStyle: { fontWeight: "bold" },
          }}
        >
          <Stack.Screen name="Accueil" component={Home} />
          <Stack.Screen name="Récapitulatif" component={DailyRecap} />
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
