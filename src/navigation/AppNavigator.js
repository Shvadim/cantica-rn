import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text } from 'react-native';
import { Theme } from '../theme/Theme';

import SongListScreen from '../screens/SongListScreen';
import SongDetailScreen from '../screens/SongDetailScreen';
import FavoritesScreen from '../screens/FavoritesScreen';
import TagSearchScreen from '../screens/TagSearchScreen';
import SettingsScreen from '../screens/SettingsScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const screenOptions = {
  headerStyle: { backgroundColor: Theme.parchment },
  headerTintColor: Theme.ink,
  headerTitleStyle: { fontFamily: 'serif', fontWeight: 'bold' },
};

function SongTabs({ songs, onToggleFavorite, onAddTag }) {
  const ListScreenWrapper = (props) => (
    <SongListScreen {...props} songs={songs} onToggleFavorite={onToggleFavorite} />
  );
  const TagsWrapper = (props) => (
    <TagSearchScreen {...props} songs={songs} />
  );
  const FavsWrapper = (props) => (
    <FavoritesScreen {...props} songs={songs} onToggleFavorite={onToggleFavorite} />
  );
  const SettingsWrapper = () => (
    <SettingsScreen songs={songs} />
  );

  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: Theme.violet,
        tabBarInactiveTintColor: '#999',
        tabBarStyle: {
          backgroundColor: Theme.parchment,
          borderTopColor: Theme.gold + '33',
        },
        headerStyle: { backgroundColor: Theme.parchment },
        headerTintColor: Theme.ink,
      }}
    >
      <Tab.Screen
        name="SongList"
        component={ListScreenWrapper}
        options={{
          title: 'Песни',
          tabBarIcon: ({ focused }) => <Text style={{ fontSize: 18 }}>{focused ? '♫' : '♪'}</Text>,
        }}
      />
      <Tab.Screen
        name="TagSearch"
        component={TagsWrapper}
        options={{
          title: 'Теги',
          tabBarIcon: ({ focused }) => <Text style={{ fontSize: 18 }}>{focused ? '🏷' : '📋'}</Text>,
        }}
      />
      <Tab.Screen
        name="Favorites"
        component={FavsWrapper}
        options={{
          title: 'Избранное',
          tabBarIcon: ({ focused }) => <Text style={{ fontSize: 18 }}>{focused ? '♥' : '♡'}</Text>,
        }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsWrapper}
        options={{
          title: 'Настройки',
          tabBarIcon: ({ focused }) => <Text style={{ fontSize: 18 }}>{focused ? '⚙' : '🔧'}</Text>,
        }}
      />
    </Tab.Navigator>
  );
}

export default function AppNavigator({ songs, onToggleFavorite, onAddTag }) {
  const DetailWrapper = (props) => {
    const songId = props.route.params?.songId;
    const song = songs.find((s) => s.id === songId);
    if (!song) return null;
    return (
      <SongDetailScreen
        {...props}
        song={song}
        songs={songs}
        onToggleFavorite={onToggleFavorite}
        onAddTag={onAddTag}
      />
    );
  };

  const MainWrapper = (props) => (
    <SongTabs
      {...props}
      songs={songs}
      onToggleFavorite={onToggleFavorite}
      onAddTag={onAddTag}
    />
  );

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={screenOptions}>
        <Stack.Screen
          name="Main"
          component={MainWrapper}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="SongDetail"
          component={DetailWrapper}
          options={({ route }) => {
            const song = songs.find((s) => s.id === route.params?.songId);
            return { title: song?.title || 'Гимн' };
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
