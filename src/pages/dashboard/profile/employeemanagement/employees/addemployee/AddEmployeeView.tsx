import React, { useCallback, useEffect, useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRoute } from '@react-navigation/native';
import { pick, types } from '@react-native-documents/picker';

import Header from '../../../../../../components/Header';
import Icon from '../../../../../../components/Icon';
import { goBack } from '../../../../../../navigation/NavigationService';
import { employeesApi } from '../../../../../../services/apiservices/employeesApi';
import type {
  CreateEmployeePayload,
  EmployeeImageUpload,
} from '../../../../../../services/apiservices/employeesApi';
import { useAppDispatch } from '../../../../../../store/hooks';
import {
  hideLoader,
  showLoader,
  showToast,
} from '../../../../../../store/slices/viewSlice';
import { COLORS } from '../../../../../../assets/themes/colors';
import styles from './AddEmployeeStyle';

type DropdownType = 'role' | 'manager' | 'status' | 'jdLeadAssign';

type FieldErrors = {
  name?: string;
  mobile?: string;
  email?: string;
  userid?: string;
  password?: string;
  role?: string;
  manager?: string;
  maxQuotDiscount?: string;
  revenueTarget?: string;
  status?: string;
};

const ROLE_OPTIONS = [
  { value: 'admin', label: 'Admin (Admin)' },
  { value: 'executive', label: 'Executive (Executive)' },
  { value: 'manager', label: 'Manager (Manager)' },
  { value: 'product_designer', label: 'Product Designer (Product Designer)' },
  { value: 'customer_support', label: 'Customer Support (Customer Support)' },
  { value: 'user', label: 'User (User)' },
];

const STATUS_OPTIONS = [
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
];

const JD_LEAD_OPTIONS = [
  { value: 'no', label: 'No' },
  { value: 'yes', label: 'Yes' },
];

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const IMAGE_REGEX = /\.(jpe?g|png|gif|webp|svg)$/i;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const formatRoleLabel = (role?: string | null) => {
  if (!role?.trim()) return '';
  return role
    .trim()
    .replace(/_/g, ' ')
    .replace(/\b\w/g, char => char.toUpperCase());
};

const normalizeMobile = (value?: string | null) => {
  const digits = String(value ?? '').replace(/[^\d]/g, '');
  if (digits.length > 10 && digits.startsWith('91')) {
    return digits.slice(-10);
  }
  return digits.slice(0, 10);
};

const normalizeJdLead = (value?: string | null) => {
  const normalized = value?.trim().toLowerCase();
  if (normalized === 'yes' || normalized === 'no') return normalized;
  return 'no';
};

