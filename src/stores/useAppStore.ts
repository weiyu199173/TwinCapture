/**
 * 全局状态管理
 * 使用 React Context + useReducer 实现轻量级状态管理
 */

import React, { createContext, useContext, useReducer, type ReactNode } from 'react';
import type {
  CaptureSession,
  AppSettings,
  LlmConfig,
  TtsConfig,
  AvatarConfig,
  GitHubConfig,
  CaptureMode,
  ParsedData,
} from '../types';

// ============================================================
// 状态类型
// ============================================================

/** 应用全局状态 */
export interface AppState {
  /** 是否已初始化 */
  initialized: boolean;
  /** 当前捕获会话 */
  currentSession: CaptureSession | null;
  /** 所有捕获会话列表 */
  sessions: CaptureSession[];
  /** 应用设置 */
  settings: AppSettings;
  /** 当前活跃的 LLM 配置 */
  activeLlmConfig: LlmConfig | null;
  /** 当前活跃的 TTS 配置 */
  activeTtsConfig: TtsConfig | null;
  /** 当前 Avatar 配置 */
  activeAvatarConfig: AvatarConfig | null;
  /** 所有 Avatar 配置列表 */
  avatarConfigs: AvatarConfig[];
  /** 当前会话的解析数据 */
  currentParsedData: ParsedData | null;
  /** 是否正在加载 */
  loading: boolean;
  /** 错误信息 */
  error: string | null;
  /** LLM 聊天消息历史 */
  chatMessages: Array<{ role: 'user' | 'assistant'; content: string }>;
  /** 是否正在生成回复 */
  isGenerating: boolean;
}

// ============================================================
// Action 类型
// ============================================================

type AppAction =
  | { type: 'SET_INITIALIZED'; payload: boolean }
  | { type: 'SET_CURRENT_SESSION'; payload: CaptureSession | null }
  | { type: 'UPDATE_CURRENT_SESSION'; payload: Partial<CaptureSession> }
  | { type: 'SET_SESSIONS'; payload: CaptureSession[] }
  | { type: 'ADD_SESSION'; payload: CaptureSession }
  | { type: 'REMOVE_SESSION'; payload: string }
  | { type: 'UPDATE_SETTINGS'; payload: Partial<AppSettings> }
  | { type: 'SET_ACTIVE_LLM_CONFIG'; payload: LlmConfig | null }
  | { type: 'SET_ACTIVE_TTS_CONFIG'; payload: TtsConfig | null }
  | { type: 'SET_ACTIVE_AVATAR_CONFIG'; payload: AvatarConfig | null }
  | { type: 'SET_AVATAR_CONFIGS'; payload: AvatarConfig[] }
  | { type: 'ADD_AVATAR_CONFIG'; payload: AvatarConfig }
  | { type: 'REMOVE_AVATAR_CONFIG'; payload: string }
  | { type: 'SET_CURRENT_PARSED_DATA'; payload: ParsedData | null }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'ADD_CHAT_MESSAGE'; payload: { role: 'user' | 'assistant'; content: string } }
  | { type: 'CLEAR_CHAT_MESSAGES' }
  | { type: 'SET_GENERATING'; payload: boolean }
  | { type: 'SET_GITHUB_CONFIG'; payload: GitHubConfig | null }
  | { type: 'SET_DEFAULT_CAPTURE_MODE'; payload: CaptureMode };

// ============================================================
// 初始状态
// ============================================================

const initialState: AppState = {
  initialized: false,
  currentSession: null,
  sessions: [],
  settings: {
    llmConfigs: [],
    ttsConfigs: [],
    defaultCaptureMode: 'standard',
    videoQuality: 'high',
    theme: 'dark',
    language: 'zh-CN',
  },
  activeLlmConfig: null,
  activeTtsConfig: null,
  activeAvatarConfig: null,
  avatarConfigs: [],
  currentParsedData: null,
  loading: false,
  error: null,
  chatMessages: [],
  isGenerating: false,
};

