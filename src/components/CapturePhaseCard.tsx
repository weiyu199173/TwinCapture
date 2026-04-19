/**
 * 捕获阶段卡片组件
 * 在采集流程中展示各阶段的进度状态
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import type { CapturePhaseConfig } from '../types';

/** CapturePhaseCard 组件属性 */
interface CapturePhaseCardProps {
  /** 阶段配置 */
  config: CapturePhaseConfig;
  /** 是否为当前活跃阶段 */
  isActive: boolean;
  /** 是否已完成 */
  isCompleted: boolean;
  /** 阶段序号 */
  index: number;
}

/** 捕获阶段卡片组件 */
export default function CapturePhaseCard({
  config,
  isActive,
  isCompleted,
  index,
}: CapturePhaseCardProps): React.ReactElement {
  return (
    <View
      style={[
        styles.container,
        isActive && styles.containerActive,
        isCompleted && styles.containerCompleted,
      ]}
    >
      {/* 阶段序号 */}
      <View
        style={[
          styles.indexBadge,
          isActive && styles.indexBadgeActive,
          isCompleted && styles.indexBadgeCompleted,
        ]}
      >
        {isCompleted ? (
          <Text style={styles.checkMark}>V</Text>
        ) : (
          <Text
            style={[
              styles.indexText,
              isActive && styles.indexTextActive,
            ]}
          >
            {index + 1}
          </Text>
        )}
      </View>

      {/* 阶段信息 */}
      <View style={styles.info}>
        <Text
          style={[
            styles.name,
            isActive && styles.nameActive,
            isCompleted && styles.nameCompleted,
          ]}
        >
          {config.name}
        </Text>
        <Text style={styles.duration}>{config.duration}s</Text>
      </View>

      {/* 状态指示器 */}
      {isActive && (
        <View style={styles.activeIndicator}>
          <View style={styles.activeDot} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1a1a2e',
    borderRadius: 12,
    padding: 12,
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#2a2a4a',
    minWidth: 120,
  },
  containerActive: {
    backgroundColor: '#6C63FF22',
    borderColor: '#6C63FF',
  },
  containerCompleted: {
    backgroundColor: '#00d26a11',
    borderColor: '#00d26a44',
  },
  indexBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#2a2a4a',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  indexBadgeActive: {
    backgroundColor: '#6C63FF',
  },
  indexBadgeCompleted: {
    backgroundColor: '#00d26a',
  },
  indexText: {
    color: '#888888',
    fontSize: 13,
    fontWeight: '700',
  },
  indexTextActive: {
    color: '#ffffff',
  },
  checkMark: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '700',
  },
  info: {
    flex: 1,
  },
  name: {
    fontSize: 13,
    fontWeight: '600',
    color: '#888888',
  },
  nameActive: {
    color: '#6C63FF',
  },
  nameCompleted: {
    color: '#00d26a',
  },
  duration: {
    fontSize: 11,
    color: '#666666',
    marginTop: 2,
  },
  activeIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#6C63FF33',
    justifyContent: 'center',
    alignItems: 'center',
  },
  activeDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#6C63FF',
  },
});
