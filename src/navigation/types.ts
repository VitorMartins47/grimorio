import type { NavigatorScreenParams } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

export type TabParams = {
  Buscar: undefined;
  Decks: undefined;
  Anotacoes: undefined;
  Mais: undefined;
};

export type RootParams = {
  Tabs: NavigatorScreenParams<TabParams> | undefined;
  Card: { id: string; deckId?: string };
  Deck: { deckId: string };
  DeckSearch: { deckId: string; mode: 'commander' | 'cards' };
  Import: { deckId: string };
};

export type RootScreen<T extends keyof RootParams> = NativeStackScreenProps<RootParams, T>;
