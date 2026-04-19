/**
 * TTS API 抽象层
 * 支持 OpenAI TTS、Azure TTS、GPT-SoVITS
 */

import type {
  TtsConfig,
  TtsOptions,
  TtsResult,
  TtsProviderType,
  LipSyncCue,
} from '../../types';

// ============================================================
// TTS 服务接口
// ============================================================

/** TTS 服务抽象接口 */
export interface ITtsService {
  /** 合成语音 */
  synthesize(options: TtsOptions): Promise<TtsResult>;
  /** 测试连接 */
  testConnection(): Promise<boolean>;
  /** 获取提供者名称 */
  getProviderName(): string;
  /** 获取可用语音列表 */
  getAvailableVoices(): Promise<string[]>;
}

// ============================================================
// OpenAI TTS 实现
// ============================================================

/** OpenAI TTS 服务实现 */
export class OpenAITtsService implements ITtsService {
  private config: TtsConfig;

  constructor(config: TtsConfig) {
    this.config = config;
  }

  getProviderName(): string {
    return 'OpenAI TTS';
  }

  /**
   * 获取 OpenAI TTS 可用语音列表
   * @returns 语音名称列表
   */
  async getAvailableVoices(): Promise<string[]> {
    return ['alloy', 'echo', 'fable', 'onyx', 'nova', 'shimmer'];
  }

  /**
   * 使用 OpenAI TTS 合成语音
   * @param options TTS 选项
   * @returns TTS 合成结果
   */
  async synthesize(options: TtsOptions): Promise<TtsResult> {
    try {
      const response = await fetch(`${this.config.baseUrl}/v1/audio/speech`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.config.apiKey}`,
        },
        body: JSON.stringify({
          model: 'tts-1',
          input: options.text,
          voice: options.voice || this.config.voice || 'alloy',
          speed: options.speed ?? this.config.speed ?? 1.0,
          response_format: options.format || 'mp3',
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`OpenAI TTS error (${response.status}): ${errorText}`);
      }

      const arrayBuffer = await response.arrayBuffer();
      const base64Audio = this.arrayBufferToBase64(arrayBuffer);

      // 估算音频时长 (MP3 ~128kbps)
      const estimatedDuration = (arrayBuffer.byteLength * 8) / (128000);

      // 生成基础口型同步数据
      const lipSyncCues = options.includeLipSync
        ? this.generateBasicLipSync(options.text, estimatedDuration)
        : undefined;

      return {
        audioData: base64Audio,
        format: options.format || 'mp3',
        duration: estimatedDuration,
        lipSyncCues,
        fileSize: arrayBuffer.byteLength,
      };
    } catch (error) {
      if (error instanceof Error) {
        throw new Error(`OpenAI TTS failed: ${error.message}`);
      }
      throw new Error('OpenAI TTS failed: Unknown error');
    }
  }

  /**
   * 测试 OpenAI TTS 连接
   * @returns 是否连接成功
   */
  async testConnection(): Promise<boolean> {
    try {
      const response = await fetch(`${this.config.baseUrl}/v1/models`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${this.config.apiKey}`,
        },
      });
      return response.ok;
    } catch {
      return false;
    }
  }

  /** ArrayBuffer 转 Base64 */
  private arrayBufferToBase64(buffer: ArrayBuffer): string {
    const bytes = new Uint8Array(buffer);
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  }

  /** 根据文本生成基础口型同步数据 */
  private generateBasicLipSync(text: string, duration: number): LipSyncCue[] {
    const cues: LipSyncCue[] = [];
    const chars = text.replace(/\s/g, '').split('');
    const charDuration = duration / chars.length;

    const visemeMap: Record<string, string> = {
      a: 'viseme_aa',
      e: 'viseme_E',
      i: 'viseme_I',
      o: 'viseme_O',
      u: 'viseme_U',
      n: 'viseme_nn',
      m: 'viseme_mm',
      p: 'viseme_pp',
      b: 'viseme_pp',
      s: 'viseme_ss',
      t: 'viseme_th',
      d: 'viseme_th',
      k: 'viseme_kk',
      g: 'viseme_kk',
      r: 'viseme_RR',
      l: 'viseme_ll',
    };

    chars.forEach((char, index) => {
      const lowerChar = char.toLowerCase();
      const viseme = visemeMap[lowerChar] || 'viseme_nn';
      cues.push({
        time: index * charDuration,
        viseme,
        weight: 0.8,
        duration: charDuration,
      });
    });

    return cues;
  }
}

// ============================================================
// Azure TTS 实现
// ============================================================

/** Azure TTS 服务实现 */
export class AzureTtsService implements ITtsService {
  private config: TtsConfig;

  constructor(config: TtsConfig) {
    this.config = config;
  }

  getProviderName(): string {
    return 'Azure TTS';
  }

