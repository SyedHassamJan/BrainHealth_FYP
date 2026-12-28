import { Tabs } from 'expo-router';
import { Activity, BookOpen, HeartHandshake, House, MessageCircle, User, type LucideIcon } from 'lucide-react-native';
import { Text, View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';

import { useUnreadCount } from '@/hooks/notifications';
import { useAppTheme } from '@/theme/ThemeProvider';
import { fonts } from '@/theme/tokens';

/** The selected tab's icon rests in a solid pill, so where you are is clear at a glance. */
function TabIcon({ icon: Icon, focused }: { icon: LucideIcon; focused: boolean }) {
  const { colors } = useAppTheme();
  return (
    <View style={{ width: 46, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: focused ? colors.ink : 'transparent' }}>
      <Icon size={20} color={focused ? colors.canvas : colors.inkFaint} strokeWidth={1.8} />
    </View>
  );
}

/**
 * A floating, softly rounded tab bar (a pill that hovers above the content)
 * with thin-stroke icons. Quiet on purpose: no heavy bar, no hard divider.
 */
export default function TabsLayout() {
  const { colors } = useAppTheme();
  const reduce = useReducedMotion();
  const unread = useUnreadCount();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        animation: reduce ? 'none' : 'shift',
        // Drawn here, and wider than its slot's padding allows, so "Screening" is never cut off.
        tabBarLabel: ({ focused, children }) => (
          <Text
            numberOfLines={1}
            allowFontScaling={false}
            style={{ width: 64, maxWidth: 64, marginHorizontal: -8, textAlign: 'center', fontFamily: fonts.bodySemibold, fontSize: 10.5, lineHeight: 14, color: focused ? colors.ink : colors.inkFaint }}>
            {children}
          </Text>
        ),
        tabBarIconStyle: { height: 28 },
        tabBarStyle: {
          position: 'absolute',
          left: 14,
          right: 14,
          bottom: 18,
          height: 70,
          paddingTop: 6,
          paddingBottom: 6,
          borderRadius: 34,
          borderTopWidth: 1,
          borderTopColor: colors.line,
          backgroundColor: colors.surface,
          shadowColor: '#3a2f25',
          shadowOffset: { width: 0, height: 10 },
          shadowOpacity: 0.14,
          shadowRadius: 24,
          elevation: 8,
        },
        sceneStyle: { backgroundColor: colors.canvas },
      }}>
      <Tabs.Screen
        name="home"
        options={{ title: 'Home', tabBarIcon: ({ focused }) => <TabIcon icon={House} focused={focused} /> }}
      />
      <Tabs.Screen
        name="journal"
        options={{ title: 'Journal', tabBarIcon: ({ focused }) => <TabIcon icon={BookOpen} focused={focused} /> }}
      />
      <Tabs.Screen
        name="chat"
        options={{ title: 'Chat', tabBarIcon: ({ focused }) => <TabIcon icon={MessageCircle} focused={focused} /> }}
      />
      <Tabs.Screen
        name="care"
        options={{ title: 'Care', tabBarIcon: ({ focused }) => <TabIcon icon={HeartHandshake} focused={focused} /> }}
      />
      <Tabs.Screen
        name="screening"
        options={{ title: 'Screening', tabBarIcon: ({ focused }) => <TabIcon icon={Activity} focused={focused} /> }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ focused }) => <TabIcon icon={User} focused={focused} />,
          tabBarBadge: unread > 0 ? unread : undefined,
          tabBarBadgeStyle: { backgroundColor: colors.peachSoft, color: colors.supportInk, fontFamily: fonts.bodySemibold, fontSize: 10 },
        }}
      />
    </Tabs>
  );
}
