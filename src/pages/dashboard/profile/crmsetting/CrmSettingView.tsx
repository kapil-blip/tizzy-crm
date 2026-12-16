import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import Header from '../../../../components/Header';
import { goBack, navigate } from '../../../../navigation/NavigationService';
import Icon from '../../../../components/Icon';
import { useAppDispatch } from '../../../../store/hooks';
import { showToast } from '../../../../store/slices/viewSlice';

type SettingOption = {
  id: string;
  title: string;
  key: string;
  route?: string;
};

const settingOptions: SettingOption[] = [
  {id: '1', title: 'Lead Sources', key: 'leadSources', route: 'LeadSources'},
  {id: '3', title: 'Lead Status', key: 'leadStatus', route: 'LeadStatus'},
  {id: '4', title: 'Lead Bifurcation', key: 'leadBifurcation', route: 'leadBifurcation'},
  {id: '5', title: 'Lead Priority', key: 'leadPriority', route: 'LeadPriority'},
  {id: '6', title: 'Designation', key: 'designation', route: 'Designation'},
  {id: '7', title: 'Company Profile', key: 'companyProfile', route: 'CompanyProfile'},
];

const CrmSettingView: React.FC = () => {
  const dispatch = useAppDispatch();

  const handleSettingPress = (item: SettingOption) => {
    if (item.route) {
      navigate(item.route, {});
      return;
    }

    dispatch(
      showToast({
        message: `${item.title} coming soon`,
        type: 'info',
      }),
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <Header
        title="CRM Setting"
        leftIconType="back"
        onLeftPress={() => goBack()}
      />
      <View style={styles.bottomShadow}/>
      <ScrollView
        showsVerticalScrollIndicator={false}
        style={styles.scrollView}>
        <Text style={styles.subtitle}>
          Configure lead workflow
        </Text>

        <View style={styles.optionsContainer}>
          {settingOptions.map(item => (
            <Pressable
              key={item.id}
              style={({pressed}) => [
                styles.optionRow,
                pressed && styles.optionPressed,
              ]}
              onPress={() => handleSettingPress(item)}>
              <Text style={styles.optionTitle}>
                {item.title}
              </Text>

              {/* <Text style={styles.chevron}>›</Text> */}
              <Icon name="chevron-right" family="Feather" size={24} color="#666666" />
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default CrmSettingView;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },

  header: {
    height: 65,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    backgroundColor: '#FFFFFF',
    elevation: 3,
    shadowColor: '#7C9BB5',
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.10,
    shadowRadius: 5,
    zIndex: 1,
  },

  bottomShadow: {
    height: 1,
    borderColor: '#FFFFFF',
    width: '100%',
    shadowColor: '#000000',
    shadowOffset: { width: 5, height: 5 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 5,
    zIndex: 1,
  },

  backButton: {
    width: 40,
    height: 50,
    justifyContent: 'center',
    alignItems: 'flex-start',
  },

  backIcon: {
    fontSize: 36,
    color: '#333333',
    fontWeight: '300',
    lineHeight: 42,
    marginTop: -3,
  },

  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#202020',
    marginLeft: 2,
  },

  scrollView: {
    flex: 1,
  },

  subtitle: {
    fontSize: 16,
    fontWeight: '400',
    color: '#555568',
    marginTop: 28,
    marginHorizontal: 24,
    marginBottom: 16,
  },

  optionsContainer: {
    paddingHorizontal: 24,
  },

  optionRow: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    backgroundColor: '#FFFFFF',
    marginBottom: 16,
    // borderBottomWidth: 1,
    // borderBottomColor: '#F1F1F1',
  },

  optionTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#222222',
    fontFamily: 'BalooBhai2-Medium'
  },

  chevron: {
    fontSize: 26,
    fontWeight: '300',
    color: '#666666',
    lineHeight: 30,
  },

  optionPressed: {
    backgroundColor: '#F8F9FB',
  },
});
