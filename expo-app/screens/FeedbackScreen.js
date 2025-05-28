import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function FeedbackScreen({ navigation }) {
  const [feedback, setFeedback] = useState('');
  const [rating, setRating] = useState('');
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const ratings = [
    { value: 'very_satisfied', label: 'Very satisfied' },
    { value: 'satisfied', label: 'Satisfied' },
    { value: 'neutral', label: 'Neutral' },
    { value: 'dissatisfied', label: 'Dissatisfied' },
    { value: 'very_dissatisfied', label: 'Very dissatisfied' },
  ];

  const submitFeedback = async () => {
    if (!feedback.trim() || !rating) {
      Alert.alert('Required fields', 'Please provide your feedback and rating.');
      return;
    }

    setIsSubmitting(true);

    try {
      // In a real app, this would submit to your backend
      await new Promise(resolve => setTimeout(resolve, 1000));

      Alert.alert(
        'Feedback submitted',
        'Thank you for helping us improve the Loss app.',
        [{ text: 'OK', onPress: () => navigation.goBack() }]
      );

      // Reset form
      setFeedback('');
      setRating('');
      setEmail('');
    } catch (error) {
      Alert.alert('Error', 'Something went wrong. Please try again later.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#6B4E3D" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Share Your Feedback</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.content}>
        <Text style={styles.description}>
          Help us improve the Loss app to better support our community. Your insights are invaluable.
        </Text>

        {/* Feedback Text */}
        <Text style={styles.label}>Your feedback</Text>
        <TextInput
          style={styles.textArea}
          value={feedback}
          onChangeText={setFeedback}
          placeholder="What has your experience been like? Any suggestions for improvements?"
          multiline
          textAlignVertical="top"
          maxLength={1000}
        />

        {/* Rating */}
        <Text style={styles.label}>How would you rate your experience?</Text>
        <View style={styles.ratingsContainer}>
          {ratings.map((item) => (
            <TouchableOpacity
              key={item.value}
              style={styles.ratingOption}
              onPress={() => setRating(item.value)}
            >
              <View style={[
                styles.radioButton,
                rating === item.value && styles.radioButtonSelected
              ]}>
                {rating === item.value && (
                  <View style={styles.radioButtonInner} />
                )}
              </View>
              <Text style={styles.ratingLabel}>{item.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Email */}
        <Text style={styles.label}>Email (optional)</Text>
        <TextInput
          style={styles.input}
          value={email}
          onChangeText={setEmail}
          placeholder="Your email if you'd like us to follow up"
          keyboardType="email-address"
          autoCapitalize="none"
        />
        <Text style={styles.helperText}>
          We'll only use this to contact you about your feedback if needed.
        </Text>

        {/* Submit Button */}
        <TouchableOpacity
          style={[
            styles.submitButton,
            (!feedback.trim() || !rating || isSubmitting) && styles.submitButtonDisabled
          ]}
          onPress={submitFeedback}
          disabled={!feedback.trim() || !rating || isSubmitting}
        >
          <Text style={styles.submitButtonText}>
            {isSubmitting ? 'Submitting...' : 'Submit Feedback'}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFBF5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#6B4E3D',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  description: {
    fontSize: 16,
    color: '#666',
    lineHeight: 24,
    marginBottom: 24,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6B4E3D',
    marginBottom: 8,
    marginTop: 16,
  },
  textArea: {
    borderWidth: 1,
    borderColor: '#E5E5E5',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: 'white',
    height: 120,
  },
  input: {
    borderWidth: 1,
    borderColor: '#E5E5E5',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: 'white',
  },
  helperText: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
  },
  ratingsContainer: {
    gap: 12,
  },
  ratingOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  radioButton: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#E5E5E5',
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioButtonSelected: {
    borderColor: '#8B5A3C',
  },
  radioButtonInner: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#8B5A3C',
  },
  ratingLabel: {
    fontSize: 16,
    color: '#333',
  },
  submitButton: {
    backgroundColor: '#8B5A3C',
    borderRadius: 8,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 32,
    marginBottom: 20,
  },
  submitButtonDisabled: {
    backgroundColor: '#CCC',
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
  },
});