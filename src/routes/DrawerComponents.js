import React, {useState} from 'react';
import {View, Text, Image, StyleSheet, TouchableOpacity} from 'react-native';

import {
  createDrawerNavigator,
  DrawerContentScrollView,
} from '@react-navigation/drawer';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {useTranslation} from 'react-i18next'; //

// Icon Import
import Ionicons from 'react-native-vector-icons/Ionicons';

import Reports from '../views/pages/onBoardScreen/Reports';
import Manage from '../views/pages/onBoardScreen/Manage';
import Dashboard from '../views/pages/onBoardScreen/Dashboard';
import Inventory from '../views/pages/onBoardScreen/Inventory';
import CreateAd from '../views/pages/onBoardScreen/CreateAd';
import MyAds from '../views/pages/onBoardScreen/MyAds';
import Billing from '../views/pages/onBoardScreen/Billing';
import ReportsScreen from '../views/pages/onBoardScreen/ReportsScreen';
import OrdersScreen from '../views/pages/onBoardScreen/OrdersScreen';
import ReviewScreen from '../views/pages/onBoardScreen/ReviewScreen';
import InventoryListScreen from '../views/pages/onBoardScreen/InventoryListScreen';
import MerchantProfileScreen from '../views/pages/onBoardScreen/MerchantProfileScreen';

import {
  setUserDashboardModalToggle,
  setUserInfo,
} from '../store/slices/userSlice';

import {useDispatch, useSelector} from 'react-redux';
import InstituteListScreen from '../views/pages/user/InstitueListScreen';
import CustomMenuButton from '../views/components/DrawerHeader/CustomMenuButton';
import {useNavigation} from '@react-navigation/native';
import Bazar from '../views/pages/user/Bazar';
import MyPost from '../views/pages/onBoardScreen/MyPost';
import AsyncStorage from '@react-native-async-storage/async-storage';
import BillingForce from '../views/pages/onBoardScreen/BillingForce';

const Drawer = createDrawerNavigator();
const Stack = createNativeStackNavigator();

// --- Centralized Color Definitions ---
const colors = {
  white: '#FFFFFF',
  primaryOrange: '#FF7A00', // active icon/text
  secondaryOrange: '#FF7A00',
  textDark: '#333',
  textMedium: '#5F6368',
  textLight: '#757575',
  roleDark: '#1E1E1E',
  borderLight: '#ddd',
  activeBackground: '#FFFAF5', // active background pill
};

const localIcons = {
  drawer_click: require('./../assets/drawer_click.png'),
  nextlogo: require('./../assets/nextlogo.png'),
  dashboard: require('./../assets/dashboard.png'),
  inventory: require('./../assets/inventory.png'),
  ads: require('./../assets/ads.png'),
  manage: require('./../assets/manage.png'),
  orders: require('./../assets/orders.png'),
  reports: require('./../assets/reports.png'),
  billing: require('./../assets/billing.png'),
  posts: require('./../assets/tabsIcon/myPost.png'),
  // fallback icon keys for Ionicons usage
  'home-outline': 'home-outline',
  'list-outline': 'list-outline',
  'bar-chart-outline': 'bar-chart-outline',
  'settings-outline': 'settings-outline',
  'log-out-outline': 'log-out-outline',
};

// Map screen names to their visible titles and preferred icons
const screenMap = [
  {name: 'DashboardHome', title: 'drawer.Dashboard', iconKey: 'dashboard'},
  {name: 'Posts', title: 'drawer.Posts', iconKey: 'posts'},
  {name: 'Inventory', title: 'drawer.Inventory', iconKey: 'inventory'},
  {name: 'Reports', title: 'drawer.Reports', iconKey: 'reports'},
  {name: 'Orders', title: 'drawer.Orders', iconKey: 'orders'},
  {name: 'Manage', title: 'drawer.Manage', iconKey: 'manage'},
  {name: 'Teams', title: 'drawer.Teams', iconKey: 'orders'},
  {
    name: 'ReviewsAndRatings',
    title: 'drawer.ReviewsAndRatings',
    iconKey: 'manage',
  },
  {
    name: 'ReportsAndAnalytics',
    title: 'drawer.ReportsAndAnalytics',
    iconKey: 'bar-chart-outline',
  },
  {name: 'BillingForce', title: 'drawer.Billing', iconKey: 'billing'},

  {name: 'Billing', title: 'drawer.Billing', iconKey: 'billing'},
  {name: 'Ads', title: 'drawer.Ads', iconKey: 'ads'},
];

