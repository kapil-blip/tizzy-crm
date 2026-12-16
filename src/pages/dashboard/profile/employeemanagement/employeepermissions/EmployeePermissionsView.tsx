import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StatusBar,
  Text,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import Header from '../../../../../components/Header';
import Icon from '../../../../../components/Icon';
import { goBack } from '../../../../../navigation/NavigationService';
import { employeesApi } from '../../../../../services/apiservices/employeesApi';
import type {
  CrmEmployee,
  EmployeePermissionsData,
  PermissionFlags,
} from '../../../../../services/apiservices/employeesApi';
import { useAppDispatch, useAppSelector } from '../../../../../store/hooks';
import {
  hideLoader,
  showLoader,
  showToast,
} from '../../../../../store/slices/viewSlice';
import { hasPermission } from '../../../../../utils/Utils';
import { COLORS } from '../../../../../assets/themes/colors';
import styles from './EmployeePermissionsStyle';

type PermissionFlag = keyof PermissionFlags;
type DropdownType = 'role' | 'employee';

const PERMISSION_COLS: { key: PermissionFlag; label: string }[] = [
  { key: 'view', label: 'View' },
  { key: 'add', label: 'Add' },
  { key: 'edit', label: 'Edit' },
  { key: 'delete', label: 'Delete' },
];

const ROLE_DEFAULTS_OPTION = 'Use role defaults';

const toRoleParam = (role: string) =>
  role.trim().toLowerCase().replace(/\s+/g, '_');

const emptyFlags = (): PermissionFlags => ({
  view: false,
  add: false,
  edit: false,
  delete: false,
});

const PermissionToggle = ({
  active,
  onPress,
  disabled = false,
}: {
  active: boolean;
  onPress: () => void;
  disabled?: boolean;
}) => (
  <Pressable
    onPress={onPress}
    hitSlop={6}
    disabled={disabled}
    style={[
      styles.permToggle,
      active && styles.permToggleActive,
      disabled && styles.permToggleDisabled,
    ]}
  >
    {active ? (
      <Icon family="Feather" name="check" size={12} color="#FFFFFF" />
    ) : null}
  </Pressable>
);

