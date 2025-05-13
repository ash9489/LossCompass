import { apiRequest } from "./queryClient";
import { Message } from "@shared/schema";

// Function to send user message to the AI and get a response
export async function sendMessageToAI(message: string, userId: number): Promise<Message> {
  try {
    const response = await apiRequest('POST', '/api/ai/message', {
      userId,
      message
    });
    
    const data = await response.json();
    
    return {
      role: 'ai',
      content: data.response,
      timestamp: data.timestamp
    };
  } catch (error) {
    console.error("Error sending message to AI:", error);
    
    // Fallback response if the API call fails
    return {
      role: 'ai',
      content: "I'm having trouble connecting right now. Please try again in a moment.",
      timestamp: new Date().toISOString()
    };
  }
}

// Function to create a new AI conversation
export async function createAIConversation(userId: number, initialMessage: Message): Promise<number> {
  try {
    const response = await apiRequest('POST', '/api/ai/conversations', {
      userId,
      messages: [initialMessage]
    });
    
    const data = await response.json();
    return data.id;
  } catch (error) {
    console.error("Error creating AI conversation:", error);
    throw new Error("Failed to create conversation");
  }
}

// Function to add a message to an existing conversation
export async function addMessageToConversation(conversationId: number, message: Message): Promise<void> {
  try {
    await apiRequest('PATCH', `/api/ai/conversations/${conversationId}`, {
      message
    });
  } catch (error) {
    console.error("Error adding message to conversation:", error);
    throw new Error("Failed to add message");
  }
}
