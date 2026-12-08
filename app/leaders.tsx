import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { Stack, useRouter } from "expo-router";
import React from "react";
import {
  ActivityIndicator,
  Alert,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, {
  ClipPath,
  Defs,
  G,
  LinearGradient,
  Path,
  Rect,
  Stop,
} from "react-native-svg";
import * as ImagePicker from "expo-image-picker";
import * as ImageManipulator from "expo-image-manipulator";
import { File } from "expo-file-system/next";
import { supabase } from "../lib/supabase";
import { HindiLabel } from "../components/common/HindiLabel";
import { Colors } from "../constants/colors";
import {
  currentLeaders,
  historicalLeaders,
  PoliticalLeader,
} from "../constants/leaders";

const positionColors: Record<string, { bg: string; text: string }> = {
  "मुखिया": { bg: "rgba(232,168,56,0.18)", text: "#B8860B" },
  "सरपंच": { bg: "rgba(76,175,80,0.14)", text: "#2E7D32" },
  "पैक्स": { bg: "rgba(33,150,243,0.14)", text: "#1565C0" },
  "समिति": { bg: "rgba(156,39,176,0.14)", text: "#7B1FA2" },
};

const positionTranslations: Record<string, string> = {
  "मुखिया": "Mukhiya",
  "सरपंच": "Sarpanch",
  "पैक्स": "PACS President",
  "समिति": "Panchayat Samiti",
};

const CurvedVillageHeader = ({
  width,
  topInset,
  onBack,
  onUpload,
  uploading,
}: {
  width: number;
  topInset: number;
  onBack: () => void;
  onUpload: () => void;
  uploading: boolean;
}) => {
  const headerHeight = topInset + 72;
  const wavePath = `M 0 0 H ${width} V ${headerHeight - 20} C ${width * 0.86} ${headerHeight - 7}, ${width * 0.68} ${headerHeight - 1}, ${width * 0.48} ${headerHeight - 9} C ${width * 0.30} ${headerHeight - 17}, ${width * 0.16} ${headerHeight - 24}, 0 ${headerHeight - 13} Z`;
  const accentCurvePath = `M 0 ${headerHeight - 13} C ${width * 0.16} ${headerHeight - 24}, ${width * 0.30} ${headerHeight - 17}, ${width * 0.48} ${headerHeight - 9} C ${width * 0.68} ${headerHeight - 1}, ${width * 0.86} ${headerHeight - 7}, ${width} ${headerHeight - 20}`;

  const sceneX = width - 148;
  const sceneY = headerHeight - 60;

  return (
    <View style={[styles.headerContainer, { height: headerHeight + 4 }]}>
      <Svg
        width={width}
        height={headerHeight + 4}
        style={StyleSheet.absoluteFill}
      >
        <Defs>
          <LinearGradient id="headerBg" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0%" stopColor="#5C4033" />
            <Stop offset="60%" stopColor="#654738" />
            <Stop offset="100%" stopColor="#4B3226" />
          </LinearGradient>
          <ClipPath id="headerWaveClip">
            <Path d={wavePath} />
          </ClipPath>
        </Defs>

        {/* Warm cream-gold rim along bottom curve */}
        <Path
          d={accentCurvePath}
          fill="none"
          stroke="#EAD3B7"
          strokeWidth={6}
        />

        {/* Main brown header with subtle village scenery silhouette */}
        <G clipPath="url(#headerWaveClip)">
          <Rect x={0} y={0} width={width} height={headerHeight} fill="url(#headerBg)" />

          {/* Rolling hill */}
          <Path
            d={`M ${width * 0.35} ${headerHeight} Q ${width * 0.65} ${headerHeight - 36}, ${width} ${headerHeight - 14} L ${width} ${headerHeight} Z`}
            fill="#472F24"
            opacity={0.55}
          />
          <Path
            d={`M ${width * 0.52} ${headerHeight} Q ${width * 0.78} ${headerHeight - 28}, ${width} ${headerHeight - 22} L ${width} ${headerHeight} Z`}
            fill="#3B251C"
            opacity={0.6}
          />

          {/* Subtle village trees & hut silhouette on bottom-right */}
          <G transform={`translate(${sceneX}, ${sceneY}) scale(0.85)`} opacity={0.34}>
            {/* Left trees */}
            <Rect x={14} y={40} width={4} height={24} rx={2} fill="#2A1912" />
            <Path
              d="M16 14 C7 14, 4 24, 6 33 C8 40, 24 40, 26 33 C28 24, 25 14, 16 14 Z"
              fill="#2A1912"
            />
            <Rect x={34} y={44} width={3.5} height={20} rx={1.5} fill="#2A1912" />
            <Path
              d="M36 24 C29 24, 27 32, 29 39 C31 44, 41 44, 43 39 C45 32, 43 24, 36 24 Z"
              fill="#2A1912"
            />

            {/* Village hut */}
            <Path
              d="M54 36 L80 18 L106 36 Z"
              fill="#2A1912"
            />
            <Rect x={60} y={36} width={40} height={26} rx={1} fill="#362118" />
            <Rect x={75} y={45} width={10} height={17} rx={1.5} fill="#21130D" />
            <Rect x={64} y={42} width={6} height={6} rx={1} fill="#8C6245" opacity={0.55} />
            <Rect x={90} y={42} width={6} height={6} rx={1} fill="#8C6245" opacity={0.55} />

            {/* Right tree */}
            <Rect x={122} y={38} width={4} height={26} rx={2} fill="#2A1912" />
            <Path
              d="M124 16 C115 16, 112 26, 114 35 C116 42, 132 42, 134 35 C136 26, 133 16, 124 16 Z"
              fill="#2A1912"
            />
          </G>
        </G>
      </Svg>

      <View style={[styles.headerContent, { paddingTop: topInset + 6 }]}>
        <TouchableOpacity
          style={styles.headerIconBtn}
          onPress={onBack}
          activeOpacity={0.7}
          accessibilityLabel="Go back"
        >
          <Ionicons name="arrow-back" size={23} color={Colors.white} />
        </TouchableOpacity>

        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Painal Village</Text>
          <Text style={styles.headerSubtitle}>Our Village • Our Family</Text>
        </View>

        <TouchableOpacity
          style={styles.headerIconBtn}
          onPress={onUpload}
          disabled={uploading}
          activeOpacity={0.7}
          accessibilityLabel="Upload leader photo"
        >
          {uploading ? (
            <ActivityIndicator size="small" color={Colors.white} />
          ) : (
            <Ionicons
              name="cloud-upload-outline"
              size={22}
              color={Colors.white}
            />
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
};

const CurrentLeaderCard = ({
  leader,
  onImagePress,
}: {
  leader: PoliticalLeader;
  onImagePress: (url: string) => void;
}) => {
  const hasImage = !!leader.imageUrl;
  const fallbackUrl = `https://api.dicebear.com/7.x/thumbs/png?seed=${encodeURIComponent(
    leader.englishName
  )}&backgroundColor=0f4c81&size=120`;
  const displayUrl = hasImage ? leader.imageUrl : fallbackUrl;
  const posColor = positionColors[leader.position] || {
    bg: "rgba(232,168,56,0.16)",
    text: Colors.accentDark,
  };

  return (
    <TouchableOpacity
      style={styles.leaderCard}
      onPress={() => onImagePress(displayUrl)}
      activeOpacity={0.85}
    >
      <View style={styles.leaderAvatarWrap}>
        <Image
          source={{ uri: displayUrl }}
          style={[
            styles.leaderAvatar,
            hasImage ? styles.leaderAvatarBordered : styles.leaderAvatarFallback,
          ]}
          contentFit="cover"
          transition={200}
        />
        {hasImage && <View style={styles.leaderOnlineDot} />}
      </View>

      <View style={styles.cardAccentBar} />

      <View style={styles.leaderCardBody}>
        <Text style={styles.leaderCardTitle} numberOfLines={1}>
          {positionTranslations[leader.position] || leader.position}
        </Text>

        <Text style={styles.leaderCardName} numberOfLines={1}>
          {leader.englishName}
          {"  "}
          <HindiLabel style={styles.leaderCardNameHi}>{leader.name}</HindiLabel>
        </Text>

        <View style={styles.leaderMetaRow}>
          <View style={styles.locationPill}>
            <Ionicons
              name="location-outline"
              size={12}
              color={Colors.textLight}
            />
            <Text style={styles.locationPillText} numberOfLines={1}>
              {leader.place}
              {leader.hindiPlace ? `, ${leader.hindiPlace}` : ""}
            </Text>
          </View>

          <View style={[styles.rolePill, { backgroundColor: posColor.bg }]}>
            <HindiLabel style={[styles.rolePillText, { color: posColor.text }]}>
              {leader.position}
            </HindiLabel>
          </View>
        </View>
      </View>

      <Ionicons
        name="chevron-forward"
        size={18}
        color={Colors.primaryDark}
        style={styles.cardChevron}
      />
    </TouchableOpacity>
  );
};

const LeaderCard = ({
  leader,
  isCurrent = false,
  onImagePress,
}: {
  leader: PoliticalLeader;
  isCurrent?: boolean;
  onImagePress: (url: string) => void;
}) => {
  const hasImage = !!leader.imageUrl;
  const fallbackUrl = `https://api.dicebear.com/7.x/thumbs/png?seed=${encodeURIComponent(
    leader.englishName
  )}&backgroundColor=dbeafe&size=120`;
  const displayUrl = hasImage ? leader.imageUrl : fallbackUrl;

  const posColor = positionColors[leader.position] || {
    bg: "rgba(232,168,56,0.15)",
    text: Colors.primary,
  };

  return (
    <TouchableOpacity
      style={[styles.leaderCard, isCurrent && styles.leaderCardCurrent]}
      onPress={() => onImagePress(displayUrl)}
      activeOpacity={0.85}
    >
      <View style={styles.histAvatarWrap}>
        <Image
          source={{ uri: displayUrl }}
          style={[
            styles.histAvatarImage,
            hasImage && styles.leaderAvatarBordered,
          ]}
          contentFit="cover"
          transition={200}
        />
      </View>

      <View style={styles.histAccentBar} />

      <View style={styles.leaderCardBody}>
        <Text style={styles.nameEn} numberOfLines={1}>
          {leader.englishName}
        </Text>
        <HindiLabel style={styles.nameHi} numberOfLines={1}>
          {leader.name}
        </HindiLabel>
        <View style={styles.leaderMetaRow}>
          <View style={[styles.rolePill, { backgroundColor: posColor.bg }]}>
            <HindiLabel style={[styles.rolePillText, { color: posColor.text }]}>
              {leader.position}
            </HindiLabel>
          </View>
          <View style={styles.locationPill}>
            <Ionicons
              name="location-outline"
              size={11}
              color={Colors.textLight}
            />
            <Text style={styles.locationPillText} numberOfLines={1}>
              {leader.place}
            </Text>
          </View>
        </View>
      </View>

      {isCurrent ? (
        <View style={styles.activeChip}>
          <View style={styles.activeDot} />
          <Text style={styles.activeText}>Active</Text>
        </View>
      ) : (
        <Ionicons
          name="chevron-forward"
          size={17}
          color={Colors.textLight}
          style={styles.cardChevron}
        />
      )}
    </TouchableOpacity>
  );
};

export default function LeadersScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const scrollRef = React.useRef<ScrollView>(null);
  const [activeTab, setActiveTab] = React.useState<"current" | "past">("current");
  const [selectedImage, setSelectedImage] = React.useState<string | null>(null);
  const [uploading, setUploading] = React.useState(false);

  const handleTabChange = (tab: "current" | "past") => {
    setActiveTab(tab);
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  };

  const handleUpload = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 1,
      });

      if (!result.canceled) {
        setUploading(true);
        const asset = result.assets[0];

        const manipResult = await ImageManipulator.manipulateAsync(
          asset.uri,
          [{ resize: { width: 500 } }],
          { compress: 0.7, format: ImageManipulator.SaveFormat.WEBP },
        );

        const fileName = `leaders/${Date.now()}.webp`;
        const file = new File(manipResult.uri);
        const arrayBuffer = await file.arrayBuffer();

        const { error: uploadError } = await supabase.storage
          .from("painal_village")
          .upload(fileName, arrayBuffer, {
            contentType: "image/webp",
            cacheControl: "0",
          });

        if (uploadError) throw uploadError;

        Alert.alert(
          "Success",
          `Photo uploaded to Supabase as ${fileName}! You can now copy its URL from the dashboard.`,
        );
      }
    } catch (err: any) {
      console.error(err);
      Alert.alert("Error", err.message || "Failed to upload photo");
    } finally {
      setUploading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />

      {/* Curved Village Header */}
      <CurvedVillageHeader
        width={width}
        topInset={insets.top}
        onBack={() => router.back()}
        onUpload={handleUpload}
        uploading={uploading}
      />

      {/* Top Segmented Menu Bar: Current vs Past Leaders */}
      <View style={styles.tabBarWrap}>
        <View style={styles.tabBar} accessibilityRole="tablist">
          <TouchableOpacity
            style={[
              styles.tabBtn,
              activeTab === "current" && styles.tabBtnActive,
            ]}
            onPress={() => handleTabChange("current")}
            activeOpacity={0.85}
            accessibilityRole="tab"
            accessibilityState={{ selected: activeTab === "current" }}
          >
            <MaterialCommunityIcons
              name="crown"
              size={17}
              color={
                activeTab === "current" ? Colors.accentLight : Colors.textLight
              }
              style={styles.tabIcon}
            />
            <Text
              style={[
                styles.tabLabel,
                activeTab === "current" && styles.tabLabelActive,
              ]}
              numberOfLines={1}
            >
              Current Leaders
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tabBtn, activeTab === "past" && styles.tabBtnActive]}
            onPress={() => handleTabChange("past")}
            activeOpacity={0.85}
            accessibilityRole="tab"
            accessibilityState={{ selected: activeTab === "past" }}
          >
            <MaterialCommunityIcons
              name="history"
              size={17}
              color={
                activeTab === "past" ? Colors.accentLight : Colors.textLight
              }
              style={styles.tabIcon}
            />
            <Text
              style={[
                styles.tabLabel,
                activeTab === "past" && styles.tabLabelActive,
              ]}
              numberOfLines={1}
            >
              Past Leaders
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        ref={scrollRef}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, 20) + 24 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {activeTab === "current" ? (
          /* Current Leaders Section */
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionIconCircle}>
                <MaterialCommunityIcons
                  name="crown"
                  size={21}
                  color="#D9911E"
                />
              </View>
              <View>
                <Text style={styles.sectionTitle}>Village Leaders</Text>
                <Text style={styles.sectionSubtitle}>Our respected leaders</Text>
              </View>
            </View>

            {currentLeaders.map((leader, index) => (
              <CurrentLeaderCard
                key={`current-${index}`}
                leader={leader}
                onImagePress={setSelectedImage}
              />
            ))}
          </View>
        ) : (
          /* Past / Historical Leaders Section */
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionIconCircle}>
                <MaterialCommunityIcons
                  name="history"
                  size={21}
                  color="#D9911E"
                />
              </View>
              <View>
                <Text style={styles.sectionTitle}>Past Leaders</Text>
                <HindiLabel style={styles.sectionTitleHi}>
                  ऐतिहासिक नेता
                </HindiLabel>
              </View>
            </View>

            {historicalLeaders.map((termData, tIndex) => (
              <View key={`term-${tIndex}`} style={styles.termBlock}>
                <View style={styles.termHeader}>
                  <View style={styles.termLine} />
                  <View style={styles.termBadge}>
                    <Ionicons
                      name="calendar-outline"
                      size={12}
                      color={Colors.primary}
                      style={{ marginRight: 6 }}
                    />
                    <Text style={styles.termText}>{termData.term}</Text>
                  </View>
                  <View style={styles.termLine} />
                </View>

                {termData.leaders.map((leader, lIndex) => (
                  <LeaderCard
                    key={`hist-${tIndex}-${lIndex}`}
                    leader={leader}
                    isCurrent={false}
                    onImagePress={setSelectedImage}
                  />
                ))}
              </View>
            ))}
          </View>
        )}

        {/* Footer */}
        <View style={styles.footerContainer}>
          <Text style={styles.footerText}>
            Honoring those who served our village
          </Text>
          <HindiLabel style={styles.footerHindi}>
            हमारे गाँव की सेवा करने वालों को सम्मान
          </HindiLabel>
        </View>
      </ScrollView>

      {/* Fullscreen Image Modal */}
      <Modal visible={!!selectedImage} transparent={true} animationType="fade">
        <View style={styles.modalOverlay}>
          <TouchableOpacity
            style={styles.modalCloseBtn}
            onPress={() => setSelectedImage(null)}
          >
            <Ionicons name="close" size={28} color={Colors.white} />
          </TouchableOpacity>
          {selectedImage && (
            <Image
              source={{ uri: selectedImage }}
              style={styles.fullScreenImage}
              contentFit="contain"
            />
          )}
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FAF2E8",
  },

  // Curved Village Header
  headerContainer: {
    width: "100%",
    zIndex: 10,
  },
  headerContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 18,
  },
  headerIconBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  headerCenter: {
    alignItems: "center",
    flex: 1,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: Colors.white,
    letterSpacing: 0.2,
  },
  headerSubtitle: {
    fontSize: 12.5,
    color: "rgba(255, 255, 255, 0.85)",
    marginTop: 2,
    letterSpacing: 0.2,
  },

  // Top Segmented Menu Bar
  tabBarWrap: {
    paddingHorizontal: 18,
    paddingTop: 6,
    paddingBottom: 10,
  },
  tabBar: {
    flexDirection: "row",
    backgroundColor: "#EFE2D1",
    borderRadius: 16,
    padding: 4,
    borderWidth: 1,
    borderColor: "#E5D3BC",
  },
  tabBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: 12,
  },
  tabBtnActive: {
    backgroundColor: Colors.primary,
    shadowColor: Colors.primaryDark,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.16,
    shadowRadius: 4,
    elevation: 3,
  },
  tabIcon: {
    marginRight: 6,
  },
  tabLabel: {
    fontSize: 13.5,
    fontWeight: "600",
    color: "#6B5A4C",
  },
  tabLabelActive: {
    color: Colors.white,
    fontWeight: "700",
  },

  scrollContent: {
    paddingTop: 8,
  },

  // Sections
  section: {
    marginBottom: 22,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 14,
    paddingHorizontal: 20,
  },
  sectionIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#F5E3C5",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: "#1F150E",
    letterSpacing: 0.1,
  },
  sectionSubtitle: {
    fontSize: 13,
    color: "#6B5A4C",
    marginTop: 1,
  },
  sectionTitleHi: {
    fontSize: 12.5,
    color: "#6B5A4C",
    marginTop: 1,
  },

  // Leader Cards (Screenshot Style)
  leaderCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.white,
    marginHorizontal: 18,
    marginBottom: 12,
    borderRadius: 18,
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: "#EFE3D3",
    shadowColor: "#5C4033",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  leaderCardCurrent: {
    borderColor: Colors.accent,
    borderLeftWidth: 4,
    borderLeftColor: Colors.accent,
  },
  leaderAvatarWrap: {
    position: "relative",
    width: 58,
    height: 58,
    marginRight: 12,
  },
  leaderAvatar: {
    width: 58,
    height: 58,
    borderRadius: 15,
    backgroundColor: "#FAF2E8",
  },
  leaderAvatarBordered: {
    borderWidth: 1.5,
    borderColor: "#E8A838",
  },
  leaderAvatarFallback: {
    borderRadius: 20,
  },
  leaderOnlineDot: {
    position: "absolute",
    bottom: -1,
    right: -1,
    width: 15,
    height: 15,
    borderRadius: 7.5,
    backgroundColor: "#2E8B3D",
    borderWidth: 2.5,
    borderColor: Colors.white,
  },
  cardAccentBar: {
    width: 3.5,
    alignSelf: "stretch",
    marginVertical: 2,
    borderRadius: 2,
    backgroundColor: "#E8A838",
    marginRight: 12,
  },
  leaderCardBody: {
    flex: 1,
  },
  leaderCardTitle: {
    fontSize: 15.5,
    fontWeight: "700",
    color: "#1F150E",
    letterSpacing: 0.1,
  },
  leaderCardName: {
    fontSize: 13,
    fontWeight: "600",
    color: "#4B382A",
    marginTop: 2,
  },
  leaderCardNameHi: {
    fontSize: 12.5,
    fontWeight: "400",
    color: "#7B6858",
  },
  leaderMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 6,
    marginTop: 7,
  },
  locationPill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FAF2E8",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  locationPillText: {
    fontSize: 11.5,
    color: "#5E4D3F",
    marginLeft: 4,
    fontWeight: "500",
  },
  rolePill: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  rolePillText: {
    fontSize: 11,
    fontWeight: "700",
  },
  cardChevron: {
    marginLeft: 8,
  },

  // Historical Leader Avatar & Text
  histAvatarWrap: {
    width: 50,
    height: 50,
    borderRadius: 14,
    overflow: "hidden",
    marginRight: 12,
    backgroundColor: "#FAF2E8",
  },
  histAvatarImage: {
    width: "100%",
    height: "100%",
    borderRadius: 14,
  },
  histAccentBar: {
    width: 3,
    alignSelf: "stretch",
    marginVertical: 2,
    borderRadius: 2,
    backgroundColor: "#E6D2B8",
    marginRight: 12,
  },
  nameEn: {
    fontSize: 15,
    fontWeight: "700",
    color: "#1F150E",
    letterSpacing: 0.1,
  },
  nameHi: {
    fontSize: 12.5,
    color: "#7B6858",
    marginTop: 1,
  },

  // Active Chip
  activeChip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(76,175,80,0.1)",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    marginLeft: 6,
  },
  activeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#4CAF50",
    marginRight: 4,
  },
  activeText: {
    fontSize: 9,
    fontWeight: "700",
    color: "#2E7D32",
    textTransform: "uppercase",
    letterSpacing: 0.3,
  },

  // Timeline
  termBlock: {
    marginBottom: 16,
  },
  termHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    marginTop: 4,
    paddingHorizontal: 18,
  },
  termLine: {
    flex: 1,
    height: 1,
    backgroundColor: "#E5D3BC",
  },
  termBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.white,
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#EFE3D3",
    marginHorizontal: 12,
    shadowColor: Colors.cardShadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 1,
    shadowRadius: 3,
    elevation: 1,
  },
  termText: {
    fontSize: 13,
    fontWeight: "700",
    color: Colors.text,
    letterSpacing: 0.8,
  },

  // Footer
  footerContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 28,
    marginTop: 4,
    opacity: 0.7,
  },
  footerText: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.textMuted,
    marginTop: 10,
  },
  footerHindi: {
    fontSize: 12,
    color: Colors.textMuted,
    marginTop: 4,
  },

  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.9)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalCloseBtn: {
    position: "absolute",
    top: 50,
    right: 20,
    zIndex: 10,
    padding: 10,
    backgroundColor: "rgba(255,255,255,0.1)",
    borderRadius: 20,
  },
  fullScreenImage: {
    width: "100%",
    height: "80%",
  },
});
