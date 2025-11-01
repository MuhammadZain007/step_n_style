import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import type { ChatMessage, ChatSession } from '../types';
import { useAuth } from './AuthContext';

interface ChatContextType {
  // For Customer
  customerSession: ChatSession | null;
  sendCustomerMessage: (text: string) => void;
  isChatOpen: boolean;
  toggleChat: (isOpen?: boolean) => void;
  unreadAdminMessages: number;
  markCustomerMessagesAsRead: () => void;
  
  // For Admin
  allSessions: ChatSession[];
  sendAdminMessage: (userEmail: string, text: string) => void;
  getUnreadCountForSession: (userEmail: string) => number;
  markAdminSessionAsRead: (userEmail: string) => void;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

export const useChat = () => {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error('useChat must be used within a ChatProvider');
  }
  return context;
};

const CHAT_STORAGE_KEY = 'stepnstyle_chat_sessions';

const getInitialSessions = (): ChatSession[] => {
    try {
        const stored = window.localStorage.getItem(CHAT_STORAGE_KEY);
        return stored ? JSON.parse(stored) : [];
    } catch (error) {
        console.error("Failed to parse chat sessions from localStorage", error);
        return [];
    }
}

export const ChatProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [allSessions, setAllSessions] = useState<ChatSession[]>(getInitialSessions);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const { user } = useAuth();
  
  useEffect(() => {
     window.localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(allSessions));
  }, [allSessions]);

  const customerSession = user ? allSessions.find(s => s.userEmail === user.email) || null : null;

  const toggleChat = (isOpen?: boolean) => {
    setIsChatOpen(prev => typeof isOpen === 'boolean' ? isOpen : !prev);
  };
  
  const sendCustomerMessage = (text: string) => {
    if (!user) return;
    const newMessage: ChatMessage = { id: `msg_${Date.now()}`, sender: 'user', text, timestamp: Date.now() };
    
    setAllSessions(prev => {
        const sessionIndex = prev.findIndex(s => s.userEmail === user.email);
        if (sessionIndex > -1) {
            const updatedSessions = [...prev];
            updatedSessions[sessionIndex].messages.push(newMessage);
            // Auto-reply for demo
             if(updatedSessions[sessionIndex].messages.length === 1) {
                const autoReply: ChatMessage = { id: `msg_${Date.now()+1}`, sender: 'admin', text: "Thanks for reaching out! An agent will be with you shortly.", timestamp: Date.now()+1 };
                updatedSessions[sessionIndex].messages.push(autoReply);
             }
            return updatedSessions;
        } else {
            const autoReply: ChatMessage = { id: `msg_${Date.now()+1}`, sender: 'admin', text: "Thanks for reaching out! An agent will be with you shortly.", timestamp: Date.now()+1 };
            return [...prev, { userEmail: user.email, messages: [newMessage, autoReply], lastAdminReadTimestamp: 0 }];
        }
    });
  };

  const sendAdminMessage = (userEmail: string, text: string) => {
    const newMessage: ChatMessage = { id: `msg_${Date.now()}`, sender: 'admin', text, timestamp: Date.now() };
    setAllSessions(prev => {
        return prev.map(session => 
            session.userEmail === userEmail 
            ? { ...session, messages: [...session.messages, newMessage] } 
            : session
        );
    });
  };

  const getUnreadCountForSession = (userEmail: string): number => {
    const session = allSessions.find(s => s.userEmail === userEmail);
    if (!session) return 0;
    return session.messages.filter(m => m.sender === 'user' && m.timestamp > (session.lastAdminReadTimestamp || 0)).length;
  };

  const markAdminSessionAsRead = (userEmail: string) => {
    setAllSessions(prev => prev.map(s => s.userEmail === userEmail ? { ...s, lastAdminReadTimestamp: Date.now() } : s));
  };
  
  const unreadAdminMessages = customerSession 
    ? customerSession.messages.filter(m => m.sender === 'admin' && m.timestamp > (customerSession.lastAdminReadTimestamp || 0)).length
    : 0;

  const markCustomerMessagesAsRead = () => {
    if (!user) return;
    const userEmail = user.email;
    setAllSessions(prev => prev.map(s => s.userEmail === userEmail ? { ...s, lastAdminReadTimestamp: Date.now() } : s));
  };


  const value = {
    customerSession,
    sendCustomerMessage,
    isChatOpen,
    toggleChat,
    unreadAdminMessages,
    markCustomerMessagesAsRead,
    allSessions,
    sendAdminMessage,
    getUnreadCountForSession,
    markAdminSessionAsRead
  };

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
};