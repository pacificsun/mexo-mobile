import { Image } from "expo-image";
import { SymbolView } from "expo-symbols";
import { Alert, Pressable, StyleSheet, View } from "react-native";

import { accentGradientImage, Brand } from "@/constants/theme";

type AvatarProps = {
  photoUri?: string | null;
  size?: number;
};

export function Avatar({ photoUri, size = 128 }: AvatarProps) {
  return (
    <View style={[styles.wrap, { width: size, height: size }]}>
      <View
        style={[
          styles.circle,
          { width: size, height: size, borderRadius: size / 2 },
        ]}
      >
        {photoUri ? (
          <Image source={{ uri: photoUri }} style={styles.photo} />
        ) : (
          <SymbolView
            name={{ ios: "person.fill", android: "person", web: "person" }}
            size={Math.round(size * 0.46)}
            tintColor={Brand.textSecondary}
          />
        )}
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Change photo"
        hitSlop={8}
        onPress={() => Alert.alert("Photo picker coming soon")}
        style={styles.badge}
      >
        <SymbolView
          name={{
            ios: "camera.fill",
            android: "photo_camera",
            web: "photo_camera",
          }}
          size={16}
          tintColor={Brand.textPrimary}
        />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignSelf: "center",
  },
  circle: {
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    backgroundColor: Brand.surfaceElevated,
    borderWidth: 1,
    borderColor: Brand.border,
  },
  photo: {
    width: "100%",
    height: "100%",
  },
  badge: {
    position: "absolute",
    right: 0,
    bottom: 0,
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    backgroundImage: accentGradientImage,
    borderWidth: 2,
    borderColor: Brand.background,
  },
});
