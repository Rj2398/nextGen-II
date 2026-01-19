import React, {useState, useRef} from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Linking,
  FlatList,
  Alert,
  Modal,
} from 'react-native';
import FullHeart from '../FullHeart';
import {Comment} from '../../../assets/startUpImg';
import CommentSection from '../../components/user/CommentSection';
import CommentBottomSheet from './CommentBottomSheet';
import useUserPosts from '../../../hooks/users/useUserPosts';
import {useToast} from 'react-native-toast-notifications';
import {showErrorToast} from '../../../config/Toast';
import {useTranslation} from 'react-i18next';

const {width: screenWidth} = Dimensions.get('window');

const NewsPost = ({posts, onLike}) => {
  const {t} = useTranslation();
  const [activeSlide, setActiveSlide] = useState(0);
  const scrollViewRef = useRef(null);
  const [scrollEnable, setScrollEnable] = useState(false);

  const toast = useToast();

  const handleScroll = event => {
    const slideSize = event.nativeEvent.layoutMeasurement.width;
    const offset = event.nativeEvent.contentOffset.x;
    const index = Math.round(offset / slideSize);
    setActiveSlide(index);
  };

  const goToSlide = index => {
    setActiveSlide(index);
    scrollViewRef.current?.scrollTo({
      x: index * (screenWidth - 32),
      animated: true,
    });
  };
  const origin = {latitude: 28.6139, longitude: 77.209}; // New Delhi
  const destination = {latitude: 28.7041, longitude: 77.1025}; // Noida
  const openGoogleMaps = (origin, destination) => {
    const url = `https://www.google.com/maps/dir/?api=1&origin=${origin.latitude},${origin.longitude}&destination=${destination.latitude},${destination.longitude}&travelmode=driving`;
    Linking.openURL(url).catch(err => {
      console.error('Error opening Google Maps', err);
      Alert.alert('Cannot open Google Maps');
    });
  };

  const ExpandableText = ({text, maxWords = 20}) => {
    const [expanded, setExpanded] = useState(false);

    if (!text) return null;

    const words = text.split(' ');
    const shouldTruncate = words.length > maxWords;

    const displayText = expanded ? text : words.slice(0, maxWords).join(' ');

    return (
      <Text style={styles.newsDescription}>
        {displayText}
        {shouldTruncate && (
          <Text
            style={styles.seeMoreText}
            onPress={() => setExpanded(!expanded)}>
            {expanded ? t('common.seeLess') : t('common.seeMore')}
          </Text>
        )}
      </Text>
    );
  };

  const [isLiked, setIsLiked] = useState(posts?.is_liked_by_user);
  const [showComments, setShowComments] = useState(false);
  const closeComments = () => setShowComments(false);
  //const openComments = () => setShowComments(true);
  const [comments, setComments] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  const {
    isLoadingupdate,
    commentsQuery,
    addComment,
    selectedPostId,
    setSelectedPostId,
  } = useUserPosts('');
  const {data, isError, error} = commentsQuery;
  const commentList = Array.isArray(data?.data) ? data?.data : [];

  const openComments = postId => {
    setSelectedPostId(postId); // posts?.id 👈 post id set
    commentsQuery.refetch(); // 👈 API hit
    setShowComments(true); // 👈 bottom sheet open
  };

  const mediaList =
    posts?.post_attachments && posts.post_attachments.length > 0
      ? posts.post_attachments
      : [];
  return (
    <View style={styles.newsPost}>
      {/* Header */}
      <View style={styles.newsHeader}>
        <View style={styles.newsIcon}>
          {/* <Text style={styles.newsIconText}>🏫</Text> */}
          <Image
            source={{
              uri: posts?.school_logo_url
                ? posts.school_logo_url
                : 'https://randomuser.me/api/portraits/men/3.jpg',
            }}
            style={{height: 20, width: 20}}
          />
        </View>

        <View style={{flex: 1}}>
          <Text style={styles.newsTitle}>{posts?.school_name || ''}</Text>

          <View style={styles.newsMetaRow}>
            <Image
              source={require('../../../assets/images/ic_calendar_icon_white.png')}
              style={{height: 12, width: 12, marginRight: 3}}
            />
            <Text style={styles.newsMetaText}>{posts?.post_date || ''}</Text>

            <Image
              source={require('../../../assets/images/ic_location_white.png')}
              style={{height: 12, width: 12, marginRight: 3}}
            />
            <Text style={styles.newsMetaText}>
              {posts?.post_location || ''}
            </Text>
          </View>
        </View>
      </View>

      {/* Image Slider */}
      {/* <View style={styles.sliderContainer}>
        <ScrollView
          ref={scrollViewRef}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onScroll={handleScroll}
          scrollEventThrottle={16}
        >
          {images.map((img, idx) => (
            <Image key={idx} source={img} style={styles.newsImage} />
          ))}
        </ScrollView>

        {scrollEnable && (
          <View style={styles.paginationContainer}>
            {images.map((_, idx) => (
              <TouchableOpacity
                key={idx}
                onPress={() => goToSlide(idx)}
                style={[
                  styles.paginationDot,
                  activeSlide === idx && styles.paginationDotActive,
                ]}
              />
            ))}
          </View>
        )}
      </View> */}
      {mediaList?.length > 0 && (
        <FlatList
          data={mediaList}
          horizontal
          keyExtractor={(item, index) => index.toString()}
          onMomentumScrollEnd={e => {
            const index = Math.round(e.nativeEvent.contentOffset.x / width);
            setCurrentIndex(index);
          }}
          showsHorizontalScrollIndicator={false}
          renderItem={({item}) => {
            // ❌ PDF → kuch bhi render nahi karna
            if (item?.file_type === 'pdf') {
              //  return null;
              return (
                <TouchableOpacity
                  onPress={() => Linking.openURL(item?.public_url)}>
                  <Image
                    source={require('../../../assets/startUpImg/png/pdf_ic.png')}
                    style={[styles.newsImage, {alignSelf: 'center'}]}
                    resizeMode="contain"
                  />
                </TouchableOpacity>
              );
            }

            // 🖼 IMAGE → normal image show
            if (item?.file_type === 'image') {
              return (
                <Image
                  source={{uri: item?.public_url}}
                  style={[styles.newsImage, {alignSelf: 'center'}]}
                  resizeMode="cover"
                />
              );
            }

            if (item?.file_type === 'video') {
              return (
                <View style={{position: 'relative', alignSelf: 'center'}}>
                  {!isPlaying ? (
                    <>
                      {/* Thumbnail */}
                      <Image
                        source={{
                          uri: item?.thumbnail_url
                            ? item.thumbnail_url
                            : 'https://picsum.photos/301/200',
                        }}
                        style={styles.newsImage}
                        resizeMode="cover"
                      />

                      {/* Play Button */}
                      <View
                        style={{
                          position: 'absolute',
                          top: 0,
                          left: 0,
                          right: 0,
                          bottom: 0,
                          justifyContent: 'center',
                          alignItems: 'center',
                        }}>
                        <TouchableOpacity
                          style={{
                            width: 60,
                            height: 60,
                            borderRadius: 30,
                            backgroundColor: 'rgba(0,0,0,0.6)',
                            justifyContent: 'center',
                            alignItems: 'center',
                          }}
                          onPress={() => setIsPlaying(true)}>
                          <Text style={{color: 'white', fontSize: 26}}>▶</Text>
                        </TouchableOpacity>
                      </View>
                    </>
                  ) : (
                    /* Video Player */
                    <Video
                      source={{uri: item?.url}}
                      style={styles.newsImage}
                      resizeMode="cover"
                      controls={true}
                      paused={false}
                      onEnd={() => setIsPlaying(false)}
                      onError={e => console.log('Video Error', e)}
                    />
                  )}
                </View>
              );
            }

            return null;
          }}
        />
      )}

      <View style={styles.indicatorContainer}>
        {mediaList.map((_, index) => (
          <View
            key={index}
            style={[styles.dot, currentIndex === index && styles.activeDot]}
          />
        ))}
      </View>

      {/* Actions */}
      <View style={styles.newsActions}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={async () => {
            try {
              await onLike(posts?.id, isLiked);
              setIsLiked(prev => !prev);
            } catch {}
          }}>
          {/* <Image
            source={require('../../../assets/images/ic_like_icon.png')}
            style={{height: 16, width: 18, marginRight: 5}}
          /> */}
          <FullHeart width={18} height={18} liked={isLiked} />
          <Text style={styles.actionText}>{posts?.likes_count || 0}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => openComments(posts?.id)}
          activeOpacity={0.7}
          style={styles.actionButton}>
          {/* <Image
            source={require('../../../assets/images/ic_comment_icon_newone.png')}
            style={{height: 16, width: 18, marginRight: 5}}
          /> */}
          <Comment width={18} height={18} fill="#5A5A5A" />
          <Text style={styles.actionText}>{posts?.comments_count || 0}</Text>
        </TouchableOpacity>
        <CommentBottomSheet
          visible={showComments}
          onClose={() => closeComments()}
          comments={commentList}
          isLoadingupdate={isLoadingupdate}
          onSubmit={async text => {
            if (!text?.trim()) return;
            try {
              await addComment({
                postId: posts?.id,
                content: text,
              });
              console.log('NEW COMMENT:', text);
            } catch (e) {
              showErrorToast(toast, e.message);
              Alert.alert(t('common.error'), e.message);
              //  console.log('Add comment error', e.message);
            }
          }}
        />

        <TouchableOpacity style={styles.actionButton}>
          <Image
            source={require('../../../assets/images/ic_share_icon_new.png')}
            style={{height: 18, width: 18}}
            resizeMode="contain"
          />
        </TouchableOpacity>

        <View style={{flex: 1}} />

        <TouchableOpacity
          style={styles.directionButton}
          onPress={() => openGoogleMaps(origin, destination)}>
          <Image
            source={require('../../../assets/images/ic_get_direction.png')}
            style={{height: 11, width: 11}}
            resizeMode="contain"
          />
          <Text style={styles.directionText}>{t('posts.get_direction')}</Text>
        </TouchableOpacity>
      </View>

      {/* <Text style={styles.newsDescription}>
        {posts?.post_description || ""}
      </Text> */}
      <ExpandableText text={posts?.post_description || ''} />
    </View>
  );
};

