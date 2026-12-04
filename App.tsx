import React, { useEffect, useMemo, useState } from "react";
import { SafeAreaView, StatusBar, View, Text, TextInput, Pressable, ScrollView, StyleSheet, Alert, Image, useWindowDimensions } from "react-native";
import * as ImagePicker from "expo-image-picker";
import AsyncStorage from "@react-native-async-storage/async-storage";

type Tab = "Chats" | "Contacts" | "PRIME" | "Profile";
type Chat = { id: string; name: string; message: string; time: string; unread?: number; initials: string; online?: boolean };

const C = {
  bg: "#070A09", panel: "#101714", panel2: "#17221C", green: "#36D99A",
  greenDark: "#123D2D", white: "#F4F7F5", muted: "#8C9B93", line: "#24352C",
  silver: "#C7D1CC", gold: "#D8BD78",
};
const CHATS: Chat[] = [
  { id: "1", name: "Merdan", message: "Salam! Nähili?", time: "09:42", unread: 2, initials: "M", online: true },
  { id: "2", name: "Aýlar", message: "Surat iberdim 📷", time: "08:17", initials: "A", online: true },
  { id: "3", name: "Dostlar topary", message: "Serdar: Ertir görüşýärismi?", time: "Düýn", unread: 5, initials: "DT" },
  { id: "4", name: "Maksat", message: "Sag bol!", time: "Duşenbe", initials: "M" },
  { id: "5", name: "Maşgala ❤️", message: "Eje: Öýde hemmesi gowy", time: "Ýekşenbe", initials: "❤" },
];
const CONTACTS = [
  { name: "Merdan", status: "Online", initials: "M" },
  { name: "Aýlar", status: "Online", initials: "A" },
  { name: "Maksat", status: "Soňky gezek şu gün", initials: "M" },
  { name: "Selbi", status: "Soňky gezek düýn", initials: "S" },
];

function Brand() {
  return <View style={s.brandRow}><View style={s.logo}><Text style={s.logoLetter}>L</Text><View style={s.logoSpark} /></View><View><Text style={s.brand}>LUNEX</Text><Text style={s.brandSub}>YOUR WORLD. ONE CONNECTION.</Text></View></View>;
}
function Header({ subtitle, action }: { subtitle: string; action?: () => void }) {
  return <View style={s.header}><View><Brand /><Text style={s.headerSubtitle}>{subtitle}</Text></View>{action ? <Pressable onPress={action} style={s.addButton}><Text style={s.addText}>＋</Text></Pressable> : null}</View>;
}
type BadgeStyle = "emerald" | "silver" | "gold" | "violet";
const BADGES: { id: BadgeStyle; label: string; symbol: string }[] = [
  { id: "emerald", label: "Изумруд", symbol: "✦" },
  { id: "silver", label: "Серебро", symbol: "✓" },
  { id: "gold", label: "Золото", symbol: "♛" },
  { id: "violet", label: "Аметист", symbol: "◆" },
];
function PrimeBadge({ variant }: { variant: BadgeStyle }) {
  return <View style={[s.primeBadge, (variant === "emerald" ? s.badge_emerald : variant === "silver" ? s.badge_silver : variant === "gold" ? s.badge_gold : s.badge_violet)]}><Text style={s.primeBadgeText}>{variant === "silver" ? "✓" : variant === "gold" ? "♛" : variant === "violet" ? "◆" : "✦"}</Text></View>;
}
function Avatar({ initials, online, large, uri }: { initials: string; online?: boolean; large?: boolean; uri?: string | null }) {
  return <View style={[s.avatar, large && s.avatarLarge, uri && s.avatarPhoto]}>{uri ? <Image source={{ uri }} style={s.avatarImage} /> : <Text style={[s.avatarText, large && s.avatarTextLarge]}>{initials}</Text>}{online ? <View style={s.onlineDot} /> : null}</View>;
}
function ChatRow({ item }: { item: Chat }) {
  return <Pressable onPress={() => Alert.alert(item.name, "Чаты подключим на следующем этапе разработки.")} style={s.chatRow}><Avatar initials={item.initials} online={item.online} /><View style={s.chatCopy}><View style={s.rowBetween}><Text numberOfLines={1} style={s.chatName}>{item.name}</Text><Text style={s.time}>{item.time}</Text></View><View style={s.rowBetween}><Text numberOfLines={1} style={s.message}>{item.message}</Text>{item.unread ? <View style={s.unread}><Text style={s.unreadText}>{item.unread}</Text></View> : null}</View></View></Pressable>;
}
function SectionTitle({ title, detail }: { title: string; detail?: string }) {
  return <View style={s.sectionHead}><Text style={s.sectionTitle}>{title}</Text>{detail ? <Text style={s.sectionDetail}>{detail}</Text> : null}</View>;
}

