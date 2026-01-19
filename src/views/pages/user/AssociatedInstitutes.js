import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Modal,
  Dimensions,
  Image,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import {useTranslation} from 'react-i18next';

import React, {useState, useCallback, useEffect} from 'react';
import UserHeader from '../../components/user/UserHeader';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import AddInstituteModal from '../../components/user/AddInstituteModal';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import RemoveModal from '../../components/user/RemoveModal';
import {SafeAreaView} from 'react-native-safe-area-context';
import useCreateInstitute from '../../../hooks/users/useCreateInstitute';
import Loader from '../../components/Loader';
import {useToast} from 'react-native-toast-notifications';
import {showErrorToast, showSuccessToast} from '../../../config/Toast';
import useUserInstitute from '../../../hooks/users/useUserInstitute';

// --- Menu Component (Popover Simulation) ---
const CardMenu = ({onEdit, onRemove, t}) => {
  return (
    <View style={styles.menuContainer}>
      <TouchableOpacity style={styles.menuItem} onPress={onEdit}>
        <Icon name="pencil" size={16} color="#333" />
        <Text style={styles.menuText}>
          {t('subscriptionAcademia.menu.Edit')}
        </Text>
      </TouchableOpacity>
      <View style={styles.menuSeparator} />
      <TouchableOpacity style={styles.menuItem} onPress={onRemove}>
        <Icon name="trash-can-outline" size={16} color="#ff8c42" />
        <Text style={[styles.menuText, {color: '#ff8c42'}]}>
          {' '}
          {t('subscriptionAcademia.menu.remove')}
        </Text>
      </TouchableOpacity>
    </View>
  );
};
// --- Institute Card Component ---
const InstituteCard = ({item, onMenuPress, navigation, handleRedirect}) => {
  return (
    <TouchableOpacity style={[styles.cardBase, styles.instituteCard]}>
      <Image
        source={
          item?.icon
            ? {
                uri: item?.icon,
              }
            : require('../../../assets/default-school.png')
        }
        style={[{marginRight: 15}, item?.icon && {width: 30, height: 30}]}
      />

      <TouchableOpacity
        style={styles.textContainer}
        onPress={() => handleRedirect(item)}>
        <Text style={styles.instituteName}>{item.name}</Text>
        <Text style={styles.instituteDetails}>
          {item.location} • {item.type}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.menuButton}
        onPress={() => onMenuPress(item?.id)}>
        <Icon name="dots-vertical" size={24} color="#666" />
      </TouchableOpacity>
    </TouchableOpacity>
  );
};

