import { SymbolView } from "expo-symbols";
import { useEffect, useRef, useState } from "react";
import {
  Keyboard,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type ScrollViewInstance,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BIRTH_YEARS, MONTHS } from "@/constants/profile";
import { Brand, MaxContentWidth, Spacing } from "@/constants/theme";
import { formatBirth } from "@/context/profile";

const ITEM_HEIGHT = 44;
const VISIBLE_ROWS = 5;
const DEFAULT_MONTH = 6;
const DEFAULT_YEAR = 1996;

type MonthYearFieldProps = {
  month: number | null;
  year: number | null;
  onChange: (month: number, year: number) => void;
};

export function MonthYearField({ month, year, onChange }: MonthYearFieldProps) {
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState(false);
  const [startMonthIndex, setStartMonthIndex] = useState(() =>
    monthToIndex(month),
  );
  const [startYearIndex, setStartYearIndex] = useState(() => yearToIndex(year));
  const monthIndexRef = useRef(startMonthIndex);
  const yearIndexRef = useRef(startYearIndex);
  const birth = formatBirth(month, year);

  function openPicker() {
    Keyboard.dismiss();
    const nextMonthIndex = monthToIndex(month);
    const nextYearIndex = yearToIndex(year);
    monthIndexRef.current = nextMonthIndex;
    yearIndexRef.current = nextYearIndex;
    setStartMonthIndex(nextMonthIndex);
    setStartYearIndex(nextYearIndex);
    setOpen(true);
  }

  function close() {
    setOpen(false);
  }

  function confirm() {
    const nextYear = BIRTH_YEARS[yearIndexRef.current];
    if (nextYear == null) {
      return;
    }
    onChange(monthIndexRef.current + 1, nextYear);
    setOpen(false);
  }

  return (
    <View style={styles.field}>
      <Text style={styles.label}>Birth</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={birth ? `Birth, ${birth}` : "Birth, Select"}
        onPress={openPicker}
        style={({ pressed }) => [styles.surface, pressed && styles.pressed]}
      >
        <Text style={[styles.value, birth ? null : styles.placeholder]}>
          {birth || "Select"}
        </Text>
        <SymbolView
          name={{
            ios: "chevron.down",
            android: "expand_more",
            web: "expand_more",
          }}
          size={18}
          tintColor={Brand.textMuted}
        />
      </Pressable>
      <Modal
        animationType="slide"
        transparent
        visible={open}
        statusBarTranslucent
        onRequestClose={close}
      >
        <View style={styles.backdrop}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close"
            onPress={close}
            style={styles.backdropPress}
          />
          <View
            style={[
              styles.sheet,
              { paddingBottom: Spacing.three + insets.bottom },
            ]}
          >
            <View style={styles.toolbar}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Cancel"
                hitSlop={8}
                onPress={close}
                style={styles.toolbarButton}
              >
                <Text style={styles.cancel}>Cancel</Text>
              </Pressable>
              <View pointerEvents="none" style={styles.toolbarTitleWrap}>
                <Text accessibilityRole="header" style={styles.toolbarTitle}>
                  Birth
                </Text>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Done"
                hitSlop={8}
                onPress={confirm}
                style={[styles.toolbarButton, styles.toolbarButtonEnd]}
              >
                <Text style={styles.done}>Done</Text>
              </Pressable>
            </View>
            {open ? (
              <View style={styles.wheels}>
                <View pointerEvents="none" style={styles.highlight} />
                <View style={styles.columns}>
                  <Wheel
                    items={MONTHS}
                    initialIndex={startMonthIndex}
                    indexRef={monthIndexRef}
                  />
                  <Wheel
                    items={BIRTH_YEARS}
                    initialIndex={startYearIndex}
                    indexRef={yearIndexRef}
                  />
                </View>
              </View>
            ) : null}
          </View>
        </View>
      </Modal>
    </View>
  );
}

