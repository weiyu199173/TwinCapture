/**
 * 文件系统服务
 * 管理视频、音频、模型文件的存储操作
 */

import * as FileSystem from 'expo-file-system';
import type { StorageUsage } from '../../types';

// ============================================================
// 文件系统服务类
// ============================================================

/** 文件系统服务 - 管理本地文件存储 */
export class FileSystemService {
  private static instance: FileSystemService | null = null;

  /** 应用文档目录 */
  private readonly baseDir: string;

  /** 视频存储目录 */
  private readonly videoDir: string;

  /** 音频存储目录 */
  private readonly audioDir: string;

  /** Avatar/模型存储目录 */
  private readonly avatarDir: string;

  /** 临时文件目录 */
  private readonly tempDir: string;

  private constructor() {
    this.baseDir = FileSystem.documentDirectory || '';
    this.videoDir = `${this.baseDir}videos/`;
    this.audioDir = `${this.baseDir}audio/`;
    this.avatarDir = `${this.baseDir}avatars/`;
    this.tempDir = `${this.baseDir}temp/`;
  }

  /** 获取单例实例 */
  static getInstance(): FileSystemService {
    if (!FileSystemService.instance) {
      FileSystemService.instance = new FileSystemService();
    }
    return FileSystemService.instance;
  }

  /**
   * 初始化文件系统，创建所有必要的目录
   */
  async init(): Promise<void> {
    const dirs = [this.videoDir, this.audioDir, this.avatarDir, this.tempDir];

    for (const dir of dirs) {
      const dirInfo = await FileSystem.getInfoAsync(dir);
      if (!dirInfo.exists) {
        await FileSystem.makeDirectoryAsync(dir, { intermediates: true });
      }
    }

    console.log('[FileSystemService] Directories initialized');
  }

  // ============================================================
  // 目录访问
  // ============================================================

  /**
   * 获取视频存储目录路径
   * @returns 视频目录路径
   */
  getVideoDir(): string {
    return this.videoDir;
  }

  /**
   * 获取音频存储目录路径
   * @returns 音频目录路径
   */
  getAudioDir(): string {
    return this.audioDir;
  }

  /**
   * 获取 Avatar 存储目录路径
   * @returns Avatar 目录路径
   */
  getAvatarDir(): string {
    return this.avatarDir;
  }

  /**
   * 获取临时文件目录路径
   * @returns 临时目录路径
   */
  getTempDir(): string {
    return this.tempDir;
  }

  // ============================================================
  // 视频文件操作
  // ============================================================

  /**
   * 保存视频文件到本地存储
   * @param sessionId 会话 ID
   * @param uri 视频文件的 URI (可以是相机返回的临时 URI)
   * @param phase 可选的阶段标识
   * @returns 本地存储路径
   */
  async saveVideo(
    sessionId: string,
    uri: string,
    phase?: string,
  ): Promise<string> {
    const fileName = phase
      ? `${sessionId}_${phase}.mp4`
      : `${sessionId}_${Date.now()}.mp4`;
    const destPath = `${this.videoDir}${fileName}`;

    try {
      // 确保目录存在
      const dirInfo = await FileSystem.getInfoAsync(this.videoDir);
      if (!dirInfo.exists) {
        await FileSystem.makeDirectoryAsync(this.videoDir, { intermediates: true });
      }

      // 复制文件到本地存储
      await FileSystem.copyAsync({
        from: uri,
        to: destPath,
      });

      console.log(`[FileSystemService] Video saved: ${destPath}`);
      return destPath;
    } catch (error) {
      throw new Error(
        `Failed to save video: ${error instanceof Error ? error.message : 'Unknown error'}`,
      );
    }
  }

  /**
   * 获取指定会话的视频文件路径
   * @param sessionId 会话 ID
   * @returns 视频文件路径列表
   */
  async getVideoPaths(sessionId: string): Promise<string[]> {
    try {
      const files = await FileSystem.readDirectoryAsync(this.videoDir);
      return files
        .filter((file) => file.startsWith(sessionId) && file.endsWith('.mp4'))
        .map((file) => `${this.videoDir}${file}`);
    } catch (error) {
      throw new Error(
        `Failed to get video paths: ${error instanceof Error ? error.message : 'Unknown error'}`,
      );
    }
  }

  /**
   * 获取视频文件路径
   * @param sessionId 会话 ID
   * @param phase 阶段标识
   * @returns 视频文件路径
   */
  getVideoPath(sessionId: string, phase: string): string {
    return `${this.videoDir}${sessionId}_${phase}.mp4`;
  }

  /**
   * 删除指定会话的所有视频文件
   * @param sessionId 会话 ID
   */
  async deleteVideos(sessionId: string): Promise<void> {
    try {
      const files = await FileSystem.readDirectoryAsync(this.videoDir);
      const toDelete = files.filter((file) =>
        file.startsWith(sessionId),
      );

      await Promise.all(
        toDelete.map((file) =>
          FileSystem.deleteAsync(`${this.videoDir}${file}`, { idempotent: true }),
        ),
      );
    } catch (error) {
      throw new Error(
        `Failed to delete videos: ${error instanceof Error ? error.message : 'Unknown error'}`,
      );
    }
  }

