import {
  BottomSheetBackdrop,
  BottomSheetModal,
  BottomSheetScrollView,
  type BottomSheetBackdropProps,
} from '@gorhom/bottom-sheet';
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  type ElementRef,
} from 'react';
import { Image, Platform, Pressable, Text, View } from 'react-native';
import { FullWindowOverlay } from 'react-native-screens';
import { SvgUri } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import Icon from './Icon';
import styles from '../assets/style/BottomSheetSelectStyle';

export type BottomSheetSelectOption = {
  id: string;
  label: string;
  leftIconAsset?: any;
};

type Props = {
  visible: boolean;
  title: string;
  options: BottomSheetSelectOption[];
  selectedId: string | null;
  onClose: () => void;
  onSelect: (option: BottomSheetSelectOption) => void;
  sheetName?: string;
  snapPoints?: string[];
};

const SNAP_POINTS = ['55%', '80%'] as const;

/** iOS native-stack needs FullWindowOverlay; Android uses default host. */
const iosContainerComponent =
  Platform.OS === 'ios'
    ? ({ children }: { children?: React.ReactNode }) => (
        <FullWindowOverlay>{children}</FullWindowOverlay>
      )
    : undefined;

export default function BottomSheetSelect({
  visible,
  title,
  options,
  selectedId,
  onClose,
  onSelect,
  sheetName = 'common-bottomsheet-select',
  snapPoints = ['80%'],
}: Props) {
  const insets = useSafeAreaInsets();
  const sheetRef = useRef<ElementRef<typeof BottomSheetModal>>(null);
  const visibleRef = useRef(visible);

  const scrollContentStyle = useMemo(
    () => [
      styles.scrollContent,
      { paddingBottom: Math.max(insets.bottom, 12) + 8 },
    ],
    [insets.bottom],
  );

  useEffect(() => {
    visibleRef.current = visible;
  }, [visible]);

  useEffect(() => {
    let cancelled = false;
    let frame = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;

    if (visible) {
      frame = requestAnimationFrame(() => {
        timer = setTimeout(() => {
          if (cancelled || !visibleRef.current) return;
          sheetRef.current?.present();
        }, 50);
      });
    } else {
      sheetRef.current?.dismiss();
    }

    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      if (timer) clearTimeout(timer);
    };
  }, [visible]);

  const handleDismiss = useCallback(() => {
    onClose();
  }, [onClose]);

  const renderBackdrop = useCallback(
    (props: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop
        {...props}
        disappearsOnIndex={-1}
        appearsOnIndex={0}
        opacity={0.35}
        pressBehavior="close"
      />
    ),
    [],
  );

  const closeSheet = () => {
    sheetRef.current?.dismiss();
  };

  const hasIcons = useMemo(
    () => options.some(option => !!option.leftIconAsset),
    [options],
  );

  return (
    <BottomSheetModal
      ref={sheetRef}
      name={sheetName}
      snapPoints={[...snapPoints]}
      enableDynamicSizing={false}
      enablePanDownToClose
      enableHandlePanningGesture
      enableContentPanningGesture={false}
      topInset={insets.top}
      backdropComponent={renderBackdrop}
      onDismiss={handleDismiss}
      handleIndicatorStyle={styles.handleIndicator}
      backgroundStyle={styles.sheetBackground}
      android_keyboardInputMode="adjustResize"
      containerComponent={iosContainerComponent}
    >
      {/* Same as FilterOptionsModal: ScrollView must be the direct child.
          Nesting it in BottomSheetView collapses content → blank sheet. */}
      <BottomSheetScrollView
        contentContainerStyle={scrollContentStyle}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.headerRow}>
          <Text style={styles.headerTitle}>{title}</Text>
          <Pressable
            style={styles.closeBtn}
            onPress={closeSheet}
            hitSlop={12}
            accessibilityLabel={`Close ${title}`}
          >
            <Icon family="Ionicons" name="close" size={24} color="#9BA6B7" />
          </Pressable>
        </View>

        {options.map((option, idx) => {
          const iconUri = option.leftIconAsset
            ? Image.resolveAssetSource(option.leftIconAsset)?.uri ?? ''
            : '';
          const selected = selectedId === option.id;
          return (
            <Pressable
              key={option.id}
              style={[
                styles.optionRow,
                idx === options.length - 1 ? styles.optionRowLast : null,
              ]}
              onPress={() => {
                onSelect(option);
                closeSheet();
              }}
            >
              <View style={styles.optionLeft}>
                {hasIcons ? (
                  <View style={styles.optionIconCircle}>
                    {iconUri ? (
                      <SvgUri uri={iconUri} width={20} height={20} />
                    ) : null}
                  </View>
                ) : null}
                <Text
                  style={[
                    styles.optionText,
                    selected ? styles.optionTextSelected : null,
                  ]}
                >
                  {option.label}
                </Text>
              </View>
              {selected ? (
                <Icon family="Feather" name="check" size={18} color="#0355AC" />
              ) : null}
            </Pressable>
          );
        })}
      </BottomSheetScrollView>
    </BottomSheetModal>
  );
}
