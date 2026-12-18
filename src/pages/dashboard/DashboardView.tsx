import React from 'react';
import { Text, View } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import HomeView from './home/HomeView';
import styles from './DashboardStyle';
import { COLORS } from '../../assets/themes/colors';

import HouseIcon from '../../assets/images/house.svg';
import PersonsIcon from '../../assets/images/persons.svg';
import PhoneOutgoingIcon from '../../assets/images/PhoneOutgoing.svg';
import FileTextIcon from '../../assets/images/FileText.svg';
import ProfileIcon from '../../assets/images/profile.svg';

import HouseBlueOutlineIcon from '../../assets/images/house-blue-outline.svg';
import PersonsBlueOutlineIcon from '../../assets/images/persons-blue-outline.svg';
import PhoneOutgoingBlueOutlineIcon from '../../assets/images/PhoneOutgoing-blue-outline.svg';
import FileTextBlueOutlineIcon from '../../assets/images/FileText-blue-outline.svg';
import ProfileBlueOutlineIcon from '../../assets/images/profile-blue-outline.svg';

import type { FC } from 'react';
import type { SvgProps } from 'react-native-svg';
import LeadsView from './leads/LeadsView';
import FollowupView from './followup/FollowupView';
import QuotationView from './quotation/QuotationView';
import DealsView from './leads/deals/DealsView';
import ProfileView from './profile/ProfileView';
import { hasModuleAccess } from '../../utils/Utils';
import { useSelector } from 'react-redux';
import { RootState } from '../../store/store';
import Icon from '../../components/Icon';

export type DashboardTabParamList = {
  Home: undefined;
  Leads: { openUpload?: boolean } | undefined;
  FollowUp: undefined;
  Quotation: undefined;
  Deals: undefined;
  Profile: undefined;
};

const Tab = createBottomTabNavigator<DashboardTabParamList>();

/**
 * Default tab icons
 */
const TAB_ICON_ASSETS: Record<
  keyof DashboardTabParamList,
  FC<SvgProps>
> = {
  Home: HouseIcon,
  Leads: PersonsIcon,
  FollowUp: PhoneOutgoingIcon,
  Quotation: FileTextIcon,
  Deals: FileTextIcon,
  Profile: ProfileIcon,
};

/**
 * Active tab icons
 */
const TAB_ICON_ASSETS_BLUE: Record<
  keyof DashboardTabParamList,
  FC<SvgProps>
> = {
  Home: HouseBlueOutlineIcon,
  Leads: PersonsBlueOutlineIcon,
  FollowUp: PhoneOutgoingBlueOutlineIcon,
  Quotation: FileTextBlueOutlineIcon,
  Deals: FileTextBlueOutlineIcon,
  Profile: ProfileBlueOutlineIcon,
};

/**
 * Tab labels
 */
const TAB_LABELS: Record<
  keyof DashboardTabParamList,
  string
> = {
  Home: 'Home',
  Leads: 'Leads',
  FollowUp: 'Follow Up',
  Quotation: 'Quotation',
  Deals: 'Deals',
  Profile: 'Profile',
};

export default function DashboardView() {
  console.log('DashboardView mounted');

  const permissions = useSelector((state: RootState) => state.auth.permissions);
  const canViewLeads = hasModuleAccess(permissions, 'leads');
  const canViewFollowUps = hasModuleAccess(permissions, 'follow_ups');
  const canViewQuotations = hasModuleAccess(permissions, 'quotations');
  const canViewCrmDeals = hasModuleAccess(permissions, 'crm_deals');
  const showDealsTab = !canViewQuotations && canViewCrmDeals;

  return (
    <Tab.Navigator
      initialRouteName="Home"
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarShowLabel: true,
        tabBarActiveTintColor: COLORS.PRIMARY,
        tabBarInactiveTintColor: '#98A2B3',
        tabBarStyle: styles.tabBar,
        tabBarItemStyle: styles.tabBarItem,
        sceneStyle: styles.tabScene,
        /**
         * Tab Label
         */
        tabBarLabel: ({ focused, color }) => (
          <Text
            style={[
              styles.tabBarLabel,
              {
                color,
                fontFamily: focused
                  ? 'BalooBhai2-SemiBold'
                  : 'BalooBhai2-Medium',
              },
            ]}
          >
            {TAB_LABELS[route.name]}
          </Text>
        ),

        /**
         * Tab Icon
         */
        tabBarIcon: ({ color, size, focused }) => {
          if (route.name === 'Deals') {
            return (
              <View
                style={[
                  styles.tabIconWrap,
                  focused ? styles.tabIconWrapActive : null,
                ]}
              >
                <Icon
                  family="FontAwesome"
                  name="handshake-o"
                  size={size}
                  color={color}
                />
              </View>
            );
          }

          const TabIcon = focused
            ? TAB_ICON_ASSETS_BLUE[route.name]
            : TAB_ICON_ASSETS[route.name];

          return (
            <View
              style={[
                styles.tabIconWrap,
                focused ? styles.tabIconWrapActive : null,
              ]}
            >
              <TabIcon
                width={size}
                height={size}
                color={color}
              />
            </View>
          );
        },
      })}
    >
      {/* Home */}
      <Tab.Screen
        name="Home"
        component={HomeView}
      />

      {/* Leads */}
      {canViewLeads && (
        <Tab.Screen
        name="Leads"
        component={LeadsView}
        />
      )}

      {/* Follow Up */}
      {canViewFollowUps ? (
        <Tab.Screen
          name="FollowUp"
          component={FollowupView}
        />
      ) : null}

      {/* Quotation */}
      {canViewQuotations ? (
        <Tab.Screen
          name="Quotation"
          component={QuotationView}
        />
      ) : null}

      {/* Deals tab replaces Quotation when quotations is hidden */}
      {showDealsTab ? (
        <Tab.Screen
          name="Deals"
          component={DealsView}
        />
      ) : null}

      {/* Profile */}
      <Tab.Screen
        name="Profile"
        component={ProfileView}
      />
    </Tab.Navigator>
  );
}