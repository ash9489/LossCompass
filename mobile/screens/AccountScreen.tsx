import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  Alert,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../contexts/AppContext';

export default function AccountScreen() {
  const { username, logout, deleteAccount } = useApp();
  const [working, setWorking] = useState(false);

  const handleLogout = () => {
    Alert.alert('Log out', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log Out',
        style: 'destructive',
        onPress: async () => {
          setWorking(true);
          await logout();
          setWorking(false);
        },
      },
    ]);
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete account',
      'This permanently deletes your account and all of your journal entries, conversations, and posts. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete Everything',
          style: 'destructive',
          onPress: () => {
            Alert.prompt(
              'Confirm your password',
              'Enter your password to permanently delete your account.',
              [
                { text: 'Cancel', style: 'cancel' },
                {
                  text: 'Delete',
                  style: 'destructive',
                  onPress: async (password?: string) => {
                    if (!password) {
                      Alert.alert('Password required', 'Your password is needed to delete the account.');
                      return;
                    }
                    setWorking(true);
                    const ok = await deleteAccount(password);
                    setWorking(false);
                    if (!ok) {
                      Alert.alert(
                        'Could not delete account',
                        'The password may be incorrect. Please try again.'
                      );
                    }
                    // On success, auth state clears and navigation returns to Login.
                  },
                },
              ],
              'secure-text'
            );
          },
        },
      ]
    );
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.profileHeader}>
        <View style={styles.avatar}>
          <Ionicons name="person-outline" size={32} color="#5B4B8A" />
        </View>
        <Text style={styles.username}>{username || 'You'}</Text>
        <Text style={styles.caption}>Your space is private and yours alone.</Text>
      </View>

      {working ? (
        <ActivityIndicator color="#A99ED1" style={styles.spinner} />
      ) : (
        <View style={styles.actions}>
          <TouchableOpacity
            style={styles.actionRow}
            onPress={handleLogout}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel="Log out"
          >
            <Ionicons name="log-out-outline" size={22} color="#3D3D3D" />
            <Text style={styles.actionText}>Log Out</Text>
            <Ionicons name="chevron-forward" size={20} color="#9E9E9E" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionRow}
            onPress={handleDelete}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel="Delete my account"
          >
            <Ionicons name="trash-outline" size={22} color="#B00020" />
            <Text style={[styles.actionText, styles.destructiveText]}>Delete Account</Text>
            <Ionicons name="chevron-forward" size={20} color="#9E9E9E" />
          </TouchableOpacity>
        </View>
      )}

      <Text style={styles.disclaimer}>
        Deleting your account permanently removes all your data from our servers.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFBF5',
  },
  content: {
    padding: 24,
  },
  profileHeader: {
    alignItems: 'center',
    marginTop: 24,
    marginBottom: 40,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: 'rgba(169, 158, 209, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  username: {
    fontFamily: 'serif',
    fontSize: 22,
    color: '#5B4B8A',
    marginBottom: 6,
  },
  caption: {
    fontSize: 14,
    color: '#5C5C5C',
    textAlign: 'center',
  },
  spinner: {
    marginVertical: 40,
  },
  actions: {
    gap: 12,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#E5E5E5',
    borderRadius: 12,
    padding: 18,
  },
  actionText: {
    flex: 1,
    fontSize: 16,
    color: '#3D3D3D',
    fontWeight: '500',
    marginLeft: 14,
  },
  destructiveText: {
    color: '#B00020',
  },
  disclaimer: {
    fontSize: 13,
    color: '#9E9E9E',
    textAlign: 'center',
    marginTop: 28,
    lineHeight: 18,
  },
});
