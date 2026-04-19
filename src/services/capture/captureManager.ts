/**
 * 捕获会话管理器
 * 管理视频捕获的 8 个阶段流程
 */

import type {
  CaptureSession,
  CaptureMode,
  CapturePhase,
  CapturePhaseConfig,
} from '../../types';

// ============================================================
// 阶段配置
// ============================================================

/** 所有 8 个捕获阶段的详细配置 */
const PHASE_CONFIGS: CapturePhaseConfig[] = [
  {
    phase: 'neutral_expression',
    name: '中性表情',
    description: '记录您的自然面部状态',
    instructions:
      '请保持自然放松的表情，直视摄像头。不要微笑或皱眉，保持3-5秒。这是数字人的基础表情，请尽量放松面部肌肉。',
    duration: 10,
    requiresCamera: true,
    requiresMicrophone: false,
    order: 0,
  },
  {
    phase: 'facial_expressions',
    name: '面部表情',
    description: '录制各种面部表情变化',
    instructions:
      '请依次做出以下表情，每个保持2秒：\n\n1. 微笑（自然微笑）\n2. 大笑（露出牙齿）\n3. 惊讶（张大嘴巴）\n4. 皱眉\n5. 悲伤\n6. 愤怒\n\n每个表情之间请回到中性表情。',
    duration: 30,
    requiresCamera: true,
    requiresMicrophone: false,
    order: 1,
  },
  {
    phase: 'head_movements',
    name: '头部运动',
    description: '录制头部各方向的转动',
    instructions:
      '请缓慢地移动头部，做出以下动作：\n\n1. 向左转头\n2. 向右转头\n3. 抬头向上\n4. 低头向下\n5. 向左倾斜\n6. 向右倾斜\n7. 缓慢转动一圈\n\n动作要缓慢流畅，每个方向保持2秒。',
    duration: 25,
    requiresCamera: true,
    requiresMicrophone: false,
    order: 2,
  },
  {
    phase: 'eye_movements',
    name: '眼部运动',
    description: '录制眼睛的各种运动',
    instructions:
      '请保持头部不动，仅移动眼睛：\n\n1. 向左看\n2. 向右看\n3. 向上看\n4. 向下看\n5. 眨眼几次\n6. 眼睛缓慢转动一圈\n\n请尽量睁大眼睛，让摄像头能清晰捕捉眼部细节。',
    duration: 20,
    requiresCamera: true,
    requiresMicrophone: false,
    order: 3,
  },
  {
    phase: 'lip_movements',
    name: '唇部运动',
    description: '录制唇部的各种运动',
    instructions:
      '请做出以下唇部动作，每个保持2秒：\n\n1. 发"啊"音（张大嘴）\n2. 发"伊"音（咧嘴）\n3. 发"呜"音（圆嘴）\n4. 发"诶"音（扁嘴）\n5. 发"哦"音\n6. 动动嘴唇（像鱼嘴一样）\n7. 舔嘴唇\n\n这些动作将帮助生成自然的口型同步效果。',
    duration: 25,
    requiresCamera: true,
    requiresMicrophone: true,
    order: 4,
  },
  {
    phase: 'body_pose',
    name: '身体姿态',
    description: '录制上半身的姿态和手势',
    instructions:
      '请展示自然的上半身动作：\n\n1. 自然坐姿\n2. 轻微前倾（表示关注）\n3. 点头\n4. 摇头\n5. 轻微耸肩\n6. 手势 - 双手摊开\n7. 手势 - 单手指向\n\n保持动作自然，不要太夸张。',
    duration: 30,
    requiresCamera: true,
    requiresMicrophone: false,
    order: 5,
  },
  {
    phase: 'speech_recording',
    name: '语音录制',
    description: '录制您的自然语音样本',
    instructions:
      '请自然地朗读以下内容，保持您平时的说话方式：\n\n"大家好，我是你的数字分身。我能够理解你的问题，并给出贴心的回答。无论是日常闲聊还是专业咨询，我都会尽力帮助你。"\n\n然后请自由说话30秒，谈论您感兴趣的话题。这将帮助AI学习您的说话风格和语调。',
    duration: 60,
    requiresCamera: true,
    requiresMicrophone: true,
    order: 6,
  },
  {
    phase: 'personality_capture',
    name: '个性采集',
    description: '通过对话采集您的个性特征',
    instructions:
      '请回答以下问题，用您最自然的方式回答：\n\n1. 您最喜欢的电影/书籍是什么？为什么？\n2. 如果可以拥有一种超能力，您会选择什么？\n3. 您通常如何处理压力？\n4. 描述一个让您印象深刻的人。\n5. 您的理想周末是什么样的？\n\n请尽量详细地回答，这将帮助AI更好地模拟您的个性。',
    duration: 120,
    requiresCamera: true,
    requiresMicrophone: true,
    order: 7,
  },
];

// ============================================================
// 捕获管理器类
// ============================================================