const styles = StyleSheet.create({
  newsPost: {
    backgroundColor: '#FFFFFF',
    margin: 16,
    borderRadius: 12,
    overflow: 'hidden',
    elevation: 3,
  },
  newsHeader: {
    flexDirection: 'row',
    padding: 12,
    backgroundColor: '#1A5A5A',
  },
  newsIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFB84D',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  newsIconText: {
    fontSize: 20,
  },
  newsTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  newsMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  newsMetaText: {
    fontSize: 11,
    color: '#E0E0E0',
    marginRight: 8,
  },
  sliderContainer: {
    position: 'relative',
  },
  newsImage: {
    width: screenWidth - 32,
    height: 300,
    resizeMode: 'cover',
  },
  paginationContainer: {
    flexDirection: 'row',
    position: 'absolute',
    bottom: 16,
    alignSelf: 'center',
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  paginationDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginHorizontal: 4,
    backgroundColor: 'rgba(255,255,255,0.5)',
  },
  paginationDotActive: {
    backgroundColor: '#FFB84D',
    width: 24,
  },
  newsActions: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#EEE',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
  },
  actionText: {
    fontSize: 14,
    marginStart: 5,
    color: '#484848',
  },
  directionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    borderColor: '#DCDCDC',
    borderWidth: 1,
    padding: 7,
    borderRadius: 15,
  },
  directionText: {
    fontSize: 13,
    color: '#333',
    marginLeft: 4,
    fontWeight: 'bold',
  },
  newsDescription: {
    padding: 16,
    fontSize: 13,
    lineHeight: 20,
    color: '#666',
  },
  postContent: {
    fontSize: 14,
    color: '#1F2937',
    lineHeight: 20,
    marginBottom: 10,
  },
  seeMoreText: {
    color: '#FF7A00',
    fontWeight: '500',
  },
});

export default NewsPost;
