/**
 * GitHub API 服务
 * 用于数据备份到 GitHub 仓库
 */

import type { GitHubConfig, GitHubRepository, GitHubUploadResult } from '../../types';

// ============================================================
// GitHub 服务类
// ============================================================

/** GitHub API 服务 */
export class GitHubService {
  private config: GitHubConfig | null = null;
  private baseUrl = 'https://api.github.com';

  /**
   * 使用 Personal Access Token 进行认证
   * @param token GitHub Personal Access Token
   */
  authenticate(token: string): void {
    this.config = {
      token,
      owner: '',
      repo: '',
      branch: 'main',
      autoBackup: false,
      autoBackupInterval: 24,
    };
  }

  /**
   * 设置 GitHub 配置
   * @param config 完整的 GitHub 配置
   */
  setConfig(config: GitHubConfig): void {
    this.config = config;
  }

  /**
   * 获取请求头
   * @returns HTTP 请求头
   */
  private getHeaders(): Record<string, string> {
    if (!this.config?.token) {
      throw new Error('GitHub token not configured. Call authenticate() first.');
    }
    return {
      Authorization: `Bearer ${this.config.token}`,
      Accept: 'application/vnd.github.v3+json',
      'Content-Type': 'application/json',
      'User-Agent': 'TwinCapture',
    };
  }

  /**
   * 上传单个文件到 GitHub 仓库
   * @param path 文件路径 (如 "data/session_001.json")
   * @param content 文件内容 (将被 Base64 编码)
   * @param message 提交信息
   * @returns 上传结果
   */
  async uploadFile(
    path: string,
    content: string,
    message: string,
  ): Promise<GitHubUploadResult> {
    if (!this.config?.owner || !this.config?.repo) {
      throw new Error('GitHub owner and repo not configured.');
    }

    try {
      // 检查文件是否已存在
      let sha: string | undefined;
      try {
        const existingFile = await fetch(
          `${this.baseUrl}/repos/${this.config.owner}/${this.config.repo}/contents/${path}`,
          {
            method: 'GET',
            headers: this.getHeaders(),
          },
        );
        if (existingFile.ok) {
          const data = await existingFile.json();
          sha = data.sha;
        }
      } catch {
        // 文件不存在，继续创建
      }

      const base64Content = this.encodeBase64(content);

      const body: Record<string, unknown> = {
        message,
        content: base64Content,
        branch: this.config.branch,
      };
      if (sha) {
        body.sha = sha;
      }

      const response = await fetch(
        `${this.baseUrl}/repos/${this.config.owner}/${this.config.repo}/contents/${path}`,
        {
          method: 'PUT',
          headers: this.getHeaders(),
          body: JSON.stringify(body),
        },
      );

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`GitHub upload failed (${response.status}): ${errorText}`);
      }

