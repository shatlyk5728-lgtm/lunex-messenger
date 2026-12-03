import React, { useMemo, useState } from "react";
import {
  SafeAreaView,
  StatusBar,
  View,
  Text,
  TextInput,
  FlatList,
  Pressable,
  StyleSheet,
} from "react-native";

type Tab = "Chats" | "Contacts" | "Profile";

type Chat = {
  id: string;
  name: string;
  message: string;
  time: string;
  unread?: number;
  initials: string;
  online?: boolean;
};

const COLORS = {
  background: "#050907",
  surface: "#0D1711",
  surface2: "#14231A",
  green: "#20E879",
  greenSoft: "#123D28",
  white: "#F4F7F5",
  muted: "#8B9A91",
  border: "#1C3024",
};

const INITIAL_CHATS: Chat[] = [
  { id: "1", name: "Merdan", message: "Salam! Nähili?", time: "09:42", unread: 2, initials: "M", online: true },
  { id: "2", name: "Aýlar", message: "Surat iberdim 📷", time: "08:17", initials: "A", online: true },
  { id: "3", name: "Dostlar topary", message: "Serdar: Ertir görüşýärismi?", time: "Ýat", unread: 5, initials: "DT" },
  { id: "4", name: "Maksat", message: "Sag bol!", time: "Düýn", initials: "M" },
  { id: "5", name: "Maşgala ❤️", message: "Eje: Öýde hemmesi gowy", time: "Duş", initials: "❤️" },
];

function BrandMark() {
  return (
    <View style={styles.brandMark}>
      <Text style={styles.brandMarkText}>L</Text>
      <View style={styles.brandDotRow}>
        <View /><View /><View />
      </View>
    </View>
  );
}

function Header({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <View style={styles.header}>
      <View style={styles.headerTitleRow}>
        <BrandMark />
        <View>
          <Text style={styles.brandName}>LUNEX</Text>
          <Text style={styles.headerSubtitle}>{subtitle ?? title}</Text>
        </View>
      </View>
      <Pressable accessibilityRole="button" style={styles.headerAction}>
        <Text style={styles.headerActionText}>＋</Text>
      </Pressable>
    </View>
  );
}

function ChatRow({ item }: { item: Chat }) {
  return (
    <Pressable style={styles.chatRow} accessibilityRole="button">
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>{item.initials}</Text>
        {item.online ? <View style={styles.onlineDot} /> : null}
      </View>
      <View style={styles.chatCopy}>
        <View style={styles.chatTopLine}>
          <Text numberOfLines={1} style={styles.chatName}>{item.name}</Text>
          <Text style={styles.chatTime}>{item.time}</Text>
        </View>
        <View style={styles.chatBottomLine}>
          <Text numberOfLines={1} style={styles.chatMessage}>{item.message}</Text>
          {item.unread ? <View style={styles.unread}><Text style={styles.unreadText}>{item.unread}</Text></View> : null}
        </View>
      </View>
    </Pressable>
  );
}