// --- Main Screen Component ---
const AssociatedInstitutes = () => {
  const {t} = useTranslation();
  const toast = useToast();
  const [page, setPage] = useState(1);
  const pageSize = 9;
  const {addNewInstitute, isLoading, deleteInstitute} = useCreateInstitute();
  const {
    getAssociateInstitutes,
    fetchingAssociateInstitutes,
    loadingAssociateInstitutes,
    refetchAssociateInstitutes,
  } = useUserInstitute({page, pageSize});

  const navigation = useNavigation();

  const [institutes, setInstitutes] = useState([]);

  const [activeMenuId, setActiveMenuId] = useState(null);
  const [isAddModalVisible, setIsAddModalVisible] = useState(false); // Renamed for clarity

  // NEW STATES FOR REMOVE MODAL
  const [isRemoveModalVisible, setIsRemoveModalVisible] = useState(false);
  // Store the data of the institute being considered for removal
  const [instituteToRemove, setInstituteToRemove] = useState(null);

  //
  useEffect(() => {
    if (getAssociateInstitutes?.items?.length) {
      const mappedInstitutes = getAssociateInstitutes.items.map(
        (item, index) => {
          const institution = item?.basic_information?.InstitutionDetails || {};
          const address =
            item?.academia_address_details?.AddressInformation?.[0] || {};

          return {
            id: item?.id ?? `${page}-${index}`,
            name: institution?.institution_name || '',
            type: institution?.institution_type || 'Institute',
            location: `${address?.city || ''}, ${
              address?.country || ''
            }`.trim(),
            icon: institution?.profile_image_url,
          };
        },
      );

      setInstitutes(prev =>
        page === 1 ? mappedInstitutes : [...prev, ...mappedInstitutes],
      );
    }
  }, [getAssociateInstitutes, page]);

  useFocusEffect(
    useCallback(() => {
      refetchAssociateInstitutes();
    }, [refetchAssociateInstitutes]),
  );

  const loadMore = () => {
    if (
      !fetchingAssociateInstitutes &&
      getAssociateInstitutes?.pagination?.hasNextPage
    ) {
      setPage(prev => prev + 1);
    }
  };

  const handleMenuPress = id => {
    setActiveMenuId(id === activeMenuId ? null : id);
  };
  const handleTapNextpage = item => {
    navigation.navigate('Students', {
      institute_search: item?.id,
      searchSchoolName: item?.name,
      item: item,
    });
  };

  const handleEdit = item => {
    setActiveMenuId(null);
    navigation.navigate('Students', {
      institute_search: activeMenuId,
      searchSchoolName: item?.name,
      item: item,
    });
  };

  // 1. UPDATED: Open the Remove Modal and set the institute to remove
  const handleRemove = useCallback(() => {
    const instituteData = institutes.find(inst => inst.id === activeMenuId);

    // Set the data and show the modal
    if (instituteData) {
      setInstituteToRemove(instituteData);
      setIsRemoveModalVisible(true);
    }
    // Always close the card menu
    setActiveMenuId(null);
  }, [activeMenuId, institutes]);

  // 2. NEW: Function executed when 'Delete' is pressed inside the RemoveModal
  const confirmRemove = async () => {
    if (!instituteToRemove) return;

    try {
      // Call delete API
      const response = await deleteInstitute(instituteToRemove.id);

      // Update local state
      setInstitutes(currentInstitutes =>
        currentInstitutes.filter(inst => inst.id !== instituteToRemove.id),
      );

      showSuccessToast(toast, response?.message || 'Institute deleted');
    } catch (error) {
      console.error('Failed to delete institute', error);
      showErrorToast(toast, error?.message || 'Failed to delete institute');
    } finally {
      // Close modal & cleanup (run once)
      setIsRemoveModalVisible(false);
      setInstituteToRemove(null);
    }
  };

  // Handler for closing the Remove Modal (Cancel action)
  const closeRemoveModal = useCallback(() => {
    setIsRemoveModalVisible(false);
    setInstituteToRemove(null);
  }, []);

  const handleSaveNewInstitute = async val => {
    const formdata = new FormData();
    formdata.append('Institutes[0].institute_search', val.id);
    try {
      const response = await addNewInstitute(formdata);
      if (response) {
        showSuccessToast(toast, response.message);
        setIsAddModalVisible(false);
      }
    } catch (error) {
      console.log(error, 'error');
      showErrorToast(toast, 'Something went wrong!');
    }
  };
  const renderFooter = () => {
    // Only show this loader if we are fetching and NOT on the first page
    if (fetchingAssociateInstitutes && page > 1) {
      return (
        <View style={{paddingVertical: 20, alignItems: 'center'}}>
          <ActivityIndicator size="small" color="#ff8c42" />
        </View>
      );
    }
    return null;
  };
  return (
    <SafeAreaView style={{flex: 1, backgroundColor: '#fdf7f4'}}>
      <UserHeader
        title={t('subscriptionAcademia.associateScreenheader')}
        onBackPress={() => navigation.goBack()}
      />
      <Loader visible={isLoading} />

      <FlatList
        data={institutes}
        keyExtractor={(item, index) => `${item.id}-${index}`}
        contentContainerStyle={styles.scrollContent}
        renderItem={({item}) => (
          <View>
            <InstituteCard
              item={item}
              onMenuPress={handleMenuPress}
              navigation={navigation}
              handleRedirect={handleTapNextpage}
            />

            {activeMenuId === item.id && (
              <View style={styles.menuPlacement}>
                <CardMenu
                  onEdit={() => handleEdit(item)}
                  onRemove={handleRemove}
                  t={t}
                />
              </View>
            )}
          </View>
        )}
        refreshing={fetchingAssociateInstitutes && page === 1}
        onRefresh={() => {
          setPage(1);
          refetchAssociateInstitutes();
        }}
        onEndReached={loadMore}
        onEndReachedThreshold={0.5}
        ListEmptyComponent={
          !fetchingAssociateInstitutes && (
            <View style={{marginTop: 40, alignItems: 'center'}}>
              <Text style={{color: '#777', fontSize: 14}}>
                {t('subscriptionAcademia.noDataFound')}
              </Text>
            </View>
          )
        }
        ListFooterComponent={renderFooter}
      />

      {/* FLOATING ACTION BUTTON (FAB) */}
      <TouchableOpacity
        style={styles.fabButton}
        onPress={() => setIsAddModalVisible(true)}>
        <Icon name="plus" size={30} color="#fff" />
      </TouchableOpacity>

      {/* ADD NEW INSTITUTE MODAL */}
      <AddInstituteModal
        isVisible={isAddModalVisible}
        onClose={() => setIsAddModalVisible(false)}
        onSave={handleSaveNewInstitute}
      />

      {/* RENDER THE NEW REMOVE MODAL */}
      <RemoveModal
        isVisible={isRemoveModalVisible}
        onClose={closeRemoveModal}
        onConfirm={confirmRemove}
        instituteData={instituteToRemove} // Pass the selected institute data
      />
    </SafeAreaView>
  );
};

export default AssociatedInstitutes;

const styles = StyleSheet.create({
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  cardBase: {
    backgroundColor: '#fff',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  instituteCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    marginBottom: 15,
    zIndex: 1,
  },
  iconBackgroundWrapper: {
    backgroundColor: '#ffe7d9',
    borderRadius: 8,
    padding: 8,
    marginRight: 15,
    justifyContent: 'center',
    alignItems: 'center',
  },
  textContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  instituteName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  instituteDetails: {
    fontSize: 12,
    color: '#666',
  },
  menuButton: {
    padding: 5,
  },
  menuPlacement: {
    position: 'absolute',
    top: 5,
    right: 5,
    zIndex: 10,
  },
  menuContainer: {
    backgroundColor: '#fff',
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 5,
    paddingVertical: 5,
    width: 120,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingVertical: 10,
  },
  menuText: {
    marginLeft: 10,
    fontSize: 14,
    color: '#333',
  },
  menuSeparator: {
    height: 1,
    backgroundColor: '#eee',
    marginVertical: 2,
  },
  fabButton: {
    position: 'absolute',
    width: 60,
    height: 60,
    alignItems: 'center',
    justifyContent: 'center',
    right: 20,
    bottom: 20,
    backgroundColor: '#ff8c42',
    borderRadius: 30,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 8,
  },
});
