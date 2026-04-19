/**
 * 口型同步服务
 * 将音频/文本转换为 VRM 模型的口型动画数据
 */

import type { LipSyncCue, AudioFeatures } from '../../types';

// ============================================================
// 口型同步服务类
// ============================================================

/** 口型同步服务 */
export class LipSyncService {
  private static instance: LipSyncService | null = null;

  /** viseme 到 VRM BlendShape 的映射表 */
  private readonly visemeMap: Record<string, string> = {
    // 中文拼音映射
    a: 'aa',
    ai: 'aa',
    an: 'aa',
    ang: 'aa',
    ao: 'ou',
    e: 'ee',
    ei: 'ee',
    en: 'ee',
    eng: 'ee',
    er: 'ih',
    i: 'ih',
    ia: 'ih',
    ian: 'ih',
    iang: 'ih',
    iao: 'ih',
    ie: 'ih',
    in: 'ih',
    ing: 'ih',
    iong: 'ih',
    iu: 'ih',
    o: 'ou',
    ong: 'ou',
    ou: 'ou',
    u: 'ou',
    ua: 'ou',
    uai: 'ou',
    uan: 'ou',
    uang: 'ou',
    ue: 'ou',
    ui: 'ou',
    un: 'ou',
    uo: 'ou',
    v: 'ih',
    ve: 'ih',
    // 英文字母映射
    aa: 'aa',
    ae: 'aa',
    ah: 'aa',
    aw: 'ou',
    ay: 'aa',
    b: 'pp',
    ch: 'ih',
    d: 'th',
    dh: 'th',
    eh: 'ee',
    er: 'ih',
    ey: 'ee',
    f: 'ff',
    g: 'kk',
    hh: 'ih',
    ih: 'ih',
    iy: 'ih',
    j: 'ih',
    k: 'kk',
    l: 'll',
    m: 'mm',
    n: 'nn',
    ng: 'nn',
    ow: 'ou',
    oy: 'ou',
    p: 'pp',
    r: 'rr',
    s: 'ss',
    sh: 'ss',
    t: 'th',
    th: 'th',
    uh: 'ou',
    uw: 'ou',
    v: 'ff',
    w: 'ou',
    y: 'ih',
    z: 'ss',
    zh: 'ss',
  };

  /** VRM BlendShape 名称 */
  private readonly vrmBlendShapes = {
    aa: 'aa',
    ih: 'ih',
    ou: 'ou',
    ee: 'ee',
    oh: 'oh',
  };

  /** 获取单例实例 */
  static getInstance(): LipSyncService {
    if (!LipSyncService.instance) {
      LipSyncService.instance = new LipSyncService();
    }
    return LipSyncService.instance;
  }

  /**
   * 从文本生成口型同步数据
   * @param text 输入文本
   * @param duration 总持续时间（秒）
   * @param speakingRate 语速（字符/秒）
   * @returns 口型同步提示数组
   */
  generateFromText(
    text: string,
    duration: number,
    speakingRate: number = 4,
  ): LipSyncCue[] {
    const cues: LipSyncCue[] = [];
    const chars = text.replace(/\s+/g, '').split('');
    const charDuration = 1 / speakingRate;

    let currentTime = 0;

    for (const char of chars) {
      const lowerChar = char.toLowerCase();
      const viseme = this.visemeMap[lowerChar] || 'nn';

      cues.push({
        time: currentTime,
        viseme: `viseme_${viseme}`,
        weight: 0.8,
        duration: charDuration,
      });

      currentTime += charDuration;
    }

    // 如果文本已结束但还有剩余时间，添加闭嘴提示
    if (currentTime < duration) {
      cues.push({
        time: currentTime,
        viseme: 'viseme_nn',
        weight: 0.5,
        duration: duration - currentTime,
      });
    }

    return cues;
  }

  /**
   * 从音频特征生成口型同步数据
   * @param audioFeatures 音频特征
   * @returns 口型同步提示数组
   */
  generateFromAudioFeatures(audioFeatures: AudioFeatures): LipSyncCue[] {
    const cues: LipSyncCue[] = [];
    const { f0, energy, duration, sampleRate } = audioFeatures;

    // 帧间隔（秒）
    const frameInterval = 0.02; // 50fps
    const totalFrames = Math.floor(duration / frameInterval);

    for (let i = 0; i < totalFrames; i++) {
      const time = i * frameInterval;
      const f0Index = Math.min(
        Math.floor((time / duration) * f0.length),
        f0.length - 1,
      );
      const energyIndex = Math.min(
        Math.floor((time / duration) * energy.length),
        energy.length - 1,
      );

      const pitch = f0[f0Index] || 0;
      const amp = energy[energyIndex] || 0;

      // 根据基频和能量判断口型
      const viseme = this.pitchToViseme(pitch, amp);

      // 避免重复的提示
      const lastCue = cues[cues.length - 1];
      if (lastCue && lastCue.viseme === viseme) {
        lastCue.duration += frameInterval;
      } else {
        cues.push({
          time,
          viseme,
          weight: Math.min(1, amp * 2),
          duration: frameInterval,
        });
      }
    }

    return cues;
  }