  /**
   * 获取 Azure TTS 可用语音列表
   * @returns 语音名称列表
   */
  async getAvailableVoices(): Promise<string[]> {
    try {
      const region = this.config.region || 'eastus';
      const response = await fetch(
        `https://${region}.tts.speech.microsoft.com/cognitiveservices/voices/list`,
        {
          method: 'GET',
          headers: {
            'Ocp-Apim-Subscription-Key': this.config.apiKey,
          },
        },
      );

      if (!response.ok) {
        return [];
      }

      const voices = await response.json();
      return voices.map((v: { ShortName: string }) => v.ShortName);
    } catch {
      return [
        'zh-CN-XiaoxiaoNeural',
        'zh-CN-YunxiNeural',
        'zh-CN-YunjianNeural',
        'en-US-JennyNeural',
        'en-US-GuyNeural',
        'ja-JP-NanamiNeural',
      ];
    }
  }

  /**
   * 使用 Azure TTS 合成语音
   * @param options TTS 选项
   * @returns TTS 合成结果
   */
  async synthesize(options: TtsOptions): Promise<TtsResult> {
    const region = this.config.region || 'eastus';
    const voice = options.voice || this.config.voice || 'zh-CN-XiaoxiaoNeural';
    const rate = options.speed ?? this.config.speed ?? 1.0;
    const rateString = rate >= 1 ? `+${Math.round((rate - 1) * 100)}%` : `${Math.round((rate - 1) * 100)}%`;

    const ssml = `
      <speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='zh-CN'>
        <voice name='${voice}'>
          <prosody rate='${rateString}' pitch='+0Hz'>
            ${this.escapeXml(options.text)}
          </prosody>
        </voice>
      </speak>
    `.trim();

    try {
      const response = await fetch(
        `https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/ssml+xml',
            'X-Microsoft-OutputFormat': 'audio-16khz-128kbitrate-mono-mp3',
            'Ocp-Apim-Subscription-Key': this.config.apiKey,
            'User-Agent': 'TwinCapture',
          },
          body: ssml,
        },
      );

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Azure TTS error (${response.status}): ${errorText}`);
      }

      const arrayBuffer = await response.arrayBuffer();
      const base64Audio = this.arrayBufferToBase64(arrayBuffer);
      const estimatedDuration = (arrayBuffer.byteLength * 8) / 128000;

      const lipSyncCues = options.includeLipSync
        ? this.generateBasicLipSync(options.text, estimatedDuration)
        : undefined;

      return {
        audioData: base64Audio,
        format: options.format || 'mp3',
        duration: estimatedDuration,
        lipSyncCues,
        fileSize: arrayBuffer.byteLength,
      };
    } catch (error) {
      if (error instanceof Error) {
        throw new Error(`Azure TTS failed: ${error.message}`);
      }
      throw new Error('Azure TTS failed: Unknown error');
    }
  }

  /**
   * 测试 Azure TTS 连接
   * @returns 是否连接成功
   */
  async testConnection(): Promise<boolean> {
    try {
      const voices = await this.getAvailableVoices();
      return voices.length > 0;
    } catch {
      return false;
    }
  }

  /** ArrayBuffer 转 Base64 */
  private arrayBufferToBase64(buffer: ArrayBuffer): string {
    const bytes = new Uint8Array(buffer);
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  }

  /** XML 特殊字符转义 */
  private escapeXml(text: string): string {
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
  }

  /** 根据文本生成基础口型同步数据 */
  private generateBasicLipSync(text: string, duration: number): LipSyncCue[] {
    const cues: LipSyncCue[] = [];
    const chars = text.replace(/\s/g, '').split('');
    const charDuration = duration / chars.length;

    const visemeMap: Record<string, string> = {
      a: 'viseme_aa', e: 'viseme_E', i: 'viseme_I', o: 'viseme_O',
      u: 'viseme_U', n: 'viseme_nn', m: 'viseme_mm', p: 'viseme_pp',
      b: 'viseme_pp', s: 'viseme_ss', t: 'viseme_th', d: 'viseme_th',
      k: 'viseme_kk', g: 'viseme_kk', r: 'viseme_RR', l: 'viseme_ll',
    };

    chars.forEach((char, index) => {
      const lowerChar = char.toLowerCase();
      const viseme = visemeMap[lowerChar] || 'viseme_nn';
      cues.push({
        time: index * charDuration,
        viseme,
        weight: 0.8,
        duration: charDuration,
      });
    });

    return cues;
  }
}

// ============================================================
// GPT-SoVITS 实现
// ============================================================

/** GPT-SoVITS TTS 服务实现 */
export class GptSovitsTtsService implements ITtsService {
  private config: TtsConfig;

  constructor(config: TtsConfig) {
    this.config = config;
  }

  getProviderName(): string {
    return 'GPT-SoVITS';
  }

