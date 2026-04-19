# TwinCapture 产品需求文档（PRD）

> **文档版本**：v1.0
> **创建日期**：2026-04-19
> **文档状态**：初稿
> **产品名称**：TwinCapture（暂定名）
> **文档作者**：产品团队

---

## 目录

1. [产品概述](#1-产品概述)
2. [用户画像](#2-用户画像)
3. [功能需求](#3-功能需求)
4. [信息架构](#4-信息架构)
5. [页面流程图](#5-页面流程图)
6. [技术架构](#6-技术架构)
7. [数据模型](#7-数据模型)
8. [API 接口设计](#8-api-接口设计)
9. [非功能需求](#9-非功能需求)
10. [开发路线图](#10-开发路线图)
11. [附录](#11-附录)

---

## 1. 产品概述

### 1.1 产品定义

TwinCapture 是一款单机移动应用，让普通用户通过手机拍摄结构化视频，采集"外貌+语音+行为+语言+性格+思维+心理+学习"八维数据，在本地存储并解析，接入用户自己的大模型 API 后可生成可交互的全身 3D 数字人，并支持将数据备份到用户自己的 GitHub 仓库。

### 1.2 产品定位

| 维度 | 描述 |
|------|------|
| 产品类型 | 单机移动应用（iOS / Android） |
| 核心价值 | 让普通用户以极低成本创建自己的数字孪生 |
| 使用场景 | 个人数字分身、亲人记忆保存、AI 交互体验 |
| 数据归属 | 数据完全归用户所有，不上传至任何第三方服务器 |

### 1.3 核心差异化

| 差异化点 | 说明 |
|----------|------|
| 数据主权 | 所有采集数据、解析结果均存储在用户设备本地，不经过任何云端中转 |
| 单机离线采集 | 视频拍摄过程完全离线，无需网络连接 |
| 用户自有 API | 用户自行配置 TTS/LLM API Key，不绑定任何特定服务商 |
| 开放备份 | 支持备份到用户自己的 GitHub 仓库，数据格式开放透明 |

### 1.4 产品愿景

让每个人都能轻松拥有自己的数字孪生，以隐私安全的方式保存和延续个人特征。

---

## 2. 用户画像

### 2.1 主要用户画像

#### 画像 A：科技爱好者「探索者」

| 属性 | 描述 |
|------|------|
| 年龄 | 25-40 岁 |
| 职业 | 互联网从业者、工程师、产品经理 |
| 技术水平 | 中高，熟悉 API 配置、GitHub 等工具 |
| 核心诉求 | 体验前沿 AI 技术，创建自己的数字分身 |
| 痛点 | 现有数字人产品数据不透明、隐私风险高、定制化程度低 |
| 使用频率 | 高频，愿意花 30-60 分钟完成完整采集 |

#### 画像 B：家庭守护者「纪念者」

| 属性 | 描述 |
|------|------|
| 年龄 | 30-55 岁 |
| 职业 | 各行各业，非技术背景 |
| 技术水平 | 中低，能使用智能手机，需要引导式操作 |
| 核心诉求 | 为年迈父母或年幼子女创建数字孪生，保存珍贵记忆 |
| 痛点 | 担心亲人老去后失去其声音、表情和行为特征 |
| 使用频率 | 中频，可能为多位家人分别采集 |

#### 画像 C：内容创作者「创新者」

| 属性 | 描述 |
|------|------|
| 年龄 | 20-35 岁 |
| 职业 | 自媒体创作者、主播、虚拟主播 |
| 技术水平 | 中高，熟悉数字内容制作工具 |
| 核心诉求 | 快速生成虚拟形象用于内容创作 |
| 痛点 | 传统虚拟形象制作成本高、周期长、不够逼真 |
| 使用频率 | 高频，反复迭代优化数字人效果 |

### 2.2 用户需求优先级矩阵

| 需求 | 画像 A | 画像 B | 画像 C | 优先级 |
|------|--------|--------|--------|--------|
| 简单易用的拍摄引导 | 中 | 高 | 中 | P0 |
| 数据隐私安全 | 高 | 高 | 中 | P0 |
| 逼真的 3D 数字人 | 高 | 中 | 高 | P0 |
| 语音克隆与对话 | 高 | 高 | 高 | P0 |
| GitHub 备份 | 高 | 低 | 中 | P1 |
| 多种采集模式 | 中 | 高 | 中 | P1 |
| 自定义 VRM Avatar | 高 | 低 | 高 | P1 |
| 心理画像报告 | 中 | 中 | 低 | P2 |

---

## 3. 功能需求

### 3.1 模块 1：数据采集

#### 3.1.1 功能概述

引导用户通过结构化视频拍摄，采集八维数据（外貌、语音、行为、语言、性格、思维、心理、学习）。拍摄过程完全离线，支持三种时长模式。

#### 3.1.2 采集阶段设计（V3.0 方案）

采集流程分为 8 个阶段，每个阶段针对不同维度的数据：

| 阶段 | 名称 | 采集维度 | 时长（标准模式） | 核心内容 |
|------|------|----------|------------------|----------|
| S1 | 静态外貌 | 外貌 | 3 分钟 | 正面、侧面、45 度多角度静态拍摄 |
| S2 | 表情采集 | 外貌 + 行为 | 4 分钟 | 引导用户做出喜怒哀乐等基本表情 |
| S3 | 语音基础 | 语音 | 3 分钟 | 朗读标准文本，采集基础音色特征 |
| S4 | 自然对话 | 语音 + 语言 + 行为 | 5 分钟 | 回答开放性问题，采集自然语言风格 |
| S5 | 情境模拟 | 性格 + 思维 + 心理 | 5 分钟 | 设定情境问题，观察反应和决策模式 |
| S6 | 深度访谈 | 思维 + 心理 + 学习 | 4 分钟 | 深入探讨价值观、学习偏好 |
| S7 | 自由表达 | 语言 + 性格 | 3 分钟 | 自由讲述一段经历或观点 |
| S8 | 补充采集 | 全维度 | 2 分钟 | 补充拍摄不足的维度 |

#### 3.1.3 拍摄模式

| 模式 | 总时长 | 适用场景 | 各阶段调整 |
|------|--------|----------|------------|
| 快速模式 | 15 分钟 | 快速体验、测试 | 每阶段精简至核心任务 |
| 标准模式 | 25-30 分钟 | 日常使用 | 完整 8 阶段标准时长 |
| 极致模式 | 45-60 分钟 | 高质量数字人 | 每阶段增加额外采集内容 |

#### 3.1.4 实时拍摄质量检测

| 检测项 | 检测内容 | 判定标准 | 反馈方式 |
|--------|----------|----------|----------|
| 光线检测 | 环境光照强度 | 面部区域亮度 80-250 lux | 实时指示条 + 文字提示 |
| 对焦检测 | 面部清晰度 | 面部关键点清晰度评分 > 0.7 | 实时指示条 + 文字提示 |
| 音频检测 | 麦克风音量与信噪比 | 音量 -20dB ~ -6dB，SNR > 20dB | 实时音量波形 + 文字提示 |
| 构图检测 | 人脸位置与大小 | 面部占画面 30%-60%，居中 | 引导框 + 箭头提示 |
| 遮挡检测 | 面部遮挡情况 | 面部可见区域 > 80% | 文字提示 + 高亮遮挡区域 |

#### 3.1.5 拍摄进度追踪

- 全局进度条：显示整体采集进度（已完成阶段 / 总阶段）
- 阶段进度条：显示当前阶段内子任务进度
- 数据维度覆盖热力图：实时展示八维数据采集覆盖度
- 暂停/恢复：支持中途暂停，下次从断点继续
- 重拍机制：支持对单个阶段重新拍摄

#### 3.1.6 功能需求明细

| 需求编号 | 功能点 | 描述 | 优先级 |
|----------|--------|------|--------|
| F1-001 | 采集模式选择 | 用户可选择快速/标准/极致三种模式 | P0 |
| F1-002 | 阶段引导页 | 每个阶段开始前展示目标、要求、示例 | P0 |
| F1-003 | 实时质量检测 | 拍摄过程中实时检测光线、对焦、音频 | P0 |
| F1-004 | 拍摄倒计时 | 每个阶段/子任务有明确时间提示 | P0 |
| F1-005 | 进度追踪 | 全局 + 阶段级进度展示 | P0 |
| F1-006 | 暂停/恢复 | 支持中途暂停和断点续拍 | P0 |
| F1-007 | 重拍机制 | 支持对已完成阶段重新拍摄 | P1 |
| F1-008 | 采集预检 | 拍摄前检测设备存储空间、摄像头、麦克风 | P0 |
| F1-009 | 提示文案展示 | 每个阶段展示引导性问题和提示文案 | P0 |
| F1-010 | 拍摄完成确认 | 每个阶段结束后预览并确认 | P1 |

---

### 3.2 模块 2：数据解析

#### 3.2.1 功能概述

对采集的视频数据进行多维度解析，提取面部特征、语音特征、语言特征，生成心理画像和学习档案。解析优先在本地完成，部分复杂分析可调用用户配置的云端 API。

#### 3.2.2 解析流程

```
视频文件 → 逐帧提取 → 多维度并行解析 → 结果聚合 → 存储
                ├── 面部关键点检测（478 点）
                ├── 骨骼关键点检测（33 点）
                ├── 音频特征提取
                ├── 语音转文本（ASR）
                ├── 文本分析（语言风格、人格推断）
                ├── 情感分析
                └── 心理画像生成
```

#### 3.2.3 解析维度详述

**维度 1：面部特征提取**

| 提取项 | 方法 | 输出 |
|--------|------|------|
| 面部关键点 | MediaPipe Face Mesh（478 点） | 每帧 478 个 (x, y, z) 坐标 |
| 面部表情分类 | 基于关键点的表情识别模型 | 每帧表情标签 + 置信度 |
| 头部姿态 | 基于关键点计算 | 每帧 (pitch, yaw, roll) |
| 眼动特征 | 关键点中的眼部区域分析 | 眨眼频率、注视方向 |

**维度 2：骨骼特征提取**

| 提取项 | 方法 | 输出 |
|--------|------|------|
| 身体骨骼关键点 | MediaPipe Pose（33 点） | 每帧 33 个 (x, y, z, visibility) |
| 手部骨骼关键点 | MediaPipe Hands（21 点 x 2） | 每帧 42 个手部关键点 |
| 身体姿态分类 | 基于关键点的姿态分类 | 坐姿、站姿、手势等标签 |

**维度 3：语音特征提取**

| 提取项 | 方法 | 输出 |
|--------|------|------|
| 声学特征 | MFCC、基频、能量、语速 | 特征向量序列 |
| 音素对齐 | 强制对齐模型 | 音素级时间戳 |
| 情感分析 | 语音情感识别模型 | 情感标签 + 强度 |
| 音色特征 | 声纹提取模型 | 说话人嵌入向量 |

**维度 4：文本分析**

| 提取项 | 方法 | 输出 |
|--------|------|------|
| 语音转文本 | 本地 ASR 或云端 API | 文本 + 时间戳 |
| 语言风格分析 | NLP 模型 | 正式度、口语化程度、词汇丰富度 |
| 人格推断 | 基于文本的人格预测 | Big Five 评分 |
| 价值观提取 | 关键词 + 语义分析 | Schwartz 价值观排序 |

**维度 5：心理画像**

| 模型 | 维度 | 输出 |
|------|------|------|
| Big Five (OCEAN) | 开放性、尽责性、外向性、宜人性、神经质 | 5 维评分 (0-100) |
| HEXACO | 诚实-谦逊、情绪性、外向性、宜人性、尽责性、开放性 | 6 维评分 (0-100) |
| Schwartz | 10 个基本价值观 | 10 维排序 |

**维度 6：学习档案**

| 模型 | 维度 | 输出 |
|------|------|------|
| VARK | 视觉、听觉、阅读/写作、动觉 | 4 维偏好评分 |
| Kolb | 具体经验、反思观察、抽象概念、主动实验 | 学习风格类型 |

#### 3.2.4 解析进度与结果展示

- 总体解析进度条（百分比 + 预计剩余时间）
- 各维度解析状态（等待中 / 进行中 / 已完成 / 失败）
- 解析结果可视化（图表、雷达图）
- 支持后台解析，手机锁屏不中断
- 解析失败重试机制

#### 3.2.5 功能需求明细

| 需求编号 | 功能点 | 描述 | 优先级 |
|----------|--------|------|--------|
| F2-001 | 视频逐帧提取 | 按固定帧率提取视频帧用于分析 | P0 |
| F2-002 | 面部关键点检测 | 478 点面部关键点检测 | P0 |
| F2-003 | 骨骼关键点检测 | 33 点身体 + 42 点手部关键点检测 | P0 |
| F2-004 | 音频特征提取 | 声学特征、音素对齐、情感分析 | P0 |
| F2-005 | 语音转文本 | 本地 ASR 或调用用户配置的 API | P0 |
| F2-006 | 文本分析 | 语言风格、人格推断、价值观提取 | P0 |
| F2-007 | 心理画像生成 | Big Five + HEXACO + Schwartz | P1 |
| F2-008 | 学习档案生成 | VARK + Kolb 学习风格分析 | P1 |
| F2-009 | 解析进度展示 | 实时展示各维度解析进度 | P0 |
| F2-010 | 后台解析 | 支持后台运行，锁屏不中断 | P0 |
| F2-011 | 解析失败重试 | 单维度失败不影响其他维度，支持重试 | P0 |
| F2-012 | 结果可视化 | 图表、雷达图展示解析结果 | P1 |

---

### 3.3 模块 3：本地存储

#### 3.3.1 功能概述

管理所有采集数据和解析结果的安全本地存储，提供加密、版本管理和空间监控能力。

#### 3.3.2 存储架构

```
本地存储
├── 加密视频文件（expo-file-system）
│   ├── 原始视频（AES-256-GCM 加密）
│   └── 提取的帧图像（按需加密）
├── SQLite 数据库（op-sqlite）
│   ├── 采集记录元数据
│   ├── 解析结果数据
│   ├── API 配置信息
│   └── 应用设置
└── 敏感信息（react-native-encrypted-storage）
    ├── API Keys
    ├── GitHub PAT
    └── 加密密钥
```

#### 3.3.3 数据加密方案

| 数据类型 | 加密方式 | 密钥管理 |
|----------|----------|----------|
| 视频文件 | AES-256-GCM | 设备绑定的加密密钥 |
| 面部/骨骼数据 | AES-256-GCM | 设备绑定的加密密钥 |
| API Keys | iOS Keychain / Android Keystore | 系统级安全存储 |
| GitHub PAT | iOS Keychain / Android Keystore | 系统级安全存储 |
| 元数据 | SQLite 加密（SQLCipher） | 设备绑定的加密密钥 |

#### 3.3.4 数据版本管理

- 每次采集生成唯一 `capture_id`
- 每次解析生成唯一 `analysis_id`，关联 `capture_id`
- 支持同一 `capture_id` 的多次解析（不同版本）
- 数据包版本号遵循语义化版本（SemVer）
- 支持数据包导入/导出（V3.0 备份包规范）

#### 3.3.5 存储空间监控

| 监控项 | 说明 |
|--------|------|
| 总占用空间 | 应用占用的总存储空间 |
| 分类占用 | 视频文件 / 解析数据 / 缓存 分别占用 |
| 可用空间 | 设备剩余可用存储空间 |
| 空间预警 | 剩余空间低于阈值时提醒用户 |
| 清理建议 | 提供缓存清理、旧数据归档建议 |

#### 3.3.6 功能需求明细

| 需求编号 | 功能点 | 描述 | 优先级 |
|----------|--------|------|--------|
| F3-001 | 视频加密存储 | AES-256-GCM 加密存储原始视频 | P0 |
| F3-002 | 元数据管理 | SQLite 存储和管理所有元数据 | P0 |
| F3-003 | 敏感信息存储 | Keychain/Keystore 存储 API Keys | P0 |
| F3-004 | 数据版本管理 | 支持多版本数据共存 | P1 |
| F3-005 | 存储空间监控 | 实时监控存储使用情况 | P0 |
| F3-006 | 空间预警 | 存储空间不足时提醒 | P1 |
| F3-007 | 数据清理 | 支持删除指定采集数据 | P0 |
| F3-008 | 数据导出 | 支持导出数据包（V3.0 规范） | P1 |

---

### 3.4 模块 4：数字人生成与交互

#### 3.4.1 功能概述

基于解析数据生成可交互的 3D 数字人，支持文字对话、语音回复、3D 唇形同步和身体动画。

#### 3.4.2 API 配置

**支持的 TTS 供应商**

| 供应商 | API 类型 | 核心能力 | 说明 |
|--------|----------|----------|------|
| OpenAI TTS | REST API | 多音色语音合成 | 支持 tts-1/tts-1-hd |
| Azure TTS | REST API | 高质量多语言 TTS | 支持自定义神经语音 |
| Google Cloud TTS | REST API | WaveNet/Neural2 语音 | 支持多语言 |
| GPT-SoVITS | 自部署 API | 少样本语音克隆 | 需用户自行部署 |
| Qwen TTS | REST API | 中文语音合成 | 阿里云通义千问 |

**支持的 LLM 供应商**

| 供应商 | API 类型 | 模型示例 | 说明 |
|--------|----------|----------|------|
| OpenAI | Chat Completions | GPT-4o, GPT-4o-mini | 标准兼容 |
| Azure OpenAI | Chat Completions | 同 OpenAI | Azure 端点 |
| Google Gemini | GenerateContent | Gemini Pro/Ultra | Google AI |
| Qwen | OpenAI 兼容 | Qwen-Max/Qwen-Plus | 阿里云通义千问 |
| Ollama（本地） | OpenAI 兼容 | Llama 3, Qwen 等 | 本地部署 |

#### 3.4.3 System Prompt 生成

基于解析数据自动生成 System Prompt，包含以下信息：

```
System Prompt 结构：
├── 基础身份信息（年龄、性别、职业等，来自采集时的用户填写）
├── 外貌描述（基于面部特征提取结果生成）
├── 语言风格（基于文本分析结果）
│   ├── 口语化程度
│   ├── 常用表达方式
│   ├── 词汇偏好
│   └── 语气特征
├── 性格特征（基于 Big Five + HEXACO）
├── 价值观与信念（基于 Schwartz 价值观分析）
├── 思维模式（基于情境模拟和深度访谈分析）
├── 情感表达模式（基于语音情感分析）
└── 学习偏好（基于 VARK + Kolb）
```

用户可查看和编辑生成的 System Prompt。

#### 3.4.4 3D Avatar 加载

- 支持加载 VRM 格式的 3D Avatar 模型
- 提供默认 Avatar 模板
- 支持用户导入自定义 VRM 文件
- 基于面部特征数据自动调整 Avatar 外观参数（肤色、发型、五官比例）
- Three.js + @pixiv/three-vrm 渲染

#### 3.4.5 对话交互

| 交互方式 | 描述 | 优先级 |
|----------|------|--------|
| 文字输入 | 用户输入文字，数字人文字回复 + 语音播报 | P0 |
| 语音输入 | 用户语音输入，ASR 转文字后处理 | P1 |
| 语音回复 | 数字人回复通过 TTS 生成语音 | P0 |
| 3D 唇形同步 | TTS 生成时同步计算唇形数据，驱动 Avatar 嘴型 | P0 |
| 身体动画 | 对话时 Avatar 有自然的身体微动 | P1 |
| 表情动画 | 对话时 Avatar 表情随情感变化 | P1 |

#### 3.4.6 唇形同步方案

采用云端预计算方案：

```
用户输入文字
    ↓
LLM 生成回复文字
    ↓
TTS API 生成语音 ──→ 同时请求唇形数据生成
    ↓                      ↓
音频流                    唇形数据（viseme 时间序列）
    ↓                      ↓
    └──────→ 合并播放 ←──────┘
                 ↓
         Avatar 唇形 + 语音同步播放
```

#### 3.4.7 功能需求明细

| 需求编号 | 功能点 | 描述 | 优先级 |
|----------|--------|------|--------|
| F4-001 | API 配置管理 | 配置 TTS/LLM API Key 和端点 | P0 |
| F4-002 | 多供应商支持 | 支持 OpenAI/Azure/Google/Qwen/GPT-SoVITS | P0 |
| F4-003 | System Prompt 生成 | 基于解析数据自动生成 System Prompt | P0 |
| F4-004 | System Prompt 编辑 | 用户可查看和编辑 System Prompt | P0 |
| F4-005 | VRM Avatar 加载 | 加载和展示 VRM 格式 3D 模型 | P0 |
| F4-006 | 默认 Avatar | 提供内置默认 Avatar 模板 | P0 |
| F4-007 | 自定义 Avatar 导入 | 支持导入用户自定义 VRM 文件 | P1 |
| F4-008 | Avatar 外观调整 | 基于面部数据自动调整 Avatar 外观 | P1 |
| F4-009 | 文字对话 | 文字输入 → LLM 回复 → TTS 语音 | P0 |
| F4-010 | 语音输入 | 语音输入 → ASR → LLM 回复 | P1 |
| F4-011 | 3D 唇形同步 | TTS 生成时同步计算唇形 | P0 |
| F4-012 | 身体动画 | 对话时自然身体微动 | P1 |
| F4-013 | 表情动画 | 对话时表情随情感变化 | P1 |
| F4-014 | 对话历史 | 保存和管理对话历史记录 | P1 |
| F4-015 | 数字人切换 | 支持创建和切换多个数字人 | P2 |

---

### 3.5 模块 5：GitHub 备份

#### 3.5.1 功能概述

支持将采集数据和配置信息备份到用户自己的 GitHub 仓库，确保数据安全和可迁移性。

#### 3.5.2 认证方式

- 使用 GitHub Personal Access Token (PAT) 进行认证
- PAT 权限要求：`repo`（完整仓库访问权限）
- PAT 通过 react-native-encrypted-storage 安全存储

#### 3.5.3 备份内容

| 数据类型 | 备份方式 | 说明 |
|----------|----------|------|
| 元数据（JSON） | 直接提交到仓库 | 采集记录、解析结果、配置信息 |
| 配置文件 | 直接提交到仓库 | API 配置、Avatar 配置 |
| System Prompt | 直接提交到仓库 | 生成的 System Prompt |
| 解析报告 | 直接提交到仓库 | 心理画像、学习档案 |
| 视频文件 | Git LFS 或外部存储 | 大文件处理 |

#### 3.5.4 数据包结构（V3.0 备份包规范）

```
twincapture-backup/
├── manifest.json                    # 备份包元信息
├── profiles/
│   ├── {capture_id}/
│   │   ├── profile.json             # 采集记录元数据
│   │   ├── analysis/
│   │   │   ├── {analysis_id}/
│   │   │   │   ├── result.json      # 解析结果
│   │   │   │   ├── facial.json      # 面部特征数据
│   │   │   │   ├── skeletal.json    # 骨骼特征数据
│   │   │   │   ├── voice.json       # 语音特征数据
│   │   │   │   ├── text_analysis.json  # 文本分析结果
│   │   │   │   ├── psychology.json  # 心理画像
│   │   │   │   └── learning.json    # 学习档案
│   │   │   └── latest.json          # 最新解析版本指针
│   │   ├── system_prompt.json       # 生成的 System Prompt
│   │   └── avatar_config.json       # Avatar 配置
│   └── ...
├── config/
│   ├── api_config.json              # API 配置（脱敏）
│   └── app_settings.json            # 应用设置
└── videos/
    └── {capture_id}/
        └── video.mp4                # 视频文件（Git LFS）
```

#### 3.5.5 备份策略

| 策略 | 说明 |
|------|------|
| 手动备份 | 用户主动触发备份操作 |
| 增量备份 | 仅备份新增和变更的数据 |
| 全量备份 | 备份所有数据（首次备份或用户选择） |
| 冲突处理 | 检测远程仓库冲突，提示用户选择合并策略 |
| 备份验证 | 备份完成后校验文件完整性 |

#### 3.5.6 大文件处理方案

| 方案 | 说明 | 适用场景 |
|------|------|----------|
| Git LFS | 使用 Git Large File Storage | 用户仓库已启用 LFS |
| 外部存储提示 | 提示用户使用网盘等其他方案 | 仓库未启用 LFS |
| 跳过大文件 | 仅备份元数据，跳过视频文件 | 用户选择节省空间 |

#### 3.5.7 功能需求明细

| 需求编号 | 功能点 | 描述 | 优先级 |
|----------|--------|------|--------|
| F5-001 | GitHub PAT 配置 | 用户输入和验证 GitHub PAT | P1 |
| F5-002 | 仓库选择 | 选择已有仓库或创建新仓库 | P1 |
| F5-003 | 手动备份 | 用户主动触发备份 | P1 |
| F5-004 | 增量备份 | 仅备份变更数据 | P1 |
| F5-005 | 备份进度展示 | 实时展示备份进度 | P1 |
| F5-006 | 备份历史 | 查看历史备份记录 | P2 |
| F5-007 | 数据恢复 | 从 GitHub 仓库恢复数据 | P1 |
| F5-008 | Git LFS 支持 | 大文件使用 Git LFS | P2 |
| F5-009 | 冲突处理 | 检测并处理远程冲突 | P2 |
| F5-010 | 备份验证 | 校验备份文件完整性 | P2 |

---

### 3.6 通用功能

#### 3.6.1 设置页

| 设置项 | 说明 | 优先级 |
|--------|------|--------|
| 语言设置 | 应用界面语言（中文/英文） | P1 |
| 主题设置 | 浅色/深色/跟随系统 | P1 |
| 存储管理 | 查看和管理存储空间 | P0 |
| 通知设置 | 解析完成、备份完成等通知 | P2 |
| 关于页面 | 版本信息、开源许可 | P2 |
| 数据导出 | 导出所有数据 | P1 |
| 数据清除 | 清除所有本地数据 | P0 |
| 反馈与帮助 | 用户反馈入口和帮助文档 | P2 |

---

## 4. 信息架构

### 4.1 应用信息架构

```
TwinCapture
├── 启动页 / 欢迎页
│   ├── 首次启动引导
│   │   ├── 产品介绍
│   │   ├── 权限申请（摄像头、麦克风、存储）
│   │   └── 基础设置
│   └── 非首次启动（加载动画）
│
├── 首页（仪表盘）
│   ├── 数字人卡片（快速入口）
│   ├── 最近采集记录
│   ├── 数据概览统计
│   └── 快捷操作（新建采集、管理数据）
│
├── 采集模块
│   ├── 采集模式选择（快速/标准/极致）
│   ├── 采集预检
│   ├── 阶段引导页（S1-S8）
│   │   ├── 阶段说明
│   │   ├── 拍摄界面
│   │   │   ├── 实时质量检测
│   │   │   ├── 进度指示
│   │   │   └── 暂停/继续
│   │   └── 阶段完成确认
│   └── 采集完成总结
│
├── 数据管理
│   ├── 采集记录列表
│   │   ├── 记录详情
│   │   │   ├── 视频预览
│   │   │   ├── 解析状态
│   │   │   └── 操作（解析/删除/导出）
│   │   └── 批量操作
│   └── 存储空间管理
│
├── 解析模块
│   ├── 解析进度页
│   │   ├── 总体进度
│   │   └── 各维度状态
│   └── 解析结果页
│       ├── 面部特征可视化
│       ├── 语音特征可视化
│       ├── 心理画像（雷达图）
│       ├── 学习档案
│       └── 综合报告
│
├── 数字人模块
│   ├── API 配置
│   │   ├── TTS 配置
│   │   │   ├── 供应商选择
│   │   │   ├── API Key 输入
│   │   │   ├── 端点配置
│   │   │   └── 连接测试
│   │   └── LLM 配置
│   │       ├── 供应商选择
│   │       ├── API Key 输入
│   │       ├── 模型选择
│   │       ├── 端点配置
│   │       └── 连接测试
│   ├── System Prompt 管理
│   │   ├── 自动生成
│   │   ├── 查看和编辑
│   │   └── 版本管理
│   ├── Avatar 管理
│   │   ├── 默认 Avatar
│   │   ├── 导入 VRM 文件
│   │   └── 外观参数调整
│   └── 数字人对话页
│       ├── 3D Avatar 展示区
│       ├── 对话区域
│       │   ├── 消息列表
│       │   ├── 文字输入
│       │   └── 语音输入
│       └── 控制面板
│           ├── 音量控制
│           ├── 动画开关
│           └── 设置
│
├── GitHub 备份
│   ├── PAT 配置与验证
│   ├── 仓库选择/创建
│   ├── 备份操作
│   │   ├── 备份范围选择
│   │   ├── 备份执行
│   │   └── 进度展示
│   ├── 备份历史
│   └── 数据恢复
│
└── 设置
    ├── 通用设置
    │   ├── 语言
    │   ├── 主题
    │   └── 通知
    ├── 存储管理
    │   ├── 空间监控
    │   ├── 缓存清理
    │   └── 数据导出
    ├── 安全设置
    │   ├── 应用锁
    │   └── 数据加密状态
    └── 关于
        ├── 版本信息
        ├── 开源许可
        └── 反馈与帮助
```

### 4.2 导航结构

采用底部 Tab 导航 + 层级页面导航的混合模式：

**底部 Tab（4 个主入口）**

| Tab | 图标 | 页面 | 说明 |
|-----|------|------|------|
| 首页 | Home | 仪表盘 | 数据概览和快捷入口 |
| 采集 | Camera | 采集引导 | 新建采集和管理记录 |
| 数字人 | Avatar | 数字人对话 | 3D 数字人交互 |
| 我的 | User | 设置 | 应用设置和配置 |

**层级导航**

- 采集流程：Tab → 模式选择 → 预检 → 各阶段拍摄 → 完成
- 数据管理：Tab → 记录列表 → 记录详情 → 解析结果
- 数字人：Tab → 对话页 → API 配置 / Avatar 管理 / Prompt 管理
- 设置：Tab → 各设置子页面

---

## 5. 页面流程图

### 5.1 首次使用流程

```
[启动页]
    │
    ▼
[欢迎页] ──→ [产品介绍] ──→ [权限申请]
    │                              │
    │                              ▼
    │                        [基础设置]
    │                              │
    ▼                              ▼
[首页（仪表盘）] ◄─────────────────┘
```

### 5.2 数据采集流程

```
[首页] → 点击「新建采集」
    │
    ▼
[采集模式选择]
    ├── 快速模式（15 分钟）
    ├── 标准模式（25-30 分钟）
    └── 极致模式（45-60 分钟）
    │
    ▼
[采集预检]
    ├── 存储空间检查 ──→ [空间不足提示] → [清理/继续]
    ├── 摄像头检查
    └── 麦克风检查
    │
    ▼
[S1: 静态外貌] → [S2: 表情采集] → [S3: 语音基础] → [S4: 自然对话]
    │                                                        │
    │  （每个阶段内部流程：）                                   │
    │  [阶段说明] → [拍摄中] → [阶段完成确认]                    │
    │                  ├── 实时质量检测                         │
    │                  ├── 暂停/继续                            │
    │                  └── 重拍                                │
    │                                                        │
    ▼                                                        ▼
[S8: 补充采集] ← [S7: 自由表达] ← [S6: 深度访谈] ← [S5: 情境模拟]
    │
    ▼
[采集完成总结]
    ├── 查看采集概览
    ├── 开始解析
    └── 返回首页
```

### 5.3 数据解析流程

```
[数据管理页] → 选择记录 → 点击「开始解析」
    │
    ▼
[解析进度页]
    ├── 视频逐帧提取 ──────────┐
    ├── 面部关键点检测 ─────────┤
    ├── 骨骼关键点检测 ─────────┤ 并行执行
    ├── 音频特征提取 ───────────┤
    ├── 语音转文本 ─────────────┤
    ├── 文本分析 ───────────────┤
    ├── 心理画像生成 ───────────┤
    └── 学习档案生成 ───────────┘
    │
    ▼
[解析结果页]
    ├── 面部特征可视化
    ├── 语音特征可视化
    ├── 心理画像（雷达图）
    ├── 学习档案
    └── 综合报告
    │
    ▼
[操作选项]
    ├── 生成数字人 → [数字人配置流程]
    ├── 备份数据 → [GitHub 备份流程]
    └── 返回
```

### 5.4 数字人生成与交互流程

```
[解析结果页] → 点击「生成数字人」
    │
    ▼
[API 配置页]
    ├── TTS 配置
    │   ├── 选择供应商
    │   ├── 输入 API Key
    │   ├── 配置端点
    │   └── 测试连接
    └── LLM 配置
        ├── 选择供应商
        ├── 输入 API Key
        ├── 选择模型
        ├── 配置端点
        └── 测试连接
    │
    ▼
[System Prompt 生成]
    ├── 自动生成（基于解析数据）
    ├── 用户查看和编辑
    └── 确认
    │
    ▼
[Avatar 配置]
    ├── 选择默认 Avatar / 导入 VRM
    ├── 外观参数调整
    └── 确认
    │
    ▼
[数字人对话页]
    ├── 3D Avatar 展示（Three.js 渲染）
    ├── 对话交互
    │   ├── 用户文字输入
    │   ├── LLM 生成回复
    │   ├── TTS 语音合成
    │   ├── 唇形同步驱动
    │   └── 播放（语音 + 动画）
    └── 控制面板
```

### 5.5 GitHub 备份流程

```
[设置] → [GitHub 备份]
    │
    ▼
[PAT 配置]
    ├── 输入 GitHub PAT
    ├── 验证权限
    └── 安全存储
    │
    ▼
[仓库选择]
    ├── 选择已有仓库
    └── 创建新仓库
    │
    ▼
[备份配置]
    ├── 备份范围选择（全部/指定记录）
    ├── 大文件处理方式（LFS/跳过/外部存储）
    └── 确认
    │
    ▼
[备份执行]
    ├── 上传元数据文件
    ├── 上传配置文件
    ├── 上传视频文件（如选择）
    └── 进度展示
    │
    ▼
[备份完成]
    ├── 查看备份摘要
    └── 返回
```

---

## 6. 技术架构

### 6.1 整体架构图

```
┌─────────────────────────────────────────────────────────────┐
│                      TwinCapture App                         │
│                                                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐       │
│  │   UI Layer    │  │  Business    │  │   Service    │       │
│  │              │  │   Logic      │  │    Layer     │       │
│  │  React Native│  │              │  │              │       │
│  │  Components  │──│  State Mgmt  │──│  Capture Svc │       │
│  │  Navigation  │  │  Data Flow   │  │  Analysis Svc│       │
│  │  Styling     │  │  Validation  │  │  Storage Svc │       │
│  └──────────────┘  └──────────────┘  │  TTS Svc     │       │
│                                       │  LLM Svc     │       │
│                                       │  GitHub Svc  │       │
│                                       │  3D Render   │       │
│                                       └──────────────┘       │
│                                              │               │
│  ┌───────────────────────────────────────────┘               │
│  │                                                           │
│  ▼                                                           │
│  ┌──────────────────────────────────────────────────────┐    │
│  │                  Data Layer                           │    │
│  │                                                        │    │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  │    │
│  │  │  expo-file  │  │  op-sqlite  │  │  encrypted  │  │    │
│  │  │  -system    │  │  (SQLite)   │  │  -storage   │  │    │
│  │  │             │  │             │  │             │  │    │
│  │  │  视频文件    │  │  元数据      │  │  API Keys   │  │    │
│  │  │  帧图像      │  │  解析结果    │  │  PAT        │  │    │
│  │  │  加密存储    │  │  配置信息    │  │  加密密钥    │  │    │
│  │  └─────────────┘  └─────────────┘  └─────────────┘  │    │
│  └──────────────────────────────────────────────────────┘    │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐    │
│  │               External APIs (用户配置)                 │    │
│  │                                                        │    │
│  │  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌──────────┐  │    │
│  │  │ OpenAI  │ │ Azure   │ │ Google  │ │  Qwen    │  │    │
│  │  │  TTS    │ │  TTS    │ │  TTS    │ │  TTS     │  │    │
│  │  ├─────────┤ ├─────────┤ ├─────────┤ ├──────────┤  │    │
│  │  │ OpenAI  │ │ Azure   │ │ Gemini  │ │  Qwen    │  │    │
│  │  │  LLM    │ │ OpenAI  │ │  LLM    │ │  LLM     │  │    │
│  │  └─────────┘ └─────────┘ └─────────┘ └──────────┘  │    │
│  │                                                        │    │
│  │  ┌─────────────┐  ┌─────────────────────────────┐   │    │
│  │  │ GPT-SoVITS  │  │  GitHub REST API            │   │    │
│  │  │ (自部署)     │  │  (备份/恢复)                │   │    │
│  │  └─────────────┘  └─────────────────────────────┘   │    │
│  └──────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────┘
```

### 6.2 技术栈详情

| 层级 | 技术 | 版本 | 用途 |
|------|------|------|------|
| 框架 | React Native | 0.76+ | 跨平台移动应用框架 |
| SDK | Expo SDK | 54 | 开发工具链和原生模块 |
| 语言 | TypeScript | 5.x | 类型安全的开发语言 |
| 状态管理 | Zustand | 5.x | 轻量级状态管理 |
| 导航 | Expo Router | 4.x | 基于文件的导航 |
| 3D 渲染 | expo-gl | - | OpenGL ES 绑定 |
| 3D 引擎 | Three.js | r170+ | 3D 渲染引擎 |
| VRM 支持 | @pixiv/three-vrm | 3.x | VRM 格式 Avatar 加载和渲染 |
| 本地文件 | expo-file-system | 18.x | 文件读写操作 |
| 本地数据库 | op-sqlite | 12.x | SQLite 数据库 |
| 加密存储 | react-native-encrypted-storage | 4.x | Keychain/Keystore 安全存储 |
| 面部检测 | MediaPipe Face Mesh | - | 478 点面部关键点 |
| 姿态检测 | MediaPipe Pose | - | 33 点骨骼关键点 |
| 手部检测 | MediaPipe Hands | - | 21 点手部关键点 |
| 图表 | react-native-chart-kit / Victory Native | - | 数据可视化 |
| 动画 | react-native-reanimated | 3.x | 流畅动画 |
| 手势 | react-native-gesture-handler | 2.x | 手势交互 |
| 网络请求 | 原生 fetch / axios | - | HTTP 请求 |
| 加密 | expo-crypto | 14.x | AES-256 加密 |

### 6.3 项目目录结构

```
twincapture/
├── app/                          # Expo Router 页面
│   ├── _layout.tsx               # 根布局
│   ├── index.tsx                 # 首页/仪表盘
│   ├── capture/
│   │   ├── index.tsx             # 采集模式选择
│   │   ├── precheck.tsx          # 采集预检
│   │   └── stage/[stageId].tsx   # 各阶段拍摄页
│   ├── data/
│   │   ├── index.tsx             # 数据管理列表
│   │   └── [captureId].tsx       # 记录详情
│   ├── analysis/
│   │   ├── [captureId].tsx       # 解析进度
│   │   └── result/[analysisId].tsx # 解析结果
│   ├── avatar/
│   │   ├── index.tsx             # 数字人对话页
│   │   ├── api-config.tsx        # API 配置
│   │   ├── prompt.tsx            # System Prompt 管理
│   │   └── model.tsx             # Avatar 管理
│   ├── backup/
│   │   ├── index.tsx             # GitHub 备份页
│   │   └── restore.tsx           # 数据恢复
│   └── settings/
│       ├── index.tsx             # 设置页
│       ├── storage.tsx           # 存储管理
│       └── about.tsx             # 关于
├── components/                   # 可复用组件
│   ├── ui/                       # 基础 UI 组件
│   ├── capture/                  # 采集相关组件
│   │   ├── CameraView.tsx        # 摄像头视图
│   │   ├── QualityIndicator.tsx  # 质量检测指示器
│   │   ├── StageGuide.tsx        # 阶段引导组件
│   │   └── ProgressBar.tsx       # 进度条
│   ├── analysis/                 # 解析相关组件
│   │   ├── AnalysisProgress.tsx  # 解析进度组件
│   │   ├── RadarChart.tsx        # 雷达图
│   │   └── ReportCard.tsx        # 报告卡片
│   ├── avatar/                   # 数字人相关组件
│   │   ├── AvatarViewer.tsx      # 3D Avatar 渲染组件
│   │   ├── ChatPanel.tsx         # 对话面板
│   │   └── LipSyncController.tsx # 唇形同步控制器
│   └── backup/                   # 备份相关组件
│       ├── RepoSelector.tsx      # 仓库选择器
│       └── BackupProgress.tsx    # 备份进度
├── services/                     # 业务服务层
│   ├── capture/
│   │   ├── CaptureService.ts     # 采集核心逻辑
│   │   ├── QualityChecker.ts     # 质量检测
│   │   └── StageManager.ts       # 阶段管理
│   ├── analysis/
│   │   ├── AnalysisService.ts    # 解析核心逻辑
│   │   ├── FaceAnalyzer.ts       # 面部分析
│   │   ├── PoseAnalyzer.ts       # 姿态分析
│   │   ├── VoiceAnalyzer.ts      # 语音分析
│   │   ├── TextAnalyzer.ts       # 文本分析
│   │   ├── PsychologyProfiler.ts # 心理画像
│   │   └── LearningProfiler.ts   # 学习档案
│   ├── storage/
│   │   ├── StorageService.ts     # 存储服务
│   │   ├── EncryptionService.ts  # 加密服务
│   │   └── DatabaseService.ts    # 数据库服务
│   ├── avatar/
│   │   ├── TTSService.ts         # TTS 服务
│   │   ├── LLMService.ts         # LLM 服务
│   │   ├── PromptGenerator.ts    # System Prompt 生成
│   │   ├── AvatarService.ts      # Avatar 管理
│   │   └── LipSyncService.ts     # 唇形同步
│   └── backup/
│       ├── GitHubService.ts      # GitHub API 服务
│       └── BackupService.ts      # 备份管理
├── stores/                       # 状态管理
│   ├── captureStore.ts           # 采集状态
│   ├── analysisStore.ts          # 解析状态
│   ├── avatarStore.ts            # 数字人状态
│   ├── configStore.ts            # 配置状态
│   └── backupStore.ts            # 备份状态
├── models/                       # 数据模型
│   ├── Capture.ts                # 采集记录模型
│   ├── Analysis.ts               # 解析结果模型
│   ├── Avatar.ts                 # 数字人配置模型
│   ├── APIConfig.ts              # API 配置模型
│   └── Backup.ts                 # 备份记录模型
├── utils/                        # 工具函数
│   ├── crypto.ts                 # 加密工具
│   ├── file.ts                   # 文件工具
│   ├── validators.ts             # 验证工具
│   └── formatters.ts             # 格式化工具
├── constants/                    # 常量定义
│   ├── stages.ts                 # 采集阶段定义
│   ├── apiProviders.ts           # API 供应商定义
│   └── backupStructure.ts        # 备份包结构定义
├── assets/                       # 静态资源
│   ├── avatars/                  # 默认 VRM 模型
│   ├── prompts/                  # 引导文案
│   └── images/                   # 图片资源
├── scripts/                      # 脚本
│   └── seed.ts                   # 数据库初始化脚本
├── app.json                      # Expo 配置
├── tsconfig.json                 # TypeScript 配置
├── package.json                  # 依赖管理
└── eas.json                      # EAS Build 配置
```

### 6.4 关键技术方案

#### 6.4.1 视频采集方案

```
Camera (expo-camera)
    │
    ├── 视频录制 → MP4 文件 → 加密存储
    │
    └── 实时帧分析（用于质量检测）
         ├── 亮度检测（面部区域平均亮度）
         ├── 清晰度检测（Laplacian 方差）
         ├── 音频电平检测（RMS）
         └── 构图检测（人脸边界框位置/大小）
```

#### 6.4.2 本地解析方案

```
视频文件 → FFmpeg (expo-video-thumbnails / 自定义)
    │
    ├── 视频帧提取 → MediaPipe Face Mesh → 面部关键点
    │                → MediaPipe Pose → 骨骼关键点
    │                → MediaPipe Hands → 手部关键点
    │
    ├── 音频提取 → 音频特征提取 → 声学特征
    │            → ASR → 文本
    │            → 情感分析 → 情感标签
    │
    └── 文本 → NLP 分析 → 语言风格
              → 人格推断 → Big Five / HEXACO
              → 价值观提取 → Schwartz
              → 学习风格 → VARK / Kolb
```

#### 6.4.3 3D 渲染方案

```
expo-gl (OpenGL ES Context)
    │
    └── Three.js Scene
         ├── VRM Model (@pixiv/three-vrm)
         │   ├── 骨骼绑定
         │   ├── 表情混合形状 (BlendShapes)
         │   └── 材质/纹理
         ├── 唇形同步
         │   └── 驱动 VRM BlendShapes (aa, ih, ou, ee, oh)
         ├── 身体动画
         │   └── 基于预设动画 + 随机微动
         ├── 表情动画
         │   └── 基于对话情感驱动 BlendShapes
         └── 灯光/环境
              ├── 环境光
              └── 方向光
```

---

## 7. 数据模型

### 7.1 核心实体关系

```
┌──────────────┐       1:N       ┌──────────────┐
│   Profile    │────────────────→│   Capture    │
│  (数字人档案) │                │  (采集记录)   │
└──────────────┘                └──────────────┘
                                       │
                                  1:N │
                                       ▼
                                ┌──────────────┐
                                │  Analysis    │
                                │  (解析结果)   │
                                └──────────────┘
                                       │
                          ┌────────────┼────────────┐
                          │            │            │
                          ▼            ▼            ▼
                   ┌──────────┐ ┌──────────┐ ┌──────────┐
                   │ Facial   │ │  Voice   │ │Psychology│
                   │ Feature  │ │ Feature  │ │ Profile  │
                   └──────────┘ └──────────┘ └──────────┘
```

### 7.2 SQLite 数据库表设计

#### 7.2.1 profiles 表（数字人档案）

```sql
CREATE TABLE profiles (
    id              TEXT PRIMARY KEY,          -- UUID
    name            TEXT NOT NULL,             -- 档案名称
    description     TEXT,                      -- 描述
    avatar_vrm_path TEXT,                      -- VRM 模型文件路径
    avatar_config   TEXT NOT NULL DEFAULT '{}', -- Avatar 配置 JSON
    system_prompt   TEXT,                      -- System Prompt
    api_config_id   TEXT,                      -- 关联的 API 配置
    created_at      TEXT NOT NULL,             -- ISO 8601
    updated_at      TEXT NOT NULL,             -- ISO 8601
    is_active       INTEGER NOT NULL DEFAULT 0 -- 是否为当前活跃档案
);
```

#### 7.2.2 captures 表（采集记录）

```sql
CREATE TABLE captures (
    id              TEXT PRIMARY KEY,          -- UUID
    profile_id      TEXT REFERENCES profiles(id), -- 关联档案
    mode            TEXT NOT NULL,             -- 采集模式: quick/standard/extreme
    status          TEXT NOT NULL DEFAULT 'in_progress', -- in_progress/completed/paused
    current_stage   INTEGER NOT NULL DEFAULT 1, -- 当前阶段 (1-8)
    total_stages    INTEGER NOT NULL DEFAULT 8, -- 总阶段数
    video_path      TEXT,                      -- 视频文件加密路径
    video_duration  REAL,                      -- 视频总时长（秒）
    file_size       INTEGER,                   -- 文件大小（字节）
    stage_progress  TEXT NOT NULL DEFAULT '{}', -- 各阶段进度 JSON
    metadata        TEXT NOT NULL DEFAULT '{}', -- 其他元数据 JSON
    created_at      TEXT NOT NULL,
    updated_at      TEXT NOT NULL,
    completed_at    TEXT                       -- 完成时间
);

CREATE INDEX idx_captures_profile ON captures(profile_id);
CREATE INDEX idx_captures_status ON captures(status);
```

#### 7.2.3 analyses 表（解析结果）

```sql
CREATE TABLE analyses (
    id              TEXT PRIMARY KEY,          -- UUID
    capture_id      TEXT NOT NULL REFERENCES captures(id),
    version         INTEGER NOT NULL DEFAULT 1, -- 解析版本号
    status          TEXT NOT NULL DEFAULT 'pending', -- pending/processing/completed/failed
    progress        REAL NOT NULL DEFAULT 0,   -- 总体进度 (0-1)
    started_at      TEXT,
    completed_at    TEXT,
    error_message   TEXT,                      -- 失败原因
    created_at      TEXT NOT NULL
);

CREATE INDEX idx_analyses_capture ON analyses(capture_id);
```

#### 7.2.4 facial_features 表（面部特征）

```sql
CREATE TABLE facial_features (
    id              TEXT PRIMARY KEY,
    analysis_id     TEXT NOT NULL REFERENCES analyses(id),
    -- 面部关键点数据（存储为二进制或 JSON）
    landmarks_path  TEXT,                      -- 面部关键点文件路径
    -- 表情统计
    expression_distribution TEXT NOT NULL DEFAULT '{}', -- 表情分布 JSON
    avg_expression  TEXT NOT NULL DEFAULT '{}', -- 平均表情特征 JSON
    head_pose_stats TEXT NOT NULL DEFAULT '{}', -- 头部姿态统计 JSON
    eye_stats       TEXT NOT NULL DEFAULT '{}', -- 眼动统计 JSON
    -- 外观参数（用于 Avatar 调整）
    appearance_params TEXT NOT NULL DEFAULT '{}', -- 外观参数 JSON
    created_at      TEXT NOT NULL
);

CREATE INDEX idx_facial_analysis ON facial_features(analysis_id);
```

#### 7.2.5 skeletal_features 表（骨骼特征）

```sql
CREATE TABLE skeletal_features (
    id              TEXT PRIMARY KEY,
    analysis_id     TEXT NOT NULL REFERENCES analyses(id),
    landmarks_path  TEXT,                      -- 骨骼关键点文件路径
    pose_distribution TEXT NOT NULL DEFAULT '{}', -- 姿态分布 JSON
    gesture_stats   TEXT NOT NULL DEFAULT '{}', -- 手势统计 JSON
    movement_patterns TEXT NOT NULL DEFAULT '{}', -- 运动模式 JSON
    created_at      TEXT NOT NULL
);

CREATE INDEX idx_skeletal_analysis ON skeletal_features(analysis_id);
```

#### 7.2.6 voice_features 表（语音特征）

```sql
CREATE TABLE voice_features (
    id              TEXT PRIMARY KEY,
    analysis_id     TEXT NOT NULL REFERENCES analyses(id),
    -- 声学特征
    acoustic_features_path TEXT,                -- 声学特征文件路径
    avg_pitch       REAL,                      -- 平均基频
    pitch_range     TEXT NOT NULL DEFAULT '{}', -- 基频范围 JSON
    speaking_rate   REAL,                      -- 语速（字/分钟）
    energy_stats    TEXT NOT NULL DEFAULT '{}', -- 能量统计 JSON
    -- 音素对齐
    phoneme_alignment_path TEXT,                -- 音素对齐文件路径
    -- 情感分析
    emotion_distribution TEXT NOT NULL DEFAULT '{}', -- 情感分布 JSON
    voice_color     TEXT NOT NULL DEFAULT '{}', -- 音色特征 JSON
    created_at      TEXT NOT NULL
);

CREATE INDEX idx_voice_analysis ON voice_features(analysis_id);
```

#### 7.2.7 text_analysis 表（文本分析）

```sql
CREATE TABLE text_analysis (
    id              TEXT PRIMARY KEY,
    analysis_id     TEXT NOT NULL REFERENCES analyses(id),
    transcript_path TEXT,                      -- 转写文本文件路径
    full_text       TEXT,                      -- 完整转写文本
    -- 语言风格
    language_style  TEXT NOT NULL DEFAULT '{}', -- 语言风格分析 JSON
    vocabulary_stats TEXT NOT NULL DEFAULT '{}', -- 词汇统计 JSON
    sentence_patterns TEXT NOT NULL DEFAULT '{}', -- 句式模式 JSON
    -- 人格推断
    big_five        TEXT NOT NULL DEFAULT '{}', -- Big Five 评分 JSON
    hexaco          TEXT NOT NULL DEFAULT '{}', -- HEXACO 评分 JSON
    -- 价值观
    schwartz_values TEXT NOT NULL DEFAULT '{}', -- Schwartz 价值观 JSON
    created_at      TEXT NOT NULL
);

CREATE INDEX idx_text_analysis ON text_analysis(analysis_id);
```

#### 7.2.8 psychology_profile 表（心理画像）

```sql
CREATE TABLE psychology_profile (
    id              TEXT PRIMARY KEY,
    analysis_id     TEXT NOT NULL REFERENCES analyses(id),
    big_five        TEXT NOT NULL DEFAULT '{}', -- Big Five 详细结果 JSON
    hexaco          TEXT NOT NULL DEFAULT '{}', -- HEXACO 详细结果 JSON
    schwartz        TEXT NOT NULL DEFAULT '{}', -- Schwartz 详细结果 JSON
    summary         TEXT,                      -- 心理画像文字摘要
    created_at      TEXT NOT NULL
);

CREATE INDEX idx_psychology_analysis ON psychology_profile(analysis_id);
```

#### 7.2.9 learning_profile 表（学习档案）

```sql
CREATE TABLE learning_profile (
    id              TEXT PRIMARY KEY,
    analysis_id     TEXT NOT NULL REFERENCES analyses(id),
    vark            TEXT NOT NULL DEFAULT '{}', -- VARK 评分 JSON
    kolb            TEXT NOT NULL DEFAULT '{}', -- Kolb 学习风格 JSON
    summary         TEXT,                      -- 学习档案文字摘要
    created_at      TEXT NOT NULL
);

CREATE INDEX idx_learning_analysis ON learning_profile(analysis_id);
```

#### 7.2.10 api_configs 表（API 配置）

```sql
CREATE TABLE api_configs (
    id              TEXT PRIMARY KEY,
    name            TEXT NOT NULL,             -- 配置名称
    provider        TEXT NOT NULL,             -- 供应商: openai/azure/google/qwen/custom
    type            TEXT NOT NULL,             -- 类型: tts/llm
    api_key_ref     TEXT NOT NULL,             -- 加密存储中的 key 引用名
    endpoint        TEXT,                      -- API 端点 URL
    model           TEXT,                      -- 模型名称
    extra_config    TEXT NOT NULL DEFAULT '{}', -- 额外配置 JSON
    is_active       INTEGER NOT NULL DEFAULT 0,
    created_at      TEXT NOT NULL,
    updated_at      TEXT NOT NULL
);

CREATE INDEX idx_api_configs_type ON api_configs(type);
```

#### 7.2.11 chat_history 表（对话历史）

```sql
CREATE TABLE chat_history (
    id              TEXT PRIMARY KEY,
    profile_id      TEXT NOT NULL REFERENCES profiles(id),
    role            TEXT NOT NULL,             -- user/assistant/system
    content         TEXT NOT NULL,             -- 消息内容
    audio_path      TEXT,                      -- 语音文件路径（如有）
    timestamp       TEXT NOT NULL,             -- ISO 8601
    metadata        TEXT NOT NULL DEFAULT '{}'  -- 额外元数据 JSON
);

CREATE INDEX idx_chat_history_profile ON chat_history(profile_id, timestamp);
```

#### 7.2.12 backup_records 表（备份记录）

```sql
CREATE TABLE backup_records (
    id              TEXT PRIMARY KEY,
    type            TEXT NOT NULL,             -- backup/restore
    status          TEXT NOT NULL,             -- pending/in_progress/completed/failed
    github_repo     TEXT NOT NULL,             -- 仓库路径 (owner/repo)
    commit_sha      TEXT,                      -- Git commit SHA
    files_count     INTEGER,                   -- 文件数量
    total_size      INTEGER,                   -- 总大小（字节）
    included_captures TEXT NOT NULL DEFAULT '[]', -- 包含的采集 ID 列表 JSON
    error_message   TEXT,
    started_at      TEXT,
    completed_at    TEXT,
    created_at      TEXT NOT NULL
);
```

### 7.3 关键数据格式示例

#### 7.3.1 System Prompt 生成示例

```json
{
  "version": "1.0",
  "capture_id": "uuid-xxx",
  "generated_at": "2026-04-19T10:00:00Z",
  "system_prompt": "你是一个数字孪生，基于以下真实人物的数据创建：\n\n## 基础信息\n- 年龄：32岁\n- 性别：男\n- 职业：软件工程师\n\n## 语言风格\n- 口语化程度：中等偏正式\n- 常用表达：倾向于使用技术类比\n- 语气特征：平和、理性，偶尔幽默\n\n## 性格特征 (Big Five)\n- 开放性：82/100（高）\n- 尽责性：75/100（中高）\n- 外向性：55/100（中等）\n- 宜人性：68/100（中等）\n- 神经质：35/100（低）\n\n## 价值观 (Top 3)\n1. 自主性\n2. 成就感\n3. 智慧\n\n## 指导原则\n请始终以该人物的语言风格和性格特征进行回复，保持一致性。不要声称自己是 AI，你是这个人的数字孪生。",
  "editable_sections": {
    "basic_info": true,
    "language_style": true,
    "personality": true,
    "values": true,
    "guidelines": true
  }
}
```

#### 7.3.2 面部特征数据示例

```json
{
  "analysis_id": "uuid-xxx",
  "expression_distribution": {
    "neutral": 0.45,
    "happy": 0.20,
    "thinking": 0.15,
    "surprised": 0.08,
    "sad": 0.05,
    "angry": 0.03,
    "other": 0.04
  },
  "appearance_params": {
    "skin_tone": "#E8C4A0",
    "face_shape": "oval",
    "eye_size": 0.65,
    "nose_width": 0.48,
    "lip_fullness": 0.55,
    "eyebrow_thickness": 0.50
  }
}
```

---

## 8. API 接口设计

### 8.1 外部 API 调用规范

应用需要调用用户配置的外部 API，以下是统一的调用规范。

#### 8.1.1 TTS API 调用

**OpenAI TTS**

```
POST {endpoint}/v1/audio/speech
Headers:
  Authorization: Bearer {api_key}
  Content-Type: application/json
Body:
{
  "model": "tts-1",
  "input": "要合成的文本",
  "voice": "alloy",
  "response_format": "mp3",
  "speed": 1.0
}
Response: audio/mp3 二进制流
```

**GPT-SoVITS（自部署）**

```
POST {endpoint}/tts
Headers:
  Content-Type: application/json
Body:
{
  "text": "要合成的文本",
  "text_lang": "zh",
  "ref_audio_path": "参考音频路径",
  "prompt_text": "参考文本",
  "prompt_lang": "zh",
  "top_k": 5,
  "top_p": 1,
  "temperature": 1,
  "speed": 1.0
}
Response: audio/wav 二进制流
```

#### 8.1.2 LLM API 调用

**OpenAI Chat Completions**

```
POST {endpoint}/v1/chat/completions
Headers:
  Authorization: Bearer {api_key}
  Content-Type: application/json
Body:
{
  "model": "gpt-4o",
  "messages": [
    {"role": "system", "content": "{system_prompt}"},
    {"role": "user", "content": "用户消息"}
  ],
  "temperature": 0.8,
  "max_tokens": 1024,
  "stream": true
}
Response: SSE stream (text/event-stream)
```

**Google Gemini**

```
POST {endpoint}/v1beta/models/{model}:generateContent?key={api_key}
Headers:
  Content-Type: application/json
Body:
{
  "contents": [
    {"role": "user", "parts": [{"text": "用户消息"}]}
  ],
  "systemInstruction": {
    "parts": [{"text": "{system_prompt}"}]
  },
  "generationConfig": {
    "temperature": 0.8,
    "maxOutputTokens": 1024
  }
}
Response: JSON
```

#### 8.1.3 GitHub REST API 调用

**验证 PAT**

```
GET https://api.github.com/user
Headers:
  Authorization: Bearer {pat}
  Accept: application/vnd.github+json
Response: 用户信息 JSON
```

**创建仓库**

```
POST https://api.github.com/user/repos
Headers:
  Authorization: Bearer {pat}
  Content-Type: application/json
Body:
{
  "name": "twincapture-backup",
  "description": "TwinCapture 数据备份仓库",
  "private": true,
  "auto_init": true
}
```

**上传文件（通过 Git Data API）**

```
Step 1: GET /repos/{owner}/{repo}/git/ref/heads/main
Step 2: GET /repos/{owner}/{repo}/git/trees/{sha}
Step 3: POST /repos/{owner}/{repo}/git/trees (create tree)
Step 4: POST /repos/{owner}/{repo}/git/commits
Step 5: PATCH /repos/{owner}/{repo}/git/ref/heads/main (update ref)
```

**Git LFS 上传**

```
Step 1: POST https://api.github.com/repos/{owner}/{repo}/git/blobs
Step 2: POST {lfs_endpoint}/objects/batch
Step 3: PUT {upload_url} (上传实际文件)
```

### 8.2 内部服务接口设计

以下为应用内部服务层的 TypeScript 接口定义。

#### 8.2.1 CaptureService

```typescript
interface ICaptureService {
  // 开始新的采集
  startCapture(mode: CaptureMode): Promise<Capture>;

  // 获取当前采集状态
  getCaptureStatus(captureId: string): Promise<Capture>;

  // 开始/跳转到指定阶段
  startStage(captureId: string, stageId: number): Promise<Stage>;

  // 完成当前阶段
  completeStage(captureId: string, stageId: number): Promise<void>;

  // 暂停采集
  pauseCapture(captureId: string): Promise<void>;

  // 恢复采集
  resumeCapture(captureId: string): Promise<Capture>;

  // 重新拍摄指定阶段
  retakeStage(captureId: string, stageId: number): Promise<void>;

  // 完成采集
  completeCapture(captureId: string): Promise<Capture>;

  // 获取采集预检结果
  precheck(): Promise<PrecheckResult>;

  // 获取实时质量数据
  getQualityMetrics(): Observable<QualityMetrics>;
}

type CaptureMode = 'quick' | 'standard' | 'extreme';

interface Capture {
  id: string;
  profileId: string;
  mode: CaptureMode;
  status: 'in_progress' | 'completed' | 'paused';
  currentStage: number;
  totalStages: number;
  videoPath: string;
  stageProgress: Record<number, StageProgress>;
  createdAt: string;
  updatedAt: string;
}

interface Stage {
  id: number;
  name: string;
  description: string;
  duration: number;
  prompts: string[];
  tips: string[];
}

interface QualityMetrics {
  brightness: number;      // 0-100
  sharpness: number;       // 0-100
  audioLevel: number;      // dB
  audioSNR: number;        // dB
  facePosition: { x: number; y: number; size: number };
  faceOcclusion: number;   // 0-1 (0=无遮挡)
  overallScore: number;    // 0-100
}

interface PrecheckResult {
  storageAvailable: boolean;
  storageRequired: number;
  cameraAvailable: boolean;
  microphoneAvailable: boolean;
  canProceed: boolean;
  warnings: string[];
}
```

#### 8.2.2 AnalysisService

```typescript
interface IAnalysisService {
  // 开始解析
  startAnalysis(captureId: string): Promise<Analysis>;

  // 获取解析进度
  getAnalysisProgress(analysisId: string): Promise<AnalysisProgress>;

  // 取消解析
  cancelAnalysis(analysisId: string): Promise<void>;

  // 重试失败的维度
  retryDimension(analysisId: string, dimension: AnalysisDimension): Promise<void>;

  // 获取解析结果
  getAnalysisResult(analysisId: string): Promise<AnalysisResult>;

  // 获取指定维度的结果
  getDimensionResult(
    analysisId: string,
    dimension: AnalysisDimension
  ): Promise<FacialResult | VoiceResult | TextResult | PsychologyResult | LearningResult>;

  // 订阅解析进度更新
  onProgressUpdate(
    analysisId: string,
    callback: (progress: AnalysisProgress) => void
  ): UnsubscribeFunction;
}

type AnalysisDimension =
  | 'facial'
  | 'skeletal'
  | 'voice'
  | 'text'
  | 'psychology'
  | 'learning';

interface AnalysisProgress {
  analysisId: string;
  overallProgress: number;   // 0-1
  estimatedTimeRemaining: number; // 秒
  dimensions: Record<AnalysisDimension, DimensionProgress>;
}

interface DimensionProgress {
  status: 'pending' | 'processing' | 'completed' | 'failed';
  progress: number;          // 0-1
  errorMessage?: string;
}
```

#### 8.2.3 LLMService

```typescript
interface ILLMService {
  // 发送消息（流式）
  chat(
    config: APIConfig,
    messages: ChatMessage[],
    systemPrompt: string,
    onChunk: (chunk: string) => void,
    onComplete: (fullResponse: string) => void,
    onError: (error: Error) => void
  ): Promise<void>;

  // 发送消息（非流式）
  chatSync(
    config: APIConfig,
    messages: ChatMessage[],
    systemPrompt: string
  ): Promise<string>;

  // 测试连接
  testConnection(config: APIConfig): Promise<boolean>;
}

interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}
```

#### 8.2.4 TTSService

```typescript
interface ITTSService {
  // 文字转语音
  synthesize(
    config: APIConfig,
    text: string,
    options?: TTSOptions
  ): Promise<TTSResult>;

  // 文字转语音 + 唇形数据
  synthesizeWithVisemes(
    config: APIConfig,
    text: string,
    options?: TTSOptions
  ): Promise<TTSResultWithVisemes>;

  // 测试连接
  testConnection(config: APIConfig): Promise<boolean>;
}

interface TTSOptions {
  speed?: number;
  voice?: string;
  emotion?: string;
}

interface TTSResult {
  audioPath: string;         // 本地音频文件路径
  duration: number;          // 音频时长（秒）
  format: string;            // 音频格式
}

interface TTSResultWithVisemes extends TTSResult {
  visemes: VisemeEvent[];    // 唇形事件序列
}

interface VisemeEvent {
  viseme: string;            // 唇形名称 (aa, ih, ou, ee, oh 等)
  startTime: number;         // 开始时间（秒）
  endTime: number;           // 结束时间（秒）
}
```

#### 8.2.5 GitHubService

```typescript
interface IGitHubService {
  // 验证 PAT
  validateToken(pat: string): Promise<GitHubUser>;

  // 获取用户仓库列表
  listRepositories(pat: string): Promise<GitHubRepository[]>;

  // 创建新仓库
  createRepository(
    pat: string,
    name: string,
    options?: { private?: boolean; description?: string }
  ): Promise<GitHubRepository>;

  // 执行备份
  backup(
    pat: string,
    repo: string,
    options: BackupOptions,
    onProgress: (progress: BackupProgress) => void
  ): Promise<BackupResult>;

  // 执行恢复
  restore(
    pat: string,
    repo: string,
    options: RestoreOptions,
    onProgress: (progress: RestoreProgress) => void
  ): Promise<RestoreResult>;
}

interface BackupOptions {
  captureIds: string[];      // 要备份的采集 ID
  includeVideos: boolean;    // 是否包含视频
  useLFS: boolean;           // 是否使用 Git LFS
  branch: string;            // 目标分支
}

interface BackupProgress {
  phase: 'preparing' | 'uploading_metadata' | 'uploading_videos' | 'committing' | 'done';
  currentFile: string;
  uploadedFiles: number;
  totalFiles: number;
  uploadedBytes: number;
  totalBytes: number;
}
```

---

## 9. 非功能需求

### 9.1 性能要求

| 指标 | 要求 | 说明 |
|------|------|------|
| 3D 渲染帧率 | >= 30 FPS | 中端手机（骁龙 778G 或同等） |
| 视频录制帧率 | 30 FPS | 1080p 分辨率 |
| 解析速度 | <= 2x 实时 | 30 分钟视频在 60 分钟内完成解析 |
| 应用启动时间 | <= 3 秒 | 冷启动到首页可交互 |
| 页面切换时间 | <= 500ms | 页面间导航 |
| API 响应展示延迟 | <= 200ms | LLM 流式输出首个字符到展示 |

### 9.2 存储要求

| 数据类型 | 预估大小 | 说明 |
|----------|----------|------|
| 单次采集视频（标准模式） | 2-4 GB | 1080p 30fps 25-30 分钟 |
| 单次采集视频（极致模式） | 4-8 GB | 1080p 30fps 45-60 分钟 |
| 面部关键点数据 | 200-500 MB | 478 点 x 帧数 |
| 骨骼关键点数据 | 100-300 MB | 33+42 点 x 帧数 |
| 语音特征数据 | 50-100 MB | 声学特征 + 音素对齐 |
| 文本分析数据 | < 1 MB | JSON 格式 |
| 心理画像数据 | < 1 MB | JSON 格式 |
| 单次采集总处理数据 | 500 MB - 1 GB | 不含原始视频 |
| 默认 VRM Avatar | 20-50 MB | VRM 格式 3D 模型 |
| 应用安装包大小 | < 100 MB | 不含用户数据 |

### 9.3 安全要求

| 安全项 | 要求 | 实现方式 |
|--------|------|----------|
| 数据加密 | AES-256-GCM | expo-crypto |
| 敏感信息存储 | 系统级安全存储 | react-native-encrypted-storage |
| API Key 保护 | 不明文存储、不日志输出 | 加密存储 + 运行时解密 |
| 网络通信 | HTTPS/TLS 1.2+ | 强制 HTTPS |
| 数据清除 | 彻底删除（不可恢复） | 安全删除 + 数据库清空 |
| 应用锁 | 支持生物识别锁定 | expo-local-authentication |

### 9.4 兼容性要求

| 平台 | 最低版本 | 目标版本 |
|------|----------|----------|
| iOS | 15.0+ | 17.0+ |
| Android | API 24 (Android 7.0) | API 34 (Android 14) |

### 9.5 可用性要求

| 场景 | 要求 |
|------|------|
| 离线采集 | 拍摄过程完全离线，无需网络 |
| 离线解析 | 本地解析完全离线（使用本地模型时） |
| 低内存 | 支持 4GB RAM 设备 |
| 弱网对话 | LLM/TTS 调用支持超时重试、断线重连 |
| 中断恢复 | 采集/解析中断后可从断点恢复 |

### 9.6 可访问性要求

| 要求 | 说明 |
|------|------|
| 字体缩放 | 支持系统字体缩放设置 |
| 高对比度 | 支持深色模式 |
| 屏幕阅读器 | 关键元素支持 Accessibility Label |
| 最小触控区域 | 44x44 pt |

---

## 10. 开发路线图

### 10.1 版本规划

```
V0.1 ─── V0.5 ─── V1.0 ─── V1.5 ─── V2.0
 │        │        │        │        │
MVP      核心      正式     增强      进阶
验证      功能      发布     功能      功能
```

### 10.2 V0.1 - MVP 验证（4 周）

**目标**：验证核心采集流程和基础 3D 渲染

| 周次 | 任务 | 交付物 |
|------|------|--------|
| W1 | 项目搭建、基础 UI 框架、导航结构 | 可运行的空壳应用 |
| W1 | 摄像头集成、视频录制基础功能 | 视频录制 Demo |
| W2 | 采集阶段 S1-S3 实现、基础质量检测 | 3 个阶段的拍摄功能 |
| W2 | 本地文件存储、加密基础实现 | 加密存储 Demo |
| W3 | Three.js + expo-gl 集成、VRM 加载 | 3D Avatar 展示 Demo |
| W3 | SQLite 数据库搭建、基础 CRUD | 数据库层 |
| W4 | 端到端流程串联、基础 UI 完善 | MVP 可演示版本 |

**V0.1 交付标准**：
- 可完成 S1-S3 阶段视频拍摄
- 视频可加密存储到本地
- 可加载 VRM Avatar 并展示
- 基础数据管理界面

### 10.3 V0.5 - 核心功能（6 周）

**目标**：完成全部采集阶段和基础解析功能

| 周次 | 任务 | 交付物 |
|------|------|--------|
| W5 | 采集阶段 S4-S8 实现 | 完整 8 阶段采集 |
| W5 | 三种采集模式实现 | 快速/标准/极致模式 |
| W6 | MediaPipe 面部关键点检测集成 | 面部特征提取 |
| W6 | MediaPipe 骨骼关键点检测集成 | 骨骼特征提取 |
| W7 | 音频特征提取实现 | 语音特征提取 |
| W7 | 语音转文本（本地 ASR） | 文本转写功能 |
| W8 | 文本分析（语言风格、人格推断） | 文本分析功能 |
| W8 | 解析进度页和结果页 UI | 解析结果展示 |
| W9 | 心理画像生成（Big Five + HEXACO） | 心理画像功能 |
| W9 | 学习档案生成（VARK + Kolb） | 学习档案功能 |
| W10 | 端到端测试、性能优化、Bug 修复 | V0.5 稳定版本 |

**V0.5 交付标准**：
- 完整 8 阶段采集（3 种模式）
- 6 维数据解析（面部、骨骼、语音、文本、心理、学习）
- 解析结果可视化展示
- 数据管理完整功能

### 10.4 V1.0 - 正式发布（6 周）

**目标**：完成数字人对话功能，达到可发布状态

| 周次 | 任务 | 交付物 |
|------|------|--------|
| W11 | API 配置页 UI 和逻辑 | TTS/LLM 配置管理 |
| W11 | OpenAI TTS/LLM 集成 | 基础对话功能 |
| W12 | 多供应商 TTS 集成（Azure/Google/Qwen） | 多 TTS 支持 |
| W12 | 多供应商 LLM 集成 | 多 LLM 支持 |
| W13 | System Prompt 自动生成 | Prompt 生成功能 |
| W13 | GPT-SoVITS 集成 | 语音克隆支持 |
| W14 | 唇形同步实现 | 3D 唇形同步 |
| W14 | 身体动画和表情动画 | 自然动画效果 |
| W15 | 对话 UI 完善、对话历史 | 完整对话体验 |
| W15 | GitHub PAT 配置和备份功能 | 数据备份功能 |
| W16 | 全面测试、UI 打磨、性能优化 | V1.0 发布版本 |

**V1.0 交付标准**：
- 完整数字人对话功能（文字输入 + 语音回复 + 唇形同步）
- 支持 5+ TTS/LLM 供应商
- System Prompt 自动生成和编辑
- GitHub 备份功能
- 完整的 UI/UX 体验

### 10.5 V1.5 - 增强功能（4 周）

**目标**：增强用户体验和功能完善

| 周次 | 任务 |
|------|------|
| W17 | 语音输入功能（ASR 实时转写） |
| W17 | 多数字人管理和切换 |
| W18 | Avatar 外观自动调整（基于面部数据） |
| W18 | 自定义 VRM 导入优化 |
| W19 | 数据导出/导入功能完善 |
| W19 | 增量备份优化 |
| W20 | 深色模式、国际化（英文） |
| W20 | 性能优化、Bug 修复 |

### 10.6 V2.0 - 进阶功能（6 周）

**目标**：高级功能和生态扩展

| 周次 | 任务 |
|------|------|
| W21 | 高级心理分析报告 |
| W21 | 学习建议生成 |
| W22 | 数字人行为模式学习（基于采集数据） |
| W22 | 多轮对话上下文优化 |
| W23 | 数字人分享功能（导出独立交互包） |
| W23 | 插件系统设计 |
| W24 | 更多 VRM 模板和自定义选项 |
| W24 | 社区功能（可选） |
| W25 | 全面性能优化 |
| W25 | 平台适配测试（多设备） |
| W26 | V2.0 发布准备 |

### 10.7 里程碑总览

| 里程碑 | 时间 | 核心交付 |
|--------|------|----------|
| M1: MVP 验证 | 第 4 周 | 采集 S1-S3 + VRM 展示 |
| M2: 核心功能 | 第 10 周 | 完整采集 + 6 维解析 |
| M3: 正式发布 | 第 16 周 | 数字人对话 + GitHub 备份 |
| M4: 增强发布 | 第 20 周 | 语音输入 + 多数字人 + 深色模式 |
| M5: 进阶发布 | 第 26 周 | 高级分析 + 行为学习 + 插件系统 |

---

## 11. 附录

### 11.1 术语表

| 术语 | 说明 |
|------|------|
| VRM | Virtual Reality Model，基于 glTF 2.0 的 3D Avatar 格式 |
| BlendShape | 3D 模型的形变目标，用于驱动表情和唇形 |
| Viseme | 视素，对应语音发音的口型单元 |
| PAT | Personal Access Token，GitHub 个人访问令牌 |
| Git LFS | Git Large File Storage，Git 大文件存储扩展 |
| ASR | Automatic Speech Recognition，自动语音识别 |
| TTS | Text-to-Speech，文字转语音 |
| LLM | Large Language Model，大语言模型 |
| Big Five | 大五人格模型（OCEAN） |
| HEXACO | 六因素人格模型 |
| Schwartz | Schwartz 价值观理论（10 个基本价值观） |
| VARK | 学习风格模型（视觉/听觉/阅读/动觉） |
| Kolb | Kolb 学习风格模型（经验/观察/概念/实验） |
| MediaPipe | Google 开源的跨平台 ML 解决方案 |

### 11.2 参考文档

| 文档 | 链接 |
|------|------|
| Expo SDK 54 文档 | https://docs.expo.dev/versions/v54.0.0/ |
| React Native 文档 | https://reactnative.dev/ |
| Three.js 文档 | https://threejs.org/docs/ |
| @pixiv/three-vrm | https://github.com/pixiv/three-vrm |
| VRM 规范 | https://vrm.dev/en/ |
| MediaPipe | https://developers.google.com/mediapipe |
| GitHub REST API | https://docs.github.com/en/rest |
| OpenAI API | https://platform.openai.com/docs/api-reference |

### 11.3 风险与缓解

| 风险 | 影响 | 概率 | 缓解措施 |
|------|------|------|----------|
| 本地解析性能不足 | 中端手机解析速度慢 | 中 | 提供云端 API 选项、降低采样率 |
| MediaPipe 在移动端精度不足 | 关键点检测不准 | 中 | 增加质量检测反馈、支持重拍 |
| 3D 渲染性能问题 | 低端设备卡顿 | 中 | 自动降级渲染质量、提供性能模式 |
| VRM 模型兼容性 | 部分 VRM 文件无法加载 | 低 | 限制支持的 VRM 版本、提供验证工具 |
| API 供应商变更 | 接口不兼容 | 低 | 抽象 API 层、支持自定义端点 |
| 存储空间不足 | 用户无法完成采集 | 中 | 预检机制、分级存储策略 |
| GitHub API 限流 | 备份失败 | 低 | 分批上传、重试机制、速率限制处理 |

---

> **文档结束**
>
> 本文档为 TwinCapture 产品需求文档 v1.0，后续将根据开发进展和用户反馈持续更新。
