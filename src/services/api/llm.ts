/**
 * LLM API 抽象层
 * 支持 OpenAI、Qwen 及通用 OpenAI 兼容 API
 */

import type {
  LlmConfig,
  LlmChatRequest,
  LlmChatResponse,
  LlmStreamChunk,
  LlmProviderType,
} from '../../types';

// ============================================================
// LLM 服务接口
// ============================================================

/** LLM 服务抽象接口 */
export interface ILlmService {
  /** 发送聊天请求 */
  chat(request: LlmChatRequest): Promise<LlmChatResponse>;
  /** 流式聊天请求 */
  chatStream(
    request: LlmChatRequest,
    onChunk: (chunk: LlmStreamChunk) => void,
  ): Promise<void>;
  /** 测试连接 */
  testConnection(): Promise<boolean>;
  /** 获取提供者名称 */
  getProviderName(): string;
}

// ============================================================
// OpenAI 实现
// ============================================================

/** OpenAI LLM 服务实现 */
export class OpenAILlmService implements ILlmService {
  private config: LlmConfig;

  constructor(config: LlmConfig) {
    this.config = config;
  }

  getProviderName(): string {
    return 'OpenAI';
  }

  /**
   * 发送聊天请求到 OpenAI API
   * @param request 聊天请求参数
   * @returns 聊天响应
   */
  async chat(request: LlmChatRequest): Promise<LlmChatResponse> {
    const startTime = Date.now();

    try {
      const response = await fetch(`${this.config.baseUrl}/v1/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.config.apiKey}`,
        },
        body: JSON.stringify({
          model: request.model || this.config.model,
          messages: request.messages,
          temperature: request.temperature ?? this.config.temperature,
          max_tokens: request.maxTokens ?? this.config.maxTokens,
          stream: false,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`OpenAI API error (${response.status}): ${errorText}`);
      }

      const data = await response.json();
      const choice = data.choices?.[0];

      if (!choice?.message?.content) {
        throw new Error('Invalid response from OpenAI API');
      }

      return {
        content: choice.message.content,
        model: data.model || this.config.model,
        usage: {
          promptTokens: data.usage?.prompt_tokens || 0,
          completionTokens: data.usage?.completion_tokens || 0,
          totalTokens: data.usage?.total_tokens || 0,
        },
        responseTime: Date.now() - startTime,
      };
    } catch (error) {
      if (error instanceof Error) {
        throw new Error(`OpenAI chat failed: ${error.message}`);
      }
      throw new Error('OpenAI chat failed: Unknown error');
    }
  }

  /**
   * 流式聊天请求
   * @param request 聊天请求参数
   * @param onChunk 流式数据回调
   */
  async chatStream(
    request: LlmChatRequest,
    onChunk: (chunk: LlmStreamChunk) => void,
  ): Promise<void> {
    try {
      const response = await fetch(`${this.config.baseUrl}/v1/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.config.apiKey}`,
        },
        body: JSON.stringify({
          model: request.model || this.config.model,
          messages: request.messages,
          temperature: request.temperature ?? this.config.temperature,
          max_tokens: request.maxTokens ?? this.config.maxTokens,
          stream: true,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`OpenAI API error (${response.status}): ${errorText}`);
      }

      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error('Response body is not readable');
      }

      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed || trimmed === 'data: [DONE]') {
            if (trimmed === 'data: [DONE]') {
              onChunk({ delta: '', done: true });
            }
            continue;
          }

          if (trimmed.startsWith('data: ')) {
            try {
              const json = JSON.parse(trimmed.slice(6));
              const delta = json.choices?.[0]?.delta?.content || '';
              if (delta) {
                onChunk({ delta, done: false });
              }
            } catch {
              // 跳过无法解析的行
            }
          }
        }
      }

      onChunk({ delta: '', done: true });
    } catch (error) {
      if (error instanceof Error) {
        throw new Error(`OpenAI stream failed: ${error.message}`);
      }
      throw new Error('OpenAI stream failed: Unknown error');
    }
  }

  /**
   * 测试 OpenAI API 连接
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
}

// ============================================================
// Qwen 实现
// ============================================================

/** Qwen (通义千问) LLM 服务实现 */
export class QwenLlmService implements ILlmService {
  private config: LlmConfig;