  /**
   * 合并多组口型同步数据
   * @param cueGroups 多组口型数据
   * @returns 合并后的口型数据
   */
  mergeCueGroups(cueGroups: LipSyncCue[][]): LipSyncCue[] {
    // 简单合并并按时间排序
    const allCues = cueGroups.flat();
    allCues.sort((a, b) => a.time - b.time);

    // 去除时间重叠的提示，保留权重较高的
    const merged: LipSyncCue[] = [];
    for (const cue of allCues) {
      const lastMerged = merged[merged.length - 1];
      if (lastMerged && Math.abs(lastMerged.time - cue.time) < 0.01) {
        if (cue.weight > lastMerged.weight) {
          merged[merged.length - 1] = cue;
        }
      } else {
        merged.push({ ...cue });
      }
    }

    return merged;
  }

  /**
   * 平滑口型同步数据
   * @param cues 原始口型数据
   * @param smoothingFactor 平滑因子 (0-1, 越大越平滑)
   * @returns 平滑后的口型数据
   */
  smoothCues(cues: LipSyncCue[], smoothingFactor: number = 0.3): LipSyncCue[] {
    if (cues.length === 0) return [];

    const smoothed: LipSyncCue[] = [cues[0]];

    for (let i = 1; i < cues.length; i++) {
      const prev = smoothed[smoothed.length - 1];
      const current = cues[i];

      smoothed.push({
        time: current.time,
        viseme: current.viseme,
        weight:
          prev.weight * smoothingFactor +
          current.weight * (1 - smoothingFactor),
        duration: current.duration,
      });
    }

    return smoothed;
  }

  /**
   * 将口型同步数据转换为 VRM BlendShape 权重
   * @param cues 口型同步数据
   * @param currentTime 当前时间
   * @returns VRM BlendShape 权重映射
   */
  getBlendShapeWeights(
    cues: LipSyncCue[],
    currentTime: number,
  ): Record<string, number> {
    const weights: Record<string, number> = {
      aa: 0,
      ih: 0,
      ou: 0,
      ee: 0,
      oh: 0,
    };

    // 找到当前时间对应的口型
    let activeCue: LipSyncCue | null = null;
    for (let i = cues.length - 1; i >= 0; i--) {
      if (cues[i].time <= currentTime) {
        activeCue = cues[i];
        break;
      }
    }

    if (activeCue) {
      const visemeName = activeCue.viseme.replace('viseme_', '');
      const blendShapeName = this.vrmBlendShapes[visemeName as keyof typeof this.vrmBlendShapes];

      if (blendShapeName) {
        weights[blendShapeName] = activeCue.weight;
      }
    }

    return weights;
  }

  /**
   * 将口型同步数据导出为 JSON
   * @param cues 口型同步数据
   * @returns JSON 字符串
   */
  exportToJson(cues: LipSyncCue[]): string {
    return JSON.stringify({
      version: '1.0',
      format: 'lip_sync_cues',
      cues,
      metadata: {
        count: cues.length,
        duration: cues.length > 0 ? cues[cues.length - 1].time + cues[cues.length - 1].duration : 0,
      },
    });
  }

  /**
   * 从 JSON 导入口型同步数据
   * @param json JSON 字符串
   * @returns 口型同步数据
   */
  importFromJson(json: string): LipSyncCue[] {
    try {
      const data = JSON.parse(json);
      if (data.cues && Array.isArray(data.cues)) {
        return data.cues as LipSyncCue[];
      }
      throw new Error('Invalid format: missing cues array');
    } catch (error) {
      throw new Error(
        `Failed to import lip sync data: ${error instanceof Error ? error.message : 'Unknown error'}`,
      );
    }
  }

  // ============================================================
  // 内部方法
  // ============================================================

  /**
   * 根据基频和能量估算 viseme
   * @param pitch 基频 (Hz)
   * @param energy 能量
   * @returns viseme 名称
   */
  private pitchToViseme(pitch: number, energy: number): string {
    // 如果能量很低，认为是静音
    if (energy < 0.1) {
      return 'viseme_nn';
    }

    // 根据基频范围估算口型
    if (pitch < 150) {
      return 'viseme_ou'; // 低音 -> 圆嘴
    } else if (pitch < 250) {
      return 'viseme_aa'; // 中低音 -> 张嘴
    } else if (pitch < 400) {
      return 'viseme_E'; // 中音 -> 扁嘴
    } else if (pitch < 600) {
      return 'viseme_I'; // 中高音 -> 咧嘴
    } else {
      return 'viseme_I'; // 高音 -> 咧嘴
    }
  }
}