      const data = await response.json();
      return {
        commitSha: data.commit?.sha || '',
        path,
        success: true,
      };
    } catch (error) {
      if (error instanceof Error) {
        return { commitSha: '', path, success: false, error: error.message };
      }
      return { commitSha: '', path, success: false, error: 'Unknown error' };
    }
  }

  /**
   * 使用 Git Trees API 批量上传多个文件
   * @param files 文件映射 { 路径: 内容 }
   * @param message 提交信息
   * @returns 上传结果列表
   */
  async uploadDirectory(
    files: Record<string, string>,
    message: string,
  ): Promise<GitHubUploadResult[]> {
    if (!this.config?.owner || !this.config?.repo) {
      throw new Error('GitHub owner and repo not configured.');
    }

    try {
      // 1. 获取当前分支的最新 commit SHA
      const refResponse = await fetch(
        `${this.baseUrl}/repos/${this.config.owner}/${this.config.repo}/git/ref/heads/${this.config.branch}`,
        {
          method: 'GET',
          headers: this.getHeaders(),
        },
      );

      if (!refResponse.ok) {
        throw new Error(`Failed to get branch ref: ${refResponse.status}`);
      }

      const refData = await refResponse.json();
      const latestCommitSha = refData.object.sha;

      // 2. 创建 blobs
      const blobResults = await Promise.all(
        Object.entries(files).map(async ([path, content]) => {
          const blobResponse = await fetch(
            `${this.baseUrl}/repos/${this.config.owner}/${this.config.repo}/git/blobs`,
            {
              method: 'POST',
              headers: this.getHeaders(),
              body: JSON.stringify({
                content,
                encoding: 'utf-8',
              }),
            },
          );

          if (!blobResponse.ok) {
            throw new Error(`Failed to create blob for ${path}`);
          }

          const blobData = await blobResponse.json();
          return { path, sha: blobData.sha as string };
        }),
      );

      // 3. 创建 tree
      const treeItems = blobResults.map(({ path, sha }) => ({
        path,
        mode: '100644' as const,
        type: 'blob' as const,
        sha,
      }));

      const treeResponse = await fetch(
        `${this.baseUrl}/repos/${this.config.owner}/${this.config.repo}/git/trees`,
        {
          method: 'POST',
          headers: this.getHeaders(),
          body: JSON.stringify({
            base_tree: latestCommitSha,
            tree: treeItems,
          }),
        },
      );

      if (!treeResponse.ok) {
        throw new Error(`Failed to create tree: ${treeResponse.status}`);
      }

      const treeData = await treeResponse.json();

      // 4. 创建 commit
      const commitResponse = await fetch(
        `${this.baseUrl}/repos/${this.config.owner}/${this.config.repo}/git/commits`,
        {
          method: 'POST',
          headers: this.getHeaders(),
          body: JSON.stringify({
            message,
            tree: treeData.sha,
            parents: [latestCommitSha],
          }),
        },
      );

      if (!commitResponse.ok) {
        throw new Error(`Failed to create commit: ${commitResponse.status}`);
      }

      const commitData = await commitResponse.json();

      // 5. 更新分支引用
      const updateRefResponse = await fetch(
        `${this.baseUrl}/repos/${this.config.owner}/${this.config.repo}/git/refs/heads/${this.config.branch}`,
        {
          method: 'PATCH',
          headers: this.getHeaders(),
          body: JSON.stringify({
            sha: commitData.sha,
          }),
        },
      );

      if (!updateRefResponse.ok) {
        throw new Error(`Failed to update ref: ${updateRefResponse.status}`);
      }

      return Object.keys(files).map((path) => ({
        commitSha: commitData.sha,
        path,
        success: true,
      }));
    } catch (error) {
      if (error instanceof Error) {
        return Object.keys(files).map((path) => ({
          commitSha: '',
          path,
          success: false,
          error: error.message,
        }));
      }
      return Object.keys(files).map((path) => ({
        commitSha: '',
        path,
        success: false,
        error: 'Unknown error',
      }));
    }
  }

  /**
   * 创建新的 GitHub 仓库
   * @param name 仓库名称
   * @param isPrivate 是否私有
   * @returns 仓库信息
   */
  async createRepository(
    name: string,
    isPrivate: boolean = true,
  ): Promise<GitHubRepository> {
    try {
      const response = await fetch(`${this.baseUrl}/user/repos`, {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify({
          name,
          private: isPrivate,
          description: 'TwinCapture data backup repository',
          auto_init: true,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to create repository (${response.status}): ${errorText}`);
      }

      const data = await response.json();
      return {
        id: data.id,
        name: data.name,
        full_name: data.full_name,
        private: data.private,
        description: data.description,
        html_url: data.html_url,
      };
    } catch (error) {
      if (error instanceof Error) {
        throw new Error(`Create repository failed: ${error.message}`);
      }
      throw new Error('Create repository failed: Unknown error');
    }
  }

  /**
   * 列出当前用户的仓库
   * @returns 仓库列表
   */
  async listRepositories(): Promise<GitHubRepository[]> {
    try {
      const response = await fetch(`${this.baseUrl}/user/repos?sort=updated&per_page=100`, {
        method: 'GET',
        headers: this.getHeaders(),
      });

      if (!response.ok) {
        throw new Error(`Failed to list repositories: ${response.status}`);
      }

      const data = await response.json();
      return data.map(
        (repo: {
          id: number;
          name: string;
          full_name: string;
          private: boolean;
          description?: string;
          html_url: string;
        }) => ({
          id: repo.id,
          name: repo.name,
          full_name: repo.full_name,
          private: repo.private,
          description: repo.description,
          html_url: repo.html_url,
        }),
      );
    } catch (error) {
      if (error instanceof Error) {
        throw new Error(`List repositories failed: ${error.message}`);
      }
      throw new Error('List repositories failed: Unknown error');
    }
  }

  /**
   * 验证当前配置是否有效
   * @returns 是否有效
   */
  async validateConfig(): Promise<boolean> {
    if (!this.config?.token) return false;

    try {
      const response = await fetch(`${this.baseUrl}/user`, {
        method: 'GET',
        headers: this.getHeaders(),
      });
      return response.ok;
    } catch {
      return false;
    }
  }

  /**
   * 获取当前认证用户信息
   * @returns 用户信息
   */
  async getCurrentUser(): Promise<{ login: string; name: string; avatar_url: string } | null> {
    try {
      const response = await fetch(`${this.baseUrl}/user`, {
        method: 'GET',
        headers: this.getHeaders(),
      });

      if (!response.ok) return null;

      const data = await response.json();
      return {
        login: data.login,
        name: data.name || data.login,
        avatar_url: data.avatar_url,
      };
    } catch {
      return null;
    }
  }

  /** 字符串转 Base64 (Unicode 安全) */
  private encodeBase64(str: string): string {
    const bytes = new TextEncoder().encode(str);
    let binary = '';
    for (let i = 0; i < bytes.length; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  }
}
