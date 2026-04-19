/**
 * TwinCapture - 数字人数据采集与生成应用
 * 主入口组件
 */

import React, { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { AppProvider, useAppStore } from './src/stores/useAppStore';
import AppNavigator from './src/navigation/AppNavigator';
import { DatabaseService } from './src/services/storage/database';
import { FileSystemService } from './src/services/storage/fileSystem';

/** 应用初始化组件 */
function AppContent(): React.ReactElement {
  const { dispatch } = useAppStore();

  useEffect(() => {
    /** 初始化应用服务 */
    const initApp = async () => {
      try {
        // 初始化数据库
        const db = DatabaseService.getInstance();
        await db.init();

        // 初始化文件系统
        const fs = FileSystemService.getInstance();
        await fs.init();

        // 加载保存的配置
        const llmConfigs = await db.getApiConfigs('llm');
        const ttsConfigs = await db.getApiConfigs('tts');
        const avatarConfigs = await db.getAvatarConfigs();
        const sessions = await db.getAllSessions();

        // 恢复默认配置
        const defaultLlm = await db.getDefaultApiConfig('llm');
        const defaultTts = await db.getDefaultApiConfig('tts');

        // 更新全局状态
        dispatch({
          type: 'UPDATE_SETTINGS',
          payload: {
            llmConfigs: llmConfigs as any[],
            ttsConfigs: ttsConfigs as any[],
          },
        });

        if (defaultLlm) {
          dispatch({ type: 'SET_ACTIVE_LLM_CONFIG', payload: defaultLlm as any });
        }
        if (defaultTts) {
          dispatch({ type: 'SET_ACTIVE_TTS_CONFIG', payload: defaultTts as any });
        }

        dispatch({ type: 'SET_SESSIONS', payload: sessions });
        dispatch({ type: 'SET_AVATAR_CONFIGS', payload: avatarConfigs });
        dispatch({ type: 'SET_INITIALIZED', payload: true });

        console.log('[App] Initialization complete');
      } catch (error) {
        console.error('[App] Initialization failed:', error);
        dispatch({
          type: 'SET_ERROR',
          payload: '应用初始化失败，部分功能可能不可用',
        });
      }
    };

    initApp();
  }, [dispatch]);

  return <AppNavigator />;
}

/** 根组件 */
export default function App(): React.ReactElement {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <AppProvider>
          <AppContent />
        </AppProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
