import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Linking,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function ResourcesScreen({ navigation }) {
  const [resources] = useState([
    {
      id: '1',
      title: 'Understanding Pregnancy Loss',
      description: 'Comprehensive guide covering the medical and emotional aspects of pregnancy loss, helping you understand what happened and what to expect.',
      icon: 'book-outline',
      type: 'guide',
      action: 'https://www.marchofdimes.org/complications/miscarriage.aspx',
      actionLabel: 'Read Guide',
    },
    {
      id: '2',
      title: 'National Pregnancy Loss Support',
      description: 'Professional counseling services and support groups specifically for individuals experiencing pregnancy loss.',
      icon: 'heart-outline',
      type: 'support',
      action: 'tel:1-800-221-7437',
      actionLabel: 'Call Now',
    },
    {
      id: '3',
      title: 'Grief & Healing After Loss',
      description: 'Evidence-based strategies for processing grief, managing difficult emotions, and finding healthy ways to honor your loss.',
      icon: 'leaf-outline',
      type: 'article',
      action: 'https://www.resolve.org/support/managing-stress-and-emotions/',
      actionLabel: 'Learn More',
    },
    {
      id: '4',
      title: 'Return to Work After Loss',
      description: 'Practical guidance on returning to work after pregnancy loss, including how to communicate with employers and colleagues.',
      icon: 'briefcase-outline',
      type: 'guide',
      action: 'https://www.babyloss.com/useful-information/returning-to-work/',
      actionLabel: 'Read Guide',
    },
    {
      id: '5',
      title: 'Crisis Support Hotline',
      description: '24/7 confidential support for anyone experiencing thoughts of self-harm or needing immediate emotional support.',
      icon: 'call-outline',
      type: 'support',
      action: 'tel:988',
      actionLabel: 'Call 988',
    },
    {
      id: '6',
      title: 'Partner & Family Support',
      description: 'Resources for partners, family members, and friends who want to provide meaningful support during this difficult time.',
      icon: 'people-outline',
      type: 'guide',
      action: 'https://www.stillbirthalliance.org/support/support-for-family-and-friends/',
      actionLabel: 'Learn How',
    },
    {
      id: '7',
      title: 'Memorial & Remembrance Ideas',
      description: 'Meaningful ways to honor and remember your baby, including memorial services, keepsakes, and commemorative activities.',
      icon: 'flower-outline',
      type: 'article',
      action: 'https://www.verywellfamily.com/ways-to-remember-baby-after-miscarriage-2371499',
      actionLabel: 'Explore Ideas',
    },
    {
      id: '8',
      title: 'Trying Again After Loss',
      description: 'Medical guidance and emotional support for those considering pregnancy after experiencing loss, including timing and preparation.',
      icon: 'medical-outline',
      type: 'guide',
      action: 'https://www.mayoclinic.org/healthy-lifestyle/getting-pregnant/in-depth/pregnancy-after-miscarriage/art-20044134',
      actionLabel: 'Read More',
    },
  ]);

  const handleResourceAction = async (resource) => {
    try {
      if (resource.action.startsWith('tel:')) {
        await Linking.openURL(resource.action);
      } else if (resource.action.startsWith('http')) {
        const supported = await Linking.canOpenURL(resource.action);
        if (supported) {
          await Linking.openURL(resource.action);
        } else {
          Alert.alert('Error', 'Unable to open this link.');
        }
      }
    } catch (error) {
      Alert.alert('Error', 'Unable to open this resource.');
    }
  };

  const getIconColor = (type) => {
    switch (type) {
      case 'support':
        return '#D97706';
      case 'guide':
        return '#059669';
      case 'article':
        return '#7C3AED';
      default:
        return '#8B4513';
    }
  };

  const getTypeLabel = (type) => {
    switch (type) {
      case 'support':
        return 'Support';
      case 'guide':
        return 'Guide';
      case 'article':
        return 'Article';
      default:
        return 'Resource';
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#8B4513" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Resources</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.description}>
          Professional resources, support services, and helpful information to guide you through your healing journey.
        </Text>

        {/* Emergency Support */}
        <View style={styles.emergencySection}>
          <View style={styles.emergencyHeader}>
            <Ionicons name="warning" size={20} color="#DC2626" />
            <Text style={styles.emergencyTitle}>Need Immediate Help?</Text>
          </View>
          <Text style={styles.emergencyText}>
            If you're having thoughts of self-harm or need immediate support, please reach out:
          </Text>
          <TouchableOpacity 
            style={styles.emergencyButton}
            onPress={() => handleResourceAction({ action: 'tel:988' })}
          >
            <Ionicons name="call" size={16} color="#FFF" />
            <Text style={styles.emergencyButtonText}>Call 988 - Crisis Lifeline</Text>
          </TouchableOpacity>
        </View>

        {/* Resources List */}
        <View style={styles.resourcesSection}>
          {resources.map((resource) => (
            <View key={resource.id} style={styles.resourceCard}>
              <View style={styles.resourceHeader}>
                <View style={styles.resourceIconContainer}>
                  <Ionicons 
                    name={resource.icon} 
                    size={24} 
                    color={getIconColor(resource.type)} 
                  />
                </View>
                <View style={styles.resourceInfo}>
                  <View style={styles.resourceTitleRow}>
                    <Text style={styles.resourceTitle}>{resource.title}</Text>
                    <View style={[styles.typeTag, { backgroundColor: getIconColor(resource.type) + '20' }]}>
                      <Text style={[styles.typeText, { color: getIconColor(resource.type) }]}>
                        {getTypeLabel(resource.type)}
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.resourceDescription}>{resource.description}</Text>
                </View>
              </View>
              
              <TouchableOpacity 
                style={styles.actionButton}
                onPress={() => handleResourceAction(resource)}
              >
                <Text style={styles.actionButtonText}>{resource.actionLabel}</Text>
                <Ionicons name="chevron-forward" size={16} color="#8B4513" />
              </TouchableOpacity>
            </View>
          ))}
        </View>

        {/* Additional Support */}
        <View style={styles.additionalSection}>
          <Text style={styles.additionalTitle}>Need More Support?</Text>
          <Text style={styles.additionalText}>
            Remember that healing is a personal journey. Don't hesitate to reach out to healthcare providers, counselors, or support groups for additional help.
          </Text>
          
          <TouchableOpacity style={styles.feedbackButton} onPress={() => navigation.navigate('Feedback')}>
            <Ionicons name="chatbubble-outline" size={20} color="#8B4513" />
            <Text style={styles.feedbackButtonText}>Share Feedback</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.spacer} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFBF5',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
    backgroundColor: '#FFFBF5',
    borderBottomWidth: 1,
    borderBottomColor: '#F0E6D2',
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#8B4513',
  },
  placeholder: {
    width: 40,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  description: {
    fontSize: 16,
    color: '#666',
    lineHeight: 24,
    marginTop: 16,
    marginBottom: 24,
  },
  emergencySection: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
  },
  emergencyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  emergencyTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#DC2626',
    marginLeft: 8,
  },
  emergencyText: {
    fontSize: 14,
    color: '#7F1D1D',
    lineHeight: 20,
    marginBottom: 12,
  },
  emergencyButton: {
    backgroundColor: '#DC2626',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 8,
  },
  emergencyButtonText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },
  resourcesSection: {
    marginBottom: 24,
  },
  resourceCard: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  resourceHeader: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  resourceIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#F0E6D2',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  resourceInfo: {
    flex: 1,
  },
  resourceTitleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  resourceTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    flex: 1,
    marginRight: 8,
  },
  typeTag: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  typeText: {
    fontSize: 12,
    fontWeight: '500',
  },
  resourceDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F0E6D2',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#8B4513',
  },
  additionalSection: {
    backgroundColor: '#F0E6D2',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
  },
  additionalTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#8B4513',
    marginBottom: 8,
  },
  additionalText: {
    fontSize: 14,
    color: '#8B4513',
    lineHeight: 20,
    marginBottom: 16,
  },
  feedbackButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#8B4513',
    paddingVertical: 12,
    borderRadius: 8,
  },
  feedbackButtonText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 8,
  },
  spacer: {
    height: 40,
  },
});