// --- CustomDrawerItem ---
const CustomDrawerItem = ({
  title,
  iconKey,
  onPress,
  active,
  isIonicons = false,
}) => {
  const {t} = useTranslation();
  const {useTypeStore} = useSelector(({user}) => user);
  const isActive = !!active;
  const iconColor = isActive ? colors.primaryOrange : colors.textDark;
  const textColor = isActive ? colors.primaryOrange : colors.textMedium;

  const renderIcon = () => {
    const ioniconsFallbacks = [
      'home-outline',
      'list-outline',
      'bar-chart-outline',
      'settings-outline',
      'log-out-outline',
    ];
    if (isIonicons || ioniconsFallbacks.includes(iconKey)) {
      return <Ionicons name={iconKey} size={22} color={iconColor} />;
    } else if (localIcons[iconKey]) {
      return (
        <Image
          source={localIcons[iconKey]}
          style={{
            width: 22,
            height: 22,
            tintColor: iconColor,
          }}
          resizeMode="contain"
        />
      );
    } else {
      return <Ionicons name="ellipse" size={22} color={iconColor} />;
    }
  };

  return (
    <TouchableOpacity
      style={[styles.menuItem, isActive ? styles.activeMenu : null]}
      onPress={onPress}
      activeOpacity={0.7}>
      {renderIcon()}
      <Text style={[styles.menuText, {color: textColor}]}>
        {/* {useTypeStore === 'User'
          ? title === 'Inventory'
            ? 'My Posts'
            : title
          : title} */}

        {useTypeStore === 'User'
          ? title === 'drawer.Inventory' // Compare against translation key
            ? t('drawer.Posts') // My Posts translation
            : t(title)
          : t(title)}
      </Text>
    </TouchableOpacity>
  );
};

// --- Custom Drawer Content ---
// NOTE: changed to track local selectedRoute. Initially null => no selection shown.
// Only set when user taps an item.
function CustomDrawerContent(props) {
  const {t} = useTranslation(); // Use the hook here
  const dispatch = useDispatch();
  const {userInfo, userTypeStore} = useSelector(({user}) => user);
  // local state — starts null to avoid any default active selection
  const [selectedRoute, setSelectedRoute] = useState(
    userTypeStore !== 'User' ? 'Posts' : 'My Posts',
  );

  // Filter items to only show the screens defined in the Drawer.Navigator
  const navigableRoutes = props.state.routes.map(route => route.name);
  const displayedItems = screenMap.filter(item =>
    navigableRoutes.includes(item.name),
  );

  // Logout item
  const logoutItem = {
    name: 'Logout',
    title: t('drawer.logout'),
    iconKey: 'log-out-outline',
    isIonicons: true,
    onPress: () => {
      // do logout
      dispatch(setUserInfo(null));
      // clear any selected highlight if you want
      setSelectedRoute(null);
      AsyncStorage.clear();
    },
  };

  // handle press: set selected route and navigate
  const handlePress = name => {
    setSelectedRoute(name); // <-- only set when user taps
    props.navigation.navigate(name);
  };

  return (
    <DrawerContentScrollView {...props} contentContainerStyle={{paddingTop: 0}}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.statusAndAmountRow}>
          {/* <Image
            source={localIcons.drawer_click}
            style={styles.drawerIcon}
            resizeMode="contain"
          /> */}
          <View style={{flex: 1, marginHorizontal: 20, margin: 9}}>
            <Image
              source={localIcons.nextlogo}
              style={styles.centerLogo}
              resizeMode="contain"
            />
          </View>
        </View>

        <View style={styles.profileRow}>
          <Image
            source={
              userInfo?.user?.profileImageUrl
                ? {uri: userInfo?.user.profileImageUrl}
                : {uri: 'https://i.pravatar.cc/100'}
            }
            style={styles.avatar}
          />
          <View style={[styles.textContainer, {marginStart: 10}]}>
            <Text style={styles.name}>
              {userInfo?.user?.firstName} {userInfo?.user?.lastName}
            </Text>
            <Text style={styles.role}>
              {userInfo?.academiaStaff?.roleName || 'Store Admin'}
            </Text>
          </View>
        </View>
      </View>

      {/* Menu Items */}
      <View style={styles.menuContainer}>
        {displayedItems.map((item, index) => (
          <CustomDrawerItem
            key={index}
            title={item.title}
            iconKey={item.iconKey}
            active={item.name === selectedRoute} // use local selectedRoute only
            onPress={() => handlePress(item.name)}
          />
        ))}

        {/* Divider + Logout */}
        <View style={styles.divider} />
        <CustomDrawerItem
          title={logoutItem.title}
          iconKey={logoutItem.iconKey}
          onPress={logoutItem.onPress}
          isIonicons={true}
        />
      </View>
    </DrawerContentScrollView>
  );
}

// --- Dashboard Stack ---
const DashboardStack = () => {
  const navigation = useNavigation();
  const {useTypeStore} = useSelector(({user}) => user);

  return (
    <Stack.Navigator screenOptions={{headerShown: false}}>
      {useTypeStore === 'User' ? (
        <>
          <Stack.Screen
            name="InstituteListScreen"
            component={InstituteListScreen}
          />
        </>
      ) : (
        // <Stack.Screen name="Inventory" component={InventoryListScreen} />
        <Stack.Screen name="Posts" component={MyPost} />
      )}
    </Stack.Navigator>
  );
};

