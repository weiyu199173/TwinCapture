/**
 * SQLite 数据库服务
 * 使用 op-sqlite 提供本地数据持久化
 */

import type {
  CaptureSession,
  CaptureMode,
  CapturePhase,
  ParsedData,
  LlmConfig,
  TtsConfig,
  AvatarConfig,
  SessionRecord,
  ParsedDataRecord,
  ApiConfigRecord,
  AvatarConfigRecord,
} from '../../types';

// ============================================================
// 数据库服务类
// ============================================================

/** 数据库服务 - 管理所有本地数据持久化 */
export class DatabaseService {
  private db: any = null; // op-sqlite 数据库实例
  private static instance: DatabaseService | null = null;
  private readonly DB_NAME = 'twincapture.db';

  /** 获取单例实例 */
  static getInstance(): DatabaseService {
    if (!DatabaseService.instance) {
      DatabaseService.instance = new DatabaseService();
    }
    return DatabaseService.instance;
  }

  private constructor() {}

  /**
   * 初始化数据库，创建所有必要的表
   */
  async init(): Promise<void> {
    try {
      // 动态导入 op-sqlite
      const SQLite = require('op-sqlite');
      this.db = SQLite.open(this.DB_NAME);

      // 创建会话表
      this.db.execute(`
        CREATE TABLE IF NOT EXISTS capture_sessions (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          mode TEXT NOT NULL,
          current_phase TEXT NOT NULL,
          phase_progress INTEGER DEFAULT 0,
          status TEXT NOT NULL,
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL,
          completed_at TEXT,
          error TEXT
        )
      `);

      // 创建解析数据表
      this.db.execute(`
        CREATE TABLE IF NOT EXISTS parsed_data (
          id TEXT PRIMARY KEY,
          session_id TEXT NOT NULL,
          data_type TEXT NOT NULL,
          data_json TEXT NOT NULL,
          parsed_at TEXT NOT NULL,
          status TEXT NOT NULL,
          FOREIGN KEY (session_id) REFERENCES capture_sessions(id) ON DELETE CASCADE
        )
      `);

      // 创建 API 配置表
      this.db.execute(`
        CREATE TABLE IF NOT EXISTS api_configs (
          id TEXT PRIMARY KEY,
          config_type TEXT NOT NULL,
          provider TEXT NOT NULL,
          config_json TEXT NOT NULL,
          is_default INTEGER DEFAULT 0,
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL
        )
      `);

      // 创建 Avatar 配置表
      this.db.execute(`
        CREATE TABLE IF NOT EXISTS avatar_configs (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          config_json TEXT NOT NULL,
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL
        )
      `);

      // 创建索引
      this.db.execute(
        'CREATE INDEX IF NOT EXISTS idx_parsed_data_session ON parsed_data(session_id)',
      );
      this.db.execute(
        'CREATE INDEX IF NOT EXISTS idx_api_configs_type ON api_configs(config_type)',
      );

      console.log('[DatabaseService] Database initialized successfully');
    } catch (error) {
      console.error('[DatabaseService] Failed to initialize database:', error);
      throw new Error(
        `Database initialization failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
      );
    }
  }

  // ============================================================
  // 会话 CRUD
  // ============================================================

  /**
   * 创建新的捕获会话
   * @param session 会话对象
   */
  async createSession(session: CaptureSession): Promise<void> {
    this.ensureDb();
    try {
      this.db.execute(
        `INSERT INTO capture_sessions (id, name, mode, current_phase, phase_progress, status, created_at, updated_at, completed_at, error)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          session.id,
          session.name,
          session.mode,
          session.currentPhase,
          session.phaseProgress,
          session.status,
          session.createdAt,
          session.updatedAt,
          session.completedAt || null,
          session.error || null,
        ],
      );
    } catch (error) {
      throw new Error(`Failed to create session: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * 更新捕获会话
   * @param session 更新后的会话对象
   */
  async updateSession(session: CaptureSession): Promise<void> {
    this.ensureDb();
    try {
      this.db.execute(
        `UPDATE capture_sessions SET name=?, mode=?, current_phase=?, phase_progress=?, status=?, updated_at=?, completed_at=?, error=? WHERE id=?`,
        [
          session.name,
          session.mode,
          session.currentPhase,
          session.phaseProgress,
          session.status,
          session.updatedAt,
          session.completedAt || null,
          session.error || null,
          session.id,
        ],
      );
    } catch (error) {
      throw new Error(`Failed to update session: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * 获取所有捕获会话
   * @returns 会话列表
   */
  async getAllSessions(): Promise<CaptureSession[]> {
    this.ensureDb();
    try {
      const results = this.db.executeSql(
        'SELECT * FROM capture_sessions ORDER BY created_at DESC',
      );

      return results.map((row: Record<string, unknown>) =>
        this.recordToSession(row as unknown as SessionRecord),
      );
    } catch (error) {
      throw new Error(`Failed to get sessions: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * 根据 ID 获取单个会话
   * @param id 会话 ID
   * @returns 会话对象或 null
   */
  async getSession(id: string): Promise<CaptureSession | null> {
    this.ensureDb();
    try {
      const results = this.db.executeSql(
        'SELECT * FROM capture_sessions WHERE id = ?',
        [id],
      );

      if (results.length === 0) return null;
      return this.recordToSession(results[0] as unknown as SessionRecord);
    } catch (error) {
      throw new Error(`Failed to get session: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * 删除会话及其关联数据
   * @param id 会话 ID
   */
  async deleteSession(id: string): Promise<void> {
    this.ensureDb();
    try {
      this.db.execute('DELETE FROM parsed_data WHERE session_id = ?', [id]);
      this.db.execute('DELETE FROM capture_sessions WHERE id = ?', [id]);
    } catch (error) {
      throw new Error(`Failed to delete session: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  // ============================================================
  // 解析数据 CRUD
  // ============================================================

  /**
   * 保存解析数据
   * @param data 解析数据对象
   */
  async saveParsedData(data: ParsedData): Promise<void> {
    this.ensureDb();
    const id = `${data.sessionId}_${data.parsedAt}`;
    try {
      this.db.execute(
        `INSERT OR REPLACE INTO parsed_data (id, session_id, data_type, data_json, parsed_at, status)
         VALUES (?, ?, 'full', ?, ?, ?)`,
        [id, data.sessionId, JSON.stringify(data), data.parsedAt, data.status],
      );
    } catch (error) {
      throw new Error(`Failed to save parsed data: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * 获取指定会话的解析数据
   * @param sessionId 会话 ID
   * @returns 解析数据或 null
   */
  async getParsedData(sessionId: string): Promise<ParsedData | null> {
    this.ensureDb();
    try {
      const results = this.db.executeSql(
        'SELECT * FROM parsed_data WHERE session_id = ? ORDER BY parsed_at DESC LIMIT 1',
        [sessionId],
      );

      if (results.length === 0) return null;
      const record = results[0] as unknown as ParsedDataRecord;
      return JSON.parse(record.data_json) as ParsedData;
    } catch (error) {
      throw new Error(`Failed to get parsed data: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * 获取所有解析数据
   * @returns 解析数据列表
   */
  async getAllParsedData(): Promise<ParsedData[]> {
    this.ensureDb();
    try {
      const results = this.db.executeSql(
        'SELECT * FROM parsed_data ORDER BY parsed_at DESC',
      );

      return results.map((row: Record<string, unknown>) => {
        const record = row as unknown as ParsedDataRecord;
        return JSON.parse(record.data_json) as ParsedData;
      });
    } catch (error) {
      throw new Error(`Failed to get all parsed data: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  // ============================================================
  // API 配置 CRUD
  // ============================================================

  /**
   * 保存 API 配置
   * @param configType 配置类型 ('llm' | 'tts')
   * @param config 配置对象
   * @param isDefault 是否设为默认
   */
  async saveApiConfig(
    configType: 'llm' | 'tts',
    config: LlmConfig | TtsConfig,
    isDefault: boolean = false,
  ): Promise<string> {
    this.ensureDb();
    const id = `${configType}_${config.provider}_${Date.now()}`;
    const now = new Date().toISOString();

    try {
      this.db.execute(
        `INSERT INTO api_configs (id, config_type, provider, config_json, is_default, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [id, configType, config.provider, JSON.stringify(config), isDefault ? 1 : 0, now, now],
      );

      // 如果设为默认，取消其他同类型配置的默认状态
      if (isDefault) {
        this.db.execute(
          'UPDATE api_configs SET is_default = 0 WHERE config_type = ? AND id != ?',
          [configType, id],
        );
      }

      return id;
    } catch (error) {
      throw new Error(`Failed to save API config: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * 获取指定类型的 API 配置
   * @param configType 配置类型
   * @returns 配置列表
   */
  async getApiConfigs(configType: 'llm' | 'tts'): Promise<(LlmConfig | TtsConfig)[]> {
    this.ensureDb();
    try {
      const results = this.db.executeSql(
        'SELECT * FROM api_configs WHERE config_type = ? ORDER BY updated_at DESC',
        [configType],
      );

      return results.map((row: Record<string, unknown>) => {
        const record = row as unknown as ApiConfigRecord;
        return JSON.parse(record.config_json) as LlmConfig | TtsConfig;
      });
    } catch (error) {
      throw new Error(`Failed to get API configs: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * 获取默认 API 配置
   * @param configType 配置类型
   * @returns 默认配置或 null
   */
  async getDefaultApiConfig(configType: 'llm' | 'tts'): Promise<LlmConfig | TtsConfig | null> {
    this.ensureDb();
    try {
      const results = this.db.executeSql(
        'SELECT * FROM api_configs WHERE config_type = ? AND is_default = 1 LIMIT 1',
        [configType],
      );

      if (results.length === 0) return null;
      const record = results[0] as unknown as ApiConfigRecord;
      return JSON.parse(record.config_json) as LlmConfig | TtsConfig;
    } catch (error) {
      throw new Error(`Failed to get default API config: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * 删除 API 配置
   * @param id 配置 ID
   */
  async deleteApiConfig(id: string): Promise<void> {
    this.ensureDb();
    try {
      this.db.execute('DELETE FROM api_configs WHERE id = ?', [id]);
    } catch (error) {
      throw new Error(`Failed to delete API config: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  // ============================================================
  // Avatar 配置 CRUD
  // ============================================================

  /**
   * 保存 Avatar 配置
   * @param config Avatar 配置对象
   */
  async saveAvatarConfig(config: AvatarConfig): Promise<void> {
    this.ensureDb();
    try {
      this.db.execute(
        `INSERT OR REPLACE INTO avatar_configs (id, name, config_json, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?)`,
        [config.id, config.name, JSON.stringify(config), config.createdAt, config.updatedAt],
      );
    } catch (error) {
      throw new Error(`Failed to save avatar config: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * 获取所有 Avatar 配置
   * @returns Avatar 配置列表
   */
  async getAvatarConfigs(): Promise<AvatarConfig[]> {
    this.ensureDb();
    try {
      const results = this.db.executeSql(
        'SELECT * FROM avatar_configs ORDER BY updated_at DESC',
      );

      return results.map((row: Record<string, unknown>) => {
        const record = row as unknown as AvatarConfigRecord;
        return JSON.parse(record.config_json) as AvatarConfig;
      });
    } catch (error) {
      throw new Error(`Failed to get avatar configs: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * 获取单个 Avatar 配置
   * @param id 配置 ID
   * @returns Avatar 配置或 null
   */
  async getAvatarConfig(id: string): Promise<AvatarConfig | null> {
    this.ensureDb();
    try {
      const results = this.db.executeSql(
        'SELECT * FROM avatar_configs WHERE id = ?',
        [id],
      );

      if (results.length === 0) return null;
      const record = results[0] as unknown as AvatarConfigRecord;
      return JSON.parse(record.config_json) as AvatarConfig;
    } catch (error) {
      throw new Error(`Failed to get avatar config: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * 删除 Avatar 配置
   * @param id 配置 ID
   */
  async deleteAvatarConfig(id: string): Promise<void> {
    this.ensureDb();
    try {
      this.db.execute('DELETE FROM avatar_configs WHERE id = ?', [id]);
    } catch (error) {
      throw new Error(`Failed to delete avatar config: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  // ============================================================
  // 辅助方法
  // ============================================================

  /** 确保数据库已初始化 */
  private ensureDb(): void {
    if (!this.db) {
      throw new Error('Database not initialized. Call init() first.');
    }
  }

  /** 数据库记录转会话对象 */
  private recordToSession(record: SessionRecord): CaptureSession {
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

    return {
      id: record.id,
      name: record.name,
      mode: record.mode as CaptureMode,
      currentPhase: record.current_phase as CapturePhase,
      phaseProgress: record.phase_progress,
      status: record.status as CaptureSession['status'],
      createdAt: record.created_at,
      updatedAt: record.updated_at,
      completedAt: record.completed_at || undefined,
      videoPaths,
      audioPaths,
      error: record.error || undefined,
    };
  }

  /** 关闭数据库连接 */
  async close(): Promise<void> {
    if (this.db) {
      try {
        this.db.close();
      } catch {
        // 忽略关闭错误
      }
      this.db = null;
    }
  }
}
