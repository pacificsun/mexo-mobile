import { Image } from "expo-image";
import { router, useFocusEffect } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useCallback, useState } from "react";
import {
  Alert,
  Platform,
  Pressable,
  SectionList,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Button } from "@/components/auth/button";
import { Brand, MaxContentWidth, Spacing } from "@/constants/theme";
import { groupPhotos, type Grouping } from "@/lib/group-photos";
import { deletePhoto, listPhotos, photoSource, type Photo } from "@/lib/photos";

const groups: { key: Grouping; label: string }[] = [
  { key: "week", label: "Week" },
  { key: "month", label: "Month" },
  { key: "year", label: "Year" },
];

export default function CameraScreen() {
  const [grouping, setGrouping] = useState<Grouping>("month");
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [selected, setSelected] = useState<Photo | null>(null);
  const [error, setError] = useState("");

  const reload = useCallback(async () => {
    try {
      setPhotos(await listPhotos());
      setError("");
    } catch {
      setError("Photos could not be loaded.");
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void reload();
    }, [reload]),
  );

  const sections = groupPhotos(photos, grouping).map((group) => ({
    title: group.title,
    data: chunk(group.photos, 3),
  }));

  async function remove(photo: Photo) {
    try {
      await deletePhoto(photo.id);
      setSelected(null);
      await reload();
    } catch {
      setError("The photo could not be deleted.");
    }
  }

  return (
    <SafeAreaView edges={["top", "left", "right"]} style={styles.safe}>
      <StatusBar style="light" />
      <SectionList
        sections={sections}
        keyExtractor={(row) => row.map((photo) => photo.id).join("-")}
        style={styles.list}
        contentContainerStyle={[
          styles.content,
          Platform.OS === "web" ? styles.webContent : null,
        ]}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.title}>Camera</Text>
            <View style={styles.segments}>
              {groups.map((group) => {
                const selectedGroup = group.key === grouping;
                return (
                  <Pressable
                    key={group.key}
                    accessibilityRole="button"
                    accessibilityState={{ selected: selectedGroup }}
                    onPress={() => setGrouping(group.key)}
                    style={[
                      styles.segment,
                      selectedGroup ? styles.segmentSelected : null,
                    ]}
                  >
                    <Text
                      style={[
                        styles.segmentLabel,
                        selectedGroup ? styles.segmentLabelSelected : null,
                      ]}
                    >
                      {group.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            <Button
              label="Take photo"
              onPress={() => router.push("/capture")}
            />
            {error ? <Text style={styles.error}>{error}</Text> : null}
          </View>
        }
        ListEmptyComponent={<Text style={styles.empty}>No photos yet.</Text>}
        renderSectionHeader={({ section }) => (
          <Text style={styles.section}>{section.title}</Text>
        )}
        renderItem={({ item }) => (
          <View style={styles.row}>
            {item.map((photo) => {
              const source = photoSource(photo);
              return (
                <Pressable
                  key={photo.id}
                  accessibilityRole="button"
                  accessibilityLabel="Open photo"
                  onPress={() => setSelected(photo)}
                  style={styles.tile}
                >
                  {source ? (
                    <Image
                      source={{ uri: source }}
                      style={styles.image}
                      contentFit="cover"
                    />
                  ) : null}
                </Pressable>
              );
            })}
            {Array.from({ length: 3 - item.length }, (_, index) => (
              <View key={`pad-${index}`} style={styles.pad} />
            ))}
          </View>
        )}
      />
      {selected ? (
        <PhotoDetail
          photo={selected}
          onClose={() => setSelected(null)}
          onDelete={() => {
            Alert.alert(
              "Delete photo",
              "This removes the photo from this phone.",
              [
                { text: "Cancel", style: "cancel" },
                {
                  text: "Delete",
                  style: "destructive",
                  onPress: () => {
                    void remove(selected);
                  },
                },
              ],
            );
          }}
        />
      ) : null}
    </SafeAreaView>
  );
}

function PhotoDetail({
  photo,
  onClose,
  onDelete,
}: {
  photo: Photo;
  onClose: () => void;
  onDelete: () => void;
}) {
  const source = photoSource(photo);
  const when = new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(photo.createdAt));

  return (
    <View style={styles.detail}>
      <SafeAreaView edges={["top", "left", "right"]} style={styles.detailSafe}>
        <StatusBar style="light" />
        <View style={styles.detailHeader}>
          <Pressable accessibilityRole="button" onPress={onClose}>
            <Text style={styles.link}>Close</Text>
          </Pressable>
        </View>
        {source ? (
          <Image
            source={{ uri: source }}
            style={styles.detailImage}
            contentFit="contain"
          />
        ) : null}
        <Text style={styles.detailDate}>{when}</Text>
        {photo.description ? (
          <Text style={styles.detailBody}>{photo.description}</Text>
        ) : null}
        <Button label="Delete" onPress={onDelete} />
      </SafeAreaView>
    </View>
  );
}

function chunk(photos: Photo[], size: number): Photo[][] {
  const rows: Photo[][] = [];
  for (let index = 0; index < photos.length; index += size) {
    rows.push(photos.slice(index, index + size));
  }
  return rows;
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Brand.background,
  },
  list: {
    flex: 1,
  },
  content: {
    width: "100%",
    maxWidth: MaxContentWidth,
    alignSelf: "center",
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.four,
    paddingBottom: Spacing.four,
    gap: Spacing.three,
  },
  webContent: {
    paddingTop: Spacing.six + Spacing.three,
  },
  header: {
    gap: Spacing.three,
    marginBottom: Spacing.three,
  },
  title: {
    color: Brand.textPrimary,
    fontSize: 32,
    lineHeight: 40,
    fontWeight: 600,
  },
  segments: {
    flexDirection: "row",
    backgroundColor: Brand.surface,
    borderRadius: Spacing.three,
    borderWidth: 1,
    borderColor: Brand.border,
    padding: Spacing.one,
    gap: Spacing.one,
  },
  segment: {
    flex: 1,
    alignItems: "center",
    borderRadius: Spacing.two,
    paddingVertical: Spacing.two,
  },
  segmentSelected: {
    backgroundColor: Brand.surfaceElevated,
  },
  segmentLabel: {
    color: Brand.textMuted,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: 600,
  },
  segmentLabelSelected: {
    color: Brand.textPrimary,
  },
  error: {
    color: Brand.error,
    fontSize: 14,
    lineHeight: 20,
  },
  empty: {
    color: Brand.textSecondary,
    fontSize: 16,
    lineHeight: 24,
  },
  section: {
    color: Brand.textSecondary,
    fontSize: 16,
    lineHeight: 24,
    fontWeight: 600,
    marginTop: Spacing.two,
    marginBottom: Spacing.two,
    backgroundColor: Brand.background,
  },
  row: {
    flexDirection: "row",
    gap: Spacing.one,
    marginBottom: Spacing.one,
  },
  tile: {
    flex: 1,
    aspectRatio: 1,
    borderRadius: Spacing.two,
    overflow: "hidden",
    backgroundColor: Brand.surface,
  },
  pad: {
    flex: 1,
    aspectRatio: 1,
  },
  image: {
    width: "100%",
    height: "100%",
  },
  detail: {
    ...StyleSheet.absoluteFill,
    backgroundColor: Brand.background,
  },
  detailSafe: {
    flex: 1,
    paddingHorizontal: Spacing.four,
    paddingBottom: Spacing.four,
    gap: Spacing.three,
  },
  detailHeader: {
    alignItems: "flex-end",
  },
  link: {
    color: Brand.textSecondary,
    fontSize: 16,
    lineHeight: 24,
    fontWeight: 600,
  },
  detailImage: {
    flex: 1,
    borderRadius: Spacing.three,
    backgroundColor: Brand.surface,
  },
  detailDate: {
    color: Brand.textMuted,
    fontSize: 14,
    lineHeight: 20,
  },
  detailBody: {
    color: Brand.textPrimary,
    fontSize: 16,
    lineHeight: 24,
  },
});
