import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { DarkTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { Text } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import type { RootParams, RootScreen, TabParams } from './src/navigation/types';
import { CardScreen } from './src/screens/CardScreen';
import { DeckScreen } from './src/screens/DeckScreen';
import { DecksScreen } from './src/screens/DecksScreen';
import { ImportScreen } from './src/screens/ImportScreen';
import { MoreScreen } from './src/screens/MoreScreen';
import { NotesScreen } from './src/screens/NotesScreen';
import { SearchView } from './src/screens/SearchView';
import { StoreProvider } from './src/store/Store';
import { colors } from './src/theme';

const Stack = createNativeStackNavigator<RootParams>();
const Tab = createBottomTabNavigator<TabParams>();

const theme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: colors.bg,
    card: colors.surface,
    text: colors.text,
    border: colors.border,
    primary: colors.gold,
  },
};

const icon = (emoji: string) => ({ focused }: { focused: boolean }) => (
  <Text style={{ fontSize: 20, opacity: focused ? 1 : 0.55 }}>{emoji}</Text>
);

function SearchTab() {
  return <SearchView />;
}

function Tabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: colors.gold,
        tabBarInactiveTintColor: colors.muted,
        headerTitleStyle: { fontWeight: '800' },
      }}
    >
      <Tab.Screen name="Buscar" component={SearchTab} options={{ title: 'Buscar cartas', tabBarLabel: 'Buscar', tabBarIcon: icon('🔎') }} />
      <Tab.Screen name="Decks" component={DecksScreen} options={{ title: 'Meus decks', tabBarIcon: icon('🃏') }} />
      <Tab.Screen name="Anotacoes" component={NotesScreen} options={{ title: 'Anotações', tabBarIcon: icon('📝') }} />
      <Tab.Screen name="Mais" component={MoreScreen} options={{ title: 'Glossário e ajustes', tabBarLabel: 'Mais', tabBarIcon: icon('📖') }} />
    </Tab.Navigator>
  );
}

function DeckSearchScreen({ route }: RootScreen<'DeckSearch'>) {
  return <SearchView deckId={route.params.deckId} mode={route.params.mode} />;
}

export default function App() {
  return (
    <SafeAreaProvider>
      <StoreProvider>
        <NavigationContainer theme={theme}>
          <StatusBar style="light" />
          <Stack.Navigator screenOptions={{ headerTintColor: colors.gold, headerStyle: { backgroundColor: colors.surface }, headerTitleStyle: { color: colors.text } }}>
            <Stack.Screen name="Tabs" component={Tabs} options={{ headerShown: false }} />
            <Stack.Screen name="Card" component={CardScreen} options={{ title: 'Carta' }} />
            <Stack.Screen name="Deck" component={DeckScreen} options={{ title: 'Deck' }} />
            <Stack.Screen
              name="DeckSearch"
              component={DeckSearchScreen}
              options={({ route }) => ({ title: route.params.mode === 'commander' ? 'Escolher comandante' : 'Adicionar cartas' })}
            />
            <Stack.Screen name="Import" component={ImportScreen} options={{ title: 'Importar lista' }} />
          </Stack.Navigator>
        </NavigationContainer>
      </StoreProvider>
    </SafeAreaProvider>
  );
}
