/**
 * Avatar 3D 预览组件
 * 展示数字人的 3D 渲染视图 (占位实现)
 */

import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import type { AvatarConfig } from '../types';

/** AvatarView 组件属性 */
interface AvatarViewProps {
  /** 引擎状态 */
  state: string;
  /** 当前表情 */
  expression: string;
  /** 是否正在说话 */
  isSpeaking: boolean;
  /** Avatar 配置 */
  config?: AvatarConfig;
}

/** Avatar 3D 预览组件 */
export default function AvatarView({
  state: engineState,
  expression,
  isSpeaking,
  config,
}: AvatarViewProps): React.ReactElement {
  /** 获取状态文本 */
  const getStateText = (): string => {
    switch (engineState) {
      case 'uninitialized':
        return '未初始化';
      case 'loading':
        return '加载中...';
      case 'ready':
        return '就绪';
      case 'rendering':
        return '渲染中';
      case 'error':
        return '加载失败';
      default:
        return '未知';
    }
  };

  /** 获取表情中文名 */
  const getExpressionText = (): string => {
    const map: Record<string, string> = {
      neutral: '自然',
      happy: '开心',
      angry: '生气',
      sad: '悲伤',
      surprised: '惊讶',
      relaxed: '放松',
      aa: '啊',
      ih: '伊',
      ou: '乌',
      ee: '诶',
      oh: '哦',
    };
    return map[expression] || expression;
  };

  return (
    <View style={styles.container}>
      {/* 3D 渲染区域 (占位) */}
      <View style={styles.renderArea}>
        {engineState === 'loading' ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator color="#6C63FF" size="large" />
            <Text style={styles.loadingText}>正在加载 3D 模型...</Text>
          </View>
        ) : engineState === 'error' ? (
          <View style={styles.errorContainer}>
            <Text style={styles.errorIcon}>!</Text>
            <Text style={styles.errorText}>模型加载失败</Text>
            <Text style={styles.errorHint}>
              请在设置中配置 VRM 模型路径
            </Text>
          </View>
        ) : engineState === 'ready' || engineState === 'rendering' ? (
          <View style={styles.avatarContainer}>
            {/* 占位：在实际项目中，这里使用 @react-three/fiber 的 Canvas 组件 */}
            <View style={styles.avatarPlaceholder}>
              <Text style={styles.avatarEmoji}>
                {expression === 'happy'
                  ? ':)'
                  : expression === 'angry'
                    ? '>:('
                    : expression === 'sad'
                      ? ':('
                      : expression === 'surprised'
                        ? ':O'
                        : ':)'}
              </Text>
            </View>

            {/* 说话指示器 */}
            {isSpeaking && (
              <View style={styles.speakingIndicator}>
                <View style={styles.speakingWave}>
                  {[1, 2, 3, 4, 5].map((i) => (
                    <View
                      key={i}
                      style={[
                        styles.waveBar,
                        {
                          height: 8 + Math.random() * 16,
                        },
                      ]}
                    />
                  ))}
                </View>
                <Text style={styles.speakingText}>说话中</Text>
              </View>
            )}
          </View>
        ) : (
          <View style={styles.uninitializedContainer}>
            <Text style={styles.uninitText}>3D Avatar</Text>
            <Text style={styles.uninitHint}>
              配置模型后即可预览数字人
            </Text>
          </View>
        )}
      </View>

      {/* 状态栏 */}
      <View style={styles.statusBar}>
        <View style={styles.statusItem}>
          <View
            style={[
              styles.statusDot,
              engineState === 'ready' || engineState === 'rendering'
                ? styles.statusDotActive
                : engineState === 'error'
                  ? styles.statusDotError
                  : undefined,
            ]}
          />
          <Text style={styles.statusText}>{getStateText()}</Text>
        </View>
        <View style={styles.statusItem}>
          <Text style={styles.statusLabel}>表情:</Text>
          <Text style={styles.statusValue}>{getExpressionText()}</Text>
        </View>
        {config && (
          <View style={styles.statusItem}>
            <Text style={styles.statusLabel}>模型:</Text>
            <Text style={styles.statusValue} numberOfLines={1}>
              {config.name}
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#1a1a2e',
    borderBottomWidth: 1,
    borderBottomColor: '#2a2a4a',
  },
  renderArea: {
    height: 280,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#12122a',
  },
  loadingContainer: {
    alignItems: 'center',
    gap: 12,
  },
  loadingText: {
    color: '#888888',
    fontSize: 14,
  },
  errorContainer: {
    alignItems: 'center',
    gap: 8,
  },
  errorIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#ff475733',
    color: '#ff4757',
    fontSize: 24,
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 48,
  },
  errorText: {
    color: '#ff4757',
    fontSize: 16,
    fontWeight: '600',
  },
  errorHint: {
    color: '#888888',
    fontSize: 13,
    marginTop: 4,
  },
  avatarContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  avatarPlaceholder: {
    width: 160,
    height: 200,
    borderRadius: 20,
    backgroundColor: '#2a2a4a',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#3a3a5a',
  },
  avatarEmoji: {
    fontSize: 64,
  },
  speakingIndicator: {
    position: 'absolute',
    bottom: -10,
    alignItems: 'center',
  },
  speakingWave: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    height: 24,
  },
  waveBar: {
    width: 3,
    backgroundColor: '#6C63FF',
    borderRadius: 2,
  },
  speakingText: {
    color: '#6C63FF',
    fontSize: 11,
    marginTop: 4,
    fontWeight: '500',
  },
  uninitializedContainer: {
    alignItems: 'center',
    gap: 8,
  },
  uninitText: {
    color: '#666666',
    fontSize: 20,
    fontWeight: '700',
  },
  uninitHint: {
    color: '#555555',
    fontSize: 13,
  },
  statusBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 16,
  },
  statusItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#888888',
  },
  statusDotActive: {
    backgroundColor: '#00d26a',
  },
  statusDotError: {
    backgroundColor: '#ff4757',
  },
  statusText: {
    color: '#888888',
    fontSize: 12,
  },
  statusLabel: {
    color: '#666666',
    fontSize: 12,
  },
  statusValue: {
    color: '#cccccc',
    fontSize: 12,
    fontWeight: '500',
  },
});
