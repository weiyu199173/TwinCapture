/**
 * API 配置表单组件
 * 用于添加 LLM 或 TTS 服务配置
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import type { LlmConfig, TtsConfig, LlmProviderType, TtsProviderType } from '../types';

/** 表单类型 */
type FormType = 'llm' | 'tts';

/** ApiConfigForm 组件属性 */
interface ApiConfigFormProps {
  /** 表单类型 */
  type: FormType;
  /** 保存回调 */
  onSave: (config: LlmConfig | TtsConfig) => void;
  /** 取消回调 */
  onCancel: () => void;
}

/** API 配置表单组件 */
export default function ApiConfigForm({
  type,
  onSave,
  onCancel,
}: ApiConfigFormProps): React.ReactElement {
  // LLM 表单状态
  const [llmProvider, setLlmProvider] = useState<LlmProviderType>('openai');
  const [llmApiKey, setLlmApiKey] = useState('');
  const [llmBaseUrl, setLlmBaseUrl] = useState('https://api.openai.com');
  const [llmModel, setLlmModel] = useState('gpt-4');
  const [llmTemperature, setLlmTemperature] = useState('0.7');
  const [llmMaxTokens, setLlmMaxTokens] = useState('2048');

  // TTS 表单状态
  const [ttsProvider, setTtsProvider] = useState<TtsProviderType>('openai');
  const [ttsApiKey, setTtsApiKey] = useState('');
  const [ttsBaseUrl, setTtsBaseUrl] = useState('https://api.openai.com');
  const [ttsVoice, setTtsVoice] = useState('alloy');
  const [ttsSpeed, setTtsSpeed] = useState('1.0');
  const [ttsRegion, setTtsRegion] = useState('eastus');
  const [ttsRefAudio, setTtsRefAudio] = useState('');
  const [ttsRefText, setTtsRefText] = useState('');

  /** 切换 LLM 提供者时更新默认值 */
  const handleLlmProviderChange = (provider: LlmProviderType) => {
    setLlmProvider(provider);
    switch (provider) {
      case 'openai':
        setLlmBaseUrl('https://api.openai.com');
        setLlmModel('gpt-4');
        break;
      case 'qwen':
        setLlmBaseUrl('https://dashscope.aliyuncs.com');
        setLlmModel('qwen-turbo');
        break;
      case 'generic':
        setLlmBaseUrl('');
        setLlmModel('');
        break;
    }
  };

  /** 切换 TTS 提供者时更新默认值 */
  const handleTtsProviderChange = (provider: TtsProviderType) => {
    setTtsProvider(provider);
    switch (provider) {
      case 'openai':
        setTtsBaseUrl('https://api.openai.com');
        setTtsVoice('alloy');
        break;
      case 'azure':
        setTtsBaseUrl('https://eastus.tts.speech.microsoft.com');
        setTtsVoice('zh-CN-XiaoxiaoNeural');
        break;
      case 'gpt-sovits':
        setTtsBaseUrl('http://localhost:9880');
        setTtsVoice('default');
        break;
    }
  };

  /** 验证并保存 LLM 配置 */
  const handleSaveLlm = () => {
    if (!llmApiKey.trim()) {
      Alert.alert('错误', '请输入 API Key');
      return;
    }
    if (!llmBaseUrl.trim()) {
      Alert.alert('错误', '请输入 API Base URL');
      return;
    }
    if (!llmModel.trim()) {
      Alert.alert('错误', '请输入模型名称');
      return;
    }

    const config: LlmConfig = {
      provider: llmProvider,
      apiKey: llmApiKey.trim(),
      baseUrl: llmBaseUrl.trim().replace(/\/$/, ''),
      model: llmModel.trim(),
      temperature: parseFloat(llmTemperature) || 0.7,
      maxTokens: parseInt(llmMaxTokens) || 2048,
      streamEnabled: true,
    };

    onSave(config);
  };

  /** 验证并保存 TTS 配置 */
  const handleSaveTts = () => {
    if (!ttsApiKey.trim() && ttsProvider !== 'gpt-sovits') {
      Alert.alert('错误', '请输入 API Key');
      return;
    }
    if (!ttsBaseUrl.trim()) {
      Alert.alert('错误', '请输入 API Base URL');
      return;
    }

    const config: TtsConfig = {
      provider: ttsProvider,
      apiKey: ttsApiKey.trim(),
      baseUrl: ttsBaseUrl.trim().replace(/\/$/, ''),
      voice: ttsVoice.trim() || 'default',
      speed: parseFloat(ttsSpeed) || 1.0,
      region: ttsProvider === 'azure' ? ttsRegion.trim() : undefined,
      referenceAudio: ttsProvider === 'gpt-sovits' ? ttsRefAudio.trim() : undefined,
      referenceText: ttsProvider === 'gpt-sovits' ? ttsRefText.trim() : undefined,
    };

    onSave(config);
  };

  // LLM 配置表单
  if (type === 'llm') {
    return (
      <ScrollView contentContainerStyle={styles.formContent}>
        {/* 提供者选择 */}
        <View style={styles.field}>
          <Text style={styles.fieldLabel}>提供者</Text>
          <View style={styles.providerSelector}>
            {(['openai', 'qwen', 'generic'] as LlmProviderType[]).map((p) => (
              <TouchableOpacity
                key={p}
                style={[
                  styles.providerOption,
                  llmProvider === p && styles.providerOptionActive,
                ]}
                onPress={() => handleLlmProviderChange(p)}
              >
                <Text
                  style={[
                    styles.providerOptionText,
                    llmProvider === p && styles.providerOptionTextActive,
                  ]}
                >
                  {p === 'openai' ? 'OpenAI' : p === 'qwen' ? 'Qwen' : '通用'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.field}>
          <Text style={styles.fieldLabel}>API Key</Text>
          <TextInput
            style={styles.textInput}
            value={llmApiKey}
            onChangeText={setLlmApiKey}
            placeholder="sk-..."
            placeholderTextColor="#666666"
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.fieldLabel}>Base URL</Text>
          <TextInput
            style={styles.textInput}
            value={llmBaseUrl}
            onChangeText={setLlmBaseUrl}
            placeholder="https://api.openai.com"
            placeholderTextColor="#666666"
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.fieldLabel}>模型</Text>
          <TextInput
            style={styles.textInput}
            value={llmModel}
            onChangeText={setLlmModel}
            placeholder="gpt-4"
            placeholderTextColor="#666666"
            autoCapitalize="none"
            autoCorrect={false}
          />
        </View>

        <View style={styles.row}>
          <View style={[styles.field, { flex: 1 }]}>
            <Text style={styles.fieldLabel}>温度</Text>
            <TextInput
              style={styles.textInput}
              value={llmTemperature}
              onChangeText={setLlmTemperature}
              placeholder="0.7"
              placeholderTextColor="#666666"
              keyboardType="decimal-pad"
            />
          </View>
          <View style={[styles.field, { flex: 1 }]}>
            <Text style={styles.fieldLabel}>最大 Tokens</Text>
            <TextInput
              style={styles.textInput}
              value={llmMaxTokens}
              onChangeText={setLlmMaxTokens}
              placeholder="2048"
              placeholderTextColor="#666666"
              keyboardType="number-pad"
            />
          </View>
        </View>

        <View style={styles.actions}>
          <TouchableOpacity style={styles.cancelBtn} onPress={onCancel}>
            <Text style={styles.cancelBtnText}>取消</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.saveBtn} onPress={handleSaveLlm}>
            <Text style={styles.saveBtnText}>保存</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    );
  }

  // TTS 配置表单
  return (
    <ScrollView contentContainerStyle={styles.formContent}>
      {/* 提供者选择 */}
      <View style={styles.field}>
        <Text style={styles.fieldLabel}>提供者</Text>
        <View style={styles.providerSelector}>
          {(['openai', 'azure', 'gpt-sovits'] as TtsProviderType[]).map((p) => (
            <TouchableOpacity
              key={p}
              style={[
                styles.providerOption,
                ttsProvider === p && styles.providerOptionActive,
              ]}
              onPress={() => handleTtsProviderChange(p)}
            >
              <Text
                style={[
                  styles.providerOptionText,
                  ttsProvider === p && styles.providerOptionTextActive,
                ]}
              >
                {p === 'openai'
                  ? 'OpenAI'
                  : p === 'azure'
                    ? 'Azure'
                    : 'GPT-SoVITS'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.field}>
        <Text style={styles.fieldLabel}>API Key</Text>
        <TextInput
          style={styles.textInput}
          value={ttsApiKey}
          onChangeText={setTtsApiKey}
          placeholder={
            ttsProvider === 'gpt-sovits' ? '可选 (留空则不验证)' : 'API Key'
          }
          placeholderTextColor="#666666"
          secureTextEntry
          autoCapitalize="none"
          autoCorrect={false}
        />
      </View>

      <View style={styles.field}>
        <Text style={styles.fieldLabel}>Base URL</Text>
        <TextInput
          style={styles.textInput}
          value={ttsBaseUrl}
          onChangeText={setTtsBaseUrl}
          placeholder="https://api.openai.com"
          placeholderTextColor="#666666"
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="url"
        />
      </View>

      <View style={styles.field}>
        <Text style={styles.fieldLabel}>语音名称</Text>
        <TextInput
          style={styles.textInput}
          value={ttsVoice}
          onChangeText={setTtsVoice}
          placeholder="alloy"
          placeholderTextColor="#666666"
          autoCapitalize="none"
          autoCorrect={false}
        />
      </View>

      <View style={styles.field}>
        <Text style={styles.fieldLabel}>语速</Text>
        <TextInput
          style={styles.textInput}
          value={ttsSpeed}
          onChangeText={setTtsSpeed}
          placeholder="1.0"
          placeholderTextColor="#666666"
          keyboardType="decimal-pad"
        />
      </View>

      {/* Azure 专用字段 */}
      {ttsProvider === 'azure' && (
        <View style={styles.field}>
          <Text style={styles.fieldLabel}>区域 (Region)</Text>
          <TextInput
            style={styles.textInput}
            value={ttsRegion}
            onChangeText={setTtsRegion}
            placeholder="eastus"
            placeholderTextColor="#666666"
            autoCapitalize="none"
            autoCorrect={false}
          />
        </View>
      )}

      {/* GPT-SoVITS 专用字段 */}
      {ttsProvider === 'gpt-sovits' && (
        <>
          <View style={styles.field}>
            <Text style={styles.fieldLabel}>参考音频路径</Text>
            <TextInput
              style={styles.textInput}
              value={ttsRefAudio}
              onChangeText={setTtsRefAudio}
              placeholder="可选"
              placeholderTextColor="#666666"
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>
          <View style={styles.field}>
            <Text style={styles.fieldLabel}>参考文本</Text>
            <TextInput
              style={styles.textInput}
              value={ttsRefText}
              onChangeText={setTtsRefText}
              placeholder="参考音频对应的文本"
              placeholderTextColor="#666666"
              multiline
              numberOfLines={2}
            />
          </View>
        </>
      )}

      <View style={styles.actions}>
        <TouchableOpacity style={styles.cancelBtn} onPress={onCancel}>
          <Text style={styles.cancelBtnText}>取消</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.saveBtn} onPress={handleSaveTts}>
          <Text style={styles.saveBtnText}>保存</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  formContent: {
    padding: 20,
  },
  field: {
    marginBottom: 20,
  },
  fieldLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#cccccc',
    marginBottom: 8,
  },
  textInput: {
    backgroundColor: '#1a1a2e',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: '#ffffff',
    fontSize: 15,
    borderWidth: 1,
    borderColor: '#2a2a4a',
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  providerSelector: {
    flexDirection: 'row',
    gap: 8,
  },
  providerOption: {
    flex: 1,
    backgroundColor: '#1a1a2e',
    borderRadius: 10,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#2a2a4a',
  },
  providerOptionActive: {
    backgroundColor: '#6C63FF22',
    borderColor: '#6C63FF',
  },
  providerOptionText: {
    color: '#888888',
    fontSize: 14,
    fontWeight: '500',
  },
  providerOptionTextActive: {
    color: '#6C63FF',
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 12,
  },
  cancelBtn: {
    flex: 1,
    backgroundColor: '#2a2a4a',
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
  },
  cancelBtnText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '500',
  },
  saveBtn: {
    flex: 1,
    backgroundColor: '#6C63FF',
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
  },
  saveBtnText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '600',
  },
});