// --- Main Drawer Component ---
const DrawerComponent = () => {
  const {t} = useTranslation(); // Added Hook

  const {useTypeStore, userInfo, hasPaymentStatus} = useSelector(
    ({user}) => user,
  );
  const dispatch = useDispatch();

  const hasPaymentMethod =
    userInfo?.billingSubscription?.paymentMethodStatus?.hasPaymentMethod ||
    hasPaymentStatus;
  console.log(hasPaymentMethod, 'hasPaymentMethod111', hasPaymentStatus);
  return (
    <Drawer.Navigator
      id="MainDrawer"
      screenOptions={{
        headerShown: false,
        drawerActiveTintColor: colors.primaryOrange,
        drawerInactiveTintColor: colors.textMedium,
        drawerActiveBackgroundColor: colors.activeBackground,
        drawerItemStyle: {marginVertical: 0, paddingHorizontal: 0},
      }}
      drawerContent={props => <CustomDrawerContent {...props} />}>
      {/* <Drawer.Screen
        name="Posts"
        component={DashboardStack}
        options={({navigation}) => ({
          headerShown: true,
          headerLeft: () => <CustomMenuButton navigation={navigation} />,
          headerTitle: () => (
            <>
              {useTypeStore === 'User' && (
                <View style={styles.centerContainer}>
                  <Image
                    source={localIcons.nextlogo}
                    style={styles.logo}
                    resizeMode="contain"
                  />
                </View>
              )}
            </>
          ),
          headerRight: () => (
            <>
              {useTypeStore === 'User' ? (
                <TouchableOpacity
                  onPress={() => {
                    dispatch(setUserDashboardModalToggle(true));
                  }}
                  style={styles.rightButton}>
                  <Ionicons
                    name="swap-horizontal-outline"
                    size={24}
                    color={'#333'}
                  />
                </TouchableOpacity>
              ) : (
                <View style={styles.centerContainer}>
                  <Image
                    source={localIcons.nextlogo}
                    style={styles.logo}
                    resizeMode="contain"
                  />
                </View>
              )}
            </>
          ),
          headerStyle: {
            backgroundColor: colors.white,
            borderBottomWidth: 1,
            borderBottomColor: '#eee',
          },
          headerTitleAlign: 'center',
        })}
      /> */}
      {useTypeStore !== 'User' && !hasPaymentMethod && (
        <Drawer.Screen
          name="BillingForce"
          component={Billing}
          options={{
            title: t('drawer.Billing'),
            headerShown: true,
            drawerIcon: ({color}) => (
              <Ionicons name="card-outline" size={22} color={color} />
            ),
          }}
        />
      )}

      {(useTypeStore === 'User' || hasPaymentMethod) && (
        <>
          <Drawer.Screen
            name="Posts"
            component={DashboardStack}
            options={({navigation}) => ({
              headerShown: true,
              headerLeft: () => <CustomMenuButton navigation={navigation} />,
              headerTitle: () => (
                <>
                  {useTypeStore === 'User' && (
                    <View style={styles.centerContainer}>
                      <Image
                        source={localIcons.nextlogo}
                        style={styles.logo}
                        resizeMode="contain"
                      />
                    </View>
                  )}
                </>
              ),
              headerRight: () => (
                <>
                  {useTypeStore === 'User' ? (
                    <TouchableOpacity
                      onPress={() => {
                        dispatch(setUserDashboardModalToggle(true));
                      }}
                      style={styles.rightButton}>
                      <Ionicons
                        name="swap-horizontal-outline"
                        size={24}
                        color={'#333'}
                      />
                    </TouchableOpacity>
                  ) : (
                    <View style={styles.centerContainer}>
                      <Image
                        source={localIcons.nextlogo}
                        style={styles.logo}
                        resizeMode="contain"
                      />
                    </View>
                  )}
                </>
              ),
              headerStyle: {
                backgroundColor: colors.white,
                borderBottomWidth: 1,
                borderBottomColor: '#eee',
              },
              headerTitleAlign: 'center',
            })}
          />

          {useTypeStore !== 'User' ? (
            <>
              <Drawer.Screen
                name="Inventory"
                component={InventoryListScreen}
                options={{
                  title: t('drawer.Posts'),
                  drawerIcon: ({color}) => (
                    <Image
                      source={localIcons.ads}
                      style={{width: 22, height: 22, tintColor: color}}
                    />
                  ),
                }}
              />

              <Drawer.Screen
                name="Ads"
                component={MyAds}
                options={{
                  title: t('drawer.Ads'),
                  drawerIcon: ({color}) => (
                    <Image
                      source={localIcons.ads}
                      style={{width: 22, height: 22, tintColor: color}}
                    />
                  ),
                }}
              />

              <Drawer.Screen
                name="Orders"
                component={OrdersScreen}
                options={{
                  title: t('drawer.Orders'),
                  headerShown: false,
                  drawerIcon: ({color}) => (
                    <Ionicons name="list-outline" size={22} color={color} />
                  ),
                }}
              />

              <Drawer.Screen
                name="Reports"
                component={ReportsScreen}
                options={{
                  // title: 'Reports',
                  title: t('drawer.Reports'),
                  headerShown: false,
                  drawerIcon: ({color}) => (
                    <Ionicons
                      name="bar-chart-outline"
                      size={22}
                      color={color}
                    />
                  ),
                }}
              />

              <Drawer.Screen
                name="Billing"
                component={Billing}
                options={{
                  // title: 'Billing',
                  title: t('drawer.Billing'),
                  headerShown: false,
                  drawerIcon: ({color}) => (
                    <Ionicons
                      name="bar-chart-outline"
                      size={22}
                      color={color}
                    />
                  ),
                }}
              />

              <Drawer.Screen
                name="Manage"
                component={Manage}
                options={{
                  // title: 'Manage',
                  title: t('drawer.Manage'),
                  drawerIcon: ({color}) => (
                    <Ionicons name="settings-outline" size={22} color={color} />
                  ),
                }}
              />

              <Drawer.Screen
                name="ReviewsAndRatings"
                component={ReviewScreen}
                options={{
                  // title: 'Reviews and Ratings',
                  title: t('drawer.ReviewsAndRatings'),
                  drawerIcon: ({color}) => (
                    <Ionicons name="settings-outline" size={22} color={color} />
                  ),
                }}
              />

              <Drawer.Screen
                name="MerchantProfile"
                component={MerchantProfileScreen}
                options={{
                  drawerItemStyle: {display: 'none'},
                }}
              />
            </>
          ) : null}
        </>
      )}
    </Drawer.Navigator>
  );
};

