/**
 * TwinCapture - 全局类型定义
 * 包含所有核心接口和类型
 */

// ============================================================
// 捕获相关类型
// ============================================================

/** 捕获模式 */
export type CaptureMode = 'standard' | 'ultimate' | 'quick';

/** 8个捕获阶段 */
export type CapturePhase =
  | 'neutral_expression'
  | 'facial_expressions'
  | 'head_movements'
  | 'eye_movements'
  | 'lip_movements'
  | 'body_pose'
  | 'speech_recording'
  | 'personality_capture';

/** 捕获阶段配置 */
export interface CapturePhaseConfig {
  /** 阶段标识 */
  phase: CapturePhase;
  /** 阶段显示名称 */
  name: string;
  /** 阶段描述 */
  description: string;
  /** 指导文本 */
  instructions: string;
  /** 预计持续时间（秒） */
  duration: number;
  /** 是否需要摄像头 */
  requiresCamera: boolean;
  /** 是否需要麦克风 */
  requiresMicrophone: boolean;
  /** 阶段序号 */
  order: number;
}

/** 捕获会话 */
export interface CaptureSession {
  /** 唯一标识 */
  id: string;
  /** 会话名称 */
  name: string;
  /** 捕获模式 */
  mode: CaptureMode;
  /** 当前阶段 */
  currentPhase: CapturePhase;
  /** 当前阶段进度 0-100 */
  phaseProgress: number;
  /** 会话状态 */
  status: 'idle' | 'recording' | 'paused' | 'completed' | 'failed';
  /** 创建时间 */
  createdAt: string;
  /** 更新时间 */
  updatedAt: string;
  /** 完成时间 */
  completedAt?: string;
  /** 视频文件路径 */
  videoPaths: Record<CapturePhase, string | null>;
  /** 音频文件路径 */
  audioPaths: Record<CapturePhase, string | null>;
  /** 错误信息 */
  error?: string;
}

// ============================================================
// 解析数据类型
// ============================================================

/** 面部特征点数据 */
export interface FaceLandmarks {
  /** 68个关键点坐标 */
  keypoints: Array<{ x: number; y: number; z: number }>;
  /** 面部边界框 */
  boundingBox: { x: number; y: number; width: number; height: number };
  /** 面部角度 */
  rotation: { pitch: number; yaw: number; roll: number };
  /** 置信度 */
  confidence: number;
}

/** 身体姿态数据 */
export interface BodyPose {
  /** 身体关键点 */
  keypoints: Array<{
    name: string;
    x: number;
    y: number;
    z: number;
    confidence: number;
  }>;
  /** 身体骨骼连接 */
  skeleton: Array<{ from: string; to: string }>;
}

/** 音频特征数据 */
export interface AudioFeatures {
  /** 基频 (F0) 序列 */
  f0: number[];
  /** 音高范围 */
  pitchRange: { min: number; max: number };
  /** 平均音高 */
  averagePitch: number;
  /** 语速 (音节/秒) */
  speakingRate: number;
  /** 音量序列 */
  energy: number[];
  /** 平均音量 */
  averageEnergy: number;
  /** 频谱特征 (MFCC) */
  mfcc: number[][];
  /** 音色特征 */
  timbre: number[];
  /** 采样率 */
  sampleRate: number;
  /** 持续时间（秒） */
  duration: number;
}

/** 文本分析数据 */
export interface TextAnalysis {
  /** 原始文本 */
  rawText: string;
  /** 分词结果 */
  tokens: string[];
  /** 情感分析 */
  sentiment: {
    /** 情感标签 */
    label: 'positive' | 'negative' | 'neutral';
    /** 情感分数 -1 到 1 */
    score: number;
  };
  /** 关键词 */
  keywords: string[];
  /** 语言风格 */
  languageStyle: {
    formality: number; // 0-1, 0=随意, 1=正式
    expressiveness: number; // 0-1
    verbosity: number; // 0-1
  };
  /** 常用表达 */
  frequentPhrases: string[];
  /** 句式特征 */
  sentencePatterns: string[];
}

/** 心理特征数据 */
export interface PsychologyProfile {
  /** 大五人格 */
  bigFive: {
    openness: number;
    conscientiousness: number;
    extraversion: number;
    agreeableness: number;
    neuroticism: number;
  };
  /** MBTI 类型 */
  mbtiType?: string;
  /** 沟通风格 */
  communicationStyle: {
    directness: number;
    warmth: number;
    assertiveness: number;
    empathy: number;
  };
  /** 兴趣标签 */
  interests: string[];
  /** 价值观关键词 */
  values: string[];
}