  constructor(config: LlmConfig) {
    this.config = config;
  }

  getProviderName(): string {
    return 'Qwen';
  }

  /**
   * 发送聊天请求到 Qwen API
   * @param request 聊天请求参数
   * @returns 聊天响应
   */
  async chat(request: LlmChatRequest): Promise<LlmChatResponse> {
    const startTime = Date.now();

    try {
      const response = await fetch(
        `${this.config.baseUrl}/compatible-mode/v1/chat/completions`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${this.config.apiKey}`,
          },
          body: JSON.stringify({
            model: request.model || this.config.model,
            messages: request.messages,
            temperature: request.temperature ?? this.config.temperature,
            max_tokens: request.maxTokens ?? this.config.maxTokens,
            stream: false,
            parameters: {
              result_format: 'message',
            },
          }),
        },
      );

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Qwen API error (${response.status}): ${errorText}`);
      }

      const data = await response.json();
      const choice = data.choices?.[0];

      if (!choice?.message?.content) {
        throw new Error('Invalid response from Qwen API');
      }

      return {
        content: choice.message.content,
        model: data.model || this.config.model,
        usage: {
          promptTokens: data.usage?.prompt_tokens || 0,
          completionTokens: data.usage?.completion_tokens || 0,
          totalTokens: data.usage?.total_tokens || 0,
        },
        responseTime: Date.now() - startTime,
      };
    } catch (error) {
      if (error instanceof Error) {
        throw new Error(`Qwen chat failed: ${error.message}`);
      }
      throw new Error('Qwen chat failed: Unknown error');
    }
  }

  /**
   * 流式聊天请求
   * @param request 聊天请求参数
   * @param onChunk 流式数据回调
   */
  async chatStream(
    request: LlmChatRequest,
    onChunk: (chunk: LlmStreamChunk) => void,
  ): Promise<void> {
    try {
      const response = await fetch(
        `${this.config.baseUrl}/compatible-mode/v1/chat/completions`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${this.config.apiKey}`,
          },
          body: JSON.stringify({
            model: request.model || this.config.model,
            messages: request.messages,
            temperature: request.temperature ?? this.config.temperature,
            max_tokens: request.maxTokens ?? this.config.maxTokens,
            stream: true,
            parameters: {
              result_format: 'message',
              incremental_output: true,
            },
          }),
        },
      );

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Qwen API error (${response.status}): ${errorText}`);
      }

      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error('Response body is not readable');
      }

      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed || trimmed === 'data: [DONE]') {
            if (trimmed === 'data: [DONE]') {
              onChunk({ delta: '', done: true });
            }
            continue;
          }

          if (trimmed.startsWith('data: ')) {
            try {
              const json = JSON.parse(trimmed.slice(6));
              const delta = json.choices?.[0]?.message?.content || '';
              if (delta) {
                onChunk({ delta, done: false });
              }
            } catch {
              // 跳过无法解析的行
            }
          }
        }
      }

      onChunk({ delta: '', done: true });
    } catch (error) {
      if (error instanceof Error) {
        throw new Error(`Qwen stream failed: ${error.message}`);
      }
      throw new Error('Qwen stream failed: Unknown error');
    }
  }

  /**
   * 测试 Qwen API 连接
   * @returns 是否连接成功
   */
  async testConnection(): Promise<boolean> {
    try {
      const response = await fetch(
        `${this.config.baseUrl}/compatible-mode/v1/models`,
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${this.config.apiKey}`,
          },
        },
      );
      return response.ok;
    } catch {
      return false;
    }
  }
}

// ============================================================
// 通用 OpenAI 兼容实现
// ============================================================

/** 通用 OpenAI 兼容 LLM 服务实现 (适用于任何 OpenAI 兼容 API) */
export class GenericLlmService implements ILlmService {
  private config: LlmConfig;

  constructor(config: LlmConfig) {
    this.config = config;
  }

  getProviderName(): string {
    return 'Generic (OpenAI Compatible)';
  }

  /**
   * 发送聊天请求到通用 OpenAI 兼容 API
   * @param request 聊天请求参数
   * @returns 聊天响应
   */
  async chat(request: LlmChatRequest): Promise<LlmChatResponse> {
    const startTime = Date.now();

    try {
      const response = await fetch(`${this.config.baseUrl}/v1/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.config.apiKey}`,
        },
        body: JSON.stringify({
          model: request.model || this.config.model,
          messages: request.messages,
          temperature: request.temperature ?? this.config.temperature,
          max_tokens: request.maxTokens ?? this.config.maxTokens,
          stream: false,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Generic API error (${response.status}): ${errorText}`);
      }

      const data = await response.json();
      const choice = data.choices?.[0];

      if (!choice?.message?.content) {
        throw new Error('Invalid response from Generic API');
      }

      return {
        content: choice.message.content,
        model: data.model || this.config.model,
        usage: {
          promptTokens: data.usage?.prompt_tokens || 0,
          completionTokens: data.usage?.completion_tokens || 0,
          totalTokens: data.usage?.total_tokens || 0,
        },
        responseTime: Date.now() - startTime,
      };
    } catch (error) {
      if (error instanceof Error) {
        throw new Error(`Generic chat failed: ${error.message}`);
      }
      throw new Error('Generic chat failed: Unknown error');
    }
  }

  /**
   * 流式聊天请求
   * @param request 聊天请求参数
   * @param onChunk 流式数据回调
   */
  async chatStream(
    request: LlmChatRequest,
    onChunk: (chunk: LlmStreamChunk) => void,
  ): Promise<void> {
    try {
      const response = await fetch(`${this.config.baseUrl}/v1/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.config.apiKey}`,
        },
        body: JSON.stringify({
          model: request.model || this.config.model,
          messages: request.messages,
          temperature: request.temperature ?? this.config.temperature,
          max_tokens: request.maxTokens ?? this.config.maxTokens,
          stream: true,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Generic API error (${response.status}): ${errorText}`);
      }

      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error('Response body is not readable');
      }

      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed || trimmed === 'data: [DONE]') {
            if (trimmed === 'data: [DONE]') {
              onChunk({ delta: '', done: true });
            }
            continue;
          }

          if (trimmed.startsWith('data: ')) {
            try {
              const json = JSON.parse(trimmed.slice(6));
              const delta = json.choices?.[0]?.delta?.content || '';
              if (delta) {
                onChunk({ delta, done: false });
              }
            } catch {
              // 跳过无法解析的行
            }
          }
        }
      }

      onChunk({ delta: '', done: true });
    } catch (error) {
      if (error instanceof Error) {
        throw new Error(`Generic stream failed: ${error.message}`);
      }
      throw new Error('Generic stream failed: Unknown error');
    }
  }

  /**
   * 测试通用 API 连接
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
}

// ============================================================
// LLM 工厂
// ============================================================

/** LLM 服务工厂 */
export class LLMFactory {
  /**
   * 根据提供者类型创建对应的 LLM 服务实例
   * @param config LLM 配置
   * @returns LLM 服务实例
   */
  static create(config: LlmConfig): ILlmService {
    switch (config.provider) {
      case 'openai':
        return new OpenAILlmService(config);
      case 'qwen':
        return new QwenLlmService(config);
      case 'generic':
        return new GenericLlmService(config);
      default:
        throw new Error(`Unknown LLM provider: ${config.provider}`);
    }
  }

  /**
   * 根据提供者类型字符串创建 LLM 服务实例
   * @param provider 提供者类型
   * @param config LLM 配置
   * @returns LLM 服务实例
   */
  static createByProvider(
    provider: LlmProviderType,
    config: LlmConfig,
  ): ILlmService {
    const mergedConfig = { ...config, provider };
    return LLMFactory.create(mergedConfig);
  }
}
