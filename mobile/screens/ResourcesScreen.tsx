import React from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Linking
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../contexts/AppContext';

export default function ResourcesScreen() {
  const { resources } = useApp();
  
  const handleResourceAction = (url: string) => {
    Linking.openURL(url).catch(err => {
      console.error("Couldn't load page", err);
    });
  };
  
  const getIconName = (iconString: string): keyof typeof Ionicons.glyphMap => {
    switch (iconString) {
      case 'book': return 'book';
      case 'heart': return 'heart';
      case 'medkit': return 'medkit';
      case 'people': return 'people';
      default: return 'document-text';
    }
  };
  
  const getTypeColor = (type: string) => {
    switch (type) {
      case 'article': return '#A99ED1'; // primary color
      case 'guide': return '#F1D3B3'; // accent-orange
      case 'support': return '#A9E8D4'; // accent-green
      default: return '#A99ED1'; // primary color
    }
  };
  
  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Resources</Text>
      </View>
      
      <Text style={styles.headerSubtitle}>
        Support and information for your healing journey
      </Text>
      
      <View style={styles.resourcesList}>
        {resources.map(resource => (
          <View key={resource.id} style={styles.resourceCard}>
            <View style={styles.resourceHeader}>
              <View 
                style={[
                  styles.resourceIconContainer,
                  { backgroundColor: getTypeColor(resource.type) }
                ]}
              >
                <Ionicons 
                  name={getIconName(resource.icon)} 
                  size={24} 
                  color="white" 
                />
              </View>
              <View style={styles.resourceTypeContainer}>
                <Text 
                  style={[
                    styles.resourceType,
                    { color: getTypeColor(resource.type) }
                  ]}
                >
                  {resource.type}
                </Text>
              </View>
            </View>
            
            <Text style={styles.resourceTitle}>{resource.title}</Text>
            <Text style={styles.resourceDescription}>{resource.description}</Text>
            
            <TouchableOpacity
              style={[
                styles.resourceButton,
                { backgroundColor: getTypeColor(resource.type) }
              ]}
              onPress={() => handleResourceAction(resource.action)}
            >
              <Text style={styles.resourceButtonText}>{resource.actionLabel}</Text>
              <Ionicons name="arrow-forward" size={16} color="white" />
            </TouchableOpacity>
          </View>
        ))}
      </View>
      
      <View style={styles.helpSection}>
        <Text style={styles.helpTitle}>Need immediate help?</Text>
        <Text style={styles.helpDescription}>
          If you're in crisis or need immediate support, please reach out to one of these resources:
        </Text>
        
        <TouchableOpacity
          style={styles.helpButton}
          onPress={() => Linking.openURL('tel:18002738255')}
        >
          <Ionicons name="call" size={20} color="white" />
          <Text style={styles.helpButtonText}>National Crisis Hotline</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={styles.helpButton}
          onPress={() => Linking.openURL('sms:741741')}
        >
          <Ionicons name="chatbubble" size={20} color="white" />
          <Text style={styles.helpButtonText}>Crisis Text Line</Text>
        </TouchableOpacity>
      </View>
      
      <View style={{ height: 30 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFBF5', // neutral-cream color
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '600',
    color: '#3D3D3D', // neutral-dark color
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#747474', // neutral-medium color
    paddingHorizontal: 20,
    marginTop: 4,
    marginBottom: 16,
  },
  resourcesList: {
    padding: 16,
  },
  resourceCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  resourceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  resourceIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  resourceTypeContainer: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: '#F5F5F5',
  },
  resourceType: {
    fontSize: 12,
    fontWeight: '500',
    textTransform: 'capitalize',
  },
  resourceTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#3D3D3D', // neutral-dark color
    marginBottom: 8,
  },
  resourceDescription: {
    fontSize: 14,
    lineHeight: 20,
    color: '#747474', // neutral-medium color
    marginBottom: 16,
  },
  resourceButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: 8,
  },
  resourceButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '500',
    marginRight: 6,
  },
  helpSection: {
    marginTop: 16,
    padding: 16,
    backgroundColor: 'white',
    borderRadius: 12,
    marginHorizontal: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  helpTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#3D3D3D', // neutral-dark color
    marginBottom: 8,
  },
  helpDescription: {
    fontSize: 14,
    lineHeight: 20,
    color: '#747474', // neutral-medium color
    marginBottom: 16,
  },
  helpButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E5BEC6', // accent-pink
    paddingVertical: 14,
    borderRadius: 8,
    marginBottom: 12,
  },
  helpButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '500',
    marginLeft: 8,
  },
});