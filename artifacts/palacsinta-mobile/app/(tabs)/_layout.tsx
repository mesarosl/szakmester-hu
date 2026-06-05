import { Ionicons } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import { isLiquidGlassAvailable } from "expo-glass-effect";
import { Tabs } from "expo-router";
import { Icon, Label, NativeTabs } from "expo-router/unstable-native-tabs";
import { SymbolView } from "expo-symbols";
import React from "react";
import { Platform, StyleSheet, View, useColorScheme } from "react-native";

import { useColors } from "@/hooks/useColors";

function NativeTabLayout() {
  return (
    <NativeTabs>
      <NativeTabs.Trigger name="index">
        <Icon sf={{ default: "house", selected: "house.fill" }} />
        <Label>Fooldal</Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="receptek">
        <Icon sf={{ default: "book", selected: "book.fill" }} />
        <Label>Receptek</Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="palacsintazok">
        <Icon sf={{ default: "map.pin", selected: "map.pin.fill" }} />
        <Label>Palacsintazok</Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="tippek">
        <Icon sf={{ default: "lightbulb", selected: "lightbulb.fill" }} />
        <Label>Tippek</Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="kapcsolat">
        <Icon sf={{ default: "envelope", selected: "envelope.fill" }} />
        <Label>Kapcsolat</Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}

function ClassicTabLayout() {
  const colors = useColors();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const isIOS = Platform.OS === "ios";
  const isWeb = Platform.OS === "web";

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.mutedForeground,
        headerShown: false,
        tabBarStyle: {
          position: "absolute",
          backgroundColor: isIOS ? "transparent" : colors.background,
          borderTopWidth: isWeb ? 1 : 0,
          borderTopColor: colors.border,
          elevation: 0,
          ...(isWeb ? { height: 84 } : {}),
        },
        tabBarBackground: () =>
          isIOS ? (
            <BlurView
              intensity={100}
              tint={isDark ? "dark" : "light"}
              style={StyleSheet.absoluteFill}
            />
          ) : isWeb ? (
            <View
              style={[StyleSheet.absoluteFill, { backgroundColor: colors.background }]}
            />
          ) : null,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Fooldal",
          tabBarIcon: ({ color }) =>
            isIOS ? (
              <SymbolView name="house" tintColor={color} size={24} />
            ) : (
              <Ionicons name="home-outline" size={22} color={color} />
            ),
        }}
      />
      <Tabs.Screen
        name="receptek"
        options={{
          title: "Receptek",
          tabBarIcon: ({ color }) =>
            isIOS ? (
              <SymbolView name="book" tintColor={color} size={24} />
            ) : (
              <Ionicons name="book-outline" size={22} color={color} />
            ),
        }}
      />
      <Tabs.Screen
        name="palacsintazok"
        options={{
          title: "Palacsintazok",
          tabBarIcon: ({ color }) =>
            isIOS ? (
              <SymbolView name="map.pin" tintColor={color} size={24} />
            ) : (
              <Ionicons name="location-outline" size={22} color={color} />
            ),
        }}
      />
      <Tabs.Screen
        name="tippek"
        options={{
          title: "Tippek",
          tabBarIcon: ({ color }) =>
            isIOS ? (
              <SymbolView name="lightbulb" tintColor={color} size={24} />
            ) : (
              <Ionicons name="bulb-outline" size={22} color={color} />
            ),
        }}
      />
      <Tabs.Screen
        name="kapcsolat"
        options={{
          title: "Kapcsolat",
          tabBarIcon: ({ color }) =>
            isIOS ? (
              <SymbolView name="envelope" tintColor={color} size={24} />
            ) : (
              <Ionicons name="mail-outline" size={22} color={color} />
            ),
        }}
      />
    </Tabs>
  );
}

export default function TabLayout() {
  if (isLiquidGlassAvailable()) {
    return <NativeTabLayout />;
  }
  return <ClassicTabLayout />;
}
