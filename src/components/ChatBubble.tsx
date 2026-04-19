/**
 * 聊天气泡组件
 * 用于展示用户和 AI 助手的对话消息
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

/** ChatBubble 组件属性 */
interface ChatBubbleProps {
  /** 消息内容 */
  message: string;
  /** 是否为用户消息 */
  isUser: boolean;
}

/** 聊天气泡组件 */
export default function ChatBubble({
  message,
  isUser,
}: ChatBubbleProps): React.ReactElement {
  return (
    <View
      style={[styles.container, isUser ? styles.containerUser : styles.containerAssistant]}
    >
      {/* 头像 */}
      <View
        style={[
          styles.avatar,
          isUser ? styles.avatarUser : styles.avatarAssistant,
        ]}
      >
        <Text style={styles.avatarText}>
          {isUser ? 'U' : 'AI'}
        </Text>
      </View>

      {/* 消息气泡 */}
      <View
        style={[
          styles.bubble,
          isUser ? styles.bubbleUser : styles.bubbleAssistant,
        ]}
      >
        <Text
          style={[styles.messageText, isUser ? styles.messageTextUser : styles.messageTextAssistant]}
        >
          {message}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    marginBottom: 12,
    alignItems: 'flex-end',
    maxWidth: '85%',
  },
  containerUser: {
    alignSelf: 'flex-end',
    flexDirection: 'row-reverse',
  },
  containerAssistant: {
    alignSelf: 'flex-start',
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  avatarUser: {
    backgroundColor: '#6C63FF',
    marginLeft: 8,
  },
  avatarAssistant: {
    backgroundColor: '#00d26a',
    marginRight: 8,
  },
  avatarText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
  },
  bubble: {
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 10,
    maxWidth: '80%',
  },
  bubbleUser: {
    backgroundColor: '#6C63FF',
    borderBottomRightRadius: 4,
  },
  bubbleAssistant: {
    backgroundColor: '#1a1a2e',
    borderWidth: 1,
    borderColor: '#2a2a4a',
    borderBottomLeftRadius: 4,
  },
  messageText: {
    fontSize: 15,
    lineHeight: 22,
  },
  messageTextUser: {
    color: '#ffffff',
  },
  messageTextAssistant: {
    color: '#e0e0e0',
  },
});