  // ============================================================
  // 音频文件操作
  // ============================================================

  /**
   * 保存音频文件到本地存储
   * @param sessionId 会话 ID
   * @param uri 音频文件 URI
   * @param phase 可选的阶段标识
   * @returns 本地存储路径
   */
  async saveAudio(
    sessionId: string,
    uri: string,
    phase?: string,
  ): Promise<string> {
    const fileName = phase
      ? `${sessionId}_${phase}.wav`
      : `${sessionId}_${Date.now()}.wav`;
    const destPath = `${this.audioDir}${fileName}`;

    try {
      const dirInfo = await FileSystem.getInfoAsync(this.audioDir);
      if (!dirInfo.exists) {
        await FileSystem.makeDirectoryAsync(this.audioDir, { intermediates: true });
      }

      await FileSystem.copyAsync({
        from: uri,
        to: destPath,
      });

      console.log(`[FileSystemService] Audio saved: ${destPath}`);
      return destPath;
    } catch (error) {
      throw new Error(
        `Failed to save audio: ${error instanceof Error ? error.message : 'Unknown error'}`,
      );
    }
  }

  /**
   * 获取指定会话的音频文件路径列表
   * @param sessionId 会话 ID
   * @returns 音频文件路径列表
   */
  async getAudioPaths(sessionId: string): Promise<string[]> {
    try {
      const files = await FileSystem.readDirectoryAsync(this.audioDir);
      return files
        .filter((file) => file.startsWith(sessionId))
        .map((file) => `${this.audioDir}${file}`);
    } catch (error) {
      throw new Error(
        `Failed to get audio paths: ${error instanceof Error ? error.message : 'Unknown error'}`,
      );
    }
  }

  /**
   * 删除指定会话的所有音频文件
   * @param sessionId 会话 ID
   */
  async deleteAudios(sessionId: string): Promise<void> {
    try {
      const files = await FileSystem.readDirectoryAsync(this.audioDir);
      const toDelete = files.filter((file) =>
        file.startsWith(sessionId),
      );

      await Promise.all(
        toDelete.map((file) =>
          FileSystem.deleteAsync(`${this.audioDir}${file}`, { idempotent: true }),
        ),
      );
    } catch (error) {
      throw new Error(
        `Failed to delete audios: ${error instanceof Error ? error.message : 'Unknown error'}`,
      );
    }
  }

  // ============================================================
  // Avatar/模型文件操作
  // ============================================================

  /**
   * 保存 VRM 模型文件
   * @param modelId 模型 ID
   * @param uri 模型文件 URI
   * @returns 本地存储路径
   */
  async saveAvatarModel(modelId: string, uri: string): Promise<string> {
    const fileName = `${modelId}.vrm`;
    const destPath = `${this.avatarDir}${fileName}`;

    try {
      const dirInfo = await FileSystem.getInfoAsync(this.avatarDir);
      if (!dirInfo.exists) {
        await FileSystem.makeDirectoryAsync(this.avatarDir, { intermediates: true });
      }

      await FileSystem.copyAsync({
        from: uri,
        to: destPath,
      });

      console.log(`[FileSystemService] Avatar model saved: ${destPath}`);
      return destPath;
    } catch (error) {
      throw new Error(
        `Failed to save avatar model: ${error instanceof Error ? error.message : 'Unknown error'}`,
      );
    }
  }

  /**
   * 获取 Avatar 模型路径
   * @param modelId 模型 ID
   * @returns 模型文件路径
   */
  getAvatarModelPath(modelId: string): string {
    return `${this.avatarDir}${modelId}.vrm`;
  }

  /**
   * 删除 Avatar 模型文件
   * @param modelId 模型 ID
   */
  async deleteAvatarModel(modelId: string): Promise<void> {
    const path = this.getAvatarModelPath(modelId);
    try {
      await FileSystem.deleteAsync(path, { idempotent: true });
    } catch (error) {
      throw new Error(
        `Failed to delete avatar model: ${error instanceof Error ? error.message : 'Unknown error'}`,
      );
    }
  }

  // ============================================================
  // 存储统计
  // ============================================================

  /**
   * 获取存储使用情况
   * @returns 各类文件的存储使用量
   */
  async getStorageUsage(): Promise<StorageUsage> {
    try {
      const videoBytes = await this.getDirectorySize(this.videoDir);
      const audioBytes = await this.getDirectorySize(this.audioDir);
      const modelBytes = await this.getDirectorySize(this.avatarDir);
      const otherBytes = await this.getDirectorySize(this.tempDir);

      return {
        totalBytes: videoBytes + audioBytes + modelBytes + otherBytes,
        videoBytes,
        audioBytes,
        modelBytes,
        otherBytes,
      };
    } catch (error) {
      return {
        totalBytes: 0,
        videoBytes: 0,
        audioBytes: 0,
        modelBytes: 0,
        otherBytes: 0,
      };
    }
  }