export default function App() {
  const { width } = useWindowDimensions();
  const [selectedChatId, setSelectedChatId] = useState("1");
  const [tab, setTab] = useState<Tab>("Chats");
  const [query, setQuery] = useState("");
  const [adminOpen, setAdminOpen] = useState(false);
  const [avatarUri, setAvatarUri] = useState<string | null>(null);
  const [badgeStyle, setBadgeStyle] = useState<BadgeStyle>("emerald");
  const [profileLoaded, setProfileLoaded] = useState(false);
  useEffect(() => {
    AsyncStorage.multiGet(["lunex.avatar", "lunex.badge"]).then(items => {
      setAvatarUri(items[0][1]);
      const saved = items[1][1] as BadgeStyle | null;
      if (saved && BADGES.some(item => item.id === saved)) setBadgeStyle(saved);
      setProfileLoaded(true);
    }).catch(() => setProfileLoaded(true));
  }, []);
  useEffect(() => {
    if (!profileLoaded) return;
    if (avatarUri !== null) AsyncStorage.setItem("lunex.avatar", avatarUri).catch(() => {});
    else AsyncStorage.removeItem("lunex.avatar").catch(() => {});
  }, [avatarUri, profileLoaded]);
  useEffect(() => { if (profileLoaded) AsyncStorage.setItem("lunex.badge", badgeStyle).catch(() => {}); }, [badgeStyle, profileLoaded]);
  const chooseAvatar = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert("Нужен доступ к фото", "Разреши LUNEX выбирать фотографии в настройках iPhone или Android.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], allowsEditing: true, aspect: [1, 1], quality: 0.85 });
    if (!result.canceled && result.assets[0]?.uri) setAvatarUri(result.assets[0].uri);
  };
  const filtered = useMemo(() => CHATS.filter(x => (x.name + x.message).toLowerCase().includes(query.toLowerCase())), [query]);
  const tabs: Tab[] = ["Chats", "Contacts", "PRIME", "Profile"];
  const tabNames: Record<Tab, string> = { Chats: "Чаты", Contacts: "Контакты", PRIME: "PRIME", Profile: "Профиль" };
  const selectedChat = CHATS.find(item => item.id === selectedChatId) ?? CHATS[0];

  if (width >= 980) return <SafeAreaView style={ds.desktopSafe}>
    <StatusBar barStyle="light-content" />
    <View style={ds.desktopShell}>
      <View style={ds.desktopRail}>
        <View style={ds.desktopBrand}><Brand /></View>
        {(["Chats", "Contacts", "PRIME", "Profile"] as Tab[]).map(value => <Pressable key={value} onPress={() => setTab(value)} style={[ds.desktopNav, tab === value && ds.desktopNavActive]}><Text style={[ds.desktopNavIcon, tab === value && s.active]}>{value === "Chats" ? "▤" : value === "Contacts" ? "◎" : value === "PRIME" ? "♛" : "◉"}</Text><Text style={[ds.desktopNavText, tab === value && s.active]}>{tabNames[value]}</Text></Pressable>)}
        <View style={ds.desktopRailBottom}><Avatar initials="L" uri={avatarUri} /><Text style={ds.desktopUser}>LUNEX USER</Text></View>
      </View>
      <View style={ds.desktopListPane}>
        <View style={ds.desktopPaneHeader}><Text style={ds.desktopPaneTitle}>{tab === "Chats" ? "Сообщения" : tabNames[tab]}</Text><Pressable style={s.addButton} onPress={() => Alert.alert("Новый чат", "Поиск пользователей появится после подключения сервера.")}><Text style={s.addText}>＋</Text></Pressable></View>
        <View style={s.searchBox}><Text style={s.searchIcon}>⌕</Text><TextInput value={query} onChangeText={setQuery} placeholder="Поиск" placeholderTextColor={C.muted} style={s.searchInput} /></View>
        {tab === "Chats" ? <ScrollView>{filtered.map(item => <Pressable key={item.id} onPress={() => setSelectedChatId(item.id)} style={[ds.desktopChatRow, selectedChatId === item.id && ds.desktopChatSelected]}><Avatar initials={item.initials} online={item.online}/><View style={s.chatCopy}><View style={s.rowBetween}><Text style={s.chatName}>{item.name}</Text><Text style={s.time}>{item.time}</Text></View><Text numberOfLines={1} style={s.message}>{item.message}</Text></View></Pressable>)}</ScrollView> : <View style={ds.desktopEmpty}><Text style={s.body}>Этот раздел будет доступен здесь.</Text></View>}
      </View>
      <View style={ds.desktopConversation}>
        <View style={ds.desktopChatHeader}><Avatar initials={selectedChat.initials} online={selectedChat.online}/><View style={s.chatCopy}><Text style={s.chatName}>{selectedChat.name}</Text><Text style={s.message}>{selectedChat.online ? "в сети" : "был(а) недавно"}</Text></View><Text style={ds.desktopHeaderAction}>⌕   ⋮</Text></View>
        <View style={ds.desktopMessages}><View style={ds.desktopDay}><Text style={ds.desktopDayText}>СЕГОДНЯ</Text></View><View style={ds.desktopEmptyChat}><Text style={ds.desktopEmptyIcon}>✦</Text><Text style={ds.desktopEmptyTitle}>Ваше пространство общения</Text><Text style={s.body}>Выберите диалог и оставайтесь на связи.</Text><Text style={ds.desktopDemoNote}>Предпросмотр интерфейса · реальные сообщения подключаются к серверу</Text></View></View>
        <View style={ds.desktopComposer}><Text style={ds.desktopComposerIcon}>＋</Text><Text style={ds.desktopComposerPlaceholder}>Написать сообщение…</Text><Text style={ds.desktopComposerIcon}>☺</Text><View style={ds.desktopSend}><Text style={ds.desktopSendText}>➤</Text></View></View>
      </View>
      <View style={ds.desktopInfoPane}><Text style={ds.desktopInfoLabel}>ПРОФИЛЬ</Text><View style={ds.desktopInfoAvatar}><Avatar initials={selectedChat.initials} large /></View><Text style={ds.desktopInfoName}>{selectedChat.name}</Text><Text style={ds.desktopInfoStatus}>{selectedChat.online ? "● В сети" : "Недавно был(а) в сети"}</Text><View style={ds.desktopInfoDivider}/><Text style={ds.desktopInfoLabel}>ИНФОРМАЦИЯ</Text><Text style={ds.desktopInfoMuted}>Здесь будут сведения о контакте, общие медиафайлы и настройки чата.</Text><View style={ds.desktopInfoCard}><Text style={ds.desktopInfoCardTitle}>LUNEX PRIME</Text><Text style={ds.desktopInfoMuted}>Особый стиль общения</Text></View><View style={ds.desktopInfoFooter}><Text style={s.prototype}>SECURE · PRIVATE · CONNECTED</Text></View></View>
    </View>
  </SafeAreaView>;
  return <SafeAreaView style={s.safe}>
    <StatusBar barStyle="light-content" />
    <View style={s.container}>
      <Header subtitle={adminOpen ? "ADMIN CONTROL CENTER" : tab === "Chats" ? "YOUR CONNECTION. YOUR WORLD." : tabNames[tab].toUpperCase()} action={tab === "Chats" ? () => Alert.alert("Новый чат", "Поиск пользователей подключим на следующем этапе.") : undefined} />
      {adminOpen ? <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.scrollContent}>
        <Pressable onPress={() => setAdminOpen(false)} style={s.backButton}><Text style={s.backText}>‹  Назад в профиль</Text></Pressable>
        <View style={s.adminHero}><Text style={s.eyebrow}>LUNEX • CONTROL</Text><Text style={s.heroTitle}>Панель{"\n"}администратора</Text><Text style={s.body}>Управление Premium и назначенными администраторами.</Text></View>
        <View style={s.notice}><Text style={s.noticeTitle}>Защита доступа</Text><Text style={s.noticeText}>Это пока макет панели. Настоящие права администратора подключим через защищённый сервер, чтобы никто не мог выдать себе PRIME самостоятельно.</Text></View>
        <SectionTitle title="Управление PRIME" detail="ДЕМО" />
        <View style={s.adminCard}><Text style={s.cardTitle}>Найти пользователя</Text><TextInput placeholder="Номер телефона или ID" placeholderTextColor={C.muted} style={s.input} /><Text style={s.fieldLabel}>ВЫБРАТЬ СРОК</Text>
          <View style={s.durationRow}>{["7 дней", "30 дней", "90 дней", "Навсегда"].map(x => <View key={x} style={s.duration}><Text style={s.durationText}>{x}</Text></View>)}</View>
          <Pressable onPress={() => Alert.alert("Пока недоступно", "Выдача PRIME заработает после подключения защищённого сервера.")} style={s.primaryButton}><Text style={s.primaryButtonText}>Выдать PRIME</Text></Pressable>
          <Pressable onPress={() => Alert.alert("Пока недоступно", "Управление подпиской подключим к серверу.")} style={s.secondaryButton}><Text style={s.secondaryButtonText}>Забрать PRIME</Text></Pressable>
        </View>
        <SectionTitle title="Команда администраторов" />
        <View style={s.adminCard}><Text style={s.cardTitle}>Назначенные администраторы</Text><Text style={s.body}>Только главный администратор сможет добавлять и удалять администраторов. Здесь появится список команды.</Text><Pressable onPress={() => Alert.alert("Пока недоступно", "Назначение администраторов подключим после настройки входа и сервера.")} style={s.secondaryButton}><Text style={s.secondaryButtonText}>＋  Назначить администратора</Text></Pressable></View>
      </ScrollView> : tab === "Chats" ? <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.scrollContent}>
        <View style={s.hero}><Text style={s.eyebrow}>HOŞ GELDIŇIZ  ·  WELCOME</Text><Text style={s.heroTitle}>Closer to the{"\n"}people you love.</Text><Text style={s.body}>One elegant place to stay connected with Turkmenistan and the world.</Text><View style={s.heroFoot}><View style={s.liveDot} /><Text style={s.heroFootText}>MADE TO BRING PEOPLE CLOSER</Text></View></View>
        <SectionTitle title="Сообщения" detail={CHATS.length + " диалогов"} />
        <View style={s.searchBox}><Text style={s.searchIcon}>⌕</Text><TextInput value={query} onChangeText={setQuery} placeholder="Поиск по чатам" placeholderTextColor={C.muted} style={s.searchInput} autoCapitalize="none" /></View>
        {filtered.length ? filtered.map(item => <ChatRow key={item.id} item={item} />) : <Text style={s.empty}>Ничего не найдено</Text>}
      </ScrollView> : tab === "Contacts" ? <ScrollView contentContainerStyle={s.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={s.pageIntro}><Text style={s.heroTitle}>Ваши люди.</Text><Text style={s.body}>Друзья и близкие — всегда рядом.</Text></View><SectionTitle title="Контакты" detail={CONTACTS.length + " контакта"} />
        {CONTACTS.map(c => <View key={c.name} style={s.chatRow}><Avatar initials={c.initials} online={c.status === "Online"} /><View style={s.chatCopy}><Text style={s.chatName}>{c.name}</Text><Text style={s.message}>{c.status}</Text></View><Text style={s.contactArrow}>›</Text></View>)}
        <View style={s.notice}><Text style={s.noticeTitle}>Поиск друзей</Text><Text style={s.noticeText}>Поиск и приглашения по номеру телефона появятся после подключения регистрации.</Text></View>
      </ScrollView> : tab === "PRIME" ? <ScrollView contentContainerStyle={s.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={s.primeCard}><View style={s.primeTop}><Text style={s.eyebrowGold}>EXCLUSIVE MEMBERSHIP</Text><Text style={s.crown}>♛</Text></View><Text style={s.primeWord}>LUNEX</Text><Text style={s.primeName}>PRIME</Text><Text style={s.primeDescription}>Больше индивидуальности. Больше возможностей. Ваш особый стиль общения.</Text><View style={s.primeLine} />
          {["Эксклюзивные темы оформления", "Особый значок PRIME в профиле", "Коллекция премиальных стикеров", "Дополнительные настройки профиля"].map(x => <View key={x} style={s.featureRow}><Text style={s.featureCheck}>✦</Text><Text style={s.featureText}>{x}</Text></View>)}
          <View style={s.primeStamp}><Text style={s.primeStampText}>A MORE PERSONAL EXPERIENCE</Text></View>
        </View><Text style={s.smallNote}>Подписка пока находится в разработке. Оплата и выдача PRIME появятся после подключения сервера.</Text>
      </ScrollView> : <ScrollView contentContainerStyle={s.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={s.profileTop}>
          <Pressable onPress={chooseAvatar} style={s.avatarPicker}><Avatar initials="L" large uri={avatarUri} /><View style={s.cameraBadge}><Text style={s.cameraBadgeText}>＋</Text></View></Pressable>
          <View style={s.profileNameRow}><Text style={s.profileName}>Ваш профиль</Text><PrimeBadge variant={badgeStyle} /></View>
          <Text style={s.body}>Нажмите на фото, чтобы выбрать свою аватарку.</Text>
          <View style={s.profileBadgeLine}><Text style={s.profileNameSmall}>Значок PRIME</Text><PrimeBadge variant={badgeStyle} /></View>
          <Text style={s.badgeHint}>Выберите оформление значка для предварительного просмотра</Text>
          <View style={s.badgeChoices}>{BADGES.map(item => <Pressable key={item.id} onPress={() => setBadgeStyle(item.id)} style={[s.badgeChoice, badgeStyle === item.id && s.badgeChoiceActive]}><PrimeBadge variant={item.id} /><Text style={s.badgeChoiceText}>{item.label}</Text></Pressable>)}</View>
          <View style={s.phonePill}><Text style={s.phoneText}>PHONE SIGN-IN  ·  +993</Text></View>
        </View>
        <SectionTitle title="Аккаунт" /><View style={s.settingsCard}><Text style={s.settingTitle}>Номер телефона</Text><Text style={s.settingValue}>Будет добавлен при регистрации</Text><View style={s.separator} /><Text style={s.settingTitle}>Статус подписки</Text><Text style={s.settingValue}>Обычный аккаунт</Text></View>
        <SectionTitle title="Для команды" /><Pressable onPress={() => setAdminOpen(true)} style={s.adminEntry}><View style={s.adminIcon}><Text style={s.adminIconText}>♛</Text></View><View style={s.chatCopy}><Text style={s.chatName}>Панель администратора</Text><Text style={s.message}>Управление PRIME и администраторами</Text></View><Text style={s.contactArrow}>›</Text></Pressable>
        <Text style={s.smallNote}>Панель показана как предварительный макет. Доступ будет проверяться сервером после настройки аккаунтов.</Text>
      </ScrollView>}
      {!adminOpen ? <View style={s.tabBar}>{tabs.map(value => <Pressable key={value} onPress={() => setTab(value)} style={s.tabItem}><Text style={[s.tabIcon, tab === value && s.active]}>{value === "Chats" ? "▤" : value === "Contacts" ? "◎" : value === "PRIME" ? "♛" : "◉"}</Text><Text style={[s.tabLabel, tab === value && s.active]}>{tabNames[value]}</Text></Pressable>)}</View> : null}
      <Text style={s.prototype}>LUNEX  •  EARLY ACCESS PREVIEW</Text>
    </View>
  </SafeAreaView>;
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg }, container: { flex: 1, paddingHorizontal: 20, paddingTop: 8 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingBottom: 18 },
  brandRow: { flexDirection: "row", alignItems: "center", gap: 10 }, logo: { width: 40, height: 40, borderRadius: 13, backgroundColor: C.greenDark, borderWidth: 1, borderColor: "#28694D", alignItems: "center", justifyContent: "center" },
  logoLetter: { color: C.green, fontSize: 25, fontWeight: "900" }, logoSpark: { position: "absolute", width: 5, height: 5, borderRadius: 3, backgroundColor: C.silver, right: 7, top: 7 },
  brand: { color: C.white, fontSize: 18, fontWeight: "900", letterSpacing: 3 }, brandSub: { color: C.muted, fontSize: 7, letterSpacing: 1.25, marginTop: 3 },
  headerSubtitle: { color: C.muted, fontSize: 9, letterSpacing: 1.3, marginTop: 8, marginLeft: 50 }, addButton: { width: 40, height: 40, borderRadius: 14, backgroundColor: C.panel2, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: C.line }, addText: { color: C.green, fontSize: 25, lineHeight: 29 },
  scrollContent: { paddingBottom: 16 }, hero: { backgroundColor: C.panel, borderRadius: 26, borderWidth: 1, borderColor: C.line, padding: 21, marginBottom: 24 },
  eyebrow: { color: C.green, fontSize: 9, fontWeight: "800", letterSpacing: 2, marginBottom: 13 }, heroTitle: { color: C.white, fontSize: 31, lineHeight: 36, fontWeight: "800", letterSpacing: -0.8 },
  body: { color: C.muted, fontSize: 12, lineHeight: 19, marginTop: 9 }, heroFoot: { flexDirection: "row", alignItems: "center", marginTop: 20, gap: 8 }, liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: C.green }, heroFootText: { color: C.silver, fontSize: 8, letterSpacing: 1.3, fontWeight: "700" },
  sectionHead: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12, marginTop: 5 }, sectionTitle: { color: C.white, fontSize: 18, fontWeight: "800" }, sectionDetail: { color: C.muted, fontSize: 10 },
  searchBox: { flexDirection: "row", alignItems: "center", backgroundColor: C.panel, borderWidth: 1, borderColor: C.line, borderRadius: 15, paddingHorizontal: 13, height: 47, marginBottom: 7 }, searchIcon: { color: C.green, fontSize: 23, marginRight: 9 }, searchInput: { flex: 1, color: C.white, fontSize: 13 },
  chatRow: { flexDirection: "row", alignItems: "center", paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: C.line }, avatar: { width: 49, height: 49, borderRadius: 18, backgroundColor: C.greenDark, alignItems: "center", justifyContent: "center", marginRight: 12, borderWidth: 1, borderColor: "#24563E" },
  avatarLarge: { width: 88, height: 88, borderRadius: 30, marginRight: 0, marginBottom: 15 }, avatarText: { color: C.green, fontSize: 16, fontWeight: "800" }, avatarTextLarge: { fontSize: 38 }, onlineDot: { position: "absolute", width: 11, height: 11, borderRadius: 6, backgroundColor: C.green, right: -1, bottom: -1, borderWidth: 2, borderColor: C.bg },
  chatCopy: { flex: 1 }, rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }, chatName: { color: C.white, fontSize: 14, fontWeight: "700" }, time: { color: C.muted, fontSize: 9 }, message: { color: C.muted, fontSize: 11, flex: 1 },
  unread: { minWidth: 19, height: 19, borderRadius: 10, paddingHorizontal: 5, backgroundColor: C.green, alignItems: "center", justifyContent: "center" }, unreadText: { color: C.bg, fontSize: 10, fontWeight: "900" }, empty: { color: C.muted, textAlign: "center", padding: 24 },
  tabBar: { flexDirection: "row", backgroundColor: C.panel, borderWidth: 1, borderColor: C.line, borderRadius: 20, paddingVertical: 10, marginTop: 7, marginBottom: 8 }, tabItem: { flex: 1, alignItems: "center", gap: 4 }, tabIcon: { color: C.muted, fontSize: 18 }, tabLabel: { color: C.muted, fontSize: 9, fontWeight: "600" }, active: { color: C.green }, prototype: { color: "#56645C", fontSize: 7, letterSpacing: 2, textAlign: "center", marginBottom: 4 },
  pageIntro: { paddingVertical: 20, marginBottom: 8 }, contactArrow: { color: C.muted, fontSize: 25, paddingHorizontal: 8 }, notice: { backgroundColor: "#111C17", borderRadius: 16, borderWidth: 1, borderColor: C.line, padding: 15, marginTop: 18 }, noticeTitle: { color: C.silver, fontSize: 12, fontWeight: "800", marginBottom: 5 }, noticeText: { color: C.muted, fontSize: 11, lineHeight: 17 },
  primeCard: { backgroundColor: "#111A16", borderRadius: 27, borderWidth: 1, borderColor: "#675B3B", padding: 22, marginTop: 8 }, primeTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" }, eyebrowGold: { color: C.gold, fontSize: 9, letterSpacing: 2, fontWeight: "800" }, crown: { color: C.gold, fontSize: 29 },
  primeWord: { color: C.silver, fontSize: 17, fontWeight: "300", letterSpacing: 7, marginTop: 26 }, primeName: { color: C.gold, fontSize: 42, fontWeight: "900", letterSpacing: 5, marginTop: 1 }, primeDescription: { color: C.silver, fontSize: 12, lineHeight: 19, marginTop: 12 }, primeLine: { height: 1, backgroundColor: "#5A5139", marginVertical: 20 },
  featureRow: { flexDirection: "row", alignItems: "center", marginBottom: 14, gap: 10 }, featureCheck: { color: C.gold, fontSize: 15 }, featureText: { color: C.white, fontSize: 12 }, primeStamp: { borderWidth: 1, borderColor: "#5A5139", borderRadius: 10, padding: 11, alignItems: "center", marginTop: 8 }, primeStampText: { color: C.gold, fontSize: 8, letterSpacing: 1.6, fontWeight: "700" },
  smallNote: { color: C.muted, fontSize: 10, lineHeight: 16, marginTop: 13, textAlign: "center" }, profileTop: { alignItems: "center", paddingVertical: 22 }, profileName: { color: C.white, fontSize: 22, fontWeight: "800" }, phonePill: { backgroundColor: C.panel2, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 9, marginTop: 17 }, phoneText: { color: C.green, fontSize: 9, letterSpacing: 1.2, fontWeight: "800" },
  avatarPicker: { position: "relative", marginBottom: 15 }, avatarPhoto: { overflow: "hidden" }, avatarImage: { width: "100%", height: "100%", borderRadius: 30 }, cameraBadge: { position: "absolute", right: -3, bottom: 8, width: 27, height: 27, borderRadius: 14, backgroundColor: C.green, borderWidth: 2, borderColor: C.bg, alignItems: "center", justifyContent: "center" }, cameraBadgeText: { color: C.bg, fontSize: 17, fontWeight: "900" },
  profileNameRow: { flexDirection: "row", alignItems: "center", gap: 8 }, profileBadgeLine: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 16 }, profileNameSmall: { color: C.silver, fontSize: 11, fontWeight: "700" }, badgeHint: { color: C.muted, fontSize: 9, marginTop: 7 }, badgeChoices: { flexDirection: "row", gap: 8, marginTop: 11, flexWrap: "wrap", justifyContent: "center" }, badgeChoice: { flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 9, paddingVertical: 7, borderRadius: 12, borderWidth: 1, borderColor: C.line, backgroundColor: C.panel }, badgeChoiceActive: { borderColor: C.green, backgroundColor: C.greenDark }, badgeChoiceText: { color: C.silver, fontSize: 9, fontWeight: "700" },
  primeBadge: { width: 21, height: 21, borderRadius: 11, alignItems: "center", justifyContent: "center", borderWidth: 1 }, primeBadgeText: { fontSize: 12, fontWeight: "900", color: "#07110C" }, badge_emerald: { backgroundColor: "#42D99A", borderColor: "#9AF0C9" }, badge_silver: { backgroundColor: "#D5E0E2", borderColor: "#FFFFFF" }, badge_gold: { backgroundColor: "#D9B967", borderColor: "#F6E2A6" }, badge_violet: { backgroundColor: "#B89BEF", borderColor: "#E3D7FF" },
  settingsCard: { backgroundColor: C.panel, borderRadius: 17, borderWidth: 1, borderColor: C.line, padding: 15, marginBottom: 18 }, settingTitle: { color: C.white, fontSize: 12, fontWeight: "700" }, settingValue: { color: C.muted, fontSize: 10, marginTop: 4 }, separator: { height: 1, backgroundColor: C.line, marginVertical: 13 },
  adminEntry: { flexDirection: "row", alignItems: "center", backgroundColor: C.panel, borderRadius: 17, borderWidth: 1, borderColor: C.line, padding: 13 }, adminIcon: { width: 42, height: 42, borderRadius: 14, backgroundColor: "#302A1C", alignItems: "center", justifyContent: "center", marginRight: 11 }, adminIconText: { color: C.gold, fontSize: 22 },
  backButton: { paddingVertical: 10 }, backText: { color: C.green, fontSize: 12, fontWeight: "700" }, adminHero: { backgroundColor: C.panel, borderRadius: 23, borderWidth: 1, borderColor: C.line, padding: 20, marginBottom: 15 }, adminCard: { backgroundColor: C.panel, borderRadius: 18, borderWidth: 1, borderColor: C.line, padding: 15, marginBottom: 16 },
  cardTitle: { color: C.white, fontSize: 14, fontWeight: "800", marginBottom: 12 }, input: { backgroundColor: C.bg, borderWidth: 1, borderColor: C.line, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 12, color: C.white, fontSize: 12 }, fieldLabel: { color: C.muted, fontSize: 8, letterSpacing: 1.5, fontWeight: "800", marginTop: 16, marginBottom: 9 },
  durationRow: { flexDirection: "row", flexWrap: "wrap", gap: 7 }, duration: { borderWidth: 1, borderColor: C.line, borderRadius: 10, paddingHorizontal: 11, paddingVertical: 9, backgroundColor: C.panel2 }, durationText: { color: C.silver, fontSize: 10 }, primaryButton: { backgroundColor: C.green, borderRadius: 12, padding: 13, alignItems: "center", marginTop: 17 }, primaryButtonText: { color: "#06120C", fontWeight: "900", fontSize: 12 }, secondaryButton: { borderWidth: 1, borderColor: C.line, borderRadius: 12, padding: 12, alignItems: "center", marginTop: 9 }, secondaryButtonText: { color: C.silver, fontWeight: "700", fontSize: 11 },
});

