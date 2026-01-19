import React, {use, useMemo} from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  FlatList,
} from 'react-native';
import MerchantProfile from '../../components/MerchantProfile';
import CircularBorder from '../../components/CircularBorder';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useNavigation} from '@react-navigation/native';
import {useSelector} from 'react-redux';
import UserHeader from '../../components/user/UserHeader';
import store from '../../../store';
import {useTranslation} from 'react-i18next';
import permissions from '../../../config/permissions.json';
import NoPermissionView from '../../components/NoPermissionView';
// --- 2. Profile Header Component ---
const ListHeaderComponent = ({navigation, userInfo}) => (
  <View style={styles.profileCard}>
    <CircularBorder>
      <Image
        source={
          userInfo?.user?.profileImageUrl
            ? {uri: userInfo?.user.profileImageUrl} // API image URL
            : {uri: 'https://i.pravatar.cc/100'} // Default placeholder
        }
        style={{
          width: 60,
          height: 60,
          borderRadius: 30,
        }}
        resizeMode="cover" // Better to keep resizeMode as a separate prop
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
const MerchantProfileScreen = () => {
    const permis = permissions.academia.account;
  const navigation = useNavigation();
  const {t} = useTranslation(); // <-- translation hook
  const {useTypeStore} = useSelector(({user}) => user);
  const {userInfo} = store.getState().user;

  const menuData = [
    {
      id: '1',
      key: 'instituteInfo',
      title: t('profile.instituteInfo'),
      description: t('profile.instituteInfoDesc'),
      iconPath: require('../../../assets/startUpImg/png/instituteinfo.png'),
      iconBackground: '#FF7A001A',
    },
    {
      id: '2',
      key: 'security',
      title: t('profile.security'),
      description: t('profile.securityDesc'),
      iconPath: require('../../../assets/images/ic_security.png'),
      iconBackground: '#e6f0ff',
    },
    {
      id: '3',
      key: 'helpSupport',
      title: t('profile.helpSupport'),
      description: t('profile.helpSupportDesc'),
      iconPath: require('../../../assets/images/ic_help_support.png'),
      iconBackground: '#f0e6ff',
    },
    {
      id: '4',
      key: 'terms',
      title: t('profile.terms'),
      description: t('profile.privacy'),
      iconPath: require('../../../assets/images/ic_term_condition.png'),
      iconBackground: '#fff9e6',
    },
  ];


   if (!permis) {
  return (
     <SafeAreaView style={styles.safeArea}>
      {/* 1. Header (Fixed at the top) */}
       <UserHeader
        title={
          useTypeStore === 'Merchant'
            ? t('profile.merchantProfile')
            : t('profile.academiaProfile')
        }
        onBackPress={() => navigation.goBack()}
      />
   <NoPermissionView />
   </SafeAreaView>
  );
}

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Header */}
      <UserHeader
        title={
          useTypeStore === 'Merchant'
            ? t('profile.merchantProfile')
            : t('profile.academiaProfile')
        }
        onBackPress={() => navigation.goBack()}
      />

      {/* Menu List */}
      <FlatList
        data={menuData}
        keyExtractor={item => item.id}
        renderItem={({item}) => <MerchantProfile item={item} />}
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
    backgroundColor: '#f5f5f5',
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
});

export default MerchantProfileScreen;