  /**
   * 计算目录总大小
   * @param dirPath 目录路径
   * @returns 总字节数
   */
  private async getDirectorySize(dirPath: string): Promise<number> {
    try {
      const dirInfo = await FileSystem.getInfoAsync(dirPath);
      if (!dirInfo.exists) return 0;

      const files = await FileSystem.readDirectoryAsync(dirPath);
      let totalSize = 0;

      for (const file of files) {
        const filePath = `${dirPath}${file}`;
        const fileInfo = await FileSystem.getInfoAsync(filePath);
        if (fileInfo.exists && 'size' in fileInfo) {
          totalSize += (fileInfo as { size: number }).size;
        }
      }

      return totalSize;
    } catch {
      return 0;
    }
  }

  // ============================================================
  // 文件加密/解密
  // ============================================================

  /**
   * 加密文件 (使用 AES-256-GCM)
   * @param filePath 文件路径
   * @param key 加密密钥 (Base64 编码)
   * @returns 加密后的文件路径
   */
  async encryptFile(filePath: string, key: string): Promise<string> {
    try {
      const fileInfo = await FileSystem.getInfoAsync(filePath);
      if (!fileInfo.exists) {
        throw new Error('File not found');
      }

      // 读取文件内容
      const content = await FileSystem.readAsStringAsync(filePath, {
        encoding: FileSystem.EncodingType.Base64,
      });

      // 在实际实现中，这里应使用 expo-crypto 或原生加密模块
      // 当前为占位实现
      const encryptedContent = this.simpleEncrypt(content, key);

      // 写入加密文件
      const encryptedPath = `${filePath}.enc`;
      await FileSystem.writeAsStringAsync(encryptedPath, encryptedContent, {
        encoding: FileSystem.EncodingType.Base64,
      });

      // 删除原文件
      await FileSystem.deleteAsync(filePath, { idempotent: true });

      return encryptedPath;
    } catch (error) {
      throw new Error(
        `Failed to encrypt file: ${error instanceof Error ? error.message : 'Unknown error'}`,
      );
    }
  }

  /**
   * 解密文件
   * @param filePath 加密文件路径
   * @param key 加密密钥 (Base64 编码)
   * @returns 解密后的文件路径
   */
  async decryptFile(filePath: string, key: string): Promise<string> {
    try {
      const fileInfo = await FileSystem.getInfoAsync(filePath);
      if (!fileInfo.exists) {
        throw new Error('File not found');
      }

      // 读取加密内容
      const encryptedContent = await FileSystem.readAsStringAsync(filePath, {
        encoding: FileSystem.EncodingType.Base64,
      });

      // 解密
      const decryptedContent = this.simpleDecrypt(encryptedContent, key);

      // 写入解密文件
      const decryptedPath = filePath.replace('.enc', '');
      await FileSystem.writeAsStringAsync(decryptedPath, decryptedContent, {
        encoding: FileSystem.EncodingType.Base64,
      });

      // 删除加密文件
      await FileSystem.deleteAsync(filePath, { idempotent: true });

      return decryptedPath;
    } catch (error) {
      throw new Error(
        `Failed to decrypt file: ${error instanceof Error ? error.message : 'Unknown error'}`,
      );
    }
  }

  /**
   * 清理临时文件
   */
  async cleanTempFiles(): Promise<void> {
    try {
      const files = await FileSystem.readDirectoryAsync(this.tempDir);
      await Promise.all(
        files.map((file) =>
          FileSystem.deleteAsync(`${this.tempDir}${file}`, { idempotent: true }),
        ),
      );
    } catch (error) {
      console.warn('[FileSystemService] Failed to clean temp files:', error);
    }
  }

  /**
   * 删除指定会话的所有关联文件
   * @param sessionId 会话 ID
   */
  async deleteSessionFiles(sessionId: string): Promise<void> {
    await Promise.all([
      this.deleteVideos(sessionId),
      this.deleteAudios(sessionId),
    ]);
  }

  // ============================================================
  // 简单加密/解密 (占位实现)
  // ============================================================

  /** 简单 XOR 加密 (仅用于原型演示，生产环境应使用 AES-256-GCM) */
  private simpleEncrypt(content: string, key: string): string {
    const keyBytes = this.base64ToBytes(key);
    const contentBytes = this.base64ToBytes(content);
    const encrypted = new Uint8Array(contentBytes.length);

    for (let i = 0; i < contentBytes.length; i++) {
      encrypted[i] = contentBytes[i] ^ keyBytes[i % keyBytes.length];
    }

    return this.bytesToBase64(encrypted);
  }

  /** 简单 XOR 解密 */
  private simpleDecrypt(content: string, key: string): string {
    return this.simpleEncrypt(content, key); // XOR 加密解密相同
  }

  /** Base64 转 Uint8Array */
  private base64ToBytes(base64: string): Uint8Array {
    const binaryString = atob(base64);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
  }

  /** Uint8Array 转 Base64 */
  private bytesToBase64(bytes: Uint8Array): string {
    let binary = '';
    for (let i = 0; i < bytes.length; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  }
}