const ds: any = {
  desktopSafe: { flex: 1, backgroundColor: C.bg },
  desktopShell: { flex: 1, flexDirection: "row", backgroundColor: C.bg },
  desktopRail: { width: 190, backgroundColor: C.panel, borderRightWidth: 1, borderRightColor: C.line, padding: 18, justifyContent: "space-between" },
  desktopBrand: { paddingVertical: 12, marginBottom: 24 },
  desktopNav: { flexDirection: "row", alignItems: "center", gap: 12, padding: 13, borderRadius: 12, marginBottom: 7 },
  desktopNavActive: { backgroundColor: C.greenDark },
  desktopNavIcon: { color: C.muted, fontSize: 18, width: 22, textAlign: "center" },
  desktopNavText: { color: C.muted, fontSize: 13, fontWeight: "700" },
  desktopRailBottom: { borderTopWidth: 1, borderTopColor: C.line, paddingTop: 16, flexDirection: "row", alignItems: "center" },
  desktopUser: { color: C.silver, fontSize: 9, letterSpacing: 1, fontWeight: "800" },
  desktopListPane: { width: 320, borderRightWidth: 1, borderRightColor: C.line, padding: 16 },
  desktopPaneHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 15 },
  desktopPaneTitle: { color: C.white, fontSize: 21, fontWeight: "800" },
  desktopChatRow: { flexDirection: "row", alignItems: "center", padding: 11, borderRadius: 14, marginTop: 5 },
  desktopChatSelected: { backgroundColor: C.panel2, borderWidth: 1, borderColor: C.line },
  desktopEmpty: { flex: 1, justifyContent: "center", alignItems: "center" },
  desktopConversation: { flex: 1, minWidth: 300, backgroundColor: "#0B100D" },
  desktopChatHeader: { height: 76, flexDirection: "row", alignItems: "center", paddingHorizontal: 22, borderBottomWidth: 1, borderBottomColor: C.line, gap: 12 },
  desktopHeaderAction: { color: C.silver, fontSize: 20, marginLeft: "auto" },
  desktopMessages: { flex: 1, padding: 22, justifyContent: "center" },
  desktopDay: { alignSelf: "center", backgroundColor: C.panel2, borderRadius: 12, paddingHorizontal: 13, paddingVertical: 6 },
  desktopDayText: { color: C.muted, fontSize: 9, letterSpacing: 1.5, fontWeight: "800" },
  desktopEmptyChat: { alignItems: "center", justifyContent: "center", padding: 30 },
  desktopEmptyIcon: { color: C.green, fontSize: 34, marginBottom: 12 },
  desktopEmptyTitle: { color: C.white, fontSize: 19, fontWeight: "800" },
  desktopDemoNote: { color: C.muted, fontSize: 10, marginTop: 18, textAlign: "center" },
  desktopComposer: { height: 66, margin: 18, paddingHorizontal: 15, borderRadius: 18, backgroundColor: C.panel, borderWidth: 1, borderColor: C.line, flexDirection: "row", alignItems: "center", gap: 14 },
  desktopComposerIcon: { color: C.muted, fontSize: 20 },
  desktopComposerPlaceholder: { color: C.muted, fontSize: 13, flex: 1 },
  desktopSend: { width: 38, height: 38, borderRadius: 13, backgroundColor: C.green, alignItems: "center", justifyContent: "center" },
  desktopSendText: { color: C.bg, fontSize: 18, fontWeight: "900" },
  desktopInfoPane: { width: 240, backgroundColor: C.panel, borderLeftWidth: 1, borderLeftColor: C.line, padding: 18, alignItems: "center" },
  desktopInfoLabel: { color: C.muted, fontSize: 9, letterSpacing: 1.7, fontWeight: "800", alignSelf: "flex-start", marginBottom: 16 },
  desktopInfoAvatar: { marginTop: 20, alignItems: "center" },
  desktopInfoName: { color: C.white, fontSize: 16, fontWeight: "800", marginTop: 4 },
  desktopInfoStatus: { color: C.green, fontSize: 10, marginTop: 6 },
  desktopInfoDivider: { height: 1, backgroundColor: C.line, alignSelf: "stretch", marginVertical: 20 },
  desktopInfoMuted: { color: C.muted, fontSize: 10, lineHeight: 16, alignSelf: "flex-start" },
  desktopInfoCard: { alignSelf: "stretch", backgroundColor: C.panel2, borderRadius: 13, borderWidth: 1, borderColor: C.line, padding: 13, marginTop: 20 },
  desktopInfoCardTitle: { color: C.gold, fontSize: 11, fontWeight: "900", marginBottom: 6 },
  desktopInfoFooter: { flex: 1, justifyContent: "flex-end", paddingBottom: 10 },
};