// --- Styles ---
const styles = StyleSheet.create({
  header: {
    backgroundColor: colors.white,
    paddingVertical: 20,
    alignItems: 'center',
    borderBottomWidth: 0.3,
    borderColor: colors.borderLight,
  },
  centerLogo: {
    width: 100,
    height: 40,
  },
  drawerIcon: {
    width: 24,
    height: 24,
    marginStart: 20,
  },
  textContainer: {
    flexDirection: 'column',
    justifyContent: 'center',
  },
  statusAndAmountRow: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    alignItems: 'center',
    width: '100%',
    marginTop: 10,
  },
  profileRow: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    alignItems: 'center',
    width: '100%',
    marginTop: 10,
    marginStart: 20,
  },
  avatar: {
    width: 40,
    height: 40,
    marginStart: 10,
    borderColor: colors.secondaryOrange,
    borderWidth: 1,
    borderRadius: 20,
  },
  name: {
    fontSize: 18,
    fontWeight: '400',
    marginTop: 5,
    color: colors.textLight,
  },
  role: {
    fontSize: 15,
    color: colors.roleDark,
    fontWeight: '700',
  },
  menuContainer: {
    paddingHorizontal: 20,
    paddingTop: 15,
    marginStart: 32,
    paddingBottom: 30,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: 8,
    marginVertical: 4,
  },
  activeMenu: {
    backgroundColor: colors.activeBackground,
    borderRadius: 10,
  },
  menuText: {
    fontSize: 17,
    marginLeft: 15,
    color: colors.textMedium,
    fontFamily: 'Roboto',
    fontWeight: '500',
  },
  divider: {
    height: 1,
    backgroundColor: colors.borderLight,
    marginVertical: 10,
    width: '90%',
    alignSelf: 'center',
  },
  centerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    width: 110,
    height: 30,
  },
  headerText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.textDark,
  },
  rightButton: {
    padding: 6,
    marginRight: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default DrawerComponent;

// import React, {useState} from 'react';
// import {View, Text, Image, StyleSheet, TouchableOpacity} from 'react-native';

// import {
//   createDrawerNavigator,
//   DrawerContentScrollView,
// } from '@react-navigation/drawer';
// import {createNativeStackNavigator} from '@react-navigation/native-stack';
// import {useTranslation} from 'react-i18next'; //
// import BillingForce from '../views/pages/onBoardScreen/BillingForce';
// import store from '../store';

// // Icon Import
// import Ionicons from 'react-native-vector-icons/Ionicons';

// import Reports from '../views/pages/onBoardScreen/Reports';
// import Manage from '../views/pages/onBoardScreen/Manage';
// import Dashboard from '../views/pages/onBoardScreen/Dashboard';
// import Inventory from '../views/pages/onBoardScreen/Inventory';
// import CreateAd from '../views/pages/onBoardScreen/CreateAd';
// import MyAds from '../views/pages/onBoardScreen/MyAds';
// import Billing from '../views/pages/onBoardScreen/Billing';
// import ReportsScreen from '../views/pages/onBoardScreen/ReportsScreen';
// import OrdersScreen from '../views/pages/onBoardScreen/OrdersScreen';
// import ReviewScreen from '../views/pages/onBoardScreen/ReviewScreen';
// import InventoryListScreen from '../views/pages/onBoardScreen/InventoryListScreen';
// import MerchantProfileScreen from '../views/pages/onBoardScreen/MerchantProfileScreen';

// import {
//   setUserDashboardModalToggle,
//   setUserInfo,
// } from '../store/slices/userSlice';

// import {useDispatch, useSelector} from 'react-redux';
// import InstituteListScreen from '../views/pages/user/InstitueListScreen';
// import CustomMenuButton from '../views/components/DrawerHeader/CustomMenuButton';
// import {useNavigation} from '@react-navigation/native';
// import Bazar from '../views/pages/user/Bazar';
// import MyPost from '../views/pages/onBoardScreen/MyPost';
// import AsyncStorage from '@react-native-async-storage/async-storage';

// const Drawer = createDrawerNavigator();
// const Stack = createNativeStackNavigator();

// // --- Centralized Color Definitions ---
// const colors = {
//   white: '#FFFFFF',
//   primaryOrange: '#FF7A00', // active icon/text
//   secondaryOrange: '#FF7A00',
//   textDark: '#333',
//   textMedium: '#5F6368',
//   textLight: '#757575',
//   roleDark: '#1E1E1E',
//   borderLight: '#ddd',
//   activeBackground: '#FFFAF5', // active background pill
// };

// const localIcons = {
//   drawer_click: require('./../assets/drawer_click.png'),
//   nextlogo: require('./../assets/nextlogo.png'),
//   dashboard: require('./../assets/dashboard.png'),
//   inventory: require('./../assets/inventory.png'),
//   ads: require('./../assets/ads.png'),
//   manage: require('./../assets/manage.png'),
//   orders: require('./../assets/orders.png'),
//   reports: require('./../assets/reports.png'),
//   billing: require('./../assets/billing.png'),
//   posts: require('./../assets/tabsIcon/myPost.png'),
//   // fallback icon keys for Ionicons usage
//   'home-outline': 'home-outline',
//   'list-outline': 'list-outline',
//   'bar-chart-outline': 'bar-chart-outline',
//   'settings-outline': 'settings-outline',
//   'log-out-outline': 'log-out-outline',
// };

// // Map screen names to their visible titles and preferred icons
// const screenMap = [
//   {name: 'DashboardHome', title: 'drawer.Dashboard', iconKey: 'dashboard'},
//   {name: 'Posts', title: 'drawer.Posts', iconKey: 'posts'},
//   {name: 'Inventory', title: 'drawer.Inventory', iconKey: 'inventory'},
//   {name: 'Reports', title: 'drawer.Reports', iconKey: 'reports'},
//   {name: 'Orders', title: 'drawer.Orders', iconKey: 'orders'},
//   {name: 'Manage', title: 'drawer.Manage', iconKey: 'manage'},
//   {name: 'Teams', title: 'drawer.Teams', iconKey: 'orders'},
//   {
//     name: 'ReviewsAndRatings',
//     title: 'drawer.ReviewsAndRatings',
//     iconKey: 'manage',
//   },
//   {
//     name: 'ReportsAndAnalytics',
//     title: 'drawer.ReportsAndAnalytics',
//     iconKey: 'bar-chart-outline',
//   },

//   {name: 'BillingForce', title: 'drawer.Billing', iconKey: 'billing'},
//   {name: 'Billing', title: 'drawer.Billing', iconKey: 'billing'},
//   {name: 'Ads', title: 'drawer.Ads', iconKey: 'ads'},
// ];

// // --- CustomDrawerItem ---
// const CustomDrawerItem = ({
//   title,
//   iconKey,
//   onPress,
//   active,
//   isIonicons = false,
// }) => {
//   const {t} = useTranslation();
//   const {useTypeStore} = useSelector(({user}) => user);
//   const isActive = !!active;
//   const iconColor = isActive ? colors.primaryOrange : colors.textDark;
//   const textColor = isActive ? colors.primaryOrange : colors.textMedium;

//   const renderIcon = () => {
//     const ioniconsFallbacks = [
//       'home-outline',
//       'list-outline',
//       'bar-chart-outline',
//       'settings-outline',
//       'log-out-outline',
//     ];
//     if (isIonicons || ioniconsFallbacks.includes(iconKey)) {
//       return <Ionicons name={iconKey} size={22} color={iconColor} />;
//     } else if (localIcons[iconKey]) {
//       return (
//         <Image
//           source={localIcons[iconKey]}
//           style={{
//             width: 22,
//             height: 22,
//             tintColor: iconColor,
//           }}
//           resizeMode="contain"
//         />
//       );
//     } else {
//       return <Ionicons name="ellipse" size={22} color={iconColor} />;
//     }
//   };

//   return (
//     <TouchableOpacity
//       style={[styles.menuItem, isActive ? styles.activeMenu : null]}
//       onPress={onPress}
//       activeOpacity={0.7}>
//       {renderIcon()}
//       <Text style={[styles.menuText, {color: textColor}]}>
//         {/* {useTypeStore === 'User'
//           ? title === 'Inventory'
//             ? 'My Posts'
//             : title
//           : title} */}

//         {useTypeStore === 'User'
//           ? title === 'drawer.Inventory' // Compare against translation key
//             ? t('drawer.Posts') // My Posts translation
//             : t(title)
//           : t(title)}
//       </Text>
//     </TouchableOpacity>
//   );
// };

// // --- Custom Drawer Content ---
// // NOTE: changed to track local selectedRoute. Initially null => no selection shown.
// // Only set when user taps an item.
// function CustomDrawerContent(props) {
//   const {t} = useTranslation(); // Use the hook here
//   const dispatch = useDispatch();
//   const {userInfo, userTypeStore} = useSelector(({user}) => user);
//   // local state — starts null to avoid any default active selection
//   const [selectedRoute, setSelectedRoute] = useState(
//     userTypeStore !== 'User' ? 'Posts' : 'My Posts',
//   );

//   // Filter items to only show the screens defined in the Drawer.Navigator
//   const navigableRoutes = props.state.routes.map(route => route.name);
//   const displayedItems = screenMap.filter(item =>
//     navigableRoutes.includes(item.name),
//   );

//   // Logout item
//   const logoutItem = {
//     name: 'Logout',
//     title: t('drawer.logout'),
//     iconKey: 'log-out-outline',
//     isIonicons: true,
//     onPress: () => {
//       // do logout
//       dispatch(setUserInfo(null));
//       // clear any selected highlight if you want
//       setSelectedRoute(null);
//       AsyncStorage.clear();
//     },
//   };

//   // handle press: set selected route and navigate
//   const handlePress = name => {
//     setSelectedRoute(name); // <-- only set when user taps
//     props.navigation.navigate(name);
//   };

//   return (
//     <DrawerContentScrollView {...props} contentContainerStyle={{paddingTop: 0}}>
//       {/* Header */}
//       <View style={styles.header}>
//         <View style={styles.statusAndAmountRow}>
//           {/* <Image
//             source={localIcons.drawer_click}
//             style={styles.drawerIcon}
//             resizeMode="contain"
//           /> */}
//           <View style={{flex: 1, marginHorizontal: 20, margin: 9}}>
//             <Image
//               source={localIcons.nextlogo}
//               style={styles.centerLogo}
//               resizeMode="contain"
//             />
//           </View>
//         </View>

//         <View style={styles.profileRow}>
//           <Image
//             source={
//               userInfo?.user?.profileImageUrl
//                 ? {uri: userInfo?.user.profileImageUrl}
//                 : {uri: 'https://i.pravatar.cc/100'}
//             }
//             style={styles.avatar}
//           />
//           <View style={[styles.textContainer, {marginStart: 10}]}>
//             <Text style={styles.name}>
//               {userInfo?.user?.firstName} {userInfo?.user?.lastName}
//             </Text>
//             <Text style={styles.role}>
//               {userInfo?.user?.roles[0] || 'Store Admin'}
//             </Text>
//           </View>
//         </View>
//       </View>

//       {/* Menu Items */}
//       <View style={styles.menuContainer}>
//         {displayedItems.map((item, index) => (
//           <CustomDrawerItem
//             key={index}
//             title={item.title}
//             iconKey={item.iconKey}
//             active={item.name === selectedRoute} // use local selectedRoute only
//             onPress={() => handlePress(item.name)}
//           />
//         ))}

//         {/* Divider + Logout */}
//         <View style={styles.divider} />
//         <CustomDrawerItem
//           title={logoutItem.title}
//           iconKey={logoutItem.iconKey}
//           onPress={logoutItem.onPress}
//           isIonicons={true}
//         />
//       </View>
//     </DrawerContentScrollView>
//   );
// }

// // --- Dashboard Stack ---
// const DashboardStack = () => {
//   const navigation = useNavigation();
//   const {useTypeStore} = useSelector(({user}) => user);

//   return (
//     <Stack.Navigator screenOptions={{headerShown: false}}>
//       {useTypeStore === 'User' ? (
//         <>
//           <Stack.Screen
//             name="InstituteListScreen"
//             component={InstituteListScreen}
//           />
//         </>
//       ) : (
//         // <Stack.Screen name="Inventory" component={InventoryListScreen} />
//         <Stack.Screen name="Posts" component={MyPost} />
//       )}
//     </Stack.Navigator>
//   );
// };

// // --- Main Drawer Component ---
// const DrawerComponent = () => {
//   const {t} = useTranslation(); // Added Hook

//   const {useTypeStore, userInfo} = useSelector(({user}) => user);
//   const dispatch = useDispatch();
//   console.log(userInfo, 'suerings dfksh');

//   const hasPaymentMethod =
//     userInfo?.billingSubscription?.paymentMethodStatus?.hasPaymentMethod ??
//     false;
//   console.log(hasPaymentMethod, 'hasPaymentMethod');
//   return (
//     <Drawer.Navigator
//       id="MainDrawer"
//       screenOptions={{
//         headerShown: false,
//         drawerActiveTintColor: colors.primaryOrange,
//         drawerInactiveTintColor: colors.textMedium,
//         drawerActiveBackgroundColor: colors.activeBackground,
//         drawerItemStyle: {marginVertical: 0, paddingHorizontal: 0},
//       }}
//       drawerContent={props => <CustomDrawerContent {...props} />}>
//       {/* <Drawer.Screen
//         name="Posts"
//         component={DashboardStack}
//         options={({navigation}) => ({
//           headerShown: true,
//           headerLeft: () => <CustomMenuButton navigation={navigation} />,
//           headerTitle: () => (
//             <>
//               {useTypeStore === 'User' && (
//                 <View style={styles.centerContainer}>
//                   <Image
//                     source={localIcons.nextlogo}
//                     style={styles.logo}
//                     resizeMode="contain"
//                   />
//                 </View>
//               )}
//             </>
//           ),
//           headerRight: () => (
//             <>
//               {useTypeStore === 'User' ? (
//                 <TouchableOpacity
//                   onPress={() => {
//                     dispatch(setUserDashboardModalToggle(true));
//                   }}
//                   style={styles.rightButton}>
//                   <Ionicons
//                     name="swap-horizontal-outline"
//                     size={24}
//                     color={'#333'}
//                   />
//                 </TouchableOpacity>
//               ) : (
//                 <View style={styles.centerContainer}>
//                   <Image
//                     source={localIcons.nextlogo}
//                     style={styles.logo}
//                     resizeMode="contain"
//                   />
//                 </View>
//               )}
//             </>
//           ),
//           headerStyle: {
//             backgroundColor: colors.white,
//             borderBottomWidth: 1,
//             borderBottomColor: '#eee',
//           },
//           headerTitleAlign: 'center',
//         })}
//       /> */}

// {hasPaymentMethod === false && (
//   <Drawer.Screen
//     name="BillingForce"
//     component={Billing}
//     options={{
//       title: t('drawer.Billing'),

//       headerShown: true,

//       drawerIcon: ({color}) => (
//         <Ionicons name="card-outline" size={22} color={color} />
//       ),
//     }}
//   />
// )}
//       {hasPaymentMethod === true && (
//         <>
//           <Drawer.Screen
//             name="Posts"
//             component={DashboardStack}
//             options={({navigation}) => ({
//               headerShown: true,
//               headerLeft: () => <CustomMenuButton navigation={navigation} />,
//               headerTitle: () => (
//                 <>
//                   {useTypeStore === 'User' && (
//                     <View style={styles.centerContainer}>
//                       <Image
//                         source={localIcons.nextlogo}
//                         style={styles.logo}
//                         resizeMode="contain"
//                       />
//                     </View>
//                   )}
//                 </>
//               ),
//               headerRight: () => (
//                 <>
//                   {useTypeStore === 'User' ? (
//                     <TouchableOpacity
//                       onPress={() => {
//                         dispatch(setUserDashboardModalToggle(true));
//                       }}
//                       style={styles.rightButton}>
//                       <Ionicons
//                         name="swap-horizontal-outline"
//                         size={24}
//                         color={'#333'}
//                       />
//                     </TouchableOpacity>
//                   ) : (
//                     <View style={styles.centerContainer}>
//                       <Image
//                         source={localIcons.nextlogo}
//                         style={styles.logo}
//                         resizeMode="contain"
//                       />
//                     </View>
//                   )}
//                 </>
//               ),
//               headerStyle: {
//                 backgroundColor: colors.white,
//                 borderBottomWidth: 1,
//                 borderBottomColor: '#eee',
//               },
//               headerTitleAlign: 'center',
//             })}
//           />

//           {useTypeStore !== 'User' ? (
//             <>
//               <Drawer.Screen
//                 name="Inventory"
//                 component={InventoryListScreen}
//                 options={{
//                   title: t('drawer.Posts'),
//                   drawerIcon: ({color}) => (
//                     <Image
//                       source={localIcons.ads}
//                       style={{width: 22, height: 22, tintColor: color}}
//                     />
//                   ),
//                 }}
//               />

//               <Drawer.Screen
//                 name="Ads"
//                 component={MyAds}
//                 options={{
//                   title: t('drawer.Ads'),
//                   drawerIcon: ({color}) => (
//                     <Image
//                       source={localIcons.ads}
//                       style={{width: 22, height: 22, tintColor: color}}
//                     />
//                   ),
//                 }}
//               />

//               <Drawer.Screen
//                 name="Orders"
//                 component={OrdersScreen}
//                 options={{
//                   title: t('drawer.Orders'),
//                   headerShown: false,
//                   drawerIcon: ({color}) => (
//                     <Ionicons name="list-outline" size={22} color={color} />
//                   ),
//                 }}
//               />

//               <Drawer.Screen
//                 name="Reports"
//                 component={ReportsScreen}
//                 options={{
//                   // title: 'Reports',
//                   title: t('drawer.Reports'),
//                   headerShown: false,
//                   drawerIcon: ({color}) => (
//                     <Ionicons
//                       name="bar-chart-outline"
//                       size={22}
//                       color={color}
//                     />
//                   ),
//                 }}
//               />

//               <Drawer.Screen
//                 name="Billing"
//                 component={Billing}
//                 options={{
//                   // title: 'Billing',
//                   title: t('drawer.Billing'),
//                   headerShown: false,
//                   drawerIcon: ({color}) => (
//                     <Ionicons
//                       name="bar-chart-outline"
//                       size={22}
//                       color={color}
//                     />
//                   ),
//                 }}
//               />

//               <Drawer.Screen
//                 name="Manage"
//                 component={Manage}
//                 options={{
//                   // title: 'Manage',
//                   title: t('drawer.Manage'),
//                   drawerIcon: ({color}) => (
//                     <Ionicons name="settings-outline" size={22} color={color} />
//                   ),
//                 }}
//               />

//               <Drawer.Screen
//                 name="ReviewsAndRatings"
//                 component={ReviewScreen}
//                 options={{
//                   // title: 'Reviews and Ratings',
//                   title: t('drawer.ReviewsAndRatings'),
//                   drawerIcon: ({color}) => (
//                     <Ionicons name="settings-outline" size={22} color={color} />
//                   ),
//                 }}
//               />

//               <Drawer.Screen
//                 name="MerchantProfile"
//                 component={MerchantProfileScreen}
//                 options={{
//                   drawerItemStyle: {display: 'none'},
//                 }}
//               />
//             </>
//           ) : null}
//         </>
//       )}
//     </Drawer.Navigator>
//   );
// };

// // --- Styles ---
// const styles = StyleSheet.create({
//   header: {
//     backgroundColor: colors.white,
//     paddingVertical: 20,
//     alignItems: 'center',
//     borderBottomWidth: 0.3,
//     borderColor: colors.borderLight,
//   },
//   centerLogo: {
//     width: 100,
//     height: 40,
//   },
//   drawerIcon: {
//     width: 24,
//     height: 24,
//     marginStart: 20,
//   },
//   textContainer: {
//     flexDirection: 'column',
//     justifyContent: 'center',
//   },
//   statusAndAmountRow: {
//     flexDirection: 'row',
//     justifyContent: 'flex-start',
//     alignItems: 'center',
//     width: '100%',
//     marginTop: 10,
//   },
//   profileRow: {
//     flexDirection: 'row',
//     justifyContent: 'flex-start',
//     alignItems: 'center',
//     width: '100%',
//     marginTop: 10,
//     marginStart: 20,
//   },
//   avatar: {
//     width: 40,
//     height: 40,
//     marginStart: 10,
//     borderColor: colors.secondaryOrange,
//     borderWidth: 1,
//     borderRadius: 20,
//   },
//   name: {
//     fontSize: 18,
//     fontWeight: '400',
//     marginTop: 5,
//     color: colors.textLight,
//   },
//   role: {
//     fontSize: 15,
//     color: colors.roleDark,
//     fontWeight: '700',
//   },
//   menuContainer: {
//     paddingHorizontal: 20,
//     paddingTop: 15,
//     marginStart: 32,
//     paddingBottom: 30,
//   },
//   menuItem: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     paddingVertical: 10,
//     paddingHorizontal: 8,
//     borderRadius: 8,
//     marginVertical: 4,
//   },
//   activeMenu: {
//     backgroundColor: colors.activeBackground,
//     borderRadius: 10,
//   },
//   menuText: {
//     fontSize: 17,
//     marginLeft: 15,
//     color: colors.textMedium,
//     fontFamily: 'Roboto',
//     fontWeight: '500',
//   },
//   divider: {
//     height: 1,
//     backgroundColor: colors.borderLight,
//     marginVertical: 10,
//     width: '90%',
//     alignSelf: 'center',
//   },
//   centerContainer: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'center',
//   },
//   logo: {
//     width: 110,
//     height: 30,
//   },
//   headerText: {
//     fontSize: 18,
//     fontWeight: 'bold',
//     color: colors.textDark,
//   },
//   rightButton: {
//     padding: 6,
//     marginRight: 10,
//     borderRadius: 8,
//     borderWidth: 1,
//     borderColor: '#ddd',
//     alignItems: 'center',
//     justifyContent: 'center',
//   },
// });

// export default DrawerComponent;