/** 捕获会话管理器 */
export class CaptureManager {
  private currentSession: CaptureSession | null = null;
  private phaseTimer: ReturnType<typeof setInterval> | null = null;
  private phaseElapsed = 0;
  private onPhaseComplete?: (phase: CapturePhase) => void;
  private onSessionComplete?: (session: CaptureSession) => void;
  private onProgressUpdate?: (progress: number) => void;

  /**
   * 获取所有阶段配置
   * @returns 阶段配置列表
   */
  static getPhaseConfigs(): CapturePhaseConfig[] {
    return [...PHASE_CONFIGS];
  }

  /**
   * 获取指定阶段的配置
   * @param phase 阶段标识
   * @returns 阶段配置
   */
  static getPhaseConfig(phase: CapturePhase): CapturePhaseConfig {
    const config = PHASE_CONFIGS.find((p) => p.phase === phase);
    if (!config) {
      throw new Error(`Unknown phase: ${phase}`);
    }
    return config;
  }

  /**
   * 获取指定阶段的指导文本
   * @param phase 阶段标识
   * @returns 指导文本
   */
  static getPhaseInstructions(phase: CapturePhase): string {
    const config = CaptureManager.getPhaseConfig(phase);
    return config.instructions;
  }

  /**
   * 设置阶段完成回调
   * @param callback 回调函数
   */
  setOnPhaseComplete(callback: (phase: CapturePhase) => void): void {
    this.onPhaseComplete = callback;
  }

  /**
   * 设置会话完成回调
   * @param callback 回调函数
   */
  setOnSessionComplete(callback: (session: CaptureSession) => void): void {
    this.onSessionComplete = callback;
  }

  /**
   * 设置进度更新回调
   * @param callback 回调函数
   */
  setOnProgressUpdate(callback: (progress: number) => void): void {
    this.onProgressUpdate = callback;
  }

