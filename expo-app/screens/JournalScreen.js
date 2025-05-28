import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  TextInput,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function JournalScreen({ navigation }) {
  const [entries, setEntries] = useState([]);
  const [showNewEntry, setShowNewEntry] = useState(false);
  const [selectedMood, setSelectedMood] = useState(null);
  const [entryTitle, setEntryTitle] = useState('');
  const [entryContent, setEntryContent] = useState('');

  const moods = [
    { id: 'grieving', label: 'Grieving', color: '#8B9DC3', icon: 'sad-outline' },
    { id: 'overwhelmed', label: 'Overwhelmed', color: '#D4A574', icon: 'cloudy-outline' },
    { id: 'numb', label: 'Numb', color: '#A8A8A8', icon: 'remove-circle-outline' },
    { id: 'hopeful', label: 'Hopeful', color: '#A8C090', icon: 'sunny-outline' },
  ];

  useEffect(() => {
    loadJournalEntries();
  }, []);

  const loadJournalEntries = async () => {
    try {
      const response = await fetch('/api/users/1/journal');
      const data = await response.json();
      setEntries(data);
    } catch (error) {
      console.error('Error loading journal entries:', error);
      // Fallback entries for demo
      setEntries([
        {
          id: 1,
          title: 'First day back at work',
          content: 'Today was my first day back at work since the loss. It was harder than I expected, but I made it through. My colleagues were understanding and gave me space when I needed it.',
          mood: 'overwhelmed',
          createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
          isPrivate: true,
        },
        {
          id: 2,
          title: 'Peaceful morning',
          content: 'Had a quiet morning with my tea and watched the sunrise. For the first time in weeks, I felt a small moment of peace. These little moments matter.',
          mood: 'hopeful',
          createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
          isPrivate: true,
        },
      ]);
    }
  };

  const saveEntry = async () => {
    if (!entryTitle.trim() || !entryContent.trim() || !selectedMood) {
      return;
    }

    try {
      const newEntry = {
        userId: 1,
        title: entryTitle.trim(),
        content: entryContent.trim(),
        mood: selectedMood,
        isPrivate: true,
      };

      const response = await fetch('/api/journal', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newEntry),
      });

      if (response.ok) {
        const savedEntry = await response.json();
        setEntries(prev => [savedEntry, ...prev]);
        resetForm();
      }
    } catch (error) {
      console.error('Error saving journal entry:', error);
      // Add entry locally for demo
      const localEntry = {
        id: Date.now(),
        title: entryTitle.trim(),
        content: entryContent.trim(),
        mood: selectedMood,
        createdAt: new Date(),
        isPrivate: true,
      };
      setEntries(prev => [localEntry, ...prev]);
      resetForm();
    }
  };

  const resetForm = () => {
    setEntryTitle('');
    setEntryContent('');
    setSelectedMood(null);
    setShowNewEntry(false);
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const getMoodInfo = (moodId) => {
    return moods.find(mood => mood.id === moodId) || moods[0];
  };

  const renderEntry = (entry) => {
    const mood = getMoodInfo(entry.mood);
    
    return (
      <View key={entry.id} style={styles.entryCard}>
        <View style={styles.entryHeader}>
          <View style={styles.entryTitleRow}>
            <Text style={styles.entryTitle}>{entry.title}</Text>
            <View style={[styles.moodBadge, { backgroundColor: mood.color }]}>
              <Ionicons name={mood.icon} size={12} color="white" />
            </View>
          </View>
          <Text style={styles.entryDate}>{formatDate(entry.createdAt)}</Text>
        </View>
        
        <Text style={styles.entryContent} numberOfLines={3}>
          {entry.content}
        </Text>
        
        <View style={styles.entryFooter}>
          <View style={styles.moodLabel}>
            <Text style={styles.moodText}>Feeling {mood.label.toLowerCase()}</Text>
          </View>
          {entry.isPrivate && (
            <Ionicons name="lock-closed" size={16} color="#999" />
          )}
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Journal</Text>
        <Text style={styles.headerSubtitle}>Your private space for reflection</Text>
      </View>

      <ScrollView style={styles.entriesContainer}>
        {entries.map(renderEntry)}
        {entries.length === 0 && (
          <View style={styles.emptyState}>
            <Ionicons name="book-outline" size={48} color="#CCC" />
            <Text style={styles.emptyText}>No journal entries yet</Text>
            <Text style={styles.emptySubtext}>Start by writing your first entry</Text>
          </View>
        )}
      </ScrollView>

      {/* New Entry Modal */}
      <Modal visible={showNewEntry} animationType="slide" presentationStyle="pageSheet">
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={resetForm}>
              <Text style={styles.cancelButton}>Cancel</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>New Entry</Text>
            <TouchableOpacity onPress={saveEntry}>
              <Text style={styles.saveButton}>Save</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent}>
            <Text style={styles.sectionLabel}>How are you feeling?</Text>
            <View style={styles.moodsGrid}>
              {moods.map((mood) => (
                <TouchableOpacity
                  key={mood.id}
                  style={[
                    styles.moodOption,
                    { backgroundColor: mood.color },
                    selectedMood === mood.id && styles.moodOptionSelected,
                  ]}
                  onPress={() => setSelectedMood(mood.id)}
                >
                  <Ionicons name={mood.icon} size={24} color="white" />
                  <Text style={styles.moodOptionText}>{mood.label}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.sectionLabel}>Title</Text>
            <TextInput
              style={styles.titleInput}
              value={entryTitle}
              onChangeText={setEntryTitle}
              placeholder="Give your entry a title..."
              maxLength={100}
            />

            <Text style={styles.sectionLabel}>Your thoughts</Text>
            <TextInput
              style={styles.contentInput}
              value={entryContent}
              onChangeText={setEntryContent}
              placeholder="Write about your feelings, experiences, or anything on your mind..."
              multiline
              textAlignVertical="top"
            />
          </ScrollView>
        </SafeAreaView>
      </Modal>

      {/* Floating Action Button */}
      <TouchableOpacity 
        style={styles.fab}
        onPress={() => setShowNewEntry(true)}
      >
        <Ionicons name="add" size={24} color="white" />
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFBF5',
  },
  header: {
    padding: 20,
    paddingBottom: 16,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#6B4E3D',
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#8B5A3C',
    marginTop: 4,
  },
  entriesContainer: {
    flex: 1,
    paddingHorizontal: 20,
  },
  entryCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  entryHeader: {
    marginBottom: 12,
  },
  entryTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  entryTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#6B4E3D',
    flex: 1,
  },
  moodBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  entryDate: {
    fontSize: 12,
    color: '#999',
  },
  entryContent: {
    fontSize: 14,
    lineHeight: 22,
    color: '#333',
    marginBottom: 12,
  },
  entryFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  moodLabel: {},
  moodText: {
    fontSize: 12,
    color: '#8B5A3C',
    fontStyle: 'italic',
  },
  emptyState: {
    alignItems: 'center',
    padding: 40,
    marginTop: 60,
  },
  emptyText: {
    fontSize: 18,
    color: '#999',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#CCC',
    marginTop: 4,
  },
  fab: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#8B5A3C',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 8,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#FFFBF5',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
  },
  cancelButton: {
    fontSize: 16,
    color: '#8B5A3C',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#6B4E3D',
  },
  saveButton: {
    fontSize: 16,
    fontWeight: '600',
    color: '#8B5A3C',
  },
  modalContent: {
    flex: 1,
    padding: 20,
  },
  sectionLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6B4E3D',
    marginBottom: 12,
    marginTop: 20,
  },
  moodsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  moodOption: {
    width: '45%',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    opacity: 0.8,
  },
  moodOptionSelected: {
    opacity: 1,
    transform: [{ scale: 1.05 }],
  },
  moodOptionText: {
    color: 'white',
    fontWeight: '600',
    marginTop: 8,
  },
  titleInput: {
    borderWidth: 1,
    borderColor: '#E5E5E5',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: 'white',
  },
  contentInput: {
    borderWidth: 1,
    borderColor: '#E5E5E5',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    height: 200,
    backgroundColor: 'white',
  },
});