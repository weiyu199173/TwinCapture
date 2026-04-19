/**
 * 首页屏幕
 * 应用主入口，展示概览信息和快捷操作
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import { useAppStore, useCaptureSession } from '../stores/useAppStore';
import type { CaptureSession } from '../types';

/** 首页屏幕组件 */
export default function HomeScreen(): React.ReactElement {
  const { state } = useAppStore();
  const { sessions } = useCaptureSession();
  const [recentSessions, setRecentSessions] = useState<CaptureSession[]>([]);

  useEffect(() => {
    setRecentSessions(sessions.slice(0, 5));
  }, [sessions]);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* 顶部欢迎区域 */}
        <View style={styles.heroSection}>
          <Text style={styles.heroTitle}>TwinCapture</Text>
          <Text style={styles.heroSubtitle}>数字人数据采集与生成平台</Text>
        </View>

        {/* 快速操作卡片 */}
        <View style={styles.quickActions}>
          <TouchableOpacity style={[styles.actionCard, styles.captureCard]}>
            <Text style={styles.actionIcon}>C</Text>
            <Text style={styles.actionTitle}>开始采集</Text>
            <Text style={styles.actionDesc}>录制面部、语音和个性数据</Text>
          </TouchableOpacity>

          <TouchableOpacity style={[styles.actionCard, styles.avatarCard]}>
            <Text style={styles.actionIcon}>A</Text>
            <Text style={styles.actionTitle}>数字人预览</Text>
            <Text style={styles.actionDesc}>查看和配置你的数字分身</Text>
          </TouchableOpacity>

          <TouchableOpacity style={[styles.actionCard, styles.backupCard]}>
            <Text style={styles.actionIcon}>B</Text>
            <Text style={styles.actionTitle}>数据备份</Text>
            <Text style={styles.actionDesc}>备份到 GitHub 仓库</Text>
          </TouchableOpacity>
        </View>

        {/* 状态概览 */}
        <View style={styles.statsSection}>
          <Text style={styles.sectionTitle}>数据概览</Text>
          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>{sessions.length}</Text>
              <Text style={styles.statLabel}>采集会话</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>
                {sessions.filter((s) => s.status === 'completed').length}
              </Text>
              <Text style={styles.statLabel}>已完成</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>
                {state.avatarConfigs.length}
              </Text>
              <Text style={styles.statLabel}>数字人</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>
                {state.settings.llmConfigs.length > 0 ? 'OK' : '--'}
              </Text>
              <Text style={styles.statLabel}>LLM 状态</Text>
            </View>
          </View>
        </View>

        {/* 最近会话 */}
        <View style={styles.recentSection}>
          <Text style={styles.sectionTitle}>最近会话</Text>
          {recentSessions.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>暂无采集记录</Text>
              <Text style={styles.emptyHint}>点击"开始采集"创建你的第一个数字分身</Text>
            </View>
          ) : (
            recentSessions.map((session) => (
              <View key={session.id} style={styles.sessionCard}>
                <View style={styles.sessionHeader}>
                  <Text style={styles.sessionName}>{session.name}</Text>
                  <View
                    style={[
                      styles.statusBadge,
                      session.status === 'completed'
                        ? styles.statusCompleted
                        : session.status === 'recording'
                          ? styles.statusRecording
                          : styles.statusDefault,
                    ]}
                  >
                    <Text style={styles.statusText}>
                      {session.status === 'completed'
                        ? '已完成'
                        : session.status === 'recording'
                          ? '录制中'
                          : session.status === 'paused'
                            ? '已暂停'
                            : session.status}
                    </Text>
                  </View>
                </View>
                <View style={styles.sessionMeta}>
                  <Text style={styles.metaText}>
                    模式: {session.mode === 'standard' ? '标准' : session.mode === 'ultimate' ? '终极' : '快速'}
                  </Text>
                  <Text style={styles.metaText}>
                    {new Date(session.createdAt).toLocaleDateString('zh-CN')}
                  </Text>
                </View>
              </View>
            ))
          )}
        </View>

        {/* 配置状态 */}
        <View style={styles.configSection}>
          <Text style={styles.sectionTitle}>服务配置</Text>
          <View style={styles.configList}>
            <View style={styles.configItem}>
              <Text style={styles.configLabel}>LLM 服务</Text>
              <Text style={styles.configValue}>
                {state.activeLlmConfig
                  ? `${state.activeLlmConfig.provider.toUpperCase()} - ${state.activeLlmConfig.model}`
                  : '未配置'}
              </Text>
            </View>
            <View style={styles.configItem}>
              <Text style={styles.configLabel}>TTS 服务</Text>
              <Text style={styles.configValue}>
                {state.activeTtsConfig
                  ? `${state.activeTtsConfig.provider.toUpperCase()}`
                  : '未配置'}
              </Text>
            </View>
            <View style={styles.configItem}>
              <Text style={styles.configLabel}>GitHub 备份</Text>
              <Text style={styles.configValue}>
                {state.settings.githubConfig?.token ? '已配置' : '未配置'}
              </Text>
            </View>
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
    padding: 20,
    paddingBottom: 40,
  },
  heroSection: {
    alignItems: 'center',
    paddingVertical: 30,
  },
  heroTitle: {
    fontSize: 36,
    fontWeight: '800',
    color: '#6C63FF',
    letterSpacing: 2,
  },
  heroSubtitle: {
    fontSize: 16,
    color: '#888888',
    marginTop: 8,
  },
  quickActions: {
    gap: 12,
    marginBottom: 30,
  },
  actionCard: {
    borderRadius: 16,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  captureCard: {
    backgroundColor: '#1e1e3f',
    borderWidth: 1,
    borderColor: '#6C63FF33',
  },
  avatarCard: {
    backgroundColor: '#1e1e3f',
    borderWidth: 1,
    borderColor: '#00d2ff33',
  },
  backupCard: {
    backgroundColor: '#1e1e3f',
    borderWidth: 1,
    borderColor: '#ff6b6b33',
  },
  actionIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#6C63FF',
    color: '#ffffff',
    fontSize: 20,
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 48,
  },
  actionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ffffff',
    flex: 1,
  },
  actionDesc: {
    fontSize: 12,
    color: '#888888',
    flex: 2,
  },
  statsSection: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#ffffff',
    marginBottom: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  statCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: '#1a1a2e',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#2a2a4a',
  },
  statNumber: {
    fontSize: 28,
    fontWeight: '700',
    color: '#6C63FF',
  },
  statLabel: {
    fontSize: 12,
    color: '#888888',
    marginTop: 4,
  },
  recentSection: {
    marginBottom: 30,
  },
  emptyState: {
    backgroundColor: '#1a1a2e',
    borderRadius: 12,
    padding: 30,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#2a2a4a',
  },
  emptyText: {
    fontSize: 16,
    color: '#888888',
  },
  emptyHint: {
    fontSize: 13,
    color: '#666666',
    marginTop: 8,
    textAlign: 'center',
  },
  sessionCard: {
    backgroundColor: '#1a1a2e',
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#2a2a4a',
  },
  sessionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  sessionName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#ffffff',
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  statusCompleted: {
    backgroundColor: '#00d26a22',
  },
  statusRecording: {
    backgroundColor: '#ff475722',
  },
  statusDefault: {
    backgroundColor: '#88888822',
  },
  statusText: {
    fontSize: 11,
    fontWeight: '500',
  },
  sessionMeta: {
    flexDirection: 'row',
    gap: 16,
  },
  metaText: {
    fontSize: 12,
    color: '#888888',
  },
  configSection: {
    marginBottom: 20,
  },
  configList: {
    backgroundColor: '#1a1a2e',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#2a2a4a',
    overflow: 'hidden',
  },
  configItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#2a2a4a',
  },
  configLabel: {
    fontSize: 14,
    color: '#cccccc',
  },
  configValue: {
    fontSize: 14,
    color: '#6C63FF',
    fontWeight: '500',
  },
});
