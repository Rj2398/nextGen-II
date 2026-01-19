import React from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import FilterChip from './FilterChip';
import { useTranslation } from 'react-i18next';


// Now accepts props for state management
const HorizontalFilterBar = ({ selectedValue, onSelect,type }) => {
  const { t } = useTranslation();
const FILTER_DATA = [
    { label:t('posts.filters.userall'), value: 'all' },
    // { label: 'Important', value: 'important' },
     { label: t('posts.filters.include_only'), value: 'Include Only' },
     { label: t('posts.filters.group'), value: 'Group' },
];

  const filteredData = FILTER_DATA.filter(item => {
    if (type === 'bulletin' && item.value === 'Group') {
      return false;
    }
    return true;
  });
  return (
    <View style={styles.container}>
      <ScrollView
        horizontal={true}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollViewContent}
      >
        {filteredData.map((filter) => (
          <FilterChip
            key={filter.value}
            label={filter.label}
            value={filter.value}
            selectedValue={selectedValue} // Passes the current selection state
            onSelect={onSelect} // Passes the state setter function
          />
        ))}
      </ScrollView>
    </View>
  );
};
// ... (Styles remain the same)

const styles = StyleSheet.create({
  container: {
    paddingVertical: 10, // Padding above/below the bar
    backgroundColor: '#F7F7F7', // A slightly lighter background
    // You may need to add paddingHorizontal to the container if the chips don't start at the edge
  },
  scrollViewContent: {
    paddingHorizontal: 15, // Padding on the left and right edges of the scrollable content
    alignItems: 'center', // Vertically centers the chips within the scroll view
  },
});


export default HorizontalFilterBar;