function Wheel({
  items,
  initialIndex,
  indexRef,
}: {
  items: readonly (string | number)[];
  initialIndex: number;
  indexRef: { current: number };
}) {
  const listRef = useRef<ScrollViewInstance>(null);
  const synced = useRef(false);
  const touched = useRef(false);

  function align() {
    if (touched.current) {
      return;
    }
    listRef.current?.scrollTo({
      y: initialIndex * ITEM_HEIGHT,
      animated: false,
    });
  }

  useEffect(() => {
    const y = initialIndex * ITEM_HEIGHT;
    const run = () => {
      if (touched.current) {
        return;
      }
      listRef.current?.scrollTo({ y, animated: false });
    };
    const frame = requestAnimationFrame(run);
    const timer = setTimeout(run, 50);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
    };
  }, [initialIndex]);

  function consume(offset: number) {
    const expected = initialIndex * ITEM_HEIGHT;
    if (!synced.current && expected > 0 && offset < 1) {
      return;
    }
    synced.current = true;
    indexRef.current = indexFromOffset(offset, items.length);
  }

  return (
    <ScrollView
      ref={listRef}
      style={styles.column}
      contentContainerStyle={styles.columnContent}
      contentOffset={{ x: 0, y: initialIndex * ITEM_HEIGHT }}
      snapToInterval={ITEM_HEIGHT}
      snapToAlignment="start"
      decelerationRate="fast"
      disableIntervalMomentum
      nestedScrollEnabled
      showsVerticalScrollIndicator={false}
      contentInsetAdjustmentBehavior="never"
      scrollEventThrottle={16}
      onLayout={align}
      onScrollBeginDrag={() => {
        touched.current = true;
      }}
      onScroll={(event) => consume(event.nativeEvent.contentOffset.y)}
      onScrollEndDrag={(event) => consume(event.nativeEvent.contentOffset.y)}
      onMomentumScrollEnd={(event) =>
        consume(event.nativeEvent.contentOffset.y)
      }
    >
      {items.map((item) => (
        <View key={item} style={styles.item}>
          <Text style={styles.itemText}>{item}</Text>
        </View>
      ))}
    </ScrollView>
  );
}

function monthToIndex(month: number | null) {
  if (month == null || month < 1 || month > MONTHS.length) {
    return DEFAULT_MONTH - 1;
  }
  return month - 1;
}

function yearToIndex(year: number | null) {
  const fallback = BIRTH_YEARS.indexOf(DEFAULT_YEAR);
  if (year == null) {
    return fallback;
  }
  const index = BIRTH_YEARS.indexOf(year);
  return index === -1 ? fallback : index;
}

function indexFromOffset(offset: number, count: number) {
  const index = Math.round(offset / ITEM_HEIGHT);
  if (index < 0) {
    return 0;
  }
  if (index > count - 1) {
    return count - 1;
  }
  return index;
}

const styles = StyleSheet.create({
  field: {
    gap: Spacing.one,
  },
  label: {
    color: Brand.textSecondary,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: 600,
  },
  surface: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.two,
    backgroundColor: Brand.surface,
    borderWidth: 1,
    borderColor: Brand.border,
    borderRadius: Spacing.three,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
  },
  pressed: {
    opacity: 0.85,
  },
  value: {
    flex: 1,
    color: Brand.textPrimary,
    fontSize: 16,
    lineHeight: 22,
  },
  placeholder: {
    color: Brand.textMuted,
  },
  backdrop: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(8, 6, 14, 0.72)",
  },
  backdropPress: {
    flex: 1,
  },
  sheet: {
    width: "100%",
    maxWidth: MaxContentWidth,
    alignSelf: "center",
    backgroundColor: Brand.background,
    borderTopLeftRadius: Spacing.four,
    borderTopRightRadius: Spacing.four,
    borderTopWidth: 1,
    borderColor: Brand.border,
    overflow: "hidden",
  },
  toolbar: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Spacing.three,
  },
  toolbarTitleWrap: {
    ...StyleSheet.absoluteFill,
    alignItems: "center",
    justifyContent: "center",
  },
  toolbarTitle: {
    color: Brand.textPrimary,
    fontSize: 17,
    lineHeight: 22,
    fontWeight: 600,
  },
  toolbarButton: {
    minWidth: 64,
    height: 44,
    justifyContent: "center",
  },
  toolbarButtonEnd: {
    alignItems: "flex-end",
  },
  cancel: {
    color: Brand.textSecondary,
    fontSize: 16,
    lineHeight: 22,
    fontWeight: 600,
  },
  done: {
    color: Brand.primary,
    fontSize: 16,
    lineHeight: 22,
    fontWeight: 600,
  },
  wheels: {
    height: ITEM_HEIGHT * VISIBLE_ROWS,
    marginHorizontal: Spacing.three,
    marginBottom: Spacing.two,
  },
  highlight: {
    position: "absolute",
    left: 0,
    right: 0,
    top: ITEM_HEIGHT * 2,
    height: ITEM_HEIGHT,
    borderRadius: 8,
    backgroundColor: Brand.surfaceElevated,
  },
  columns: {
    flex: 1,
    flexDirection: "row",
  },
  column: {
    flex: 1,
  },
  columnContent: {
    paddingVertical: ITEM_HEIGHT * 2,
  },
  item: {
    height: ITEM_HEIGHT,
    alignItems: "center",
    justifyContent: "center",
  },
  itemText: {
    color: Brand.textPrimary,
    fontSize: 16,
    lineHeight: 22,
    fontWeight: 600,
  },
});
