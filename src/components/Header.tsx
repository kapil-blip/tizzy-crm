import React, { useRef } from 'react';
import {
  Image,
  ImageSourcePropType,
  LayoutRectangle,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { SvgProps } from 'react-native-svg';
import Icon from './Icon';
import { COLORS } from '../assets/themes/colors';
import BellIcon from '../assets/images/bellicon.svg';
import { useAppSelector } from '../store/hooks';
import { navigate } from '../navigation/NavigationService';

type SvgIconComponent = React.ComponentType<SvgProps>;

type HeaderProps = {
  title: string;
  /** When set, replaces the default title text (e.g. avatar + name row). */
  titleContent?: React.ReactNode;

  leftIconType?: 'back' | 'menu';
  rightIconName?: string;

  leftIconAsset?: ImageSourcePropType | SvgIconComponent | React.ReactElement;
  rightIconAsset?: React.ReactNode | SvgIconComponent;

  leftIconAssetType?: 'auto' | 'svg' | 'image';
  rightIconAssetType?: 'auto' | 'svg' | 'image';

  rightBadgeCount?: number;

  /** Shows notification + chat icons (Home-style) on the right. */
  showNotificationAndChat?: boolean;

  /** Custom right-side actions (e.g. quotation % and deals icons). */
  rightActions?: React.ReactNode;

  hideRightIcon?: boolean;
  hideLeftIcon?: boolean;

  onLeftPress?: () => void;
  onRightPress?: () => void;

  onRightIconLayout?: (layout: LayoutRectangle) => void;
};

const LEFT_ASSET_SIZE = 22;
const RIGHT_ASSET_SIZE = 22;

function renderHeaderAsset(
  asset:
    | ImageSourcePropType
    | SvgIconComponent
    | React.ReactElement
    | React.ReactNode
    | undefined,
  size: number,
): React.ReactNode {
  if (asset == null || asset === false) {
    return null;
  }

  if (React.isValidElement(asset)) {
    return asset;
  }

  if (typeof asset === 'function') {
    const Cmp = asset as SvgIconComponent;

    return <Cmp width={size} height={size} />;
  }

  return (
    <Image
      source={asset as ImageSourcePropType}
      style={{
        width: size,
        height: size,
      }}
      resizeMode="contain"
    />
  );
}

function formatBadgeCount(count: number) {
  return count > 99 ? '99+' : String(count);
}

export default function Header({
  title,
  titleContent,

  // IMPORTANT:
  // No default icon anymore
  leftIconType,
  rightIconName,

  leftIconAsset,
  rightIconAsset,

  leftIconAssetType: _leftIconAssetType = 'auto',
  rightIconAssetType: _rightIconAssetType = 'auto',

  rightBadgeCount = 0,
  showNotificationAndChat = false,
  rightActions,

  hideRightIcon = false,
  hideLeftIcon = false,

  onLeftPress,
  onRightPress,
  onRightIconLayout,
}: HeaderProps) {
  const rightIconRef = useRef<View>(null);
  const unreadCount = useAppSelector(
    state => state.notifications.unreadCount,
  );
  const chatUnreadCount = useAppSelector(state => state.chat.unreadCount);

  const leftIconName =
    leftIconType === 'back'
      ? 'chevron-back'
      : 'menu-outline';

  /**
   * Show left icon only when:
   * - leftIconType is provided
   * OR
   * - leftIconAsset is provided
   */
  const hasLeftIcon =
    !hideLeftIcon &&
    (!!leftIconType || !!leftIconAsset);

  /**
   * Show right icon only when:
   * - rightIconName is provided
   * OR
   * - rightIconAsset is provided
   */
  const hasRightIcon =
    !hideRightIcon &&
    !showNotificationAndChat &&
    (!!rightIconName || !!rightIconAsset);

  const handleRightIconLayout = () => {
    if (!onRightIconLayout) return;

    rightIconRef.current?.measureInWindow(
      (x, y, width, height) => {
        onRightIconLayout({
          x,
          y,
          width,
          height,
        });
      },
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.row}>

        {/* LEFT ICON */}
        {hasLeftIcon ? (
          <Pressable
            onPress={onLeftPress}
            style={({ pressed }) => [
              styles.iconButton,
              {
                opacity: pressed ? 0.4 : 1,
              },
            ]}
          >
            {leftIconAsset ? (
              renderHeaderAsset(
                leftIconAsset,
                LEFT_ASSET_SIZE,
              )
            ) : (
              <Icon
                family="Ionicons"
                name={leftIconName}
                size={26}
                color="#111827"
              />
            )}
          </Pressable>
        ) : null}

        {/* TITLE */}
        {titleContent ? (
          <View
            style={[
              styles.titleContent,
              !hasLeftIcon && styles.titleNoLeftIcon,
            ]}
          >
            {titleContent}
          </View>
        ) : (
          <Text
            style={[
              styles.title,
              !hasLeftIcon && styles.titleNoLeftIcon,
            ]}
          >
            {title}
          </Text>
        )}

        {rightActions ? (
          <View style={styles.alertActions}>{rightActions}</View>
        ) : null}

        {showNotificationAndChat ? (
          <View style={styles.alertActions}>
            <Pressable
              style={({ pressed }) => [
                styles.alertIconButton,
                { opacity: pressed ? 0.5 : 1 },
              ]}
              onPress={() => navigate('Notification', {})}
            >
              <BellIcon width={24} height={24} color="#4C4C5C" />
              {unreadCount > 0 ? (
                <View style={styles.badgeWrap}>
                  <Text style={styles.badgeText}>
                    {formatBadgeCount(unreadCount)}
                  </Text>
                </View>
              ) : null}
            </Pressable>

            <Pressable
              style={({ pressed }) => [
                styles.alertIconButton,
                { opacity: pressed ? 0.5 : 1 },
              ]}
              onPress={() => navigate('Chat', {})}
            >
              <Icon
                family="Ionicons"
                name="chatbubble-ellipses-outline"
                size={25}
                color="#30343B"
              />
              {chatUnreadCount > 0 ? (
                <View style={styles.badgeWrap}>
                  <Text style={styles.badgeText}>
                    {formatBadgeCount(chatUnreadCount)}
                  </Text>
                </View>
              ) : null}
            </Pressable>
          </View>
        ) : null}

        {/* RIGHT ICON */}
        {hasRightIcon ? (
          <Pressable
            ref={rightIconRef}
            onPress={onRightPress}
            style={({ pressed }) => [
              styles.iconButton,
              {
                opacity: pressed ? 0.4 : 1,
              },
            ]}
            onLayout={handleRightIconLayout}
          >
            {rightIconAsset ? (
              renderHeaderAsset(
                rightIconAsset,
                RIGHT_ASSET_SIZE,
              )
            ) : rightIconName ? (
              <Icon
                family="Ionicons"
                name={rightIconName}
                size={26}
                color="#111827"
              />
            ) : null}

            {rightBadgeCount > 0 ? (
              <View style={styles.badgeWrap}>
                <Text style={styles.badgeText}>
                  {formatBadgeCount(rightBadgeCount)}
                </Text>
              </View>
            ) : null}
          </Pressable>
        ) : null}

      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 12,
    backgroundColor: COLORS.WHITE,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },

  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },

  alertActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginLeft: 8,
  },

  alertIconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },

  title: {
    color: '#2C3139',
    flex: 1,
    textAlign: 'left',
    fontFamily: 'BalooBhai2-SemiBold',
    fontWeight: '600',
    fontSize: 24,
    lineHeight: 32,
    letterSpacing: 0,
  },

  titleContent: {
    flex: 1,
    minWidth: 0,
    justifyContent: 'center',
  },

  titleNoLeftIcon: {
    marginLeft: 0,
  },

  badgeWrap: {
    position: 'absolute',

    top: 4,
    right: 2,

    minWidth: 14,
    height: 14,

    borderRadius: 7,

    paddingHorizontal: 3,

    backgroundColor: '#FF4D4F',

    alignItems: 'center',
    justifyContent: 'center',
  },

  badgeText: {
    color: COLORS.WHITE,

    fontFamily: 'BalooBhai2-SemiBold',

    fontSize: 9,
    lineHeight: 11,

    fontWeight: '600',
  },
});