export default function EmployeePermissionsView() {
  const dispatch = useAppDispatch();
  const insets = useSafeAreaInsets();
  const authPermissions = useAppSelector(state => state.auth.permissions);
  const canEditEmployeePermissions = hasPermission(
    authPermissions,
    'employee_permissions',
    'edit',
  );

  const [roles, setRoles] = useState<string[]>([]);
  const [employees, setEmployees] = useState<CrmEmployee[]>([]);
  const [selectedRole, setSelectedRole] = useState('Admin');
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<number | null>(
    null,
  );
  const [modules, setModules] = useState<EmployeePermissionsData['modules']>(
    {},
  );
  const [permissions, setPermissions] = useState<
    EmployeePermissionsData['permissions']
  >({});
  const [dropdown, setDropdown] = useState<{
    visible: boolean;
    type: DropdownType | null;
  }>({ visible: false, type: null });

  const selectedEmployee = useMemo(
    () => employees.find(item => item.id === selectedEmployeeId) || null,
    [employees, selectedEmployeeId],
  );

  const applyPermissionsData = useCallback(
    (data: EmployeePermissionsData, fallbackRole: string) => {
      const nextRoles = data.roles?.length ? data.roles : [fallbackRole];
      setRoles(nextRoles);
      setEmployees(data.employees ?? []);
      setModules(data.modules ?? {});
      setPermissions(data.permissions ?? {});

      const nextRole = data.selected_role || data.role || fallbackRole;
      if (nextRole) setSelectedRole(nextRole);

      if (data.selected_employee?.id != null) {
        setSelectedEmployeeId(data.selected_employee.id);
      } else if (data.has_employee_override && data.employee_id != null) {
        setSelectedEmployeeId(data.employee_id);
      } else if (data.type === 'role' || data.employee_id == null) {
        setSelectedEmployeeId(null);
      }
    },
    [],
  );

  const fetchPermissions = useCallback(
    async (role: string, employeeId?: number | null) => {
      if (!role.trim()) return;

      dispatch(showLoader({ transparent: true }));
      try {
        const response = await employeesApi.getEmployeePermissions({
          type: employeeId != null ? 'employee' : 'role',
          role,
          employee_id: employeeId ?? undefined,
        });

        if (!response.success || !response.data) {
          dispatch(
            showToast({
              message: response.message || 'Unable to fetch permissions.',
              type: 'error',
            }),
          );
          return;
        }

        applyPermissionsData(response.data, role);
      } catch {
        dispatch(
          showToast({
            message: 'Something went wrong while fetching permissions.',
            type: 'error',
          }),
        );
      } finally {
        dispatch(hideLoader());
      }
    },
    [applyPermissionsData, dispatch],
  );

  useEffect(() => {
    fetchPermissions(selectedRole, selectedEmployeeId);
  }, []);

  const moduleEntries = useMemo(() => Object.entries(modules), [modules]);

  const isItemFullyChecked = (moduleKey: string, itemKey: string) => {
    const flags = permissions[moduleKey]?.[itemKey];
    if (!flags) return false;
    return flags.view && flags.add && flags.edit && flags.delete;
  };

  const isModuleFullyChecked = (moduleKey: string) => {
    const items = Object.keys(modules[moduleKey]?.items || {});
    if (!items.length) return false;
    return items.every(itemKey => isItemFullyChecked(moduleKey, itemKey));
  };

  const isAllSelected = useMemo(() => {
    if (!moduleEntries.length) return false;
    return moduleEntries.every(([moduleKey]) => isModuleFullyChecked(moduleKey));
  }, [moduleEntries, permissions, modules]);

  const toggleFlag = (
    moduleKey: string,
    itemKey: string,
    flag: PermissionFlag,
  ) => {
    if (!canEditEmployeePermissions) return;
    setPermissions(prev => {
      const current = prev[moduleKey]?.[itemKey] || emptyFlags();
      return {
        ...prev,
        [moduleKey]: {
          ...(prev[moduleKey] || {}),
          [itemKey]: {
            ...current,
            [flag]: !current[flag],
          },
        },
      };
    });
  };

  const setModuleFlags = (moduleKey: string, value: boolean) => {
    if (!canEditEmployeePermissions) return;
    const items = Object.keys(modules[moduleKey]?.items || {});
    setPermissions(prev => {
      const nextModule = { ...(prev[moduleKey] || {}) };
      items.forEach(itemKey => {
        nextModule[itemKey] = {
          view: value,
          add: value,
          edit: value,
          delete: value,
        };
      });
      return { ...prev, [moduleKey]: nextModule };
    });
  };

  const handleSelectAll = () => {
    if (!canEditEmployeePermissions) return;
    const value = !isAllSelected;
    setPermissions(prev => {
      const next: EmployeePermissionsData['permissions'] = { ...prev };
      moduleEntries.forEach(([moduleKey, moduleDef]) => {
        const nextModule = { ...(next[moduleKey] || {}) };
        Object.keys(moduleDef.items || {}).forEach(itemKey => {
          nextModule[itemKey] = {
            view: value,
            add: value,
            edit: value,
            delete: value,
          };
        });
        next[moduleKey] = nextModule;
      });
      return next;
    });
  };

  const openDropdown = (type: DropdownType) => {
    setDropdown({ visible: true, type });
  };

  const closeDropdown = () => {
    setDropdown({ visible: false, type: null });
  };

  const handleRoleSelect = (role: string) => {
    setSelectedRole(role);
    setSelectedEmployeeId(null);
    closeDropdown();
    fetchPermissions(role, null);
  };

  const handleEmployeeSelect = (employeeId: number | null) => {
    setSelectedEmployeeId(employeeId);
    closeDropdown();
    fetchPermissions(selectedRole, employeeId);
  };

  const handleSave = async () => {
    if (!selectedRole.trim()) {
      dispatch(
        showToast({
          message: 'Please select a role.',
          type: 'error',
        }),
      );
      return;
    }

    const isEmployeeOverride = selectedEmployeeId != null;

    dispatch(showLoader({ transparent: true }));
    try {
      const response = await employeesApi.saveEmployeePermissions({
        type: isEmployeeOverride ? 'employee' : 'role',
        role: selectedRole,
        employee_id: isEmployeeOverride ? selectedEmployeeId : null,
        permissions,
      });

      if (!response.success) {
        dispatch(
          showToast({
            message: response.message || 'Unable to save permissions.',
            type: 'error',
          }),
        );
        return;
      }

      if (response.data) {
        applyPermissionsData(response.data, selectedRole);
      }

      dispatch(
        showToast({
          message: response.message || 'Permissions saved.',
          type: 'success',
        }),
      );
    } catch {
      dispatch(
        showToast({
          message: 'Something went wrong while saving permissions.',
          type: 'error',
        }),
      );
    } finally {
      dispatch(hideLoader());
    }
  };

  const employeeLabel = selectedEmployee
    ? `${selectedEmployee.name}${
        selectedEmployee.role ? ` (${selectedEmployee.role})` : ''
      }`
    : ROLE_DEFAULTS_OPTION;

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <StatusBar
        backgroundColor="#FFFFFF"
        barStyle="dark-content"
        translucent={false}
      />

      <Header
        title="Employee Permissions"
        leftIconType="back"
        onLeftPress={() => goBack()}
      />
      <View style={styles.bottomShadow} />

      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.fieldContainer}>
          <Text style={styles.label}>Role defaults</Text>
          <Pressable
            style={styles.dropdown}
            onPress={() => openDropdown('role')}
          >
            <Text style={styles.dropdownText}>{selectedRole}</Text>
            <Icon
              family="Feather"
              name="chevron-down"
              size={18}
              color={COLORS.GREY_800}
            />
          </Pressable>
          <Text style={styles.helperText}>
            These defaults apply to all {selectedRole} employees without an
            individual override.
          </Text>
        </View>

        <View style={styles.fieldContainer}>
          <Text style={styles.label}>Employee override</Text>
          <Pressable
            style={styles.dropdown}
            onPress={() => openDropdown('employee')}
          >
            <Text
              style={[
                styles.dropdownText,
                !selectedEmployee && styles.placeholderText,
              ]}
            >
              {employeeLabel}
            </Text>
            <Icon
              family="Feather"
              name="chevron-down"
              size={18}
              color={COLORS.GREY_800}
            />
          </Pressable>
        </View>

        <View style={styles.selectAllRow}>
          <Pressable
            style={[
              styles.selectAllBtn,
              !canEditEmployeePermissions && styles.permToggleDisabled,
            ]}
            onPress={handleSelectAll}
            disabled={!canEditEmployeePermissions}
          >
            <Icon
              family="Feather"
              name={isAllSelected ? 'minus' : 'check'}
              size={14}
              color="#075DB3"
            />
            <Text style={styles.selectAllText}>Select All</Text>
          </Pressable>
        </View>

        {moduleEntries.length ? (
          moduleEntries.map(([moduleKey, moduleDef]) => {
            const itemEntries = Object.entries(moduleDef.items || {});
            const moduleChecked = isModuleFullyChecked(moduleKey);

            return (
              <View key={moduleKey} style={styles.sectionCard}>
                <View style={styles.moduleHeader}>
                  <PermissionToggle
                    active={moduleChecked}
                    disabled={!canEditEmployeePermissions}
                    onPress={() => setModuleFlags(moduleKey, !moduleChecked)}
                  />
                  <View style={styles.moduleBadge}>
                    <Text style={styles.moduleBadgeText}>{moduleDef.label}</Text>
                  </View>
                </View>

                <View style={styles.permHeaderRow}>
                  <Text style={styles.permModuleHeader}>Module</Text>
                  <View style={styles.permColsWrap}>
                    {PERMISSION_COLS.map(col => (
                      <Text key={col.key} style={styles.permColHeader}>
                        {col.label}
                      </Text>
                    ))}
                  </View>
                </View>

                {itemEntries.map(([itemKey, itemLabel]) => {
                  const flags =
                    permissions[moduleKey]?.[itemKey] || emptyFlags();
                  return (
                    <View key={`${moduleKey}-${itemKey}`} style={styles.permRow}>
                      <Text style={styles.permModuleName} numberOfLines={2}>
                        {itemLabel}
                      </Text>
                      <View style={styles.permColsWrap}>
                        {PERMISSION_COLS.map(col => (
                          <View key={col.key} style={styles.permCol}>
                            <PermissionToggle
                              active={Boolean(flags[col.key])}
                              disabled={!canEditEmployeePermissions}
                              onPress={() =>
                                toggleFlag(moduleKey, itemKey, col.key)
                              }
                            />
                          </View>
                        ))}
                      </View>
                    </View>
                  );
                })}
              </View>
            );
          })
        ) : (
          <Text style={styles.emptyText}>No permissions found.</Text>
        )}
      </ScrollView>

      <View
        style={[
          styles.saveContainer,
          { paddingBottom: Math.max(insets.bottom, 10) },
        ]}
      >
        <Pressable
          style={({ pressed }) => [
            styles.saveButton,
            {
              opacity: !canEditEmployeePermissions
                ? 0.5
                : pressed
                  ? 0.85
                  : 1,
            },
          ]}
          onPress={handleSave}
          disabled={!canEditEmployeePermissions}
        >
          <Icon family="Feather" name="save" size={16} color="#FFFFFF" />
          <Text style={styles.saveText}>
            {selectedEmployeeId != null
              ? 'Save Employee Permissions'
              : 'Save Role Defaults'}
          </Text>
        </Pressable>
      </View>

      <Modal
        visible={dropdown.visible}
        transparent
        animationType="fade"
        onRequestClose={closeDropdown}
      >
        <Pressable style={styles.modalOverlay} onPress={closeDropdown}>
          <Pressable style={styles.modalContainer}>
            <Text style={styles.modalTitle}>
              {dropdown.type === 'employee'
                ? 'Select Employee'
                : 'Select Role'}
            </Text>
            <ScrollView
              nestedScrollEnabled
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator
            >
              {dropdown.type === 'role'
                ? roles.map(role => (
                    <Pressable
                      key={role}
                      style={styles.option}
                      onPress={() => handleRoleSelect(role)}
                    >
                      <Text style={styles.optionText}>{role}</Text>
                    </Pressable>
                  ))
                : (
                    <>
                      <Pressable
                        style={styles.option}
                        onPress={() => handleEmployeeSelect(null)}
                      >
                        <Text style={styles.optionText}>
                          {ROLE_DEFAULTS_OPTION}
                        </Text>
                      </Pressable>
                      {employees.map(item => (
                        <Pressable
                          key={item.id}
                          style={styles.option}
                          onPress={() => handleEmployeeSelect(item.id)}
                        >
                          <Text style={styles.optionText}>
                            {item.name}
                            {item.role ? ` (${item.role})` : ''}
                          </Text>
                        </Pressable>
                      ))}
                    </>
                  )}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}