  /**
   * 获取 GPT-SoVITS 可用语音列表
   * @returns 语音名称列表
   */
  async getAvailableVoices(): Promise<string[]> {
    try {
      const response = await fetch(`${this.config.baseUrl}/api/voices`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${this.config.apiKey}`,
        },
      });

      if (!response.ok) {
        return ['default'];
      }

      const data = await response.json();
      return data.voices || ['default'];
    } catch {
      return ['default'];
    }
  }

  /**
   * 使用 GPT-SoVITS 合成语音
   * @param options TTS 选项
   * @returns TTS 合成结果
   */
  async synthesize(options: TtsOptions): Promise<TtsResult> {
    try {
      const requestBody: Record<string, unknown> = {
        text: options.text,
        voice: options.voice || this.config.voice || 'default',
        speed: options.speed ?? this.config.speed ?? 1.0,
        reference_audio: this.config.referenceAudio || null,
        reference_text: this.config.referenceText || '',
        output_format: options.format || 'wav',
      };

      const response = await fetch(`${this.config.baseUrl}/api/tts`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(this.config.apiKey
            ? { Authorization: `Bearer ${this.config.apiKey}` }
            : {}),
        },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`GPT-SoVITS error (${response.status}): ${errorText}`);
      }

      const arrayBuffer = await response.arrayBuffer();
      const base64Audio = this.arrayBufferToBase64(arrayBuffer);

      // WAV 文件可以根据文件头计算时长
      const estimatedDuration = this.estimateWavDuration(arrayBuffer);

      const lipSyncCues = options.includeLipSync
        ? this.generateBasicLipSync(options.text, estimatedDuration)
        : undefined;

      return {
        audioData: base64Audio,
        format: options.format || 'wav',
        duration: estimatedDuration,
        lipSyncCues,
        fileSize: arrayBuffer.byteLength,
      };
    } catch (error) {
      if (error instanceof Error) {
        throw new Error(`GPT-SoVITS TTS failed: ${error.message}`);
      }
      throw new Error('GPT-SoVITS TTS failed: Unknown error');
    }
  }

  /**
   * 测试 GPT-SoVITS 连接
   * @returns 是否连接成功
   */
  async testConnection(): Promise<boolean> {
    try {
      const response = await fetch(`${this.config.baseUrl}/`, {
        method: 'GET',
      });
      return response.ok;
    } catch {
      return false;
    }
  }

  /** ArrayBuffer 转 Base64 */
  private arrayBufferToBase64(buffer: ArrayBuffer): string {
    const bytes = new Uint8Array(buffer);
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  }

  /** 根据 WAV 文件头估算时长 */
  private estimateWavDuration(buffer: ArrayBuffer): number {
    if (buffer.byteLength < 44) return 0;
    const view = new DataView(buffer);
    const sampleRate = view.getUint32(24, true);
    const bitsPerSample = view.getUint16(34, true);
    const channels = view.getUint16(22, true);
    const dataSize = view.getUint32(40, true);
    const bytesPerSample = (bitsPerSample * channels) / 8;
    return dataSize / (sampleRate * bytesPerSample);
  }

  /** 根据文本生成基础口型同步数据 */
  private generateBasicLipSync(text: string, duration: number): LipSyncCue[] {
    const cues: LipSyncCue[] = [];
    const chars = text.replace(/\s/g, '').split('');
    const charDuration = duration / chars.length;

    const visemeMap: Record<string, string> = {
      a: 'viseme_aa', e: 'viseme_E', i: 'viseme_I', o: 'viseme_O',
      u: 'viseme_U', n: 'viseme_nn', m: 'viseme_mm', p: 'viseme_pp',
      b: 'viseme_pp', s: 'viseme_ss', t: 'viseme_th', d: 'viseme_th',
      k: 'viseme_kk', g: 'viseme_kk', r: 'viseme_RR', l: 'viseme_ll',
    };

    chars.forEach((char, index) => {
      const lowerChar = char.toLowerCase();
      const viseme = visemeMap[lowerChar] || 'viseme_nn';
      cues.push({
        time: index * charDuration,
        viseme,
        weight: 0.8,
        duration: charDuration,
      });
    });

    return cues;
  }
}

// ============================================================
// TTS 工厂
// ============================================================

/** TTS 服务工厂 */
export class TTSFactory {
  /**
   * 根据提供者类型创建对应的 TTS 服务实例
   * @param config TTS 配置
   * @returns TTS 服务实例
   */
  static create(config: TtsConfig): ITtsService {
    switch (config.provider) {
      case 'openai':
        return new OpenAITtsService(config);
      case 'azure':
        return new AzureTtsService(config);
      case 'gpt-sovits':
        return new GptSovitsTtsService(config);
      default:
        throw new Error(`Unknown TTS provider: ${config.provider}`);
    }
  }

  /**
   * 根据提供者类型字符串创建 TTS 服务实例
   * @param provider 提供者类型
   * @param config TTS 配置
   * @returns TTS 服务实例
   */
  static createByProvider(
    provider: TtsProviderType,
    config: TtsConfig,
  ): ITtsService {
    const mergedConfig = { ...config, provider };
    return TTSFactory.create(mergedConfig);
  }
}
