/**
 * 设置屏幕
 * 管理 API 配置、Avatar 配置和应用偏好设置
 */

import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Alert,
  Switch,
} from 'react-native';
import { useAppStore, useAppSettings } from '../stores/useAppStore';
import ApiConfigForm from '../components/ApiConfigForm';
import type { LlmConfig, TtsConfig, LlmProviderType, TtsProviderType, CaptureMode } from '../types';

/** 设置屏幕组件 */
export default function SettingsScreen(): React.ReactElement {
  const { state, dispatch } = useAppStore();
  const { settings, updateSettings, setDefaultCaptureMode, setGithubConfig } = useAppSettings();
  const [activeSection, setActiveSection] = useState<string | null>(null);

  /** 添加 LLM 配置 */
  const handleSaveLlmConfig = useCallback(
    (config: LlmConfig) => {
      const newConfigs = [...settings.llmConfigs, config];
      updateSettings({ llmConfigs: newConfigs });
      dispatch({ type: 'SET_ACTIVE_LLM_CONFIG', payload: config });
      setActiveSection(null);
      Alert.alert('成功', 'LLM 配置已保存');
    },
    [settings.llmConfigs, updateSettings, dispatch],
  );

  /** 添加 TTS 配置 */
  const handleSaveTtsConfig = useCallback(
    (config: TtsConfig) => {
      const newConfigs = [...settings.ttsConfigs, config];
      updateSettings({ ttsConfigs: newConfigs });
      dispatch({ type: 'SET_ACTIVE_TTS_CONFIG', payload: config });
      setActiveSection(null);
      Alert.alert('成功', 'TTS 配置已保存');
    },
    [settings.ttsConfigs, updateSettings, dispatch],
  );

  /** 删除 LLM 配置 */
  const handleDeleteLlmConfig = useCallback(
    (index: number) => {
      const newConfigs = settings.llmConfigs.filter((_, i) => i !== index);
      updateSettings({ llmConfigs: newConfigs });
    },
    [settings.llmConfigs, updateSettings],
  );

  /** 删除 TTS 配置 */
  const handleDeleteTtsConfig = useCallback(
    (index: number) => {
      const newConfigs = settings.ttsConfigs.filter((_, i) => i !== index);
      updateSettings({ ttsConfigs: newConfigs });
    },
    [settings.ttsConfigs, updateSettings],
  );

  /** 测试 LLM 连接 */
  const handleTestLlm = useCallback(
    async (config: LlmConfig) => {
      try {
        const { LLMFactory } = require('../services/api/llm');
        const service = LLMFactory.create(config);
        const ok = await service.testConnection();
        Alert.alert(
          ok ? '连接成功' : '连接失败',
          ok ? 'API 连接正常' : '无法连接到 API，请检查配置',
        );
      } catch (error) {
        Alert.alert('连接失败', error instanceof Error ? error.message : '未知错误');
      }
    },
    [],
  );

  /** 测试 TTS 连接 */
  const handleTestTts = useCallback(
    async (config: TtsConfig) => {
      try {
        const { TTSFactory } = require('../services/api/tts');
        const service = TTSFactory.create(config);
        const ok = await service.testConnection();
        Alert.alert(
          ok ? '连接成功' : '连接失败',
          ok ? 'TTS 服务连接正常' : '无法连接到 TTS 服务，请检查配置',
        );
      } catch (error) {
        Alert.alert('连接失败', error instanceof Error ? error.message : '未知错误');
      }
    },
    [],
  );

  // LLM 配置表单视图
  if (activeSection === 'llm-form') {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.formHeader}>
          <TouchableOpacity onPress={() => setActiveSection(null)}>
            <Text style={styles.backText}>&lt; 返回</Text>
          </TouchableOpacity>
          <Text style={styles.formTitle}>添加 LLM 配置</Text>
          <View style={{ width: 50 }} />
        </View>
        <ScrollView>
          <ApiConfigForm
            type="llm"
            onSave={handleSaveLlmConfig}
            onCancel={() => setActiveSection(null)}
          />
        </ScrollView>
      </SafeAreaView>
    );
  }

  // TTS 配置表单视图
  if (activeSection === 'tts-form') {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.formHeader}>
          <TouchableOpacity onPress={() => setActiveSection(null)}>
            <Text style={styles.backText}>&lt; 返回</Text>
          </TouchableOpacity>
          <Text style={styles.formTitle}>添加 TTS 配置</Text>
          <View style={{ width: 50 }} />
        </View>
        <ScrollView>
          <ApiConfigForm
            type="tts"
            onSave={handleSaveTtsConfig}
            onCancel={() => setActiveSection(null)}
          />
        </ScrollView>
      </SafeAreaView>
    );
  }

  // 主设置视图
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* LLM 配置 */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>LLM 服务配置</Text>
            <TouchableOpacity
              onPress={() => setActiveSection('llm-form')}
              style={styles.addButton}
            >
              <Text style={styles.addButtonText}>+ 添加</Text>
            </TouchableOpacity>
          </View>

          {settings.llmConfigs.length === 0 ? (
            <View style={styles.emptyConfig}>
              <Text style={styles.emptyConfigText}>未配置 LLM 服务</Text>
              <Text style={styles.emptyConfigHint}>
                添加 OpenAI、Qwen 或兼容 API 配置
              </Text>
            </View>
          ) : (
            settings.llmConfigs.map((config, index) => (
              <View key={index} style={styles.configCard}>
                <View style={styles.configCardHeader}>
                  <View style={styles.configProvider}>
                    <Text style={styles.configProviderText}>
                      {config.provider.toUpperCase()}
                    </Text>
                  </View>
                  {state.activeLlmConfig?.apiKey === config.apiKey &&
                    state.activeLlmConfig?.model === config.model && (
                      <View style={styles.activeBadge}>
                        <Text style={styles.activeBadgeText}>当前</Text>
                      </View>
                    )}
                </View>
                <Text style={styles.configModel}>{config.model}</Text>
                <Text style={styles.configUrl} numberOfLines={1}>
                  {config.baseUrl}
                </Text>
                <View style={styles.configActions}>
                  <TouchableOpacity
                    style={styles.configAction}
                    onPress={() => {
                      dispatch({ type: 'SET_ACTIVE_LLM_CONFIG', payload: config });
                      Alert.alert('已切换', `已切换到 ${config.provider} - ${config.model}`);
                    }}
                  >
                    <Text style={styles.configActionText}>使用</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.configAction}
                    onPress={() => handleTestLlm(config)}
                  >
                    <Text style={styles.configActionText}>测试</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.configAction}
                    onPress={() => handleDeleteLlmConfig(index)}
                  >
                    <Text style={[styles.configActionText, { color: '#ff4757' }]}>
                      删除
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))
          )}
        </View>

        {/* TTS 配置 */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>TTS 服务配置</Text>
            <TouchableOpacity
              onPress={() => setActiveSection('tts-form')}
              style={styles.addButton}
            >
              <Text style={styles.addButtonText}>+ 添加</Text>
            </TouchableOpacity>
          </View>

          {settings.ttsConfigs.length === 0 ? (
            <View style={styles.emptyConfig}>
              <Text style={styles.emptyConfigText}>未配置 TTS 服务</Text>
              <Text style={styles.emptyConfigHint}>
                添加 OpenAI、Azure 或 GPT-SoVITS 配置
              </Text>
            </View>
          ) : (
            settings.ttsConfigs.map((config, index) => (
              <View key={index} style={styles.configCard}>
                <View style={styles.configCardHeader}>
                  <View style={styles.configProvider}>
                    <Text style={styles.configProviderText}>
                      {config.provider.toUpperCase()}
                    </Text>
                  </View>
                  {state.activeTtsConfig?.apiKey === config.apiKey && (
                    <View style={styles.activeBadge}>
                      <Text style={styles.activeBadgeText}>当前</Text>
                    </View>
                  )}
                </View>
                <Text style={styles.configModel}>
                  语音: {config.voice || '默认'}
                </Text>
                <Text style={styles.configUrl} numberOfLines={1}>
                  {config.baseUrl}
                </Text>
                <View style={styles.configActions}>
                  <TouchableOpacity
                    style={styles.configAction}
                    onPress={() => {
                      dispatch({ type: 'SET_ACTIVE_TTS_CONFIG', payload: config });
                      Alert.alert('已切换', `已切换到 ${config.provider} TTS`);
                    }}
                  >
                    <Text style={styles.configActionText}>使用</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.configAction}
                    onPress={() => handleTestTts(config)}
                  >
                    <Text style={styles.configActionText}>测试</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.configAction}
                    onPress={() => handleDeleteTtsConfig(index)}
                  >
                    <Text style={[styles.configActionText, { color: '#ff4757' }]}>
                      删除
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))
          )}
        </View>

        {/* 默认采集模式 */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>默认采集模式</Text>
          <View style={styles.modeSelector}>
            {(['quick', 'standard', 'ultimate'] as CaptureMode[]).map((mode) => (
              <TouchableOpacity
                key={mode}
                style={[
                  styles.modeOption,
                  settings.defaultCaptureMode === mode && styles.modeOptionActive,
                ]}
                onPress={() => setDefaultCaptureMode(mode)}
              >
                <Text
                  style={[
                    styles.modeOptionText,
                    settings.defaultCaptureMode === mode && styles.modeOptionTextActive,
                  ]}
                >
                  {mode === 'quick' ? '快速' : mode === 'standard' ? '标准' : '终极'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* 视频质量 */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>视频质量</Text>
          <View style={styles.modeSelector}>
            {(['low', 'medium', 'high'] as const).map((quality) => (
              <TouchableOpacity
                key={quality}
                style={[
                  styles.modeOption,
                  settings.videoQuality === quality && styles.modeOptionActive,
                ]}
                onPress={() => updateSettings({ videoQuality: quality })}
              >
                <Text
                  style={[
                    styles.modeOptionText,
                    settings.videoQuality === quality && styles.modeOptionTextActive,
                  ]}
                >
                  {quality === 'low' ? '低' : quality === 'medium' ? '中' : '高'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* 主题 */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>主题</Text>
          <View style={styles.modeSelector}>
            {(['light', 'dark', 'system'] as const).map((theme) => (
              <TouchableOpacity
                key={theme}
                style={[
                  styles.modeOption,
                  settings.theme === theme && styles.modeOptionActive,
                ]}
                onPress={() => updateSettings({ theme })}
              >
                <Text
                  style={[
                    styles.modeOptionText,
                    settings.theme === theme && styles.modeOptionTextActive,
                  ]}
                >
                  {theme === 'light' ? '浅色' : theme === 'dark' ? '深色' : '跟随系统'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* 关于 */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>关于</Text>
          <View style={styles.aboutCard}>
            <Text style={styles.aboutText}>TwinCapture v1.0.0</Text>
            <Text style={styles.aboutHint}>数字人数据采集与生成平台</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f0f23',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  formHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#2a2a4a',
  },
  backText: {
    color: '#6C63FF',
    fontSize: 14,
    fontWeight: '500',
  },
  formTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ffffff',
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#ffffff',
    marginBottom: 12,
  },
  addButton: {
    backgroundColor: '#6C63FF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  addButtonText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '600',
  },
  emptyConfig: {
    backgroundColor: '#1a1a2e',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#2a2a4a',
  },
  emptyConfigText: {
    fontSize: 15,
    color: '#888888',
  },
  emptyConfigHint: {
    fontSize: 13,
    color: '#666666',
    marginTop: 4,
  },
  configCard: {
    backgroundColor: '#1a1a2e',
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#2a2a4a',
  },
  configCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  configProvider: {
    backgroundColor: '#6C63FF33',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  configProviderText: {
    color: '#6C63FF',
    fontSize: 12,
    fontWeight: '700',
  },
  activeBadge: {
    backgroundColor: '#00d26a33',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  activeBadgeText: {
    color: '#00d26a',
    fontSize: 11,
    fontWeight: '600',
  },
  configModel: {
    fontSize: 15,
    fontWeight: '600',
    color: '#ffffff',
    marginBottom: 4,
  },
  configUrl: {
    fontSize: 12,
    color: '#888888',
    marginBottom: 12,
  },
  configActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 16,
  },
  configAction: {
    paddingVertical: 4,
  },
  configActionText: {
    fontSize: 13,
    color: '#6C63FF',
    fontWeight: '500',
  },
  modeSelector: {
    flexDirection: 'row',
    gap: 8,
  },
  modeOption: {
    flex: 1,
    backgroundColor: '#1a1a2e',
    borderRadius: 10,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#2a2a4a',
  },
  modeOptionActive: {
    backgroundColor: '#6C63FF22',
    borderColor: '#6C63FF',
  },
  modeOptionText: {
    fontSize: 14,
    color: '#888888',
    fontWeight: '500',
  },
  modeOptionTextActive: {
    color: '#6C63FF',
  },
  aboutCard: {
    backgroundColor: '#1a1a2e',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#2a2a4a',
    alignItems: 'center',
  },
  aboutText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ffffff',
  },
  aboutHint: {
    fontSize: 13,
    color: '#888888',
    marginTop: 4,
  },
});
