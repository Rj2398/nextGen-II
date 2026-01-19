import React, {useState, useCallback, useEffect} from 'react';
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  TouchableOpacity,
  Alert,
  Image,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {SafeAreaView} from 'react-native-safe-area-context';

import UserHeader from '../../components/user/UserHeader';
import RemoveModal from '../../components/user/RemoveModal';
import useUserInstitute from '../../../hooks/users/useUserInstitute';
import {Toast, useToast} from 'react-native-toast-notifications';
import useCreateInstitute from '../../../hooks/users/useCreateInstitute';
import {showSuccessToast} from '../../../config/Toast';
import {useFocusEffect} from '@react-navigation/native';
import {useTranslation} from 'react-i18next';

/* ---------------- Dropdown Menu ---------------- */
const CardMenu = ({onRemove, t}) => (
  <View style={styles.menuDropdown}>
    <TouchableOpacity onPress={onRemove} style={styles.menuItem}>
      <Icon name="delete-outline" size={16} color="#d9534f" />
      <Text style={[styles.menuItemText, styles.removeText]}>
        {t('subscriptionAcademia.menu.remove')}
      </Text>
    </TouchableOpacity>
  </View>
);

/* ---------------- Student Card ---------------- */
const StudentCard = ({item, onMenuPress, Type, Location}) => (
  <View style={styles.cardContainer}>
    {item?.student_image_url ? (
      <Image source={{uri: item.student_image_url}} style={styles.cardIcon} />
    ) : (
      <Icon name="account" size={24} color="#ff8c42" style={styles.cardIcon} />
    )}

    <View style={styles.cardTextContainer}>
      <Text style={styles.cardName}>{item.student_name}</Text>
      <Text style={styles.cardDetails}>
        {Location || '—'} • {Type || '—'}
      </Text>
    </View>

    <TouchableOpacity
      onPress={() => onMenuPress(item.id)}
      style={styles.cardMenuButton}>
      <Icon name="dots-vertical" size={24} color="#666" />
    </TouchableOpacity>
  </View>
);

/* ---------------- Main Screen ---------------- */
const Students = ({navigation, route}) => {
  const {t} = useTranslation();

  const toast = useToast();
  const {deleteStudent} = useCreateInstitute();

  const {institute_search, searchSchoolName, item} = route.params || {};
  const Location = item.location;
  const Type = item.type;

  const [page, setPage] = useState(1);
  const pageSize = 10;

  const {getStudentList, fetchingStudentList, refetchStudentList} =
    useUserInstitute({page, pageSize, institute_search});

  console.log(item, 'getStudentListgetStudentList');
  const [students, setStudents] = useState([]);
  const [activeMenuId, setActiveMenuId] = useState(null);
  const [isRemoveModalVisible, setIsRemoveModalVisible] = useState(false);
  const [studentToRemove, setStudentToRemove] = useState(null);

  /* -------- Sync API Data -------- */
  useEffect(() => {
    if (getStudentList?.items?.length) {
      setStudents(prev =>
        page === 1 ? getStudentList.items : [...prev, ...getStudentList.items],
      );
    }
  }, [getStudentList, page]);

  /* -------- Menu Handlers -------- */
  const handleMenuPress = useCallback(id => {
    setActiveMenuId(prev => (prev === id ? null : id));
  }, []);

  useFocusEffect(
    useCallback(() => {
      refetchStudentList();
    }, [refetchStudentList]),
  );

  const confirmRemove = useCallback(() => {
    if (studentToRemove) {
      setStudents(prev =>
        prev.filter(student => student.id !== studentToRemove.id),
      );
      Alert.alert('Success', 'Student has been removed.');
    }
    setIsRemoveModalVisible(false);
    setStudentToRemove(null);
  }, [studentToRemove]);

  const closeRemoveModal = () => {
    setIsRemoveModalVisible(false);
    setStudentToRemove(null);
  };

  /* -------- Pagination -------- */
  const loadMore = () => {
    if (!fetchingStudentList && getStudentList?.pagination?.hasNextPage) {
      setPage(prev => prev + 1);
    }
  };

  /* -------- Add Student -------- */
  const handleAddStudent = () => {
    navigation.navigate('StudentDetails', {
      institute_search,
      searchSchoolName,
    });
  };

  const handleRemove = async studentId => {
    try {
      const response = await deleteStudent(studentId);
      if (response) {
        showSuccessToast(toast, 'Student deleted successfully');
        refetchStudentList();
      }
      // optional success handling here
    } catch (error) {
      showSuccessToast(toast, error.message);
      console.error(error);
    }
  };

  /* -------- Render Item -------- */
  const renderItem = ({item}) => (
    <View style={styles.cardWrapper}>
      <StudentCard
        item={item}
        onMenuPress={handleMenuPress}
        Type={Type}
        Location={Location}
      />
      {activeMenuId === item.id && (
        <View style={styles.menuPlacement}>
          <CardMenu onRemove={() => handleRemove(item?.id)} t={t} />
        </View>
      )}
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <UserHeader
        title={t('subscriptionAcademia.studentScreenheader')}
        onBackPress={navigation.goBack}
      />

      <FlatList
        data={students}
        renderItem={item => renderItem(item)}
        keyExtractor={(item, index) => `${item.id}-${index}`}
        contentContainerStyle={styles.listContainer}
        onScrollBeginDrag={() => setActiveMenuId(null)}
        onEndReached={loadMore}
        onEndReachedThreshold={0.5}
        refreshing={fetchingStudentList && page === 1}
        onRefresh={() => {
          setPage(1);
          refetchStudentList();
        }}
        ListEmptyComponent={
          !fetchingStudentList && (
            <View style={styles.emptyContainer}>
              <Text style={styles.cardDetails}>
                {t('subscriptionAcademia.noDataFound')}
              </Text>
            </View>
          )
        }
      />

      {/* FAB */}
      <TouchableOpacity style={styles.fab} onPress={handleAddStudent}>
        <Icon name="plus" size={30} color="#fff" />
      </TouchableOpacity>

      <RemoveModal
        isVisible={isRemoveModalVisible}
        onClose={closeRemoveModal}
        onConfirm={confirmRemove}
        studentData={studentToRemove}
      />
    </SafeAreaView>
  );
};

export default Students;

/* ---------------- Styles ---------------- */
const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#f7f7f7'},
  listContainer: {padding: 15, paddingBottom: 100},
  emptyContainer: {alignItems: 'center', marginTop: 50},

  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#ff8c42',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
  },

  cardWrapper: {marginBottom: 10},
  cardContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    elevation: 2,
  },

  cardIcon: {
    marginRight: 15,
    padding: 8,
    backgroundColor: '#fff7f2',
    borderRadius: 20,
  },

  cardTextContainer: {flex: 1},
  cardName: {fontSize: 16, fontWeight: '600', color: '#333'},
  cardDetails: {fontSize: 13, color: '#777'},

  cardMenuButton: {padding: 5},

  menuPlacement: {
    position: 'absolute',
    right: 15,
    top: 45,
    zIndex: 100,
  },

  menuDropdown: {
    backgroundColor: '#fff',
    borderRadius: 8,
    width: 140,
    borderWidth: 1,
    borderColor: '#eee',
    elevation: 10,
  },

  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
  },

  menuItemText: {marginLeft: 8, fontSize: 14},
  removeText: {color: '#d9534f'},
});
