/**
 * TizzyCRM — Root App
 */

import * as React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';
import { View } from 'react-native';
import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';

import LoginView from './src/pages/authentication/login/LoginView';
import AnimatedBootSplash from './src/components/AnimatedBootSplash';
import AppStatusBar from './src/components/AppStatusBar';
import { navigationRef } from './src/navigation/NavigationService';
import ResetPasswordView from './src/pages/authentication/resetpassword/ResetPasswordView';
import DashboardView from './src/pages/dashboard/DashboardView';
import LeadsView from './src/pages/dashboard/leads/LeadsView';
import AddLeadsView from './src/pages/dashboard/leads/addleads/AddLeadsView';
import LeadDetailView from './src/pages/dashboard/leads/leaddetails/LeadDetailView';
import FollowupView from './src/pages/dashboard/followup/FollowupView';
import QuotationView from './src/pages/dashboard/quotation/QuotationView';
import Loader from './src/components/Loader';
import Toast from './src/components/Toast';
import { store } from './src/store/store';
import { apiClient } from './src/services/apiservices/api';
import { authApi } from './src/services/apiservices/authApi';
import { userStorage } from './src/services/storage/userStorage';
import { setLogin } from './src/store/slices/authSlice';
import AddQuotationView from './src/pages/dashboard/quotation/addquotation/AddQuotationView';
import QuotationDetailView from './src/pages/dashboard/quotation/quotationdetails/QuotationDetailView';
import QuotationHistoryView from './src/pages/dashboard/quotation/quotationhistory/QuotationHistoryView';
import DiscountApprovalView from './src/pages/dashboard/quotation/discountapproval/DiscountApprovalView';
import MyActivityView from './src/pages/dashboard/profile/myactivity/MyActivityView';
import EmployeeManagementView from './src/pages/dashboard/profile/employeemanagement/EmployeeManagementView';
import EmployeesView from './src/pages/dashboard/profile/employeemanagement/employees/EmployeesView';
import AddEmployeeView from './src/pages/dashboard/profile/employeemanagement/employees/addemployee/AddEmployeeView';
import EmployeeDetailView from './src/pages/dashboard/profile/employeemanagement/employees/employeedetail/EmployeeDetailView';
import EmployeePermissionsView from './src/pages/dashboard/profile/employeemanagement/employeepermissions/EmployeePermissionsView';
import AttendanceOverviewView from './src/pages/dashboard/profile/employeemanagement/attendanceoverview/AttendanceOverviewView';
import AttendanceDetailView from './src/pages/dashboard/profile/employeemanagement/attendancedetail/AttendanceDetailView';
import HelpSupportView from './src/pages/dashboard/profile/helpsupport/HelpSupportView';
import FollowupDetailsView from './src/pages/dashboard/followup/followupdetails/FollowupDetailsView';
import CrmSettingView from './src/pages/dashboard/profile/crmsetting/CrmSettingView';
import LeadSourcesView from './src/pages/dashboard/profile/crmsetting/leadsources/LeadSourcesView';
import AddLeadSourceView from './src/pages/dashboard/profile/crmsetting/leadsources/addleadsource/AddLeadSourceView';
import LeadStatusView from './src/pages/dashboard/profile/crmsetting/leadstatus/LeadStatusView';
import AddLeadStatusView from './src/pages/dashboard/profile/crmsetting/leadstatus/addleadstatus/AddLeadStatusView';
import LeadBifurcationView from './src/pages/dashboard/profile/crmsetting/leadbifurcation/LeadBifurcationView';
import AddLeadBifurcationView from './src/pages/dashboard/profile/crmsetting/leadbifurcation/addleadbifurcation/AddLeadBifurcationView';
import LeadPriorityView from './src/pages/dashboard/profile/crmsetting/leadpriority/LeadPriorityView';
import AddLeadPriorityView from './src/pages/dashboard/profile/crmsetting/leadpriority/addleadpriority/AddLeadPriorityView';
import DesignationView from './src/pages/dashboard/profile/crmsetting/designation/DesignationView';
import AddDesignationView from './src/pages/dashboard/profile/crmsetting/designation/adddesignation/AddDesignationView';
import CompanyProfileView from './src/pages/dashboard/profile/crmsetting/companyprofile/CompanyProfileView';
import ReportsView from './src/pages/dashboard/profile/reports/ReportsView';
import SalesPerformanceView from './src/pages/dashboard/profile/reports/salesperformance/SalesPerformanceView';
import LeadPerformanceView from './src/pages/dashboard/profile/reports/leadperformance/LeadPerformanceView';
import DealOpportunityView from './src/pages/dashboard/profile/reports/dealopportunity/DealOpportunityView';
import QuotationsReportView from './src/pages/dashboard/profile/reports/quotationsreport/QuotationsReportView';
import ActivitiesReportView from './src/pages/dashboard/profile/reports/activitiesreport/ActivitiesReportView';
import DealsView from './src/pages/dashboard/leads/deals/DealsView';
import OrderPreviewView from './src/pages/dashboard/leads/deals/orderpreview/OrderPreviewView';
import NotificationView from './src/pages/notification/NotificationView';
import ChatView from './src/pages/chat/ChatView';
import ChatThreadView from './src/pages/chat/chatthread/ChatThreadView';

