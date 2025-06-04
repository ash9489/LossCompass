import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Switch,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function ProfileScreen({ navigation }) {
  const [profile, setProfile] = useState({
    name: 'Anonymous',
    relationship: 'mother',
    tags: ['loss', 'support', 'healing'],
    notifications: true,
    shareStory: false,
  });

  const [isEditing, setIsEditing] = useState(false);
  const [tempName, setTempName] = useState(profile.name);

  const handleSave = () => {
    setProfile({ ...profile, name: tempName });
    setIsEditing(false);
    Alert.alert('Profile Updated', 'Your profile has been saved successfully.');
  };

  const toggleNotifications = () => {
    setProfile({ ...profile, notifications: !profile.notifications });
  };

  const toggleShareStory = () => {
    setProfile({ ...profile, shareStory: !profile.shareStory });
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Delete Account',
      'Are you sure you want to delete your account? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: () => {
            Alert.alert('Account Deleted', 'Your account has been deleted.');
          }
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#8B4513" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Profile</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Profile Info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Personal Information</Text>
          
          <View style={styles.profileRow}>
            <Text style={styles.label}>Name</Text>
            {isEditing ? (
              <View style={styles.editRow}>
                <TextInput
                  style={styles.textInput}
                  value={tempName}
                  onChangeText={setTempName}
                  placeholder="Enter your name"
                />
                <TouchableOpacity onPress={handleSave} style={styles.saveButton}>
                  <Text style={styles.saveButtonText}>Save</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.editRow}>
                <Text style={styles.value}>{profile.name}</Text>
                <TouchableOpacity onPress={() => setIsEditing(true)} style={styles.editButton}>
                  <Ionicons name="pencil" size={16} color="#8B4513" />
                </TouchableOpacity>
              </View>
            )}
          </View>

          <View style={styles.profileRow}>
            <Text style={styles.label}>Relationship</Text>
            <Text style={styles.value}>{profile.relationship}</Text>
          </View>
        </View>

        {/* Support Tags */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Support Interests</Text>
          <View style={styles.tagsContainer}>
            {profile.tags.map((tag, index) => (
              <View key={index} style={styles.tag}>
                <Text style={styles.tagText}>{tag}</Text>
              </View>
            ))}
          </View>
          <TouchableOpacity style={styles.editTagsButton}>
            <Text style={styles.editTagsText}>Edit Tags</Text>
          </TouchableOpacity>
        </View>

        {/* Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Settings</Text>
          
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Push Notifications</Text>
            <Switch
              value={profile.notifications}
              onValueChange={toggleNotifications}
              trackColor={{ false: '#D3D3D3', true: '#8B4513' }}
              thumbColor={profile.notifications ? '#FFF' : '#FFF'}
            />
          </View>

          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Share My Story Anonymously</Text>
            <Switch
              value={profile.shareStory}
              onValueChange={toggleShareStory}
              trackColor={{ false: '#D3D3D3', true: '#8B4513' }}
              thumbColor={profile.shareStory ? '#FFF' : '#FFF'}
            />
          </View>
        </View>

        {/* Support Options */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Support</Text>
          
          <TouchableOpacity style={styles.supportButton}>
            <Ionicons name="help-circle-outline" size={20} color="#8B4513" />
            <Text style={styles.supportButtonText}>Help & FAQ</Text>
            <Ionicons name="chevron-forward" size={16} color="#8B4513" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.supportButton}>
            <Ionicons name="mail-outline" size={20} color="#8B4513" />
            <Text style={styles.supportButtonText}>Contact Support</Text>
            <Ionicons name="chevron-forward" size={16} color="#8B4513" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.supportButton}>
            <Ionicons name="document-text-outline" size={20} color="#8B4513" />
            <Text style={styles.supportButtonText}>Privacy Policy</Text>
            <Ionicons name="chevron-forward" size={16} color="#8B4513" />
          </TouchableOpacity>
        </View>

        {/* Danger Zone */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account</Text>
          
          <TouchableOpacity style={styles.dangerButton} onPress={handleDeleteAccount}>
            <Ionicons name="trash-outline" size={20} color="#DC2626" />
            <Text style={styles.dangerButtonText}>Delete Account</Text>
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
  section: {
    marginTop: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#8B4513',
    marginBottom: 16,
  },
  profileRow: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    color: '#8B4513',
    marginBottom: 4,
    fontWeight: '500',
  },
  value: {
    fontSize: 16,
    color: '#333',
    flex: 1,
  },
  editRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  textInput: {
    flex: 1,
    fontSize: 16,
    color: '#333',
    borderBottomWidth: 1,
    borderBottomColor: '#D3D3D3',
    paddingVertical: 4,
    marginRight: 12,
  },
  editButton: {
    padding: 4,
  },
  saveButton: {
    backgroundColor: '#8B4513',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 16,
  },
  saveButtonText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '500',
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 12,
  },
  tag: {
    backgroundColor: '#F0E6D2',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 8,
    marginBottom: 8,
  },
  tagText: {
    color: '#8B4513',
    fontSize: 14,
    fontWeight: '500',
  },
  editTagsButton: {
    alignSelf: 'flex-start',
  },
  editTagsText: {
    color: '#8B4513',
    fontSize: 14,
    fontWeight: '500',
    textDecorationLine: 'underline',
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0E6D2',
  },
  settingLabel: {
    fontSize: 16,
    color: '#333',
    flex: 1,
  },
  supportButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0E6D2',
  },
  supportButtonText: {
    fontSize: 16,
    color: '#333',
    marginLeft: 12,
    flex: 1,
  },
  dangerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
  },
  dangerButtonText: {
    fontSize: 16,
    color: '#DC2626',
    marginLeft: 12,
    fontWeight: '500',
  },
  spacer: {
    height: 40,
  },
});