  /**
   * 开始新的捕获会话
   * @param mode 捕获模式
   * @param name 可选的会话名称
   * @returns 新创建的会话
   */
  startSession(mode: CaptureMode, name?: string): CaptureSession {
    // 如果有正在进行的会话，先停止
    if (this.currentSession) {
      this.stopTimer();
    }

    const now = new Date().toISOString();
    const sessionId = `session_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;

    const phases: CapturePhase[] = [
      'neutral_expression',
      'facial_expressions',
      'head_movements',
      'eye_movements',
      'lip_movements',
      'body_pose',
      'speech_recording',
      'personality_capture',
    ];

    const videoPaths = {} as Record<CapturePhase, string | null>;
    const audioPaths = {} as Record<CapturePhase, string | null>;
    phases.forEach((phase) => {
      videoPaths[phase] = null;
      audioPaths[phase] = null;
    });

    this.currentSession = {
      id: sessionId,
      name: name || `捕获会话 ${new Date().toLocaleString('zh-CN')}`,
      mode,
      currentPhase: 'neutral_expression',
      phaseProgress: 0,
      status: 'recording',
      createdAt: now,
      updatedAt: now,
      videoPaths,
      audioPaths,
    };

    this.phaseElapsed = 0;
    this.startTimer();

    return this.currentSession;
  }

  /**
   * 获取当前会话
   * @returns 当前会话或 null
   */
  getCurrentSession(): CaptureSession | null {
    return this.currentSession;
  }

  /**
   * 获取当前阶段
   * @returns 当前阶段标识
   */
  getCurrentPhase(): CapturePhase | null {
    return this.currentSession?.currentPhase || null;
  }

  /**
   * 获取当前阶段配置
   * @returns 当前阶段配置或 null
   */
  getCurrentPhaseConfig(): CapturePhaseConfig | null {
    if (!this.currentSession) return null;
    return CaptureManager.getPhaseConfig(this.currentSession.currentPhase);
  }

  /**
   * 手动进入下一阶段
   * @returns 是否成功进入下一阶段
   */
  nextPhase(): boolean {
    if (!this.currentSession || this.currentSession.status !== 'recording') {
      return false;
    }

    const currentIndex = PHASE_CONFIGS.findIndex(
      (p) => p.phase === this.currentSession!.currentPhase,
    );

    // 通知当前阶段完成
    if (this.onPhaseComplete) {
      this.onPhaseComplete(this.currentSession.currentPhase);
    }

    if (currentIndex >= PHASE_CONFIGS.length - 1) {
      // 所有阶段完成
      this.completeSession();
      return false;
    }

    // 进入下一阶段
    this.currentSession.currentPhase = PHASE_CONFIGS[currentIndex + 1].phase;
    this.currentSession.phaseProgress = 0;
    this.currentSession.updatedAt = new Date().toISOString();
    this.phaseElapsed = 0;

    return true;
  }

  /**
   * 跳转到指定阶段
   * @param phase 目标阶段
   * @returns 是否成功跳转
   */
  jumpToPhase(phase: CapturePhase): boolean {
    if (!this.currentSession || this.currentSession.status !== 'recording') {
      return false;
    }

    this.currentSession.currentPhase = phase;
    this.currentSession.phaseProgress = 0;
    this.currentSession.updatedAt = new Date().toISOString();
    this.phaseElapsed = 0;

    return true;
  }

  /**
   * 暂停当前会话
   */
  pauseSession(): void {
    if (!this.currentSession || this.currentSession.status !== 'recording') {
      return;
    }

    this.currentSession.status = 'paused';
    this.currentSession.updatedAt = new Date().toISOString();
    this.stopTimer();
  }

  /**
   * 恢复暂停的会话
   */
  resumeSession(): void {
    if (!this.currentSession || this.currentSession.status !== 'paused') {
      return;
    }

    this.currentSession.status = 'recording';
    this.currentSession.updatedAt = new Date().toISOString();
    this.startTimer();
  }

  /**
   * 完成当前会话
   * @returns 完成的会话
   */
  completeSession(): CaptureSession | null {
    if (!this.currentSession) return null;

    this.stopTimer();

    // 通知最后一个阶段完成
    if (this.onPhaseComplete) {
      this.onPhaseComplete(this.currentSession.currentPhase);
    }

    this.currentSession.status = 'completed';
    this.currentSession.completedAt = new Date().toISOString();
    this.currentSession.updatedAt = new Date().toISOString();

    const completedSession = { ...this.currentSession };

    if (this.onSessionComplete) {
      this.onSessionComplete(completedSession);
    }

    this.currentSession = null;
    return completedSession;
  }

  /**
   * 取消当前会话
   */
  cancelSession(): void {
    this.stopTimer();
    this.currentSession = null;
  }

  /**
   * 获取总体进度 (0-100)
   * @returns 进度百分比
   */
  getProgress(): number {
    if (!this.currentSession) return 0;

    const currentIndex = PHASE_CONFIGS.findIndex(
      (p) => p.phase === this.currentSession!.currentPhase,
    );
    const phaseWeight = 100 / PHASE_CONFIGS.length;
    const phaseProgress = this.currentSession.phaseProgress / 100;

    return Math.round((currentIndex + phaseProgress) * phaseWeight);
  }

  /**
   * 获取剩余时间估算（秒）
   * @returns 预计剩余秒数
   */
  getEstimatedRemainingTime(): number {
    if (!this.currentSession) return 0;

    const currentIndex = PHASE_CONFIGS.findIndex(
      (p) => p.phase === this.currentSession!.currentPhase,
    );

    let remaining = 0;
    for (let i = currentIndex; i < PHASE_CONFIGS.length; i++) {
      remaining += PHASE_CONFIGS[i].duration;
    }

    // 减去当前阶段已过时间
    const currentPhaseDuration = PHASE_CONFIGS[currentIndex].duration;
    const elapsed = (this.currentSession.phaseProgress / 100) * currentPhaseDuration;
    remaining -= elapsed;

    return Math.max(0, Math.round(remaining));
  }

  /**
   * 获取总预计时间（秒）
   * @returns 总预计秒数
   */
  getTotalEstimatedTime(): number {
    return PHASE_CONFIGS.reduce((sum, config) => sum + config.duration, 0);
  }

  /**
   * 根据模式获取启用的阶段列表
   * @param mode 捕获模式
   * @returns 启用的阶段配置
   */
  static getEnabledPhases(mode: CaptureMode): CapturePhaseConfig[] {
    switch (mode) {
      case 'quick':
        // 快速模式：只启用核心阶段
        return PHASE_CONFIGS.filter((p) =>
          ['neutral_expression', 'facial_expressions', 'speech_recording'].includes(p.phase),
        );
      case 'standard':
        // 标准模式：启用大部分阶段
        return PHASE_CONFIGS.filter((p) =>
          !['personality_capture'].includes(p.phase),
        );
      case 'ultimate':
        // 终极模式：启用所有阶段
        return [...PHASE_CONFIGS];
      default:
        return [...PHASE_CONFIGS];
    }
  }

  // ============================================================
  // 内部方法
  // ============================================================

  /** 启动阶段计时器 */
  private startTimer(): void {
    this.stopTimer();

    const phaseConfig = this.getCurrentPhaseConfig();
    if (!phaseConfig) return;

    const intervalMs = 100; // 每100ms更新一次
    const phaseDurationMs = phaseConfig.duration * 1000;

    this.phaseTimer = setInterval(() => {
      this.phaseElapsed += intervalMs;

      if (this.currentSession) {
        this.currentSession.phaseProgress = Math.min(
          100,
          Math.round((this.phaseElapsed / phaseDurationMs) * 100),
        );

        // 通知进度更新
        if (this.onProgressUpdate) {
          this.onProgressUpdate(this.getProgress());
        }

        // 阶段自动完成
        if (this.phaseElapsed >= phaseDurationMs) {
          this.nextPhase();
        }
      }
    }, intervalMs);
  }

  /** 停止计时器 */
  private stopTimer(): void {
    if (this.phaseTimer) {
      clearInterval(this.phaseTimer);
      this.phaseTimer = null;
    }
  }
}
