/**
 * 数字人屏幕
 * 展示 3D Avatar 预览和聊天交互
 */

import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useChat, useAppStore } from '../stores/useAppStore';
import { AvatarEngine } from '../services/avatar/avatarEngine';
import { LipSyncService } from '../services/avatar/lipSync';
import { LLMFactory } from '../services/api/llm';
import { TTSFactory } from '../services/api/tts';
import AvatarView from '../components/AvatarView';
import ChatBubble from '../components/ChatBubble';
import type { LipSyncCue } from '../types';

/** 数字人屏幕组件 */
export default function AvatarScreen(): React.ReactElement {
  const { state } = useAppStore();
  const { messages, isGenerating, addMessage, setGenerating } = useChat();
  const [inputText, setInputText] = useState('');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [avatarState, setAvatarState] = useState<string>('uninitialized');
  const [expression, setExpression] = useState<string>('neutral');

  const engineRef = useRef<AvatarEngine | null>(null);
  const lipSyncRef = useRef<LipSyncService>(LipSyncService.getInstance());
  const scrollViewRef = useRef<ScrollView>(null);

  // 初始化 Avatar 引擎
  useEffect(() => {
    const initEngine = async () => {
      const engine = new AvatarEngine();
      engineRef.current = engine;

      try {
        setAvatarState('loading');
        await engine.init();

        // 如果有配置的模型，加载它
        if (state.activeAvatarConfig?.vrmModel.modelPath) {
          await engine.loadVRM(state.activeAvatarConfig.vrmModel.modelPath);
        }

        setAvatarState('ready');
      } catch (error) {
        console.error('Failed to initialize avatar engine:', error);
        setAvatarState('error');
      }
    };

    initEngine();

    return () => {
      engineRef.current?.dispose();
    };
  }, [state.activeAvatarConfig?.vrmModel.modelPath]);

  // 自动滚动到最新消息
  useEffect(() => {
    if (scrollViewRef.current) {
      scrollViewRef.current.scrollToEnd({ animated: true });
    }
  }, [messages]);

  /** 发送消息 */
  const handleSend = useCallback(async () => {
    const text = inputText.trim();
    if (!text || isGenerating) return;

    setInputText('');
    addMessage('user', text);
    setGenerating(true);

    // 设置思考表情
    setExpression('neutral');
    engineRef.current?.setExpression('neutral', 1.0);

    try {
      // 调用 LLM 生成回复
      if (state.activeLlmConfig) {
        const llmService = LLMFactory.create(state.activeLlmConfig);

        const systemPrompt =
          state.activeAvatarConfig?.systemPrompt ||
          '你是一个友好的AI助手。请用自然、温暖的语气回答问题。';

        const response = await llmService.chat({
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: text },
          ],
        });

        addMessage('assistant', response.content);

        // 设置开心表情
        setExpression('happy');
        engineRef.current?.setExpression('happy', 0.8);

        // 调用 TTS 生成语音
        if (state.activeTtsConfig) {
          try {
            setIsSpeaking(true);
            const ttsService = TTSFactory.create(state.activeTtsConfig);
            const ttsResult = await ttsService.synthesize({
              text: response.content,
              includeLipSync: true,
            });

            // 应用口型同步
            if (ttsResult.lipSyncCues) {
              engineRef.current?.setLipSync(ttsResult.lipSyncCues);
            }

            // 模拟播放完成后重置
            setTimeout(() => {
              setIsSpeaking(false);
              engineRef.current?.clearLipSync();
              setExpression('neutral');
              engineRef.current?.setExpression('neutral', 1.0);
            }, ttsResult.duration * 1000);
          } catch (ttsError) {
            console.error('TTS failed:', ttsError);
            setIsSpeaking(false);
          }
        }
      } else {
        addMessage(
          'assistant',
          '请先在设置中配置 LLM 服务，才能开始对话。',
        );
      }
    } catch (error) {
      console.error('Chat failed:', error);
      addMessage(
        'assistant',
        '抱歉，生成回复时出现了错误。请检查 API 配置。',
      );
    } finally {
      setGenerating(false);
    }
  }, [
    inputText,
    isGenerating,
    addMessage,
    setGenerating,
    state.activeLlmConfig,
    state.activeTtsConfig,
    state.activeAvatarConfig?.systemPrompt,
  ]);

  /** 切换表情 */
  const handleExpressionChange = (name: string) => {
    setExpression(name);
    engineRef.current?.setExpression(name, 0.8);
    setTimeout(() => {
      engineRef.current?.setExpression(name, 0);
      engineRef.current?.setExpression('neutral', 1.0);
      setExpression('neutral');
    }, 2000);
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.keyboardAvoid}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={0}
      >
        {/* Avatar 预览区域 */}
        <AvatarView
          state={avatarState}
          expression={expression}
          isSpeaking={isSpeaking}
          config={state.activeAvatarConfig || undefined}
        />

        {/* 表情控制栏 */}
        <View style={styles.expressionBar}>
          <Text style={styles.expressionLabel}>表情:</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {['neutral', 'happy', 'angry', 'sad', 'surprised', 'relaxed'].map(
              (expr) => (
                <TouchableOpacity
                  key={expr}
                  style={[
                    styles.expressionButton,
                    expression === expr && styles.expressionButtonActive,
                  ]}
                  onPress={() => handleExpressionChange(expr)}
                >
                  <Text style={styles.expressionButtonText}>
                    {expr === 'neutral'
                      ? '自然'
                      : expr === 'happy'
                        ? '开心'
                        : expr === 'angry'
                          ? '生气'
                          : expr === 'sad'
                            ? '悲伤'
                            : expr === 'surprised'
                              ? '惊讶'
                              : '放松'}
                  </Text>
                </TouchableOpacity>
              ),
            )}
          </ScrollView>
        </View>

        {/* 聊天消息区域 */}
        <View style={styles.chatContainer}>
          <ScrollView
            ref={scrollViewRef}
            style={styles.chatMessages}
            contentContainerStyle={styles.chatMessagesContent}
            showsVerticalScrollIndicator={false}
          >
            {messages.length === 0 ? (
              <View style={styles.chatEmpty}>
                <Text style={styles.chatEmptyText}>
                  和你的数字分身开始对话吧
                </Text>
                <Text style={styles.chatEmptyHint}>
                  {state.activeLlmConfig
                    ? '在下方输入消息开始聊天'
                    : '请先在设置中配置 LLM 服务'}
                </Text>
              </View>
            ) : (
              messages.map((msg, index) => (
                <ChatBubble
                  key={index}
                  message={msg.content}
                  isUser={msg.role === 'user'}
                />
              ))
            )}
            {isGenerating && (
              <View style={styles.typingIndicator}>
                <Text style={styles.typingText}>正在思考...</Text>
              </View>
            )}
          </ScrollView>

          {/* 输入栏 */}
          <View style={styles.inputBar}>
            <TextInput
              style={styles.input}
              value={inputText}
              onChangeText={setInputText}
              placeholder="输入消息..."
              placeholderTextColor="#666666"
              multiline
              maxLength={500}
              editable={!isGenerating}
            />
            <TouchableOpacity
              style={[
                styles.sendButton,
                (!inputText.trim() || isGenerating) && styles.sendButtonDisabled,
              ]}
              onPress={handleSend}
              disabled={!inputText.trim() || isGenerating}
            >
              <Text style={styles.sendButtonText}>
                {isGenerating ? '...' : '>'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f0f23',
  },
  keyboardAvoid: {
    flex: 1,
  },
  expressionBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#1a1a2e',
    borderBottomWidth: 1,
    borderBottomColor: '#2a2a4a',
  },
  expressionLabel: {
    color: '#888888',
    fontSize: 13,
    marginRight: 8,
  },
  expressionButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#2a2a4a',
    marginRight: 6,
  },
  expressionButtonActive: {
    backgroundColor: '#6C63FF',
  },
  expressionButtonText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '500',
  },
  chatContainer: {
    flex: 1,
  },
  chatMessages: {
    flex: 1,
  },
  chatMessagesContent: {
    padding: 16,
    paddingBottom: 8,
  },
  chatEmpty: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  chatEmptyText: {
    fontSize: 16,
    color: '#888888',
  },
  chatEmptyHint: {
    fontSize: 13,
    color: '#666666',
    marginTop: 8,
  },
  typingIndicator: {
    alignSelf: 'flex-start',
    backgroundColor: '#1a1a2e',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginTop: 8,
    borderWidth: 1,
    borderColor: '#2a2a4a',
  },
  typingText: {
    color: '#888888',
    fontSize: 14,
  },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#1a1a2e',
    borderTopWidth: 1,
    borderTopColor: '#2a2a4a',
    gap: 8,
  },
  input: {
    flex: 1,
    backgroundColor: '#2a2a4a',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    color: '#ffffff',
    fontSize: 15,
    maxHeight: 100,
    borderWidth: 1,
    borderColor: '#3a3a5a',
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#6C63FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonDisabled: {
    backgroundColor: '#3a3a5a',
  },
  sendButtonText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '700',
  },
});