/** 学习特征数据 */
export interface LearningProfile {
  /** 回复模式 */
  responsePatterns: {
    /** 平均回复延迟（毫秒） */
    averageLatency: number;
    /** 回复长度分布 */
    lengthDistribution: { short: number; medium: number; long: number };
    /** 话题偏好 */
    topicPreferences: Record<string, number>;
  };
  /** 知识领域 */
  knowledgeDomains: string[];
  /** 对话习惯 */
  conversationHabits: {
    /** 是否常用问候语 */
    usesGreetings: boolean;
    /** 是否使用表情符号 */
    usesEmojis: boolean;
    /** 标点使用习惯 */
    punctuationStyle: string;
  };
}

/** 综合解析数据 */
export interface ParsedData {
  /** 关联的会话ID */
  sessionId: string;
  /** 面部特征 */
  faceLandmarks?: FaceLandmarks;
  /** 身体姿态 */
  bodyPose?: BodyPose;
  /** 音频特征 */
  audioFeatures?: AudioFeatures;
  /** 文本分析 */
  textAnalysis?: TextAnalysis;
  /** 心理特征 */
  psychology?: PsychologyProfile;
  /** 学习特征 */
  learning?: LearningProfile;
  /** 解析时间 */
  parsedAt: string;
  /** 解析状态 */
  status: 'pending' | 'processing' | 'completed' | 'failed';
  /** 错误信息 */
  error?: string;
}

// ============================================================
// 数字人/Avatar 相关类型
// ============================================================

/** VRM 模型配置 */
export interface VrmModelConfig {
  /** 模型文件路径 */
  modelPath: string;
  /** 模型名称 */
  name: string;
  /** 模型缩略图 */
  thumbnail?: string;
}

/** 表情配置 */
export interface ExpressionConfig {
  /** 表情名称 */
  name: string;
  /** 表情权重 0-1 */
  value: number;
}

/** Avatar 配置 */
export interface AvatarConfig {
  /** 唯一标识 */
  id: string;
  /** 名称 */
  name: string;
  /** VRM 模型配置 */
  vrmModel: VrmModelConfig;
  /** 人格提示词 */
  personalityPrompt: string;
  /** 系统提示词 */
  systemPrompt: string;
  /** TTS 提供者 */
  ttsProvider: TtsProviderType;
  /** LLM 提供者 */
  llmProvider: LlmProviderType;
  /** 默认表情 */
  defaultExpression: ExpressionConfig;
  /** 背景颜色 */
  backgroundColor: string;
  /** 创建时间 */
  createdAt: string;
  /** 更新时间 */
  updatedAt: string;
}

// ============================================================
// API 配置类型
// ============================================================

/** LLM 提供者类型 */
export type LlmProviderType = 'openai' | 'qwen' | 'generic';

/** TTS 提供者类型 */
export type TtsProviderType = 'openai' | 'azure' | 'gpt-sovits';

/** LLM 配置 */
export interface LlmConfig {
  /** 提供者 */
  provider: LlmProviderType;
  /** API 密钥 */
  apiKey: string;
  /** API 基础URL */
  baseUrl: string;
  /** 默认模型 */
  model: string;
  /** 温度参数 */
  temperature: number;
  /** 最大token数 */
  maxTokens: number;
  /** 是否启用流式输出 */
  streamEnabled: boolean;
}

/** TTS 配置 */
export interface TtsConfig {
  /** 提供者 */
  provider: TtsProviderType;
  /** API 密钥 */
  apiKey: string;
  /** API 基础URL */
  baseUrl: string;
  /** 语音名称 */
  voice: string;
  /** 语速 */
  speed: number;
  /** Azure 区域 (仅Azure) */
  region?: string;
  /** GPT-SoVITS 参考音频路径 */
  referenceAudio?: string;
  /** GPT-SoVITS 参考文本 */
  referenceText?: string;
}

/** GitHub 配置 */
export interface GitHubConfig {
  /** Personal Access Token */
  token: string;
  /** 仓库所有者 */
  owner: string;
  /** 仓库名称 */
  repo: string;
  /** 分支名称 */
  branch: string;
  /** 是否启用自动备份 */
  autoBackup: boolean;
  /** 自动备份间隔（小时） */
  autoBackupInterval: number;
}

// ============================================================
// LLM 消息类型
// ============================================================

/** LLM 消息角色 */
export type LlmMessageRole = 'system' | 'user' | 'assistant';

/** LLM 消息 */
export interface LlmMessage {
  /** 角色 */
  role: LlmMessageRole;
  /** 内容 */
  content: string;
  /** 可选名称 */
  name?: string;
}

/** LLM 聊天请求 */
export interface LlmChatRequest {
  /** 消息列表 */
  messages: LlmMessage[];
  /** 模型 (可选, 使用配置中的默认模型) */
  model?: string;
  /** 温度 (可选) */
  temperature?: number;
  /** 最大token数 (可选) */
  maxTokens?: number;
}

