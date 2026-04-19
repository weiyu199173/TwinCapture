/**
 * 数据屏幕
 * 展示和管理采集数据及解析结果
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Alert,
} from 'react-native';
import { useCaptureSession, useAppStore } from '../stores/useAppStore';
import { DatabaseService } from '../services/storage/database';
import type { CaptureSession, ParsedData } from '../types';

/** 数据屏幕组件 */
export default function DataScreen(): React.ReactElement {
  const { sessions, removeSession } = useCaptureSession();
  const { state, dispatch } = useAppStore();
  const [selectedSession, setSelectedSession] = useState<CaptureSession | null>(null);
  const [parsedData, setParsedData] = useState<ParsedData | null>(null);
  const [activeTab, setActiveTab] = useState<'sessions' | 'parsed'>('sessions');

  /** 选择会话并加载解析数据 */
  const handleSelectSession = async (session: CaptureSession) => {
    setSelectedSession(session);
    try {
      const db = DatabaseService.getInstance();
      const data = await db.getParsedData(session.id);
      setParsedData(data);
    } catch (error) {
      console.error('Failed to load parsed data:', error);
    }
  };

  /** 删除会话 */
  const handleDeleteSession = (sessionId: string) => {
    Alert.alert('确认删除', '确定要删除此会话及其所有数据吗？', [
      { text: '取消', style: 'cancel' },
      {
        text: '删除',
        style: 'destructive',
        onPress: () => removeSession(sessionId),
      },
    ]);
  };

  /** 导出数据 */
  const handleExportData = (session: CaptureSession) => {
    Alert.alert('导出数据', `导出 ${session.name} 的数据...`);
    // 在实际实现中，这里会调用文件系统服务导出 JSON
  };

  /** 返回列表 */
  const handleBack = () => {
    setSelectedSession(null);
    setParsedData(null);
  };

  // 会话详情视图
  if (selectedSession) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.detailHeader}>
          <TouchableOpacity onPress={handleBack} style={styles.backButton}>
            <Text style={styles.backText}>&lt; 返回</Text>
          </TouchableOpacity>
          <Text style={styles.detailTitle} numberOfLines={1}>
            {selectedSession.name}
          </Text>
          <TouchableOpacity
            onPress={() => handleExportData(selectedSession)}
            style={styles.exportButton}
          >
            <Text style={styles.exportText}>导出</Text>
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent}>
          {/* 会话信息 */}
          <View style={styles.infoCard}>
            <Text style={styles.infoTitle}>会话信息</Text>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>模式</Text>
              <Text style={styles.infoValue}>
                {selectedSession.mode === 'standard'
                  ? '标准'
                  : selectedSession.mode === 'ultimate'
                    ? '终极'
                    : '快速'}
              </Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>状态</Text>
              <Text
                style={[
                  styles.infoValue,
                  selectedSession.status === 'completed'
                    ? { color: '#00d26a' }
                    : selectedSession.status === 'failed'
                      ? { color: '#ff4757' }
                      : undefined,
                ]}
              >
                {selectedSession.status === 'completed'
                  ? '已完成'
                  : selectedSession.status === 'recording'
                    ? '录制中'
                    : selectedSession.status === 'paused'
                      ? '已暂停'
                      : selectedSession.status === 'failed'
                        ? '失败'
                        : selectedSession.status}
              </Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>创建时间</Text>
              <Text style={styles.infoValue}>
                {new Date(selectedSession.createdAt).toLocaleString('zh-CN')}
              </Text>
            </View>
            {selectedSession.completedAt && (
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>完成时间</Text>
                <Text style={styles.infoValue}>
                  {new Date(selectedSession.completedAt).toLocaleString('zh-CN')}
                </Text>
              </View>
            )}
          </View>

          {/* 解析数据 */}
          {parsedData ? (
            <View style={styles.parsedSection}>
              <Text style={styles.sectionTitle}>解析数据</Text>

              {/* 面部特征 */}
              {parsedData.faceLandmarks && (
                <View style={styles.dataCard}>
                  <Text style={styles.dataCardTitle}>面部特征</Text>
                  <View style={styles.dataRow}>
                    <Text style={styles.dataLabel}>关键点数量</Text>
                    <Text style={styles.dataValue}>
                      {parsedData.faceLandmarks.keypoints.length}
                    </Text>
                  </View>
                  <View style={styles.dataRow}>
                    <Text style={styles.dataLabel}>置信度</Text>
                    <Text style={styles.dataValue}>
                      {(parsedData.faceLandmarks.confidence * 100).toFixed(1)}%
                    </Text>
                  </View>
                  <View style={styles.dataRow}>
                    <Text style={styles.dataLabel}>俯仰角</Text>
                    <Text style={styles.dataValue}>
                      {parsedData.faceLandmarks.rotation.pitch.toFixed(1)}
                    </Text>
                  </View>
                  <View style={styles.dataRow}>
                    <Text style={styles.dataLabel}>偏航角</Text>
                    <Text style={styles.dataValue}>
                      {parsedData.faceLandmarks.rotation.yaw.toFixed(1)}
                    </Text>
                  </View>
                  <View style={styles.dataRow}>
                    <Text style={styles.dataLabel}>翻滚角</Text>
                    <Text style={styles.dataValue}>
                      {parsedData.faceLandmarks.rotation.roll.toFixed(1)}
                    </Text>
                  </View>
                </View>
              )}

              {/* 音频特征 */}
              {parsedData.audioFeatures && (
                <View style={styles.dataCard}>
                  <Text style={styles.dataCardTitle}>音频特征</Text>
                  <View style={styles.dataRow}>
                    <Text style={styles.dataLabel}>平均音高</Text>
                    <Text style={styles.dataValue}>
                      {parsedData.audioFeatures.averagePitch.toFixed(1)} Hz
                    </Text>
                  </View>
                  <View style={styles.dataRow}>
                    <Text style={styles.dataLabel}>音高范围</Text>
                    <Text style={styles.dataValue}>
                      {parsedData.audioFeatures.pitchRange.min.toFixed(0)} -{' '}
                      {parsedData.audioFeatures.pitchRange.max.toFixed(0)} Hz
                    </Text>
                  </View>
                  <View style={styles.dataRow}>
                    <Text style={styles.dataLabel}>语速</Text>
                    <Text style={styles.dataValue}>
                      {parsedData.audioFeatures.speakingRate.toFixed(1)} 音节/秒
                    </Text>
                  </View>
                  <View style={styles.dataRow}>
                    <Text style={styles.dataLabel}>持续时间</Text>
                    <Text style={styles.dataValue}>
                      {parsedData.audioFeatures.duration.toFixed(1)} 秒
                    </Text>
                  </View>
                </View>
              )}

              {/* 文本分析 */}
              {parsedData.textAnalysis && (
                <View style={styles.dataCard}>
                  <Text style={styles.dataCardTitle}>文本分析</Text>
                  <View style={styles.dataRow}>
                    <Text style={styles.dataLabel}>情感倾向</Text>
                    <Text style={styles.dataValue}>
                      {parsedData.textAnalysis.sentiment.label === 'positive'
                        ? '积极'
                        : parsedData.textAnalysis.sentiment.label === 'negative'
                          ? '消极'
                          : '中性'}{' '}
                      ({(parsedData.textAnalysis.sentiment.score * 100).toFixed(0)}%)
                    </Text>
                  </View>
                  <View style={styles.dataRow}>
                    <Text style={styles.dataLabel}>关键词</Text>
                    <Text style={styles.dataValue}>
                      {parsedData.textAnalysis.keywords.slice(0, 5).join(', ')}
                    </Text>
                  </View>
                  <View style={styles.dataRow}>
                    <Text style={styles.dataLabel}>正式程度</Text>
                    <Text style={styles.dataValue}>
                      {(parsedData.textAnalysis.languageStyle.formality * 100).toFixed(0)}%
                    </Text>
                  </View>
                </View>
              )}

              {/* 心理特征 */}
              {parsedData.psychology && (
                <View style={styles.dataCard}>
                  <Text style={styles.dataCardTitle}>心理特征</Text>
                  <View style={styles.dataRow}>
                    <Text style={styles.dataLabel}>开放性</Text>
                    <View style={styles.barContainer}>
                      <View
                        style={[
                          styles.barFill,
                          { width: `${parsedData.psychology.bigFive.openness * 100}%` },
                        ]}
                      />
                    </View>
                  </View>
                  <View style={styles.dataRow}>
                    <Text style={styles.dataLabel}>尽责性</Text>
                    <View style={styles.barContainer}>
                      <View
                        style={[
                          styles.barFill,
                          { width: `${parsedData.psychology.bigFive.conscientiousness * 100}%` },
                        ]}
                      />
                    </View>
                  </View>
                  <View style={styles.dataRow}>
                    <Text style={styles.dataLabel}>外向性</Text>
                    <View style={styles.barContainer}>
                      <View
                        style={[
                          styles.barFill,
                          { width: `${parsedData.psychology.bigFive.extraversion * 100}%` },
                        ]}
                      />
                    </View>
                  </View>
                  <View style={styles.dataRow}>
                    <Text style={styles.dataLabel}>宜人性</Text>
                    <View style={styles.barContainer}>
                      <View
                        style={[
                          styles.barFill,
                          { width: `${parsedData.psychology.bigFive.agreeableness * 100}%` },
                        ]}
                      />
                    </View>
                  </View>
                  <View style={styles.dataRow}>
                    <Text style={styles.dataLabel}>神经质</Text>
                    <View style={styles.barContainer}>
                      <View
                        style={[
                          styles.barFill,
                          { width: `${parsedData.psychology.bigFive.neuroticism * 100}%` },
                        ]}
                      />
                    </View>
                  </View>
                  {parsedData.psychology.mbtiType && (
                    <View style={styles.dataRow}>
                      <Text style={styles.dataLabel}>MBTI</Text>
                      <Text style={styles.dataValue}>
                        {parsedData.psychology.mbtiType}
                      </Text>
                    </View>
                  )}
                </View>
              )}
            </View>
          ) : (
            <View style={styles.noDataCard}>
              <Text style={styles.noDataText}>暂无解析数据</Text>
              <Text style={styles.noDataHint}>
                完成采集后，系统将自动解析数据
              </Text>
            </View>
          )}
        </ScrollView>
      </SafeAreaView>
    );
  }

  // 会话列表视图
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>数据管理</Text>
        <Text style={styles.subtitle}>共 {sessions.length} 个采集会话</Text>
      </View>

      {/* Tab 切换 */}
      <View style={styles.tabBar}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'sessions' && styles.tabActive]}
          onPress={() => setActiveTab('sessions')}
        >
          <Text style={[styles.tabText, activeTab === 'sessions' && styles.tabTextActive]}>
            会话列表
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'parsed' && styles.tabActive]}
          onPress={() => setActiveTab('parsed')}
        >
          <Text style={[styles.tabText, activeTab === 'parsed' && styles.tabTextActive]}>
            解析数据
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {sessions.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>D</Text>
            <Text style={styles.emptyText}>暂无数据</Text>
            <Text style={styles.emptyHint}>
              前往"采集"页面开始录制数据
            </Text>
          </View>
        ) : (
          sessions.map((session) => (
            <TouchableOpacity
              key={session.id}
              style={styles.sessionCard}
              onPress={() => handleSelectSession(session)}
            >
              <View style={styles.sessionHeader}>
                <Text style={styles.sessionName}>{session.name}</Text>
                <View
                  style={[
                    styles.statusBadge,
                    session.status === 'completed'
                      ? { backgroundColor: '#00d26a22' }
                      : session.status === 'recording'
                        ? { backgroundColor: '#ff475722' }
                        : { backgroundColor: '#88888822' },
                  ]}
                >
                  <Text style={styles.statusText}>
                    {session.status === 'completed'
                      ? '已完成'
                      : session.status === 'recording'
                        ? '录制中'
                        : session.status}
                  </Text>
                </View>
              </View>
              <View style={styles.sessionMeta}>
                <Text style={styles.metaText}>
                  {session.mode === 'standard' ? '标准' : session.mode === 'ultimate' ? '终极' : '快速'}模式
                </Text>
                <Text style={styles.metaText}>
                  {new Date(session.createdAt).toLocaleDateString('zh-CN')}
                </Text>
              </View>
              <View style={styles.sessionActions}>
                <TouchableOpacity
                  style={styles.sessionAction}
                  onPress={() => handleExportData(session)}
                >
                  <Text style={styles.sessionActionText}>导出</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.sessionAction}
                  onPress={() => handleDeleteSession(session.id)}
                >
                  <Text style={[styles.sessionActionText, { color: '#ff4757' }]}>
                    删除
                  </Text>
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          ))
        )}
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
  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 12,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#ffffff',
  },
  subtitle: {
    fontSize: 14,
    color: '#888888',
    marginTop: 4,
  },
  tabBar: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 16,
    gap: 8,
  },
  tab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#1a1a2e',
  },
  tabActive: {
    backgroundColor: '#6C63FF',
  },
  tabText: {
    color: '#888888',
    fontSize: 14,
    fontWeight: '500',
  },
  tabTextActive: {
    color: '#ffffff',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: 16,
    backgroundColor: '#2a2a4a',
    color: '#888888',
    fontSize: 24,
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 64,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 18,
    color: '#888888',
    fontWeight: '600',
  },
  emptyHint: {
    fontSize: 14,
    color: '#666666',
    marginTop: 8,
  },
  sessionCard: {
    backgroundColor: '#1a1a2e',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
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
    fontSize: 16,
    fontWeight: '600',
    color: '#ffffff',
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '500',
    color: '#ffffff',
  },
  sessionMeta: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 12,
  },
  metaText: {
    fontSize: 12,
    color: '#888888',
  },
  sessionActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 16,
  },
  sessionAction: {
    paddingVertical: 4,
  },
  sessionActionText: {
    fontSize: 13,
    color: '#6C63FF',
    fontWeight: '500',
  },
  detailHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#2a2a4a',
  },
  backButton: {
    padding: 8,
  },
  backText: {
    color: '#6C63FF',
    fontSize: 14,
    fontWeight: '500',
  },
  detailTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ffffff',
    flex: 1,
    textAlign: 'center',
  },
  exportButton: {
    padding: 8,
  },
  exportText: {
    color: '#00d26a',
    fontSize: 14,
    fontWeight: '500',
  },
  infoCard: {
    backgroundColor: '#1a1a2e',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#2a2a4a',
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#ffffff',
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#2a2a4a',
  },
  infoLabel: {
    fontSize: 14,
    color: '#888888',
  },
  infoValue: {
    fontSize: 14,
    color: '#ffffff',
    fontWeight: '500',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#ffffff',
    marginBottom: 12,
  },
  parsedSection: {
    marginTop: 8,
  },
  dataCard: {
    backgroundColor: '#1a1a2e',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#2a2a4a',
  },
  dataCardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#6C63FF',
    marginBottom: 12,
  },
  dataRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
  },
  dataLabel: {
    fontSize: 13,
    color: '#888888',
    flex: 1,
  },
  dataValue: {
    fontSize: 13,
    color: '#ffffff',
    fontWeight: '500',
    flex: 1,
    textAlign: 'right',
  },
  barContainer: {
    flex: 1,
    height: 6,
    backgroundColor: '#2a2a4a',
    borderRadius: 3,
    marginLeft: 12,
  },
  barFill: {
    height: '100%',
    backgroundColor: '#6C63FF',
    borderRadius: 3,
  },
  noDataCard: {
    backgroundColor: '#1a1a2e',
    borderRadius: 12,
    padding: 30,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#2a2a4a',
    marginTop: 16,
  },
  noDataText: {
    fontSize: 16,
    color: '#888888',
  },
  noDataHint: {
    fontSize: 13,
    color: '#666666',
    marginTop: 8,
  },
});