export default function AddEmployeeView() {
  const route = useRoute<any>();
  const employeeId = route.params?.employeeId as string | number | undefined;
  const isEdit = employeeId != null && employeeId !== '';
  const dispatch = useAppDispatch();
  const insets = useSafeAreaInsets();

  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [userid, setUserid] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState('admin');
  const [manager, setManager] = useState('');
  const [maxQuotDiscount, setMaxQuotDiscount] = useState('');
  const [status, setStatus] = useState('active');
  const [jdLeadAssign, setJdLeadAssign] = useState('no');
  const [image, setImage] = useState<EmployeeImageUpload | null>(null);
  const [existingImageUrl, setExistingImageUrl] = useState('');
  const [managers, setManagers] = useState<string[]>([]);
  const [revenueTarget, setRevenueTarget] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [dropdown, setDropdown] = useState<{
    visible: boolean;
    type: DropdownType | null;
  }>({ visible: false, type: null });

  const [roleOptions, setRoleOptions] = useState<
  { value: string; label: string }[]
>([]);

  const loadManagers = useCallback(async () => {
    try {
      const response = await employeesApi.getEmployees({ page: 1 });
      if (!response.success || !response.data?.employees) return;

      const options = response.data.employees
        .map(item => {
          const employeeName = item.name?.trim();
          if (!employeeName) return '';
          const roleLabel = formatRoleLabel(item.role);
          return roleLabel ? `${employeeName} (${roleLabel})` : employeeName;
        })
        .filter(Boolean);

      setManagers(Array.from(new Set(options)));
    } catch {
      // Keep form usable even if manager list fails.
    }
  }, []);

  const loadEmployee = useCallback(async () => {
    if (!isEdit) return;

    dispatch(showLoader({ transparent: true }));
    try {
      const response = await employeesApi.getEmployeeById(employeeId);
      if (!response.success || !response.data?.employee) {
        dispatch(
          showToast({
            message: response.message || 'Unable to fetch employee details.',
            type: 'error',
          }),
        );
        return;
      }

      const employee = response.data.employee;
      setName(employee.name?.trim() || '');
      setMobile(normalizeMobile(employee.mobile));
      setEmail(employee.email?.trim() || '');
      setUserid(`EMP${String(employee.id).padStart(4, '0')}`);
      setPassword('');
      setRole(employee.role?.trim() || 'admin');
      setManager(employee.manager?.trim() || '');
      setMaxQuotDiscount(
        employee.max_quot_discount != null
          ? String(employee.max_quot_discount)
          : '',
      );
      setRevenueTarget(
        employee.revenue_target != null
          ? String(employee.revenue_target)
          : '',
      );
      setStatus(employee.status?.trim() || 'active');
      setJdLeadAssign(normalizeJdLead(employee.jd_lead_assign));
      setExistingImageUrl(
        employee.avatar_url?.trim() ||
        employee.profile_image_url?.trim() ||
        '',
      );
      setImage(null);

      if (employee.manager?.trim()) {
        setManagers(prev =>
          Array.from(new Set([employee.manager!.trim(), ...prev])),
        );
      }
      const apiRoles = response.data.options?.roles ?? [];

setRoleOptions(
  apiRoles.map((item: any) => ({
    value: item.name,
    label: item.name,
  })),
);
    } catch {
      dispatch(
        showToast({
          message: 'Something went wrong while fetching employee details.',
          type: 'error',
        }),
      );
    } finally {
      dispatch(hideLoader());
    }
  }, [dispatch, employeeId, isEdit]);

  useEffect(() => {
    loadManagers();
  }, [loadManagers]);

  useEffect(() => {
    loadEmployee();
  }, [loadEmployee]);

  const clearError = (key: keyof FieldErrors) => {
    setErrors(prev => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const validate = () => {
    const next: FieldErrors = {};
    if (!name.trim()) next.name = 'Name is required.';
    if (!mobile.trim()) next.mobile = 'Phone number is required.';
    else if (!/^\d{10}$/.test(mobile.trim())) {
      next.mobile = 'Enter a valid 10-digit phone number.';
    }
    if (!email.trim()) next.email = 'Email is required.';
    else if (!EMAIL_REGEX.test(email.trim())) {
      next.email = 'Enter a valid email.';
    }
    if (!userid.trim()) next.userid = 'UserID is required.';
    if (!isEdit && !password.trim()) {
      next.password = 'Password is required.';
    } else if (password.trim() && password.trim().length < 6) {
      next.password = 'Password must be at least 6 characters.';
    }
    if (!role) next.role = 'Role is required.';
    if (!maxQuotDiscount.trim()) {
      next.maxQuotDiscount = 'Max quot discount is required.';
    }
    if (!status) next.status = 'Status is required.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handlePickImage = async () => {
    try {
      const [file] = await pick({
        allowMultiSelection: false,
        type: [types.images],
      });
      if (!file) return;

      const fileName = file.name ?? 'avatar.jpg';
      if (!IMAGE_REGEX.test(fileName)) {
        dispatch(
          showToast({
            message: 'Use PNG, JPG, GIF, WEBP or SVG image.',
            type: 'error',
          }),
        );
        return;
      }
      if ((file.size ?? 0) > MAX_IMAGE_SIZE) {
        dispatch(
          showToast({
            message: 'Image must be 5MB or less.',
            type: 'error',
          }),
        );
        return;
      }

      setImage({
        uri: file.uri,
        name: fileName,
        type: file.type || 'image/jpeg',
      });
    } catch {
      // User cancelled picker.
    }
  };

  const handleSave = async () => {
    if (!validate()) return;

    const payload: CreateEmployeePayload = {
      name: name.trim(),
      email: email.trim(),
      mobile: mobile.trim(),
      role,
      manager: manager.trim(),
      max_quot_discount: maxQuotDiscount.trim().replace(/%/g, ''),
      revenue_target: revenueTarget.trim(),
      status,
      jd_lead_assign: jdLeadAssign,
    };

    if (password.trim()) {
      payload.password = password.trim();
    } else if (!isEdit) {
      payload.password = '';
    }

    dispatch(showLoader({ transparent: true }));
    try {
      const response = isEdit
        ? await employeesApi.updateEmployee(employeeId, payload, image)
        : await employeesApi.createEmployee(payload, image);

      dispatch(
        showToast({
          message:
            response.message ||
            (response.success
              ? isEdit
                ? 'Employee updated successfully.'
                : 'Employee created successfully.'
              : isEdit
                ? 'Unable to update employee.'
                : 'Unable to create employee.'),
          type: response.success ? 'success' : 'error',
        }),
      );

      if (response.success) {
        goBack();
      }
    } catch {
      dispatch(
        showToast({
          message: isEdit
            ? 'Something went wrong while updating employee.'
            : 'Something went wrong while creating employee.',
          type: 'error',
        }),
      );
    } finally {
      dispatch(hideLoader());
    }
  };

  const openDropdown = (type: DropdownType) => {
    setDropdown({ visible: true, type });
  };

  const closeDropdown = () => {
    setDropdown({ visible: false, type: null });
  };

  const getDropdownItems = () => {
    switch (dropdown.type) {
      case 'role':
        return roleOptions;
      case 'manager':
        return managers;
      case 'status':
        return STATUS_OPTIONS;
      case 'jdLeadAssign':
        return JD_LEAD_OPTIONS;
      default:
        return [];
    }
  };

  const getDropdownTitle = () => {
    switch (dropdown.type) {
      case 'role':
        return 'Select Role';
      case 'manager':
        return 'Select Manager';
      case 'status':
        return 'Select Status';
      case 'jdLeadAssign':
        return 'JD Lead Assign';
      default:
        return 'Select';
    }
  };

  const handleDropdownSelect = (item: any) => {
    if (dropdown.type === 'role') {
      setRole(item.value);
      clearError('role');
    } else if (dropdown.type === 'manager') {
      setManager(String(item));
      clearError('manager');
    } else if (dropdown.type === 'status') {
      setStatus(item.value);
      clearError('status');
    } else if (dropdown.type === 'jdLeadAssign') {
      setJdLeadAssign(item.value);
    }
    closeDropdown();
  };

  const roleLabel = roleOptions.find(item => item.value === role)?.label || role;
  const statusLabel =
    STATUS_OPTIONS.find(item => item.value === status)?.label || '';
  const jdLeadLabel =
    JD_LEAD_OPTIONS.find(item => item.value === jdLeadAssign)?.label || '';

  const renderLabel = (label: string, required?: boolean) => (
    <Text style={styles.label}>
      {label}
      {required ? <Text style={styles.requiredMark}> *</Text> : null}
    </Text>
  );

  const renderError = (message?: string) =>
    message ? <Text style={styles.errorText}>{message}</Text> : null;

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <StatusBar
        backgroundColor="#FFFFFF"
        barStyle="dark-content"
        translucent={false}
      />

      <Header
        title={isEdit ? 'Edit employee' : 'Add employee'}
        leftIconType="back"
        onLeftPress={() => goBack()}
      />
      <View style={styles.bottomShadow} />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.sectionTitle}>Account Image</Text>
          <View style={styles.imageWrap}>
            <View>
              <View style={styles.avatarCircle}>
                {image || existingImageUrl ? (
                  <Image
                    source={{ uri: image?.uri || existingImageUrl }}
                    style={styles.avatarImage}
                  />
                ) : (
                  <Icon
                    family="Feather"
                    name="user"
                    size={48}
                    color="#9AA9BF"
                  />
                )}
              </View>
              <Pressable
                style={styles.addImageButton}
                onPress={handlePickImage}
              >
                <Icon family="Feather" name="plus" size={18} color="#FFFFFF" />
              </Pressable>
            </View>
          </View>

          <View style={styles.fieldContainer}>
            {renderLabel('Name', true)}
            <TextInput
              value={name}
              onChangeText={value => {
                setName(value);
                clearError('name');
              }}
              style={styles.input}
              placeholderTextColor="#9AAAC0"
            />
            {renderError(errors.name)}
          </View>

          <View style={styles.fieldContainer}>
            {renderLabel('Phone Number', true)}
            <View style={styles.phoneRow}>
              <Pressable style={styles.countryCode}>
                <Text style={styles.countryCodeText}>+91</Text>
                <Icon
                  family="Feather"
                  name="chevron-down"
                  size={14}
                  color="#9AA9BF"
                />
              </Pressable>
              <TextInput
                value={mobile}
                onChangeText={value => {
                  setMobile(value.replace(/[^\d]/g, '').slice(0, 10));
                  clearError('mobile');
                }}
                keyboardType="phone-pad"
                style={styles.phoneInput}
                placeholderTextColor="#9AAAC0"
              />
            </View>
            {renderError(errors.mobile)}
          </View>

          <View style={styles.fieldContainer}>
            {renderLabel('Email', true)}
            <TextInput
              value={email}
              onChangeText={value => {
                setEmail(value);
                clearError('email');
              }}
              keyboardType="email-address"
              autoCapitalize="none"
              style={styles.input}
              placeholderTextColor="#9AAAC0"
            />
            {renderError(errors.email)}
          </View>

          <View style={styles.fieldContainer}>
            {renderLabel('Password', !isEdit)}
            <View style={styles.passwordWrap}>
              <TextInput
                value={password}
                onChangeText={value => {
                  setPassword(value);
                  clearError('password');
                }}
                secureTextEntry={!showPassword}
                style={styles.passwordInput}
                placeholder={
                  isEdit ? 'Leave blank to keep current password' : undefined
                }
                placeholderTextColor="#9AAAC0"
              />
              <Pressable onPress={() => setShowPassword(prev => !prev)}>
                <Icon
                  family="Feather"
                  name={showPassword ? 'eye' : 'eye-off'}
                  size={18}
                  color="#8B929D"
                />
              </Pressable>
            </View>
            {renderError(errors.password)}
          </View>

          <View style={styles.fieldContainer}>
            {renderLabel('Role', true)}
            <Pressable
              style={styles.dropdown}
              onPress={() => openDropdown('role')}
            >
              <Text
                style={[
                  styles.dropdownText,
                  !roleLabel && styles.placeholderText,
                ]}
              >
                {roleLabel || 'Select Role'}
              </Text>
              <Icon
                family="Feather"
                name="chevron-down"
                size={18}
                color={COLORS.GREY_800}
              />
            </Pressable>
            {renderError(errors.role)}
          </View>

          <View style={styles.fieldContainer}>
            {renderLabel('Manager')}
            <Pressable
              style={styles.dropdown}
              onPress={() => openDropdown('manager')}
            >
              <Text
                style={[
                  styles.dropdownText,
                  !manager && styles.placeholderText,
                ]}
              >
                {manager || 'Select Manager'}
              </Text>
              <Icon
                family="Feather"
                name="chevron-down"
                size={18}
                color={COLORS.GREY_800}
              />
            </Pressable>
            {renderError(errors.manager)}
          </View>

          <View style={styles.fieldContainer}>
            {renderLabel('Max Quot Discount')}
            <TextInput
              value={maxQuotDiscount}
              onChangeText={value => {
                setMaxQuotDiscount(value);
                clearError('maxQuotDiscount');
              }}
              placeholder="e.g. 10%"
              placeholderTextColor="#9AAAC0"
              style={styles.input}
              keyboardType="default"
            />
            {renderError(errors.maxQuotDiscount)}
          </View>
          <View style={styles.fieldContainer}>
            {renderLabel('Revenue Target', true)}
            <TextInput
              value={revenueTarget}
              onChangeText={value => {
                setRevenueTarget(value.replace(/[^\d.]/g, ''));
                clearError('revenueTarget');
              }}
              placeholder="Enter revenue target"
              placeholderTextColor="#9AAAC0"
              style={styles.input}
              keyboardType="decimal-pad"
            />
            {renderError(errors.revenueTarget)}
          </View>

          <View style={styles.fieldContainer}>
            {renderLabel('Status', true)}
            <Pressable
              style={styles.dropdown}
              onPress={() => openDropdown('status')}
            >
              <Text
                style={[
                  styles.dropdownText,
                  !statusLabel && styles.placeholderText,
                ]}
              >
                {statusLabel || 'Select Status'}
              </Text>
              <Icon
                family="Feather"
                name="chevron-down"
                size={18}
                color={COLORS.GREY_800}
              />
            </Pressable>
            {renderError(errors.status)}
          </View>

          <View style={styles.fieldContainer}>
            {renderLabel('JD Lead Assign')}
            <Pressable
              style={styles.dropdown}
              onPress={() => openDropdown('jdLeadAssign')}
            >
              <Text style={styles.dropdownText}>{jdLeadLabel || 'No'}</Text>
              <Icon
                family="Feather"
                name="chevron-down"
                size={18}
                color={COLORS.GREY_800}
              />
            </Pressable>
          </View>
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
              { opacity: pressed ? 0.85 : 1 },
            ]}
            onPress={handleSave}
          >
            <Text style={styles.saveText}>Save</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>

      <Modal
        visible={dropdown.visible}
        transparent
        animationType="fade"
        onRequestClose={closeDropdown}
      >
        <Pressable style={styles.modalOverlay} onPress={closeDropdown}>
          <Pressable style={styles.modalContainer}>
            <Text style={styles.modalTitle}>{getDropdownTitle()}</Text>
            <ScrollView
              nestedScrollEnabled
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator
            >
              {getDropdownItems().map((item: any, index: number) => {
                const label =
                  typeof item === 'string'
                    ? item
                    : item.label ?? String(item.value);
                const key =
                  typeof item === 'string'
                    ? item
                    : String(item.value ?? index);

                return (
                  <Pressable
                    key={key}
                    style={styles.option}
                    onPress={() => handleDropdownSelect(item)}
                  >
                    <Text style={styles.optionText}>{label}</Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}
