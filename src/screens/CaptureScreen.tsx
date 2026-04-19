/**
 * 采集屏幕
 * 管理视频捕获的 8 个阶段流程
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  Modal,
  Alert,
} from 'react-native';
import { CaptureManager } from '../services/capture/captureManager';
import { useCaptureSession } from '../stores/useAppStore';
import CapturePhaseCard from '../components/CapturePhaseCard';
import type { CaptureMode, CapturePhase, CapturePhaseConfig } from '../types';

/** 采集屏幕组件 */
export default function CaptureScreen(): React.ReactElement {
  const { addSession, updateCurrentSession, currentSession } = useCaptureSession();
  const managerRef = useRef(new CaptureManager());
  const [mode, setMode] = useState<CaptureMode | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [currentPhase, setCurrentPhase] = useState<CapturePhase | null>(null);
  const [phaseProgress, setPhaseProgress] = useState(0);
  const [totalProgress, setTotalProgress] = useState(0);
  const [remainingTime, setRemainingTime] = useState(0);
  const [phaseConfigs, setPhaseConfigs] = useState<CapturePhaseConfig[]>([]);
  const [showModeSelector, setShowModeSelector] = useState(true);
  const [showPhaseGuide, setShowPhaseGuide] = useState(false);
  const [currentPhaseConfig, setCurrentPhaseConfig] = useState<CapturePhaseConfig | null>(null);

  const manager = managerRef.current;

  // 设置回调
  useEffect(() => {
    manager.setOnProgressUpdate((progress) => {
      setTotalProgress(progress);
    });

    manager.setOnPhaseComplete((phase) => {
      console.log(`Phase completed: ${phase}`);
    });

    manager.setOnSessionComplete((session) => {
      addSession(session);
      setIsRecording(false);
      setMode(null);
      setShowModeSelector(true);
      Alert.alert('采集完成', '所有阶段已完成！数据已保存。');
    });

    return () => {
      manager.cancelSession();
    };
  }, [manager, addSession]);

  // 更新进度
  useEffect(() => {
    const interval = setInterval(() => {
      const session = manager.getCurrentSession();
      if (session) {
        setPhaseProgress(session.phaseProgress);
        setTotalProgress(manager.getProgress());
        setRemainingTime(manager.getEstimatedRemainingTime());
        setCurrentPhase(session.currentPhase);
        setCurrentPhaseConfig(manager.getCurrentPhaseConfig());
      }
    }, 200);

    return () => clearInterval(interval);
  }, [manager]);

  /** 选择采集模式并开始 */
  const startCapture = useCallback(
    (selectedMode: CaptureMode) => {
      setMode(selectedMode);
      setShowModeSelector(false);
      const enabledPhases = CaptureManager.getEnabledPhases(selectedMode);
      setPhaseConfigs(enabledPhases);

      const session = manager.startSession(selectedMode);
      addSession(session);
      setIsRecording(true);
      setCurrentPhase(session.currentPhase);
      setCurrentPhaseConfig(manager.getCurrentPhaseConfig());
      setRemainingTime(manager.getEstimatedRemainingTime());
    },
    [manager, addSession],
  );

  /** 手动跳到下一阶段 */
  const handleNextPhase = useCallback(() => {
    manager.nextPhase();
  }, [manager]);

  /** 暂停/恢复 */
  const togglePause = useCallback(() => {
    if (manager.getCurrentSession()?.status === 'recording') {
      manager.pauseSession();
      setIsRecording(false);
    } else {
      manager.resumeSession();
      setIsRecording(true);
    }
  }, [manager]);

  /** 完成采集 */
  const handleComplete = useCallback(() => {
    Alert.alert('确认完成', '确定要完成当前采集吗？未完成的阶段将被跳过。', [
      { text: '取消', style: 'cancel' },
      {
        text: '完成',
        style: 'destructive',
        onPress: () => {
          const session = manager.completeSession();
          if (session) {
            addSession(session);
          }
          setIsRecording(false);
          setMode(null);
          setShowModeSelector(true);
        },
      },
    ]);
  }, [manager, addSession]);

  /** 取消采集 */
  const handleCancel = useCallback(() => {
    Alert.alert('确认取消', '确定要取消当前采集吗？所有数据将丢失。', [
      { text: '继续采集', style: 'cancel' },
      {
        text: '取消采集',
        style: 'destructive',
        onPress: () => {
          manager.cancelSession();
          setIsRecording(false);
          setMode(null);
          setShowModeSelector(true);
        },
      },
    ]);
  }, [manager]);

  // 模式选择界面
  if (showModeSelector) {
    return (
      <SafeAreaView style={styles.container}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.header}>
            <Text style={styles.title}>选择采集模式</Text>
            <Text style={styles.subtitle}>不同模式采集的数据量和精度不同</Text>
          </View>

          <TouchableOpacity
            style={[styles.modeCard, styles.modeStandard]}
            onPress={() => startCapture('standard')}
          >
            <View style={styles.modeHeader}>
              <Text style={styles.modeTitle}>标准模式</Text>
              <View style={styles.modeBadge}>
                <Text style={styles.modeBadgeText}>推荐</Text>
              </View>
            </View>
            <Text style={styles.modeDesc}>
              采集核心面部表情、头部运动和语音数据。适合大多数场景，约需5分钟。
            </Text>
            <View style={styles.modeInfo}>
              <Text style={styles.modeInfoText}>7个阶段 | ~5分钟</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.modeCard, styles.modeUltimate]}
            onPress={() => startCapture('ultimate')}
          >
            <View style={styles.modeHeader}>
              <Text style={styles.modeTitle}>终极模式</Text>
              <View style={[styles.modeBadge, { backgroundColor: '#ff6b6b' }]}>
                <Text style={styles.modeBadgeText}>完整</Text>
              </View>
            </View>
            <Text style={styles.modeDesc}>
              采集全部8个阶段的数据，包括个性特征采集。生成最逼真的数字人，约需8分钟。
            </Text>
            <View style={styles.modeInfo}>
              <Text style={styles.modeInfoText}>8个阶段 | ~8分钟</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.modeCard, styles.modeQuick]}
            onPress={() => startCapture('quick')}
          >
            <View style={styles.modeHeader}>
              <Text style={styles.modeTitle}>快速模式</Text>
              <View style={[styles.modeBadge, { backgroundColor: '#ffa502' }]}>
                <Text style={styles.modeBadgeText}>快速</Text>
              </View>
            </View>
            <Text style={styles.modeDesc}>
              仅采集核心数据：中性表情、面部表情和语音。适合快速预览，约需2分钟。
            </Text>
            <View style={styles.modeInfo}>
              <Text style={styles.modeInfoText}>3个阶段 | ~2分钟</Text>
            </View>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    );
  }

  // 采集进行中界面
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.captureContainer}>
        {/* 顶部信息栏 */}
        <View style={styles.topBar}>
          <TouchableOpacity onPress={handleCancel} style={styles.cancelButton}>
            <Text style={styles.cancelText}>取消</Text>
          </TouchableOpacity>
          <View style={styles.topBarCenter}>
            <Text style={styles.modeLabel}>
              {mode === 'standard' ? '标准' : mode === 'ultimate' ? '终极' : '快速'}模式
            </Text>
            <Text style={styles.timeLabel}>剩余 {remainingTime}s</Text>
          </View>
          <TouchableOpacity onPress={togglePause} style={styles.pauseButton}>
            <Text style={styles.pauseText}>
              {isRecording ? '暂停' : '继续'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* 总进度条 */}
        <View style={styles.totalProgressBar}>
          <View
            style={[styles.totalProgressFill, { width: `${totalProgress}%` }]}
          />
        </View>
        <Text style={styles.progressText}>{totalProgress}% 完成</Text>

        {/* 摄像头预览区域 (占位) */}
        <View style={styles.cameraPreview}>
          <Text style={styles.cameraPlaceholderText}>
            摄像头预览区域
          </Text>
          {currentPhase && (
            <View style={styles.phaseOverlay}>
              <Text style={styles.phaseOverlayText}>
                {currentPhaseConfig?.name || currentPhase}
              </Text>
            </View>
          )}
        </View>

        {/* 阶段进度条 */}
        <View style={styles.phaseProgressBar}>
          <View
            style={[styles.phaseProgressFill, { width: `${phaseProgress}%` }]}
          />
        </View>

        {/* 阶段信息 */}
        <View style={styles.phaseInfo}>
          <Text style={styles.phaseName}>
            {currentPhaseConfig?.name || '准备中...'}
          </Text>
          <Text style={styles.phaseDescription}>
            {currentPhaseConfig?.description || ''}
          </Text>
        </View>

        {/* 操作按钮 */}
        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={styles.guideButton}
            onPress={() => setShowPhaseGuide(true)}
          >
            <Text style={styles.guideButtonText}>查看指导</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.nextButton}
            onPress={handleNextPhase}
          >
            <Text style={styles.nextButtonText}>下一阶段</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.completeButton}
            onPress={handleComplete}
          >
            <Text style={styles.completeButtonText}>完成</Text>
          </TouchableOpacity>
        </View>

        {/* 阶段列表 */}
        <ScrollView style={styles.phaseList} horizontal showsHorizontalScrollIndicator={false}>
          {phaseConfigs.map((config, index) => {
            const isActive = config.phase === currentPhase;
            const isCompleted = phaseConfigs.findIndex(
              (p) => p.phase === currentPhase,
            ) > index;

            return (
              <CapturePhaseCard
                key={config.phase}
                config={config}
                isActive={isActive}
                isCompleted={isCompleted}
                index={index}
              />
            );
          })}
        </ScrollView>
      </View>

      {/* 阶段指导弹窗 */}
      <Modal
        visible={showPhaseGuide}
        animationType="slide"
        transparent={true}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              {currentPhaseConfig?.name || '阶段指导'}
            </Text>
            <Text style={styles.modalInstructions}>
              {currentPhaseConfig?.instructions || ''}
            </Text>
            <TouchableOpacity
              style={styles.modalCloseButton}
              onPress={() => setShowPhaseGuide(false)}
            >
              <Text style={styles.modalCloseText}>知道了</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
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
  },
  header: {
    marginBottom: 30,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#ffffff',
  },
  subtitle: {
    fontSize: 14,
    color: '#888888',
    marginTop: 8,
  },
  modeCard: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
  },
  modeStandard: {
    backgroundColor: '#1e1e3f',
    borderColor: '#6C63FF44',
  },
  modeUltimate: {
    backgroundColor: '#1e1e3f',
    borderColor: '#ff6b6b44',
  },
  modeQuick: {
    backgroundColor: '#1e1e3f',
    borderColor: '#ffa50244',
  },
  modeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  modeTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#ffffff',
  },
  modeBadge: {
    backgroundColor: '#6C63FF',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 10,
  },
  modeBadgeText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '600',
  },
  modeDesc: {
    fontSize: 14,
    color: '#cccccc',
    lineHeight: 20,
    marginBottom: 12,
  },
  modeInfo: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  modeInfoText: {
    fontSize: 12,
    color: '#888888',
  },
  captureContainer: {
    flex: 1,
    padding: 16,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  cancelButton: {
    padding: 8,
  },
  cancelText: {
    color: '#ff4757',
    fontSize: 14,
    fontWeight: '500',
  },
  topBarCenter: {
    alignItems: 'center',
  },
  modeLabel: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
  },
  timeLabel: {
    color: '#888888',
    fontSize: 12,
    marginTop: 2,
  },
  pauseButton: {
    padding: 8,
  },
  pauseText: {
    color: '#6C63FF',
    fontSize: 14,
    fontWeight: '500',
  },
  totalProgressBar: {
    height: 4,
    backgroundColor: '#2a2a4a',
    borderRadius: 2,
    marginBottom: 4,
  },
  totalProgressFill: {
    height: '100%',
    backgroundColor: '#6C63FF',
    borderRadius: 2,
  },
  progressText: {
    color: '#888888',
    fontSize: 12,
    textAlign: 'right',
    marginBottom: 12,
  },
  cameraPreview: {
    flex: 1,
    backgroundColor: '#1a1a2e',
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#2a2a4a',
    minHeight: 300,
  },
  cameraPlaceholderText: {
    color: '#666666',
    fontSize: 16,
  },
  phaseOverlay: {
    position: 'absolute',
    bottom: 16,
    left: 16,
    backgroundColor: '#00000088',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  phaseOverlayText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
  },
  phaseProgressBar: {
    height: 6,
    backgroundColor: '#2a2a4a',
    borderRadius: 3,
    marginBottom: 8,
  },
  phaseProgressFill: {
    height: '100%',
    backgroundColor: '#00d26a',
    borderRadius: 3,
  },
  phaseInfo: {
    marginBottom: 12,
  },
  phaseName: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '700',
  },
  phaseDescription: {
    color: '#888888',
    fontSize: 13,
    marginTop: 4,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  guideButton: {
    flex: 1,
    backgroundColor: '#2a2a4a',
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
  },
  guideButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '500',
  },
  nextButton: {
    flex: 1,
    backgroundColor: '#6C63FF',
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
  },
  nextButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
  },
  completeButton: {
    flex: 1,
    backgroundColor: '#00d26a',
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
  },
  completeButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
  },
  phaseList: {
    maxHeight: 80,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: '#000000aa',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#1a1a2e',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    maxHeight: '60%',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#ffffff',
    marginBottom: 16,
  },
  modalInstructions: {
    fontSize: 15,
    color: '#cccccc',
    lineHeight: 24,
    marginBottom: 24,
  },
  modalCloseButton: {
    backgroundColor: '#6C63FF',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  modalCloseText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
});