const Stack = createNativeStackNavigator();

type InitialRouteName = 'Login' | 'Dashboard';

export default function App() {
  const [splashHidden, setSplashHidden] = React.useState(false);
  const [appReady, setAppReady] = React.useState(false);
  const [navigationReady, setNavigationReady] = React.useState(false);
  const [initialRoute, setInitialRoute] =
    React.useState<InitialRouteName | null>(null);

  React.useEffect(() => {
    const bootstrapAuth = async () => {
      try {
        const token = await apiClient.getToken();

        if (!token) {
          setInitialRoute('Login');
          return;
        }

        const profileResponse = await authApi.getProfile();

        if (profileResponse.success && profileResponse.data) {
          const user = profileResponse.data.profile;

          if (user.status && user.status !== 'active') {
            await apiClient.clearToken();
            await userStorage.clearUserId();
            setInitialRoute('Login');
            return;
          }

          store.dispatch(
            setLogin({
              token,
              user,
              permissions: user.permissions ?? [],
            }),
          );

          if (user.id != null) {
            await userStorage.saveUserId(user.id);
          }

          try {
            const { initChatPusher } = await import(
              './src/services/chat/pusherClient'
            );
            await initChatPusher();
          } catch {
            // optional realtime init
          }

          setInitialRoute('Dashboard');
          return;
        }

        await apiClient.clearToken();
        await userStorage.clearUserId();
        setInitialRoute('Login');
      } catch {
        setInitialRoute('Login');
      } finally {
        setAppReady(true);
      }
    };

    void bootstrapAuth();
  }, []);

  if (initialRoute == null) {
    return (
      <GestureHandlerRootView style={{ flex: 1 }}>
        <Provider store={store}>
          <SafeAreaProvider>
            <AppStatusBar />
            <AnimatedBootSplash ready={false} onHidden={() => undefined} />
          </SafeAreaProvider>
        </Provider>
      </GestureHandlerRootView>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Provider store={store}>
        <SafeAreaProvider>
          <BottomSheetModalProvider>
            <View style={{ flex: 1 }}>
              {!splashHidden && (
                <AnimatedBootSplash
                  ready={appReady && navigationReady}
                  onHidden={() => setSplashHidden(true)}
                />
              )}

              <AppStatusBar />

              <NavigationContainer
                ref={navigationRef}
                onReady={() => {
                  setNavigationReady(true);
                }}
              >
                <Stack.Navigator
                  initialRouteName={initialRoute}
                  screenOptions={{
                    headerShown: false,
                  }}
                >
                  <Stack.Screen name="Login" component={LoginView} />
                  <Stack.Screen
                    name="ResetPassword"
                    component={ResetPasswordView}
                  />
                  <Stack.Screen name="Dashboard" component={DashboardView} />
                  <Stack.Screen name="Leads" component={LeadsView} />
                  <Stack.Screen name="AddLeads" component={AddLeadsView} />
                  <Stack.Screen name="LeadDetail" component={LeadDetailView} />
                  <Stack.Screen name="Followup" component={FollowupView} />
                  <Stack.Screen name="Quotation" component={QuotationView} />
                  <Stack.Screen name="AddQuotation" component={AddQuotationView} />
                  <Stack.Screen name="QuotationDetail" component={QuotationDetailView} />
                  <Stack.Screen name="QuotationHistory" component={QuotationHistoryView} />
                  <Stack.Screen name="DiscountApproval" component={DiscountApprovalView} />
                  <Stack.Screen name="MyActivity" component={MyActivityView} />
                  <Stack.Screen name="Employee" component={EmployeeManagementView} />
                  <Stack.Screen name="Employees" component={EmployeesView} />
                  <Stack.Screen name="AddEmployee" component={AddEmployeeView} />
                  <Stack.Screen name="EmployeeDetail" component={EmployeeDetailView} />
                  <Stack.Screen name="EmployeePermissions" component={EmployeePermissionsView} />
                  <Stack.Screen name="AttendanceOverview" component={AttendanceOverviewView} />
                  <Stack.Screen name="AttendanceDetail" component={AttendanceDetailView} />
                  <Stack.Screen name="HelpSupport" component={HelpSupportView} />
                  <Stack.Screen name="FollowupDetail" component={FollowupDetailsView} />
                  <Stack.Screen name="CRMSettings" component={CrmSettingView} />
                  <Stack.Screen name="LeadSources" component={LeadSourcesView} />
                  <Stack.Screen name="AddLeadSource" component={AddLeadSourceView} />
                  <Stack.Screen name="LeadStatus" component={LeadStatusView} />
                  <Stack.Screen name="AddLeadStatus" component={AddLeadStatusView} />
                  <Stack.Screen name="leadBifurcation" component={LeadBifurcationView} />
                  <Stack.Screen name="AddLeadBifurcation" component={AddLeadBifurcationView} />
                  <Stack.Screen name="LeadPriority" component={LeadPriorityView} />
                  <Stack.Screen name="AddLeadPriority" component={AddLeadPriorityView} />
                  <Stack.Screen name="Designation" component={DesignationView} />
                  <Stack.Screen name="AddDesignation" component={AddDesignationView} />
                  <Stack.Screen name="CompanyProfile" component={CompanyProfileView} />
                  <Stack.Screen name="Reports" component={ReportsView} />
                  <Stack.Screen name="SalesPerformance" component={SalesPerformanceView} />
                  <Stack.Screen name="LeadPerformance" component={LeadPerformanceView} />
                  <Stack.Screen name="DealOpportunity" component={DealOpportunityView} />
                  <Stack.Screen name="QuotationsReport" component={QuotationsReportView} />
                  <Stack.Screen name="ActivitiesReport" component={ActivitiesReportView} />
                  <Stack.Screen name="CrmDeals" component={DealsView} />
                  <Stack.Screen name="OrderPreview" component={OrderPreviewView} />
                  <Stack.Screen name="Notification" component={NotificationView} />
                  <Stack.Screen name="Chat" component={ChatView} />
                  <Stack.Screen name="ChatThread" component={ChatThreadView} />
                </Stack.Navigator>
              </NavigationContainer>

              <Loader />
              <Toast />
            </View>
          </BottomSheetModalProvider>
        </SafeAreaProvider>
      </Provider>
    </GestureHandlerRootView>
  );
}
