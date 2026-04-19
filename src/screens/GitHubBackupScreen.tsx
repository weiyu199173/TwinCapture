/**
 * GitHub 备份屏幕
 * 管理 GitHub 仓库备份功能
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  SafeAreaView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { GitHubService } from '../services/api/github';
import { useAppSettings, useAppStore } from '../stores/useAppStore';
import type { GitHubConfig, GitHubRepository } from '../types';

/** GitHub 备份屏幕组件 */
export default function GitHubBackupScreen(): React.ReactElement {
  const { settings, setGithubConfig } = useAppSettings();
  const { state } = useAppStore();
  const githubService = new GitHubService();

  const [token, setToken] = useState(settings.githubConfig?.token || '');
  const [owner, setOwner] = useState(settings.githubConfig?.owner || '');
  const [repo, setRepo] = useState(settings.githubConfig?.repo || '');
  const [branch, setBranch] = useState(settings.githubConfig?.branch || 'main');
  const [autoBackup, setAutoBackup] = useState(
    settings.githubConfig?.autoBackup || false,
  );
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [repositories, setRepositories] = useState<GitHubRepository[]>([]);
  const [userInfo, setUserInfo] = useState<{
    login: string;
    name: string;
    avatar_url: string;
  } | null>(null);
  const [showRepoList, setShowRepoList] = useState(false);

  // 检查现有配置
  useEffect(() => {
    if (settings.githubConfig?.token) {
      githubService.setConfig(settings.githubConfig);
      checkAuthentication();
    }
  }, []);

  /** 检查认证状态 */
  const checkAuthentication = async () => {
    setIsLoading(true);
    try {
      const valid = await githubService.validateConfig();
      setIsAuthenticated(valid);

      if (valid) {
        const user = await githubService.getCurrentUser();
        setUserInfo(user);
        loadRepositories();
      }
    } catch (error) {
      setIsAuthenticated(false);
    } finally {
      setIsLoading(false);
    }
  };

  /** 加载仓库列表 */
  const loadRepositories = async () => {
    try {
      const repos = await githubService.listRepositories();
      setRepositories(repos);
    } catch (error) {
      console.error('Failed to load repositories:', error);
    }
  };

  /** 保存配置 */
  const handleSaveConfig = useCallback(() => {
    if (!token.trim()) {
      Alert.alert('错误', '请输入 GitHub Token');
      return;
    }

    const config: GitHubConfig = {
      token: token.trim(),
      owner: owner.trim(),
      repo: repo.trim(),
      branch: branch.trim() || 'main',
      autoBackup,
      autoBackupInterval: 24,
    };

    setGithubConfig(config);
    githubService.setConfig(config);
    checkAuthentication();
    Alert.alert('成功', 'GitHub 配置已保存');
  }, [token, owner, repo, branch, autoBackup, setGithubConfig]);

  /** 认证 */
  const handleAuthenticate = useCallback(async () => {
    if (!token.trim()) {
      Alert.alert('错误', '请输入 GitHub Token');
      return;
    }

    setIsLoading(true);
    try {
      githubService.authenticate(token.trim());
      const valid = await githubService.validateConfig();

      if (valid) {
        setIsAuthenticated(true);
        const user = await githubService.getCurrentUser();
        setUserInfo(user);
        loadRepositories();
        Alert.alert('认证成功', `欢迎, ${user?.name || user?.login || ''}`);
      } else {
        setIsAuthenticated(false);
        Alert.alert('认证失败', 'Token 无效或已过期');
      }
    } catch (error) {
      setIsAuthenticated(false);
      Alert.alert('认证失败', error instanceof Error ? error.message : '未知错误');
    } finally {
      setIsLoading(false);
    }
  }, [token]);

  /** 创建新仓库 */
  const handleCreateRepo = useCallback(async () => {
    if (!repo.trim()) {
      Alert.alert('错误', '请输入仓库名称');
      return;
    }

    setIsLoading(true);
    try {
      const newRepo = await githubService.createRepository(repo.trim(), true);
      setOwner(newRepo.full_name.split('/')[0]);
      setRepositories([newRepo, ...repositories]);
      Alert.alert('创建成功', `仓库 ${newRepo.full_name} 已创建`);
    } catch (error) {
      Alert.alert('创建失败', error instanceof Error ? error.message : '未知错误');
    } finally {
      setIsLoading(false);
    }
  }, [repo, repositories]);

  /** 执行备份 */
  const handleBackup = useCallback(async () => {
    if (!isAuthenticated || !owner || !repo) {
      Alert.alert('错误', '请先完成认证和仓库配置');
      return;
    }

    setIsLoading(true);
    try {
      // 模拟备份数据
      const backupData: Record<string, string> = {
        'sessions/metadata.json': JSON.stringify(
          state.sessions.map((s) => ({
            id: s.id,
            name: s.name,
            mode: s.mode,
            status: s.status,
            createdAt: s.createdAt,
          })),
          null,
          2,
        ),
        'settings/config.json': JSON.stringify(settings, null, 2),
        `backup_${new Date().toISOString().split('T')[0]}.json`: JSON.stringify({
          version: '1.0.0',
          exportedAt: new Date().toISOString(),
          sessionCount: state.sessions.length,
        }),
      };

      const results = await githubService.uploadDirectory(
        backupData,
        `TwinCapture backup - ${new Date().toLocaleString('zh-CN')}`,
      );

      const successCount = results.filter((r) => r.success).length;
      Alert.alert(
        '备份完成',
        `成功上传 ${successCount}/${results.length} 个文件`,
      );
    } catch (error) {
      Alert.alert('备份失败', error instanceof Error ? error.message : '未知错误');
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated, owner, repo, state.sessions, settings]);

  /** 选择仓库 */
  const handleSelectRepo = (repository: GitHubRepository) => {
    const parts = repository.full_name.split('/');
    setOwner(parts[0]);
    setRepo(parts[1]);
    setShowRepoList(false);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* 认证状态 */}
        <View style={styles.authCard}>
          {isLoading ? (
            <ActivityIndicator color="#6C63FF" size="large" />
          ) : isAuthenticated && userInfo ? (
            <View style={styles.authInfo}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>
                  {userInfo.name?.[0] || userInfo.login[0]}
                </Text>
              </View>
              <View style={styles.authDetails}>
                <Text style={styles.authName}>{userInfo.name}</Text>
                <Text style={styles.authLogin}>@{userInfo.login}</Text>
              </View>
              <View style={styles.authBadge}>
                <Text style={styles.authBadgeText}>已认证</Text>
              </View>
            </View>
          ) : (
            <View style={styles.authUnauthenticated}>
              <Text style={styles.authUnauthText}>未认证</Text>
              <Text style={styles.authUnauthHint}>
                输入 GitHub Personal Access Token 开始
              </Text>
            </View>
          )}
        </View>

        {/* Token 输入 */}
        <View style={styles.section}>
          <Text style={styles.label}>Personal Access Token</Text>
          <TextInput
            style={styles.input}
            value={token}
            onChangeText={setToken}
            placeholder="ghp_xxxxxxxxxxxx"
            placeholderTextColor="#666666"
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
          />
          <Text style={styles.hint}>
            需要 repo 和 user 权限的 GitHub PAT
          </Text>
        </View>

        {/* 仓库配置 */}
        <View style={styles.section}>
          <Text style={styles.label}>仓库配置</Text>
          <View style={styles.inputRow}>
            <TextInput
              style={[styles.input, { flex: 1 }]}
              value={owner}
              onChangeText={setOwner}
              placeholder="所有者"
              placeholderTextColor="#666666"
              autoCapitalize="none"
              autoCorrect={false}
            />
            <Text style={styles.inputSeparator}>/</Text>
            <TextInput
              style={[styles.input, { flex: 1 }]}
              value={repo}
              onChangeText={setRepo}
              placeholder="仓库名"
              placeholderTextColor="#666666"
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>

          <View style={styles.repoActions}>
            <TouchableOpacity
              style={styles.repoButton}
              onPress={() => setShowRepoList(!showRepoList)}
              disabled={!isAuthenticated}
            >
              <Text style={styles.repoButtonText}>选择仓库</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.repoButton}
              onPress={handleCreateRepo}
              disabled={!isAuthenticated || !repo.trim()}
            >
              <Text style={styles.repoButtonText}>创建新仓库</Text>
            </TouchableOpacity>
          </View>

          {/* 仓库列表 */}
          {showRepoList && repositories.length > 0 && (
            <View style={styles.repoList}>
              {repositories.slice(0, 10).map((r) => (
                <TouchableOpacity
                  key={r.id}
                  style={styles.repoItem}
                  onPress={() => handleSelectRepo(r)}
                >
                  <Text style={styles.repoItemName}>{r.full_name}</Text>
                  <Text style={styles.repoItemDesc}>
                    {r.private ? '私有' : '公开'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>

        {/* 分支 */}
        <View style={styles.section}>
          <Text style={styles.label}>分支</Text>
          <TextInput
            style={styles.input}
            value={branch}
            onChangeText={setBranch}
            placeholder="main"
            placeholderTextColor="#666666"
            autoCapitalize="none"
            autoCorrect={false}
          />
        </View>

        {/* 自动备份 */}
        <View style={styles.section}>
          <View style={styles.switchRow}>
            <View style={styles.switchInfo}>
              <Text style={styles.switchLabel}>自动备份</Text>
              <Text style={styles.switchHint}>每24小时自动备份一次</Text>
            </View>
            <TouchableOpacity
              style={[
                styles.switch,
                autoBackup ? styles.switchOn : styles.switchOff,
              ]}
              onPress={() => setAutoBackup(!autoBackup)}
            >
              <View
                style={[
                  styles.switchThumb,
                  autoBackup && styles.switchThumbOn,
                ]}
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* 操作按钮 */}
        <View style={styles.actions}>
          {!isAuthenticated ? (
            <TouchableOpacity
              style={styles.primaryButton}
              onPress={handleAuthenticate}
              disabled={isLoading || !token.trim()}
            >
              <Text style={styles.primaryButtonText}>认证</Text>
            </TouchableOpacity>
          ) : (
            <>
              <TouchableOpacity
                style={styles.primaryButton}
                onPress={handleSaveConfig}
                disabled={isLoading}
              >
                <Text style={styles.primaryButtonText}>保存配置</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.backupButton}
                onPress={handleBackup}
                disabled={isLoading || !owner || !repo}
              >
                <Text style={styles.backupButtonText}>立即备份</Text>
              </TouchableOpacity>
            </>
          )}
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
    padding: 16,
    paddingBottom: 40,
  },
  authCard: {
    backgroundColor: '#1a1a2e',
    borderRadius: 12,
    padding: 20,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#2a2a4a',
    alignItems: 'center',
    minHeight: 80,
    justifyContent: 'center',
  },
  authInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#6C63FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarText: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: '700',
  },
  authDetails: {
    flex: 1,
  },
  authName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ffffff',
  },
  authLogin: {
    fontSize: 13,
    color: '#888888',
    marginTop: 2,
  },
  authBadge: {
    backgroundColor: '#00d26a33',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  authBadgeText: {
    color: '#00d26a',
    fontSize: 12,
    fontWeight: '600',
  },
  authUnauthenticated: {
    alignItems: 'center',
  },
  authUnauthText: {
    fontSize: 16,
    color: '#888888',
    fontWeight: '600',
  },
  authUnauthHint: {
    fontSize: 13,
    color: '#666666',
    marginTop: 4,
  },
  section: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#cccccc',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#1a1a2e',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: '#ffffff',
    fontSize: 15,
    borderWidth: 1,
    borderColor: '#2a2a4a',
  },
  hint: {
    fontSize: 12,
    color: '#666666',
    marginTop: 6,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  inputSeparator: {
    color: '#888888',
    fontSize: 18,
    fontWeight: '700',
  },
  repoActions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
  repoButton: {
    backgroundColor: '#2a2a4a',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  repoButtonText: {
    color: '#6C63FF',
    fontSize: 13,
    fontWeight: '500',
  },
  repoList: {
    backgroundColor: '#1a1a2e',
    borderRadius: 10,
    marginTop: 8,
    borderWidth: 1,
    borderColor: '#2a2a4a',
    overflow: 'hidden',
  },
  repoItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#2a2a4a',
  },
  repoItemName: {
    fontSize: 14,
    color: '#ffffff',
    fontWeight: '500',
  },
  repoItemDesc: {
    fontSize: 12,
    color: '#888888',
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#1a1a2e',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#2a2a4a',
  },
  switchInfo: {
    flex: 1,
  },
  switchLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: '#ffffff',
  },
  switchHint: {
    fontSize: 12,
    color: '#888888',
    marginTop: 2,
  },
  switch: {
    width: 48,
    height: 28,
    borderRadius: 14,
    padding: 2,
  },
  switchOn: {
    backgroundColor: '#6C63FF',
  },
  switchOff: {
    backgroundColor: '#2a2a4a',
  },
  switchThumb: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#ffffff',
  },
  switchThumbOn: {
    alignSelf: 'flex-end',
  },
  actions: {
    gap: 12,
    marginTop: 8,
  },
  primaryButton: {
    backgroundColor: '#6C63FF',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  primaryButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  backupButton: {
    backgroundColor: '#00d26a',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  backupButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
});
