import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Modal,
  FlatList
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../contexts/AppContext';
import { format } from 'date-fns';

export default function JournalScreen() {
  const { journalEntries, selectedMood, selectMood, createJournalEntry } = useApp();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [entryTitle, setEntryTitle] = useState('');
  const [entryContent, setEntryContent] = useState('');
  
  const handleCreateEntry = () => {
    if (!selectedMood || entryContent.trim().length === 0) return;
    
    createJournalEntry(entryTitle || 'Untitled', entryContent);
    setEntryTitle('');
    setEntryContent('');
    setShowCreateModal(false);
  };
  
  const formatDate = (date: Date) => {
    return format(date, 'MMMM d, yyyy');
  };
  
  const getMoodEmoji = (mood: string) => {
    switch (mood) {
      case 'grieving': return '😢';
      case 'overwhelmed': return '😰';
      case 'numb': return '😶';
      case 'hopeful': return '🌱';
      default: return '📝';
    }
  };
  
  const getMoodColor = (mood: string) => {
    switch (mood) {
      case 'grieving': return '#E5BEC6'; // accent-pink
      case 'overwhelmed': return '#F1D3B3'; // accent-orange
      case 'numb': return '#A9E8D4'; // accent-green
      case 'hopeful': return '#A99ED1'; // primary color
      default: return '#A99ED1'; // primary color
    }
  };
  
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Journal</Text>
        <TouchableOpacity
          style={styles.createButton}
          onPress={() => setShowCreateModal(true)}
        >
          <Ionicons name="add" size={20} color="white" />
          <Text style={styles.createButtonText}>New Entry</Text>
        </TouchableOpacity>
      </View>
      
      {journalEntries.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons name="book-outline" size={60} color="#A99ED1" />
          <Text style={styles.emptyStateTitle}>Your journal is empty</Text>
          <Text style={styles.emptyStateText}>
            Start writing about your feelings, thoughts, and experiences. Your entries are private and only visible to you.
          </Text>
          <TouchableOpacity
            style={styles.emptyStateButton}
            onPress={() => setShowCreateModal(true)}
          >
            <Text style={styles.emptyStateButtonText}>Create first entry</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={journalEntries}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.entriesList}
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.entryCard}>
              <View style={styles.entryHeader}>
                <View style={styles.entryMeta}>
                  <Text style={styles.entryDate}>{formatDate(item.createdAt)}</Text>
                  <View style={[styles.moodTag, { backgroundColor: getMoodColor(item.mood) }]}>
                    <Text style={styles.moodEmoji}>{getMoodEmoji(item.mood)}</Text>
                    <Text style={styles.moodText}>{item.mood}</Text>
                  </View>
                </View>
                <Text style={styles.entryTitle}>{item.title}</Text>
              </View>
              <Text style={styles.entryPreview} numberOfLines={3}>
                {item.content}
              </Text>
              <View style={styles.entryFooter}>
                <Ionicons name="lock-closed" size={14} color="#747474" />
                <Text style={styles.entryPrivate}>Private</Text>
              </View>
            </TouchableOpacity>
          )}
        />
      )}
      
      {/* Create journal entry modal */}
      <Modal
        visible={showCreateModal}
        animationType="slide"
        transparent={true}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>New Journal Entry</Text>
              <TouchableOpacity
                onPress={() => setShowCreateModal(false)}
              >
                <Ionicons name="close" size={24} color="#3D3D3D" />
              </TouchableOpacity>
            </View>
            
            <ScrollView>
              <Text style={styles.moodSelectorLabel}>How are you feeling today?</Text>
              <View style={styles.moodSelector}>
                <TouchableOpacity
                  style={[
                    styles.moodOption,
                    selectedMood === 'grieving' && styles.moodOptionSelected,
                    selectedMood === 'grieving' && { borderColor: '#E5BEC6' }
                  ]}
                  onPress={() => selectMood('grieving')}
                >
                  <Text style={styles.moodEmoji}>😢</Text>
                  <Text style={styles.moodLabel}>Grieving</Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={[
                    styles.moodOption,
                    selectedMood === 'overwhelmed' && styles.moodOptionSelected,
                    selectedMood === 'overwhelmed' && { borderColor: '#F1D3B3' }
                  ]}
                  onPress={() => selectMood('overwhelmed')}
                >
                  <Text style={styles.moodEmoji}>😰</Text>
                  <Text style={styles.moodLabel}>Overwhelmed</Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={[
                    styles.moodOption,
                    selectedMood === 'numb' && styles.moodOptionSelected,
                    selectedMood === 'numb' && { borderColor: '#A9E8D4' }
                  ]}
                  onPress={() => selectMood('numb')}
                >
                  <Text style={styles.moodEmoji}>😶</Text>
                  <Text style={styles.moodLabel}>Numb</Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={[
                    styles.moodOption,
                    selectedMood === 'hopeful' && styles.moodOptionSelected,
                    selectedMood === 'hopeful' && { borderColor: '#A99ED1' }
                  ]}
                  onPress={() => selectMood('hopeful')}
                >
                  <Text style={styles.moodEmoji}>🌱</Text>
                  <Text style={styles.moodLabel}>Hopeful</Text>
                </TouchableOpacity>
              </View>
              
              <TextInput
                style={styles.titleInput}
                placeholder="Title (optional)"
                value={entryTitle}
                onChangeText={setEntryTitle}
                maxLength={50}
              />
              
              <TextInput
                style={styles.contentInput}
                placeholder="Write your thoughts here..."
                value={entryContent}
                onChangeText={setEntryContent}
                multiline
                textAlignVertical="top"
              />
            </ScrollView>
            
            <TouchableOpacity
              style={[
                styles.submitButton,
                (!selectedMood || entryContent.trim().length === 0) && styles.submitButtonDisabled
              ]}
              onPress={handleCreateEntry}
              disabled={!selectedMood || entryContent.trim().length === 0}
            >
              <Text style={styles.submitButtonText}>Save Entry</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFBF5', // neutral-cream color
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5', // neutral-light color
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#3D3D3D', // neutral-dark color
  },
  createButton: {
    backgroundColor: '#A99ED1', // primary color
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  createButtonText: {
    color: 'white',
    fontWeight: '500',
    marginLeft: 4,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  emptyStateTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#3D3D3D', // neutral-dark color
    marginTop: 16,
    marginBottom: 8,
  },
  emptyStateText: {
    fontSize: 16,
    color: '#747474', // neutral-medium color
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 22,
  },
  emptyStateButton: {
    backgroundColor: '#A99ED1', // primary color
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
  },
  emptyStateButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '500',
  },
  entriesList: {
    padding: 16,
  },
  entryCard: {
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
  entryHeader: {
    marginBottom: 12,
  },
  entryMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  entryDate: {
    fontSize: 12,
    color: '#747474', // neutral-medium color
  },
  moodTag: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  moodEmoji: {
    fontSize: 16,
    marginRight: 4,
  },
  moodText: {
    fontSize: 12,
    color: 'white',
    fontWeight: '500',
  },
  entryTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#3D3D3D', // neutral-dark color
  },
  entryPreview: {
    fontSize: 14,
    lineHeight: 20,
    color: '#3D3D3D', // neutral-dark color
    marginBottom: 12,
  },
  entryFooter: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  entryPrivate: {
    fontSize: 12,
    color: '#747474', // neutral-medium color
    marginLeft: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: 'white',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    padding: 20,
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#3D3D3D', // neutral-dark color
  },
  moodSelectorLabel: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 12,
    color: '#3D3D3D', // neutral-dark color
  },
  moodSelector: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  moodOption: {
    width: '23%',
    alignItems: 'center',
    paddingVertical: 12,
    borderWidth: 2,
    borderColor: '#E5E5E5', // neutral-light color
    borderRadius: 12,
  },
  moodOptionSelected: {
    borderWidth: 2,
  },
  moodLabel: {
    fontSize: 12,
    marginTop: 4,
    color: '#3D3D3D', // neutral-dark color
  },
  titleInput: {
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    marginBottom: 12,
  },
  contentInput: {
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    height: 200,
    marginBottom: 16,
  },
  submitButton: {
    backgroundColor: '#A99ED1', // primary color
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
    marginTop: 8,
  },
  submitButtonDisabled: {
    opacity: 0.5,
  },
  submitButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '500',
  },
});