import React, { useMemo } from 'react';
import {
  Pressable,
  StatusBar,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import Header from '../../../../components/Header';
import Icon from '../../../../components/Icon';
import { goBack, navigate } from '../../../../navigation/NavigationService';
import { useAppDispatch, useAppSelector } from '../../../../store/hooks';
import { showToast } from '../../../../store/slices/viewSlice';
import { hasModuleAccess, hasPermission } from '../../../../utils/Utils';
import styles from './EmployeeManagementStyle';

type EmployeeMenuItem = {
  id: string;
  label: string;
  route?: string;
  moduleKey?: string;
};

const EMPLOYEE_ITEMS: EmployeeMenuItem[] = [
  {
    id: 'employees',
    label: 'Employees',
    route: 'Employees',
    moduleKey: 'employees',
  },
  {
    id: 'permissions',
    label: 'Employee Permissions',
    route: 'EmployeePermissions',
    moduleKey: 'employee_permissions',
  },
  {
    id: 'attendance',
    label: 'Attendance Overview',
    route: 'AttendanceOverview',
    moduleKey: 'attendance_overview',
  },
];

export default function EmployeeManagementView() {
  const dispatch = useAppDispatch();
  const permissions = useAppSelector(state => state.auth.permissions);

  const visibleItems = useMemo(
    () =>
      EMPLOYEE_ITEMS.filter(item =>
        item.moduleKey ? hasModuleAccess(permissions, item.moduleKey) : true,
      ),
    [permissions],
  );

  const handlePress = (item: EmployeeMenuItem) => {
    if (item.route) {
      navigate(item.route, {});
      return;
    }

    dispatch(
      showToast({
        message: `${item.label} coming soon`,
        type: 'info',
      }),
    );
  };

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <StatusBar
        backgroundColor="#FFFFFF"
        barStyle="dark-content"
        translucent={false}
      />

      <Header
        title="Employee Management"
        leftIconType="back"
        onLeftPress={() => goBack()}
        rightIconName="search-outline"
        onRightPress={() => {
          dispatch(
            showToast({
              message: 'Search coming soon',
              type: 'info',
            }),
          );
        }}
      />
      <View style={styles.bottomShadow} />

      <View style={styles.content}>
        <Text style={styles.subtitle}>Manage employees & assignments</Text>

        {visibleItems.map(item => (
          <Pressable
            key={item.id}
            style={({ pressed }) => [
              styles.listItem,
              { opacity: pressed ? 0.65 : 1 },
            ]}
            onPress={() => handlePress(item)}
          >
            <Text style={styles.listLabel}>{item.label}</Text>
            <Icon
              family="Feather"
              name="chevron-right"
              size={20}
              color="#1E1E1E"
            />
          </Pressable>
        ))}
      </View>
    </SafeAreaView>
  );
}
