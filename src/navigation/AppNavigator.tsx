/**
 * 应用导航配置
 * 使用 React Navigation 底部标签栏导航
 */

import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Text, StyleSheet, View } from 'react-native';

// 屏幕
import HomeScreen from '../screens/HomeScreen';
import CaptureScreen from '../screens/CaptureScreen';
import DataScreen from '../screens/DataScreen';
import AvatarScreen from '../screens/AvatarScreen';
import SettingsScreen from '../screens/SettingsScreen';
import GitHubBackupScreen from '../screens/GitHubBackupScreen';

// 类型
import type { RootStackParamList } from '../types';

// ============================================================
// Tab 导航器
// ============================================================

type TabParamList = {
  Home: undefined;
  Capture: undefined;
  Data: undefined;
  Avatar: undefined;
  Settings: undefined;
};

const Tab = createBottomTabNavigator<TabParamList>();

/** Tab 图标组件 */
function TabIcon({
  name,
  focused,
}: {
  name: string;
  focused: boolean;
}): React.ReactElement {
  const iconMap: Record<string, string> = {
    Home: 'H',
    Capture: 'C',
    Data: 'D',
    Avatar: 'A',
    Settings: 'S',
  };

  return (
    <View style={[styles.tabIcon, focused && styles.tabIconFocused]}>
      <Text style={[styles.tabIconText, focused && styles.tabIconTextFocused]}>
        {iconMap[name] || '?'}
      </Text>
    </View>
  );
}

/** 底部标签导航器 */
function TabNavigator(): React.ReactElement {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused }) => (
          <TabIcon name={route.name} focused={focused} />
        ),
        tabBarActiveTintColor: '#6C63FF',
        tabBarInactiveTintColor: '#888888',
        tabBarStyle: styles.tabBar,
        tabBarLabelStyle: styles.tabLabel,
        headerStyle: styles.header,
        headerTintColor: '#ffffff',
        headerTitleStyle: styles.headerTitle,
      })}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{ title: '首页' }}
      />
      <Tab.Screen
        name="Capture"
        component={CaptureScreen}
        options={{ title: '采集' }}
      />
      <Tab.Screen
        name="Data"
        component={DataScreen}
        options={{ title: '数据' }}
      />
      <Tab.Screen
        name="Avatar"
        component={AvatarScreen}
        options={{ title: '数字人' }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{ title: '设置' }}
      />
    </Tab.Navigator>
  );
}

// ============================================================
// Stack 导航器
// ============================================================

const Stack = createNativeStackNavigator<RootStackParamList>();

/** 根导航器 */
export default function AppNavigator(): React.ReactElement {
  return (
    <NavigationContainer
      theme={{
        dark: true,
        colors: {
          primary: '#6C63FF',
          background: '#0f0f23',
          card: '#1a1a2e',
          text: '#ffffff',
          border: '#2a2a4a',
          notification: '#ff4757',
        },
        fonts: {
          regular: { fontFamily: 'System', fontWeight: '400' },
          medium: { fontFamily: 'System', fontWeight: '500' },
          bold: { fontFamily: 'System', fontWeight: '700' },
          heavy: { fontFamily: 'System', fontWeight: '900' },
        },
      }}
    >
      <Stack.Navigator
        screenOptions={{
          headerStyle: styles.header,
          headerTintColor: '#ffffff',
          headerTitleStyle: styles.headerTitle,
        }}
      >
        <Stack.Screen
          name="MainTabs"
          component={TabNavigator}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="GitHubBackup"
          component={GitHubBackupScreen}
          options={{ title: 'GitHub 备份' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

// ============================================================
// 样式
// ============================================================

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: '#1a1a2e',
    borderTopColor: '#2a2a4a',
    borderTopWidth: 1,
    paddingBottom: 8,
    paddingTop: 4,
    height: 60,
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '500',
  },
  tabIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#2a2a4a',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabIconFocused: {
    backgroundColor: '#6C63FF',
  },
  tabIconText: {
    color: '#888888',
    fontSize: 16,
    fontWeight: '700',
  },
  tabIconTextFocused: {
    color: '#ffffff',
  },
  header: {
    backgroundColor: '#1a1a2e',
    borderBottomColor: '#2a2a4a',
    borderBottomWidth: 1,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
});
