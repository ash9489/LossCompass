import React from 'react';
import { StyleSheet, View, Text, ActivityIndicator } from 'react-native';

interface MessageBubbleProps {
  role: 'user' | 'ai';
  content?: string;
  isTyping?: boolean;
}

export default function MessageBubble({ role, content, isTyping = false }: MessageBubbleProps) {
  const isAI = role === 'ai';
  
  return (
    <View style={[
      styles.container,
      isAI ? styles.aiContainer : styles.userContainer
    ]}>
      <View style={[
        styles.bubble,
        isAI ? styles.aiBubble : styles.userBubble
      ]}>
        {isTyping ? (
          <View style={styles.typingIndicator}>
            <View style={styles.typingDot} />
            <View style={[styles.typingDot, styles.typingDotMiddle]} />
            <View style={styles.typingDot} />
          </View>
        ) : (
          <Text style={[
            styles.text,
            isAI ? styles.aiText : styles.userText
          ]}>
            {content}
          </Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: 6,
    maxWidth: '85%',
  },
  aiContainer: {
    alignSelf: 'flex-start',
  },
  userContainer: {
    alignSelf: 'flex-end',
  },
  bubble: {
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  aiBubble: {
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#E5E5E5', // neutral-light color
  },
  userBubble: {
    backgroundColor: '#A99ED1', // primary color
  },
  text: {
    fontSize: 16,
    lineHeight: 22,
  },
  aiText: {
    color: '#3D3D3D', // neutral-dark color
  },
  userText: {
    color: 'white',
  },
  typingIndicator: {
    flexDirection: 'row',
    width: 40,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  typingDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#A99ED1', // primary color
    marginHorizontal: 2,
    opacity: 0.6,
  },
  typingDotMiddle: {
    opacity: 0.8,
  },
});