import React, {useCallback, useEffect, useState} from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Modal,
  TextInput,
  Dimensions,
  Image,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

import useUserInstitute from '../../../hooks/users/useUserInstitute';
import {useDebounce} from '../../../hooks/useDebounce';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import {useTranslation} from 'react-i18next';

const screenHeight = Dimensions.get('window').height;
const modalHeight = screenHeight * 0.9;

const AddInstituteModal = ({isVisible, onClose, onSave}) => {
  const {t} = useTranslation();
  const navigation = useNavigation();
  const [page, setPage] = useState(1);
  const pageSize = 8;
  const [searchQuery, setSearchQuery] = useState({searchterm: ''});
  const debouncedSearchQuery = useDebounce(searchQuery, 500);

  const {getInstituteList, isLoading, isFetching, refetchInstitute} =
    useUserInstitute({
      page,
      pageSize,
      fieldQuery: debouncedSearchQuery,
    });

  const [institutes, setInstitutes] = useState([]);
  const [selectedInstituteId, setSelectedInstituteId] = useState(null);

  useEffect(() => {
    if (getInstituteList?.items?.length) {
      setInstitutes(prev =>
        page === 1
          ? getInstituteList.items
          : [...prev, ...getInstituteList.items],
      );
    }
  }, [getInstituteList, page]);

  useFocusEffect(
    useCallback(() => {
      refetchInstitute();
    }, [refetchInstitute]),
  );

  const loadMore = () => {
    if (!isFetching && getInstituteList?.pagination?.hasNextPage) {
      setPage(prev => prev + 1);
    }
  };

  const handleContinue = () => {
    const selectedInstitute = institutes.find(
      inst => inst.id === selectedInstituteId,
    );

    const instituteType =
      selectedInstitute?.basic_information?.InstitutionDetails?.permission_type;

    if (instituteType === 'inviteonly') {
      navigation.navigate('StudentDetails', {
        institute_search: selectedInstituteId,
        searchSchoolName: selectedInstitute,
      });
      onClose();
    } else if (selectedInstitute) {
      onSave(selectedInstitute);
      setSelectedInstituteId(null);
      setSearchQuery({searchterm: ''});
    }
  };

  useEffect(() => {
    setPage(1);
  }, [debouncedSearchQuery]);

  // ================= INSTITUTE ITEM =================
  const InstituteItem = ({institute}) => {
    const imageUrl =
      institute?.basic_information?.InstitutionDetails?.profile_image_url;

    const hasValidImage =
      typeof imageUrl === 'string' && imageUrl.trim().length > 0;

    return (
      <TouchableOpacity
        style={[
          modalStyles.instituteItem,
          {
            backgroundColor:
              institute?.id === selectedInstituteId ? '#E3F2FD' : '#fff',
          },
        ]}
        onPress={() => setSelectedInstituteId(institute.id)}>
        <Image
          key={institute.id} // IMPORTANT FIX
          source={
            hasValidImage
              ? {uri: imageUrl}
              : require('../../../assets/default-school.png')
          }
          style={modalStyles.itemIcon}
          resizeMode="cover"
        />

        <View style={modalStyles.itemTextContainer}>
          <Text style={modalStyles.itemName}>
            {institute?.basic_information?.InstitutionDetails?.institution_name}
          </Text>

          <Text style={modalStyles.itemDetails}>
            {institute?.academia_address_details?.AddressInformation?.[0]?.city}
            {' , '}
            {
              institute?.academia_address_details?.AddressInformation?.[0]
                ?.country
            }
            {' • '}
            {institute?.basic_information?.InstitutionDetails?.institution_type}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <Modal
      animationType="slide"
      transparent
      visible={isVisible}
      onRequestClose={() => {}}>
      <View style={modalStyles.modalOverlay}>
        <Icon
          size={30}
          color="#fff"
          name="close"
          onPress={onClose}
          style={{position: 'absolute', left: 10, top: 10}}
        />

        <View style={[modalStyles.modalContainer, {height: modalHeight}]}>
          <View style={modalStyles.header}>
            <Text style={modalStyles.headerTitle}>
              {t('subscriptionAcademia.addInstitute.addNewInstitute')}
            </Text>
            <Text style={modalStyles.headerSubtitle}>
              {t('subscriptionAcademia.addInstitute.description')}
            </Text>
          </View>

          <View style={modalStyles.searchSection}>
            <Text style={modalStyles.label}>
              {' '}
              {t('subscriptionAcademia.addInstitute.Label')}
            </Text>
            <View style={modalStyles.searchContainer}>
              <TextInput
                style={modalStyles.searchInput}
                placeholder={t(
                  'subscriptionAcademia.addInstitute.serchplachholder',
                )}
                value={searchQuery.searchterm} // FIX
                onChangeText={txt => setSearchQuery({searchterm: txt})}
              />
              <Icon name="magnify" size={24} color="#aaa" />
            </View>
          </View>

          <FlatList
            data={institutes}
            keyExtractor={item => item.id.toString()}
            renderItem={({item}) => <InstituteItem institute={item} />}
            contentContainerStyle={modalStyles.listContainer}
            onEndReached={loadMore}
            onEndReachedThreshold={0.5}
            ListFooterComponent={
              isFetching ? <ActivityIndicator size="small" /> : null
            }
            ListEmptyComponent={
              !isLoading && (
                <Text style={modalStyles.noResultsText}>
                  {t('subscriptionAcademia.addInstitute.noinstitute')}
                </Text>
              )
            }
          />

          <TouchableOpacity
            style={[
              modalStyles.saveButton,
              !selectedInstituteId && modalStyles.saveButtonDisabled,
            ]}
            onPress={handleContinue}
            disabled={!selectedInstituteId}>
            <Text style={modalStyles.saveButtonText}>
              {t('subscriptionAcademia.addInstitute.Continue')}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

export default AddInstituteModal;

// ================= STYLES =================

const modalStyles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContainer: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    width: '100%',
    paddingBottom: 20,
  },
  header: {
    padding: 20,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginTop: 5,
  },
  searchSection: {
    paddingHorizontal: 20,
    marginBottom: 10,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 10,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f7f7f7',
    borderRadius: 8,
    paddingHorizontal: 15,
    height: 50,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
  },
  listContainer: {
    paddingHorizontal: 20,
  },
  instituteItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  itemIcon: {
    width: 40,
    height: 40,
    marginRight: 15,
    borderRadius: 6,
  },
  itemTextContainer: {
    flex: 1,
  },
  itemName: {
    fontSize: 16,
    fontWeight: '600',
  },
  itemDetails: {
    fontSize: 13,
    color: '#777',
    marginTop: 2,
  },
  noResultsText: {
    textAlign: 'center',
    marginTop: 20,
    color: '#888',
  },
  saveButton: {
    backgroundColor: '#ff8c42',
    borderRadius: 8,
    paddingVertical: 15,
    alignItems: 'center',
    marginHorizontal: 20,
    marginTop: 10,
  },
  saveButtonDisabled: {
    backgroundColor: '#ccc',
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

// import React, {useCallback, useEffect, useState} from 'react';
// import {
//   StyleSheet,
//   Text,
//   View,
//   TouchableOpacity,
//   Modal,
//   TextInput,
//   Dimensions,
//   Image,
//   FlatList,
//   ActivityIndicator,
// } from 'react-native';
// import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

// import useUserInstitute from '../../../hooks/users/useUserInstitute';
// import {useDebounce} from '../../../hooks/useDebounce';
// import {useFocusEffect, useNavigation} from '@react-navigation/native';

// const screenHeight = Dimensions.get('window').height;
// const modalHeight = screenHeight * 0.9;

// const AddInstituteModal = ({isVisible, onClose, onSave}) => {
//   const navigation = useNavigation();
//   const [page, setPage] = useState(1);
//   const pageSize = 8;
//   const [searchQuery, setSearchQuery] = useState({searchterm: ''});
//   const debouncedSearchQuery = useDebounce(searchQuery, 500);

//   const {getInstituteList, isLoading, isFetching, refetchInstitute} =
//     useUserInstitute({
//       page,
//       pageSize,
//       fieldQuery: debouncedSearchQuery,
//     });
//   const [institutes, setInstitutes] = useState(getInstituteList?.items || []);
//   const [selectedInstituteId, setSelectedInstituteId] = useState(null);

//   useEffect(() => {
//     if (getInstituteList?.items?.length) {
//       setInstitutes(prev =>
//         page === 1
//           ? getInstituteList.items
//           : [...prev, ...getInstituteList.items],
//       );
//     }
//   }, [getInstituteList, page]);

//   useFocusEffect(
//     useCallback(() => {
//       refetchInstitute();
//     }, [refetchInstitute]),
//   );
//   const loadMore = () => {
//     if (!isFetching && getInstituteList?.pagination?.hasNextPage) {
//       setPage(prev => prev + 1);
//     }
//   };

//   const handleContinue = () => {
//     const selectedInstitute = institutes?.find(
//       inst => inst.id === selectedInstituteId,
//     );
//     //opentoall
//     // inviteonly

//     const instituteType =
//       selectedInstitute?.basic_information?.InstitutionDetails?.permission_type;

//     if (instituteType === 'inviteonly') {
//       navigation.navigate('StudentDetails', {
//         institute_search: selectedInstituteId,
//         searchSchoolName: selectedInstitute,
//       });
//       onClose();
//     } else {
//       if (selectedInstitute) {
//         onSave(selectedInstitute);
//         setSelectedInstituteId(null);
//         setSearchQuery({searchterm: ''});
//       }
//     }
//   };
//   useEffect(() => {
//     setPage(1);
//   }, [debouncedSearchQuery]);

//   // Adjust modal height for the selection screen

//   // Component to render a single institute item
//   const InstituteItem = ({institute}) => {
//     console.log(
//       institute?.basic_information?.InstitutionDetails?.profile_image_url,
//       'institute***',
//     );
//     let loadImg =
//       institute?.basic_information?.InstitutionDetails?.profile_image_url;

//     return (
//       <TouchableOpacity
//         style={[
//           modalStyles.instituteItem,
//           {
//             backgroundColor:
//               institute?.id === selectedInstituteId ? '#E3F2FD' : '#fff',
//           },
//         ]}
//         onPress={() => setSelectedInstituteId(institute.id)}>
//         <Image
//           source={require('../../../assets/default-school.png')}
//           style={modalStyles.itemIcon}
//         />

//         <View style={modalStyles.itemTextContainer}>
//           <Text style={modalStyles.itemName}>
//             {institute?.basic_information?.InstitutionDetails?.institution_name}
//           </Text>
//           <Text style={modalStyles.itemDetails}>
//             {institute.academia_address_details?.AddressInformation[0]?.city}
//             {' , '}
//             {institute.academia_address_details?.AddressInformation[0]?.country}
//             •{'     '}
//             {institute?.basic_information?.InstitutionDetails?.institution_type}
//           </Text>
//         </View>
//       </TouchableOpacity>
//     );
//   };

//   return (
//     <Modal
//       animationType="slide"
//       transparent={true}
//       visible={isVisible}
//       // Note: We've removed the onClose from onRequestClose to force selection/cancel behavior,
//       // but you might want to re-add it based on desired UX.
//       onRequestClose={() => {}}>
//       <View style={modalStyles.modalOverlay}>
//         <Icon
//           size={30}
//           color="#fff"
//           name="close"
//           onPress={onClose}
//           style={{position: 'absolute', left: 0, top: 0, margin: 10, right: 0}}
//         />
//         <View style={[modalStyles.modalContainer, {height: modalHeight}]}>
//           {/* Header */}
//           <View style={modalStyles.header}>
//             <Text style={modalStyles.headerTitle}>Add New Institute</Text>
//             <Text style={modalStyles.headerSubtitle}>
//               Select your school, college, or university from the list below
//             </Text>
//           </View>

//           {/* Search Bar Section */}
//           <View style={modalStyles.searchSection}>
//             <Text style={modalStyles.label}>Select your institute</Text>
//             <View style={modalStyles.searchContainer}>
//               <TextInput
//                 style={modalStyles.searchInput}
//                 placeholder="Search or scroll to choose"
//                 value={searchQuery}
//                 onChangeText={txt => setSearchQuery({searchterm: txt})}
//               />
//               <Icon name="magnify" size={24} color="#aaa" />
//             </View>
//           </View>

//           {/* Institute List */}
//           {/* <ScrollView contentContainerStyle={modalStyles.listContainer}>
//             {filteredInstitutes.length > 0 ? (
//               filteredInstitutes.map(institute => (
//                 <InstituteItem key={institute.id} institute={institute} />
//               ))
//             ) : (
//               <Text style={modalStyles.noResultsText}>
//                 No institutes found.
//               </Text>
//             )}
//           </ScrollView> */}

//           <FlatList
//             data={institutes}
//             keyExtractor={item => item.id.toString()}
//             renderItem={({item, key}) => <InstituteItem institute={item} />}
//             contentContainerStyle={modalStyles.listContainer}
//             onEndReached={loadMore}
//             onEndReachedThreshold={0.5}
//             ListFooterComponent={
//               isFetching ? <ActivityIndicator size="small" /> : null
//             }
//             ListEmptyComponent={
//               !isLoading && (
//                 <Text style={modalStyles.noResultsText}>
//                   No institutes found.
//                 </Text>
//               )
//             }
//           />

//           {/* Continue Button */}
//           <TouchableOpacity
//             style={[
//               modalStyles.saveButton,
//               !selectedInstituteId && modalStyles.saveButtonDisabled,
//             ]}
//             onPress={handleContinue}
//             disabled={!selectedInstituteId}>
//             <Text style={modalStyles.saveButtonText}>Continue</Text>
//           </TouchableOpacity>
//         </View>
//       </View>
//     </Modal>
//   );
// };

// export default AddInstituteModal;

// // --- Stylesheet Changes ---

// const modalStyles = StyleSheet.create({
//   modalOverlay: {
//     flex: 1,
//     justifyContent: 'flex-end',
//     backgroundColor: 'rgba(0, 0, 0, 0.5)',
//   },
//   modalContainer: {
//     backgroundColor: '#fff', // Changed to white as in the image
//     borderTopLeftRadius: 20,
//     borderTopRightRadius: 20,
//     width: '100%',
//     paddingBottom: 20, // Padding for the button at the bottom
//   },
//   header: {
//     padding: 20,
//     alignItems: 'center',
//     borderBottomColor: '#eee',
//   },
//   headerTitle: {
//     fontSize: 20,
//     fontWeight: 'bold',
//     color: '#333',
//     marginBottom: 5,
//   },
//   headerSubtitle: {
//     fontSize: 14,
//     color: '#666',
//     textAlign: 'center',
//   },
//   // Removed closeButton as it's not in the visible header of the image

//   searchSection: {
//     paddingHorizontal: 20,
//     marginBottom: 10,
//   },
//   label: {
//     fontSize: 14,
//     fontWeight: '600',
//     color: '#333',
//     marginBottom: 10,
//   },
//   iconBackgroundWrapper: {
//     backgroundColor: '#ffe7d9',
//     borderRadius: 8,
//     padding: 8,
//     marginRight: 15,
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   searchContainer: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     backgroundColor: '#f7f7f7', // Light background for search bar
//     borderRadius: 8,
//     paddingHorizontal: 15,
//     borderWidth: 1,
//     borderColor: '#eee',
//     height: 50,
//   },
//   searchInput: {
//     flex: 1,
//     paddingVertical: 10,
//     fontSize: 16,
//     color: '#333',
//   },
//   listContainer: {
//     paddingHorizontal: 20,
//     paddingTop: 10,
//   },
//   instituteItem: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     paddingVertical: 15,
//     borderBottomWidth: 1,
//     borderBottomColor: '#eee',
//   },
//   itemIcon: {
//     marginRight: 15,
//   },
//   itemTextContainer: {
//     flex: 1,
//   },
//   itemName: {
//     fontSize: 16,
//     fontWeight: '600',
//     color: '#333',
//   },
//   itemDetails: {
//     fontSize: 13,
//     color: '#777',
//     marginTop: 2,
//   },
//   noResultsText: {
//     textAlign: 'center',
//     marginTop: 20,
//     color: '#888',
//   },
//   // Renamed saveButton to continueButton for better clarity
//   saveButton: {
//     backgroundColor: '#ff8c42',
//     borderRadius: 8,
//     paddingVertical: 15,
//     alignItems: 'center',
//     marginHorizontal: 20,
//     marginTop: 10,
//   },
//   saveButtonDisabled: {
//     backgroundColor: '#ccc', // Use a lighter grey for disabled state
//   },
//   saveButtonText: {
//     color: '#fff',
//     fontSize: 16,
//     fontWeight: 'bold',
//   },
// });