/** LLM 聊天响应 */
export interface LlmChatResponse {
  /** 助手消息内容 */
  content: string;
  /** 使用的模型 */
  model: string;
  /** token 使用量 */
  usage: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
  /** 响应时间（毫秒） */
  responseTime: number;
}

/** LLM 流式响应块 */
export interface LlmStreamChunk {
  /** 增量内容 */
  delta: string;
  /** 是否完成 */
  done: boolean;
}

// ============================================================
// TTS 相关类型
// ============================================================

/** TTS 合成选项 */
export interface TtsOptions {
  /** 输入文本 */
  text: string;
  /** 语音名称 (可选) */
  voice?: string;
  /** 语速 (可选) */
  speed?: number;
  /** 是否返回口型同步数据 */
  includeLipSync?: boolean;
  /** 输出格式 */
  format?: 'mp3' | 'wav' | 'ogg';
}

/** TTS 合成结果 */
export interface TtsResult {
  /** 音频数据 (Base64) */
  audioData: string;
  /** 音频格式 */
  format: string;
  /** 音频持续时间（秒） */
  duration: number;
  /** 口型同步提示 */
  lipSyncCues?: LipSyncCue[];
  /** 文件大小（字节） */
  fileSize: number;
}

/** 口型同步提示 */
export interface LipSyncCue {
  /** 时间戳（秒） */
  time: number;
  /** 口型值 (viseme) */
  viseme: string;
  /** 权重 0-1 */
  weight: number;
  /** 持续时间（秒） */
  duration: number;
}

// ============================================================
// 数据库记录类型
// ============================================================

/** 会话数据库记录 */
export interface SessionRecord {
  id: string;
  name: string;
  mode: CaptureMode;
  current_phase: CapturePhase;
  phase_progress: number;
  status: string;
  created_at: string;
  updated_at: string;
  completed_at?: string;
  error?: string;
}

/** 解析数据数据库记录 */
export interface ParsedDataRecord {
  id: string;
  session_id: string;
  data_type: string;
  data_json: string;
  parsed_at: string;
  status: string;
}

/** API 配置数据库记录 */
export interface ApiConfigRecord {
  id: string;
  config_type: 'llm' | 'tts';
  provider: string;
  config_json: string;
  is_default: boolean;
  created_at: string;
  updated_at: string;
}

/** Avatar 配置数据库记录 */
export interface AvatarConfigRecord {
  id: string;
  name: string;
  config_json: string;
  created_at: string;
  updated_at: string;
}

// ============================================================
// 应用全局设置
// ============================================================

/** 应用设置 */
export interface AppSettings {
  /** LLM 配置列表 */
  llmConfigs: LlmConfig[];
  /** TTS 配置列表 */
  ttsConfigs: TtsConfig[];
  /** 当前使用的 LLM 配置 ID */
  activeLlmConfigId?: string;
  /** 当前使用的 TTS 配置 ID */
  activeTtsConfigId?: string;
  /** GitHub 配置 */
  githubConfig?: GitHubConfig;
  /** 默认捕获模式 */
  defaultCaptureMode: CaptureMode;
  /** 视频质量 */
  videoQuality: 'low' | 'medium' | 'high';
  /** 存储加密密钥 */
  encryptionKey?: string;
  /** 主题 */
  theme: 'light' | 'dark' | 'system';
  /** 语言 */
  language: string;
}

// ============================================================
// 存储使用信息
// ============================================================

/** 存储使用情况 */
export interface StorageUsage {
  /** 总使用量（字节） */
  totalBytes: number;
  /** 视频文件大小 */
  videoBytes: number;
  /** 音频文件大小 */
  audioBytes: number;
  /** 模型文件大小 */
  modelBytes: number;
  /** 其他文件大小 */
  otherBytes: number;
}

// ============================================================
// GitHub 相关类型
// ============================================================

/** GitHub 仓库信息 */
export interface GitHubRepository {
  id: number;
  name: string;
  full_name: string;
  private: boolean;
  description?: string;
  html_url: string;
}

/** GitHub 文件上传结果 */
export interface GitHubUploadResult {
  /** 提交 SHA */
  commitSha: string;
  /** 文件路径 */
  path: string;
  /** 是否成功 */
  success: boolean;
  /** 错误信息 */
  error?: string;
}

// ============================================================
// 导航相关类型
// ============================================================

/** 底部标签页名称 */
export type TabName = 'Home' | 'Capture' | 'Data' | 'Avatar' | 'Settings';

/** 导航参数类型映射 */
export type NavigationParams = {
  Home: undefined;
  Capture: { sessionId?: string };
  Data: { sessionId?: string };
  Avatar: { avatarId?: string };
  Settings: undefined;
  GitHubBackup: undefined;
};

/** 根导航参数类型 */
export type RootStackParamList = {
  MainTabs: undefined;
  GitHubBackup: undefined;
};