export default function App() {
  const [tab, setTab] = useState<Tab>("Chats");
  const [query, setQuery] = useState("");

  const filteredChats = useMemo(
    () => INITIAL_CHATS.filter((chat) => chat.name.toLowerCase().includes(query.toLowerCase())),
    [query]
  );

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.background} />
      <View style={styles.container}>
        <Header title={tab} subtitle="Your connection. Your world." />

        {tab === "Chats" ? (
          <>
            <View style={styles.welcome}>
              <Text style={styles.welcomeEyebrow}>HOŞ GELDIŇIZ · WELCOME</Text>
              <Text style={styles.welcomeTitle}>Your people,{"\n"}closer than ever.</Text>
              <Text style={styles.welcomeBody}>A new way to stay connected with Turkmenistan and the world.</Text>
            </View>
            <View style={styles.sectionHeading}>
              <Text style={styles.sectionTitle}>Messages</Text>
              <Text style={styles.sectionCount}>{INITIAL_CHATS.length} chats</Text>
            </View>
            <View style={styles.searchBox}>
              <Text style={styles.searchIcon}>⌕</Text>
              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder="Search conversations"
                placeholderTextColor={COLORS.muted}
                style={styles.searchInput}
                autoCapitalize="none"
              />
            </View>
            <FlatList
              data={filteredChats}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => <ChatRow item={item} />}
              contentContainerStyle={styles.chatList}
              showsVerticalScrollIndicator={false}
              ListEmptyComponent={<Text style={styles.empty}>No conversations found.</Text>}
            />
          </>
        ) : tab === "Contacts" ? (
          <View style={styles.placeholder}>
            <Text style={styles.placeholderIcon}>◎</Text>
            <Text style={styles.placeholderTitle}>Your people</Text>
            <Text style={styles.placeholderBody}>Contacts and friend discovery will live here.</Text>
          </View>
        ) : (
          <View style={styles.placeholder}>
            <View style={styles.profileAvatar}><Text style={styles.profileInitial}>L</Text></View>
            <Text style={styles.placeholderTitle}>Your LUNEX profile</Text>
            <Text style={styles.placeholderBody}>Your name, +993 phone number, photo and status.</Text>
            <View style={styles.profileTag}><Text style={styles.profileTagText}>PHONE SIGN-IN · +993</Text></View>
          </View>
        )}

        <View style={styles.tabBar}>
          {(["Chats", "Contacts", "Profile"] as Tab[]).map((value) => (
            <Pressable key={value} onPress={() => setTab(value)} style={styles.tabItem}>
              <Text style={[styles.tabIcon, tab === value && styles.tabActive]}>{value === "Chats" ? "▤" : value === "Contacts" ? "◎" : "◉"}</Text>
              <Text style={[styles.tabLabel, tab === value && styles.tabActive]}>{value}</Text>
            </Pressable>
          ))}
        </View>
        <Text style={styles.prototypeNote}>LUNEX · EARLY DESIGN PREVIEW</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  container: { flex: 1, paddingHorizontal: 20, paddingTop: 10 },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingBottom: 22 },
  headerTitleRow: { flexDirection: "row", alignItems: "center", gap: 11 },
  brandMark: { width: 42, height: 42, borderRadius: 14, backgroundColor: COLORS.greenSoft, borderWidth: 1, borderColor: "#267747", alignItems: "center", justifyContent: "center" },
  brandMarkText: { color: COLORS.green, fontSize: 25, fontWeight: "900", lineHeight: 28 },
  brandDotRow: { position: "absolute", bottom: 5, right: 5, flexDirection: "row", gap: 2 },
  brandName: { color: COLORS.white, fontSize: 18, fontWeight: "900", letterSpacing: 3 },
  headerSubtitle: { color: COLORS.muted, fontSize: 10, marginTop: 2, letterSpacing: 0.5 },
  headerAction: { width: 40, height: 40, borderRadius: 14, backgroundColor: COLORS.surface2, alignItems: "center", justifyContent: "center" },
  headerActionText: { color: COLORS.green, fontSize: 27, lineHeight: 30 },
  welcome: { backgroundColor: COLORS.surface, borderRadius: 24, borderWidth: 1, borderColor: COLORS.border, padding: 20, marginBottom: 25 },
  welcomeEyebrow: { color: COLORS.green, fontSize: 9, fontWeight: "800", letterSpacing: 1.8, marginBottom: 12 },
  welcomeTitle: { color: COLORS.white, fontSize: 29, lineHeight: 34, fontWeight: "800", letterSpacing: -0.7 },
  welcomeBody: { color: COLORS.muted, fontSize: 12, lineHeight: 18, marginTop: 10, maxWidth: 260 },
  sectionHeading: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 12 },
  sectionTitle: { color: COLORS.white, fontSize: 19, fontWeight: "800" },
  sectionCount: { color: COLORS.muted, fontSize: 11 },
  searchBox: { flexDirection: "row", alignItems: "center", backgroundColor: COLORS.surface, borderRadius: 14, paddingHorizontal: 13, height: 46, marginBottom: 10, borderWidth: 1, borderColor: COLORS.border },
  searchIcon: { color: COLORS.green, fontSize: 23, marginRight: 8 },
  searchInput: { flex: 1, color: COLORS.white, fontSize: 13 },
  chatList: { paddingBottom: 10 },
  chatRow: { flexDirection: "row", alignItems: "center", paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  avatar: { width: 48, height: 48, borderRadius: 18, backgroundColor: COLORS.greenSoft, alignItems: "center", justifyContent: "center", marginRight: 12 },
  avatarText: { color: COLORS.green, fontSize: 16, fontWeight: "800" },
  onlineDot: { position: "absolute", width: 11, height: 11, borderRadius: 6, backgroundColor: COLORS.green, right: -1, bottom: -1, borderWidth: 2, borderColor: COLORS.background },
  chatCopy: { flex: 1 },
  chatTopLine: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 5 },
  chatName: { color: COLORS.white, fontSize: 14, fontWeight: "700", flex: 1, marginRight: 8 },
  chatTime: { color: COLORS.muted, fontSize: 10 },
  chatBottomLine: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  chatMessage: { color: COLORS.muted, fontSize: 11, flex: 1, marginRight: 8 },
  unread: { minWidth: 19, height: 19, paddingHorizontal: 5, borderRadius: 10, backgroundColor: COLORS.green, alignItems: "center", justifyContent: "center" },
  unreadText: { color: "#041109", fontSize: 10, fontWeight: "900" },
  empty: { color: COLORS.muted, textAlign: "center", padding: 25 },
  placeholder: { flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 30 },
  placeholderIcon: { color: COLORS.green, fontSize: 54, marginBottom: 15 },
  placeholderTitle: { color: COLORS.white, fontSize: 22, fontWeight: "800", textAlign: "center" },
  placeholderBody: { color: COLORS.muted, fontSize: 13, lineHeight: 20, textAlign: "center", marginTop: 9 },
  profileAvatar: { width: 88, height: 88, borderRadius: 30, backgroundColor: COLORS.greenSoft, alignItems: "center", justifyContent: "center", marginBottom: 18, borderWidth: 1, borderColor: "#267747" },
  profileInitial: { color: COLORS.green, fontSize: 42, fontWeight: "900" },
  profileTag: { backgroundColor: COLORS.surface2, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 9, marginTop: 20 },
  profileTagText: { color: COLORS.green, fontSize: 10, fontWeight: "800", letterSpacing: 1 },
  tabBar: { flexDirection: "row", backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border, borderRadius: 20, paddingVertical: 10, marginTop: 5, marginBottom: 10 },
  tabItem: { flex: 1, alignItems: "center", gap: 3 },
  tabIcon: { color: COLORS.muted, fontSize: 19 },
  tabLabel: { color: COLORS.muted, fontSize: 10, fontWeight: "600" },
  tabActive: { color: COLORS.green },
  prototypeNote: { color: "#526158", fontSize: 8, letterSpacing: 2, textAlign: "center", marginBottom: 5 }
});
