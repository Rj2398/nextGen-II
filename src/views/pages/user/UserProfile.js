import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  FlatList,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import MerchantProfile from '../../components/MerchantProfile';
import CircularBorder from '../../components/CircularBorder';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useNavigation} from '@react-navigation/native';
import HeaderTitle from '../../components/DrawerHeader/HeaderTitle';
import store from '../../../store';
import {useSelector} from 'react-redux';
import {useTranslation} from 'react-i18next';
import permissions from '../../../config/permissions.json';
import NoPermissionView from '../../components/NoPermissionView';
// --- 1. Menu Data ---
const menuData = [
  {
    id: '1',
    title: 'My Order',
    description: 'View and manage your store details.',
    iconPath: require('../../../assets/images/ic_store_info.png'),
    iconColor: '#FF8C00',
    iconBackground: '#fff2e6',
    onPress: () => alert('Store Info Pressed'),
  },
  {
    id: '2',
    title: 'Asso Institute',
    description: 'Manage password and privacy settings',
    iconPath: require('../../../assets/images/ic_security.png'),
    iconColor: '#4682B4',
    iconBackground: '#e6f0ff',
    onPress: () => alert('Security Pressed'),
  },
  {
    id: '3',
    title: 'Account Settings',
    description: 'Get help and contact support',
    iconPath: require('../../../assets/images/ic_help_support.png'),
    iconColor: '#8A2BE2',
    iconBackground: '#f0e6ff',
    onPress: () => alert('Help & Support Pressed'),
  },
  {
    id: '4',
    title: 'Payments',
    description: 'Privacy policy and terms of service',
    iconPath: require('../../../assets/images/ic_term_condition.png'),
    iconColor: '#FFA500',
    iconBackground: '#fff9e6',
    onPress: () => alert('Terms and Policies Pressed'),
  },
  {
    id: '5',
    title: 'Help and supports',
    description: 'Privacy policy and terms of service',
    iconPath: require('../../../assets/images/ic_term_condition.png'),
    iconColor: '#FFA500',
    iconBackground: '#fff9e6',
    onPress: () => alert('Terms and Policies Pressed'),
  },
  {
    id: '6',
    title: 'Terms and Policy',
    description: 'Privacy policy and terms of service',
    iconPath: require('../../../assets/images/ic_term_condition.png'),
    iconColor: '#FFA500',
    iconBackground: '#fff9e6',
    onPress: () => alert('Terms and Policies Pressed'),
  },
];

// --- 2. Profile Header Component ---
const ListHeaderComponent = ({navigation, userInfo}) => (
  <View style={styles.profileCard}>
    <CircularBorder>
      <Image
        source={
          userInfo?.user?.profileImageUrl
            ? {uri: userInfo?.user.profileImageUrl}
            : {uri: 'https://i.pravatar.cc/100'}
        }
        style={{
          width: 60,
          height: 60,
          borderRadius: 30,
          resizeMode: 'cover',
        }}
      />
    </CircularBorder>

    <View style={styles.profileInfo}>
      <Text style={styles.profileName}>
        {userInfo?.user?.firstName} {userInfo?.user?.lastName}
      </Text>
      <Text style={styles.profileEmail}>{userInfo?.user?.email}</Text>
    </View>

    <TouchableOpacity onPress={() => navigation.navigate('PersonalInfo')}>
      <Image
        source={require('../../../assets/images/ic_edit_button_red.png')}
        style={{height: 29, width: 32}}
        resizeMode="contain"></Image>
    </TouchableOpacity>
  </View>
);

// --- 3. Main Screen ---
const UserProfile = () => {
  const permis = permissions.user.account;
  const {t} = useTranslation();
  const navigation = useNavigation();
  const {useTypeStore} = useSelector(({user}) => user);
  const {userInfo} = store.getState().user;
  const menuData = [
    {
      id: '1',
      key: 'myOrder',
      title: t('profile.myOrder'),
      description: t('profile.myOrderDesc'),
      iconPath: require('../../../assets/images/ic_store_info.png'),
      iconColor: '#FF8C00',
      iconBackground: '#fff2e6',
      onPress: () => alert('My Order Pressed'),
    },
    {
      id: '2',
      key: 'assoInstitute',
      title: t('profile.assoInstitute'),
      description: t('profile.assoInstituteDesc'),
      iconPath: require('../../../assets/images/ic_security.png'),
      iconColor: '#4682B4',
      iconBackground: '#e6f0ff',
      onPress: () => alert('Asso Institute Pressed'),
    },
    {
      id: '3',
      key: 'accountSettings',
      title: t('profile.accountSettings'),
      description: t('profile.accountSettingsDesc'),
      iconPath: require('../../../assets/images/ic_help_support.png'),
      iconColor: '#8A2BE2',
      iconBackground: '#f0e6ff',
      onPress: () => alert('Account Settings Pressed'),
    },
    {
      id: '4',
      key: 'payments',
      title: t('profile.payments'),
      description: t('profile.paymentsDesc'),
      iconPath: require('../../../assets/images/ic_term_condition.png'),
      iconColor: '#FFA500',
      iconBackground: '#fff9e6',
      onPress: () => alert('Payments Pressed'),
    },
    {
      id: '5',
      key: 'helpSupport',
      title: t('profile.helpSupport'),
      description: t('profile.helpSupportDesc'),
      iconPath: require('../../../assets/images/ic_term_condition.png'),
      iconColor: '#FFA500',
      iconBackground: '#fff9e6',
      onPress: () => alert('Help & Support Pressed'),
    },
    {
      id: '6',
      key: 'termsPolicy',
      title: t('profile.termsPolicy'),
      description: t('profile.termsPolicyDesc'),
      iconPath: require('../../../assets/images/ic_term_condition.png'),
      iconColor: '#FFA500',
      iconBackground: '#fff9e6',
      onPress: () => alert('Terms & Policy Pressed'),
    },
  ];

  if (!permis) {
    return (
      <SafeAreaView style={styles.safeArea}>
        {/* 1. Header (Fixed at the top) */}
        <HeaderTitle
          navigation={navigation}
          centerText={t('profile.account')}
          rightImage={true}
        />
        <NoPermissionView />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Header */}

      <HeaderTitle
        navigation={navigation}
        centerText={t('profile.account')}
        rightImage={true}
      />
      {/* Menu List */}
      <FlatList
        data={menuData}
        keyExtractor={item => item.id}
        renderItem={({item}) => <MerchantProfile item={item} />} // ✅ Fixed: use MerchantProfile
        ListHeaderComponent={() => (
          <ListHeaderComponent navigation={navigation} userInfo={userInfo} />
        )}
        contentContainerStyle={styles.flatListContainer}
      />
    </SafeAreaView>
  );
};

// --- 4. Styles ---
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
    paddingVertical: 10,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  logo: {
    width: 80,
    height: 30,
    resizeMode: 'contain',
  },
  flatListContainer: {
    padding: 15,
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  profileInfo: {
    flex: 1,
    marginLeft: 15,
  },
  profileName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  profileEmail: {
    fontSize: 14,
    color: '#777',
    marginTop: 2,
  },
  editButton: {
    backgroundColor: '#FF8C00',
    borderRadius: 25,
    padding: 10,
    marginLeft: 10,
    shadowColor: '#FF8C00',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.5,
    shadowRadius: 3,
    elevation: 5,
  },
});

export default UserProfile;