// ============================================================
// Reducer
// ============================================================

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_INITIALIZED':
      return { ...state, initialized: action.payload };

    case 'SET_CURRENT_SESSION':
      return { ...state, currentSession: action.payload };

    case 'UPDATE_CURRENT_SESSION':
      if (!state.currentSession) return state;
      return {
        ...state,
        currentSession: { ...state.currentSession, ...action.payload },
      };

    case 'SET_SESSIONS':
      return { ...state, sessions: action.payload };

    case 'ADD_SESSION':
      return {
        ...state,
        sessions: [action.payload, ...state.sessions],
      };

    case 'REMOVE_SESSION':
      return {
        ...state,
        sessions: state.sessions.filter((s) => s.id !== action.payload),
        currentSession:
          state.currentSession?.id === action.payload
            ? null
            : state.currentSession,
      };

    case 'UPDATE_SETTINGS':
      return {
        ...state,
        settings: { ...state.settings, ...action.payload },
      };

    case 'SET_ACTIVE_LLM_CONFIG':
      return { ...state, activeLlmConfig: action.payload };

    case 'SET_ACTIVE_TTS_CONFIG':
      return { ...state, activeTtsConfig: action.payload };

    case 'SET_ACTIVE_AVATAR_CONFIG':
      return { ...state, activeAvatarConfig: action.payload };

    case 'SET_AVATAR_CONFIGS':
      return { ...state, avatarConfigs: action.payload };

    case 'ADD_AVATAR_CONFIG':
      return {
        ...state,
        avatarConfigs: [action.payload, ...state.avatarConfigs],
      };

    case 'REMOVE_AVATAR_CONFIG':
      return {
        ...state,
        avatarConfigs: state.avatarConfigs.filter((c) => c.id !== action.payload),
        activeAvatarConfig:
          state.activeAvatarConfig?.id === action.payload
            ? null
            : state.activeAvatarConfig,
      };

    case 'SET_CURRENT_PARSED_DATA':
      return { ...state, currentParsedData: action.payload };

    case 'SET_LOADING':
      return { ...state, loading: action.payload };

    case 'SET_ERROR':
      return { ...state, error: action.payload };

    case 'ADD_CHAT_MESSAGE':
      return {
        ...state,
        chatMessages: [...state.chatMessages, action.payload],
      };

    case 'CLEAR_CHAT_MESSAGES':
      return { ...state, chatMessages: [] };

    case 'SET_GENERATING':
      return { ...state, isGenerating: action.payload };

    case 'SET_GITHUB_CONFIG':
      return {
        ...state,
        settings: {
          ...state.settings,
          githubConfig: action.payload || undefined,
        },
      };

    case 'SET_DEFAULT_CAPTURE_MODE':
      return {
        ...state,
        settings: {
          ...state.settings,
          defaultCaptureMode: action.payload,
        },
      };

    default:
      return state;
  }
}

// ============================================================
// Context
// ============================================================

/** 应用状态 Context */
const AppContext = createContext<{
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
} | null>(null);

// ============================================================
// Provider
// ============================================================

/** 应用状态 Provider 组件 */
export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
}

// ============================================================
// Hook
// ============================================================

/**
 * 使用应用全局状态的 Hook
 * @returns 状态和 dispatch 函数
 */
export function useAppStore(): {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
} {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppStore must be used within an AppProvider');
  }
  return context;
}

/**
 * 使用应用设置的 Hook (便捷方法)
 * @returns 设置和更新方法
 */
export function useAppSettings() {
  const { state, dispatch } = useAppStore();

  return {
    settings: state.settings,
    updateSettings: (updates: Partial<AppSettings>) =>
      dispatch({ type: 'UPDATE_SETTINGS', payload: updates }),
    setDefaultCaptureMode: (mode: CaptureMode) =>
      dispatch({ type: 'SET_DEFAULT_CAPTURE_MODE', payload: mode }),
    setGithubConfig: (config: GitHubConfig | null) =>
      dispatch({ type: 'SET_GITHUB_CONFIG', payload: config }),
  };
}

/**
 * 使用捕获会话的 Hook (便捷方法)
 * @returns 会话状态和操作方法
 */
export function useCaptureSession() {
  const { state, dispatch } = useAppStore();

  return {
    currentSession: state.currentSession,
    sessions: state.sessions,
    setCurrentSession: (session: CaptureSession | null) =>
      dispatch({ type: 'SET_CURRENT_SESSION', payload: session }),
    updateCurrentSession: (updates: Partial<CaptureSession>) =>
      dispatch({ type: 'UPDATE_CURRENT_SESSION', payload: updates }),
    setSessions: (sessions: CaptureSession[]) =>
      dispatch({ type: 'SET_SESSIONS', payload: sessions }),
    addSession: (session: CaptureSession) =>
      dispatch({ type: 'ADD_SESSION', payload: session }),
    removeSession: (id: string) =>
      dispatch({ type: 'REMOVE_SESSION', payload: id }),
  };
}

/**
 * 使用聊天功能的 Hook (便捷方法)
 * @returns 聊天状态和操作方法
 */
export function useChat() {
  const { state, dispatch } = useAppStore();

  return {
    messages: state.chatMessages,
    isGenerating: state.isGenerating,
    addMessage: (role: 'user' | 'assistant', content: string) =>
      dispatch({ type: 'ADD_CHAT_MESSAGE', payload: { role, content } }),
    clearMessages: () =>
      dispatch({ type: 'CLEAR_CHAT_MESSAGES' }),
    setGenerating: (generating: boolean) =>
      dispatch({ type: 'SET_GENERATING', payload: generating }),
  };
}
