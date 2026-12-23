import React from 'react';
import { StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LexiconScreen } from '../screens/LexiconScreen';
import { GlossingScreen } from '../screens/GlossingScreen';
import { ReviewScreen } from '../screens/ReviewScreen';
import { ProjectsScreen } from '../screens/ProjectsScreen';
import { useGlossa } from '../storage/GlossaContext';
import { isDue } from '../utils/srs';
import { colors } from '../theme';

type TabParamList = {
  Lexicon: undefined;
  Glossing: undefined;
  Review: undefined;
  Languages: undefined;
};

const Tab = createBottomTabNavigator<TabParamList>();

export const AppNavigator: React.FC = () => {
  const { activeEntries } = useGlossa();
  const insets = useSafeAreaInsets();
  const dueCount = activeEntries.filter((e) => isDue(e.srs)).length;
  const bottomInset = Math.max(insets.bottom, 6);

  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarActiveTintColor: colors.teal,
          tabBarInactiveTintColor: colors.inkMuted,
          tabBarStyle: [
            styles.tabBar,
            {
              height: 58 + bottomInset,
              paddingBottom: bottomInset,
            },
          ],
          tabBarLabelStyle: styles.tabLabel,
          tabBarIcon: ({ color, focused, size }) => {
            let iconName: keyof typeof Ionicons.glyphMap = 'book-outline';
            if (route.name === 'Lexicon') {
              iconName = focused ? 'book' : 'book-outline';
            } else if (route.name === 'Glossing') {
              iconName = focused ? 'document-text' : 'document-text-outline';
            } else if (route.name === 'Review') {
              iconName = focused ? 'layers' : 'layers-outline';
            } else if (route.name === 'Languages') {
              iconName = focused ? 'globe' : 'globe-outline';
            }
            return <Ionicons name={iconName} size={size - 1} color={color} />;
          },
        })}
      >
        <Tab.Screen name="Lexicon" component={LexiconScreen} />
        <Tab.Screen name="Glossing" component={GlossingScreen} />
        <Tab.Screen
          name="Review"
          component={ReviewScreen}
          options={{
            tabBarBadge: dueCount > 0 ? dueCount : undefined,
            tabBarBadgeStyle: styles.badge,
          }}
        />
        <Tab.Screen name="Languages" component={ProjectsScreen} />
      </Tab.Navigator>
    </NavigationContainer>
  );
};

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: colors.surface,
    borderTopColor: colors.border,
    borderTopWidth: 1,
    paddingTop: 6,
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '600',
  },
  badge: {
    backgroundColor: colors.ochre,
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
  },
});
