<div align="center">

# 🪞 TwinCapture

### 用一部手机，留住一个完整的自己

**结构化视频采集 → 本地智能解析 → 全身 3D 数字人生成 → 数据永久归档**

[React Native](https://reactnative.dev/) · [Expo](https://expo.dev/) · [TypeScript](https://www.typescriptlang.org/) · [Three.js](https://threejs.org/) · [VRM](https://vrm.dev/)

[![Platform](https://img.shields.io/badge/platform-iOS%20%7C%20Android-333333?style=flat-square)](https://expo.dev/)
[![TypeScript](https://img.shields.io/badge/language-TypeScript-3178C6?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![License](https://img.shields.io/badge/license-MIT-green?style=flat-square)](LICENSE)

</div>

---

## ✨ 这是什么？

TwinCapture 是一款**开源单机移动应用**，让你仅用一部手机、花 25-35 分钟，就能采集构建高保真数字人所需的**八维数据**——外貌、语音、行为、语言、性格、思维、心理、学习习惯。

采集完成后，数据**完全存储在你的设备上**，由你自行接入大模型 API（OpenAI、Qwen、GPT-SoVITS 等），即可生成一个**可交互的全身 3D 数字人**。所有数据可一键备份到你自己的 GitHub 仓库，**永久归档，随时取用**。

> 💡 **核心理念**：你的数据，你做主。不依赖任何云平台，不上传任何隐私数据到第三方。

---

## 🎯 解决什么问题？

| 痛点 | TwinCapture 的方案 |
|------|-------------------|
| 专业数字人采集成本动辄数万元 | **零成本**，一部手机即可完成 |
| 需要专业摄影棚和多台设备 | **单手机**，15-60 分钟搞定 |
| 数据被锁定在商业平台 | **数据完全归你所有**，本地加密存储 |
| 换一家服务商就要重新采集 | **标准化数据格式**（VRM/SMPL-X/glTF），一次采集终身可用 |
| 亲人离世后无法再采集 | **"最后一次采集"模式**，专为临终病人、赴前线军人设计 |
| 未来 VR/具身智能技术成熟后没有数据 | **预留扩展接口**（基因/脑机/动捕），面向未来架构 |

---

## 🏗️ 系统架构

```
┌──────────────────────────────────────────────────────────────────┐
│                        TwinCapture 架构                           │
├──────────────┬──────────────┬──────────────┬─────────────────────┤
│   📱 UI 层    │  🧠 业务逻辑层  │  🔌 服务层     │  💾 数据层          │
├──────────────┼──────────────┼──────────────┼─────────────────────┤
│  首页仪表盘   │  采集流程管理  │  LLM API     │  SQLite 元数据      │
│  引导式拍摄   │  数据解析引擎  │  TTS API     │  文件系统 (加密)     │
│  数据管理     │  数字人引擎    │  GitHub API  │  Secure Store       │
│  3D 对话     │  状态管理      │  唇形同步     │  视频缓存           │
│  设置/备份    │  API 调度      │  3D 渲染     │  模型文件           │
└──────────────┴──────────────┴──────────────┴─────────────────────┘
                              │
                    ┌─────────┴─────────┐
                    │   用户自有 API     │
                    │  (自行配置 Key)    │
                    ├───────────────────┤
                    │ OpenAI / Qwen     │
                    │ Azure / GPT-SoVITS│
                    │ 任何兼容 API       │
                    └───────────────────┘
```

**设计原则**：
- **离线优先**：数据采集全程离线，不联网
- **本地计算**：解析和存储全部在设备端完成
- **API 抽象**：所有外部模型通过统一接口调用，热替换无感切换
- **数据主权**：AES-256 加密存储，GitHub 备份，用户完全掌控

---

## 📸 八维数据采集

TwinCapture 将数字人所需的全部数据拆解为 **8 个结构化采集阶段**，每个阶段都有精确的引导话术和时间控制：

| 阶段 | 名称 | 时长 | 采集内容 | 关键产出 |
|:----:|------|:----:|---------|---------|
| 1 | 🎭 静态外貌 | 3 min | 远/近/正/反/360° 多角度面部+体型 | 3DGS/NeRF 重建数据 |
| 2 | 😊 表情微表情 | 3 min | 12 种基础+复合表情+过渡表情 | 52 BlendShape 系数 |
| 3 | 🎤 语音语言 | 4 min | 朗读+自由说话+多语速+方言 | 语音克隆训练数据 |
| 4 | 🚶 全方位动作 | 4 min | 站/坐/蹲/走/360° + 边说边做 | 骨骼动画+步态数据 |
| 5 | 🧬 性格倾向 | 4 min | 行为反应+情境测试 | Big Five 人格参数 |
| 6 | 🧠 思维价值观 | 5 min | 15+ 深度问题+追问 | LLM 微调数据 |
| 7 | 💭 心理深层 | 4 min | 投射测试+情感记忆 | HEXACO+Schwartz 画像 |
| 8 | 📚 学习认知 | 3 min | VARK+Kolb+真实学习过程 | 学习档案+知识图谱 |

### 三种采集模式

| 模式 | 时长 | 适用场景 |
|------|:----:|---------|
| ⚡ 快速模式 | 15 min | 时间紧迫 / 身体虚弱 |
| 📋 标准模式 | 25-30 min | 日常使用 |
| 💎 极致模式 | 45-60 min | 高保真需求 / **"最后一次采集"** |

> 🕯️ **"最后一次采集"模式**：专为即将离世的亲人、即将奔赴前线的军人等场景设计。问题更深入、更个性化，覆盖人生回忆、情感羁绊、生死观、临终遗愿。采集过程温和灵活，全程提供心理支持。

---

## 🤖 数字人生成

接入你自己的大模型 API 后，TwinCapture 可以生成一个**可交互的全身 3D 数字人**：

```
┌─────────────────────────────────────────┐
│            数字人生成管线                  │
├──────────┬──────────┬───────────────────┤
│  🎨 外貌   │  🔊 语音   │  🧠 思维          │
│  3DGS    │  TTS     │  LLM             │
│  VRM     │  声音克隆  │  人格化 Prompt    │
├──────────┼──────────┼───────────────────┤
│  💃 行为   │  😊 情感   │  📚 学习          │
│  动作驱动  │  情感引擎  │  知识图谱         │
│  唇形同步  │  VAD 模型  │  认知偏好         │
└──────────┴──────────┴───────────────────┘
```

### 支持的 AI 供应商（用户自行配置）

| 类型 | 支持的供应商 |
|------|------------|
| **大语言模型 (LLM)** | OpenAI GPT 系列、阿里 Qwen 系列、任何 OpenAI 兼容 API |
| **语音合成 (TTS)** | OpenAI TTS、Azure TTS、GPT-SoVITS（音色克隆） |
| **3D 渲染** | Three.js + @pixiv/three-vrm（VRM 格式） |

> 💡 所有 API 通过**统一抽象接口**调用。当阿里 happyoyster、豆包 seedans 等新一代模型发布时，只需注册新供应商即可切换，无需修改任何代码。

---

## 📦 数据备份与未来兼容

### GitHub 一键备份

将你的数字人数据完整备份到自己的 GitHub 私有仓库：

```
your-digital-twin/
├── 📄 manifest.json              # 文件清单 + SHA-256 校验
├── 📁 raw_data/                 # 原始视频/音频
├── 📁 processed_data/           # 解析后的标注数据
│   ├── face_landmarks/          # 478 面部关键点
│   ├── body_pose/               # 33 骨骼关键点
│   ├── audio_features/          # 声学特征
│   ├── personality_profile.json # 人格参数
│   ├── psychology_profile.json  # 心理画像
│   └── learning_profile.json    # 学习档案
├── 📁 models/                   # AI 模型文件
│   ├── avatar.vrm               # VRM 格式 3D 化身（VR 兼容）
│   ├── avatar.glb               # glTF 格式（通用 3D）
│   ├── smplx_params.json        # SMPL-X 参数（具身智能兼容）
│   └── voice_model.onnx         # ONNX 格式语音模型
└── 📁 future_extensions/        # 预留扩展（基因/脑机/动捕）
```

### 面向未来的数据架构

| 预留扩展 | 数据格式 | 触发条件 |
|---------|---------|---------|
| 🧬 基因数据 | VCF / FASTA | 消费级基因检测普及 |
| 🧠 脑机数据 | EDF / BDF (EEG) | 消费级 EEG 设备普及 |
| 🎬 全身动捕 | BVH / C3D | 消费级动捕服普及 |
| 🏥 医疗影像 | DICOM (CT/MRI) | 医疗数字孪生需求增长 |

---

## 🚀 快速开始

### 环境要求

| 工具 | 版本 |
|------|------|
| Node.js | >= 18 |
| npm / yarn | >= 9 / >= 1.22 |
| Expo CLI | >= 6 |
| Android Studio / Xcode | 用于原生构建（可选） |

### 安装

```bash
# 1. 克隆项目
git clone https://github.com/your-username/TwinCapture.git
cd TwinCapture

# 2. 安装依赖
npm install

# 3. 启动开发服务器
npx expo start

# 4. 在设备上运行
#    Android: 按 a 键
#    iOS:     按 i 键
#    Web:     按 w 键
```

### 配置 AI 服务

首次使用时，在 **设置** 页面配置你自己的 API Key：

1. **LLM**：选择 OpenAI / Qwen / 通用兼容 → 填入 API Key → 保存
2. **TTS**：选择 OpenAI TTS / Azure TTS / GPT-SoVITS → 填入配置 → 保存
3. **GitHub**：填入 Personal Access Token → 选择/创建仓库 → 一键备份

> ⚠️ 所有 API Key 使用系统安全存储（iOS Keychain / Android EncryptedSharedPreferences），不会上传到任何服务器。

---

## 📂 项目结构

```
TwinCapture/
├── 📄 package.json                    # 项目依赖
├── 📄 tsconfig.json                   # TypeScript 配置
├── 📄 app.json                        # Expo 应用配置
├── 📄 App.tsx                         # 应用入口
├── 📄 index.js                        # 根组件注册
│
└── 📂 src/
    ├── 📂 types/
    │   └── index.ts                   # 30+ TypeScript 接口定义
    │
    ├── 📂 services/
    │   ├── 📂 api/
    │   │   ├── llm.ts                 # LLM 抽象层（OpenAI/Qwen/通用）
    │   │   ├── tts.ts                 # TTS 抽象层（OpenAI/Azure/GPT-SoVITS）
    │   │   └── github.ts              # GitHub API（认证/上传/Git Trees）
    │   ├── 📂 storage/
    │   │   ├── database.ts            # SQLite 数据库 CRUD
    │   │   └── fileSystem.ts          # 文件系统（加密/存储/监控）
    │   ├── 📂 capture/
    │   │   └── captureManager.ts     # 8 阶段采集流程管理器
    │   └── 📂 avatar/
    │       ├── avatarEngine.ts       # 3D Avatar 引擎（Three.js/VRM）
    │       └── lipSync.ts            # 唇形同步服务
    │
    ├── 📂 stores/
    │   └── useAppStore.ts             # 全局状态管理（Context + Reducer）
    │
    ├── 📂 screens/
    │   ├── HomeScreen.tsx             # 🏠 首页仪表盘
    │   ├── CaptureScreen.tsx          # 📸 引导式采集
    │   ├── DataScreen.tsx             # 📊 数据管理
    │   ├── AvatarScreen.tsx           # 🤖 数字人对话
    │   ├── SettingsScreen.tsx         # ⚙️ API/偏好设置
    │   └── GitHubBackupScreen.tsx     # 📤 GitHub 备份
    │
    ├── 📂 components/
    │   ├── CapturePhaseCard.tsx       # 采集阶段卡片
    │   ├── ApiConfigForm.tsx          # API 配置表单
    │   ├── AvatarView.tsx             # 3D Avatar 预览
    │   └── ChatBubble.tsx             # 聊天气泡
    │
    └── 📂 navigation/
        └── AppNavigator.tsx           # 底部 Tab + Stack 导航
```

---

## 🛠️ 技术栈

| 层级 | 技术 | 说明 |
|------|------|------|
| **框架** | React Native + Expo SDK 51 | 跨平台移动开发 |
| **语言** | TypeScript 5.3 | 全栈类型安全 |
| **3D 渲染** | Three.js + @pixiv/three-vrm | VRM 格式 Avatar 渲染 |
| **2D 渲染** | @shopify/react-native-skia | 高性能 2D 图形 |
| **导航** | React Navigation 6 | Tab + Stack 导航 |
| **数据库** | op-sqlite | 本地 SQLite |
| **存储** | expo-file-system + expo-secure-store | 文件管理 + 安全存储 |
| **相机** | expo-camera | 视频采集 |
| **加密** | expo-crypto | AES-256 文件加密 |

---

## 🗺️ 开发路线图

- [x] **V0.1** — 项目骨架 + 类型系统 + API 抽象层
- [x] **V0.2** — 采集流程管理 + 6 个页面 UI
- [ ] **V0.3** — 真实相机集成 + 视频录制
- [ ] **V0.4** — MediaPipe 面部/骨骼特征提取
- [ ] **V0.5** — Three.js VRM Avatar 实时渲染
- [ ] **V0.6** — TTS + 唇形同步集成
- [ ] **V0.7** — LLM 对话 + 人格化 System Prompt
- [ ] **V0.8** — GitHub 备份完整实现
- [ ] **V0.9** — 心理画像 + 学习档案生成
- [ ] **V1.0** — 🎉 正式发布

---

## 🤝 参与贡献

欢迎各种形式的贡献！

- 🐛 [提交 Bug](https://github.com/your-username/TwinCapture/issues)
- 💡 [功能建议](https://github.com/your-username/TwinCapture/issues)
- 🔧 [提交 PR](https://github.com/your-username/TwinCapture/pulls)
- 📖 [完善文档](https://github.com/your-username/TwinCapture/tree/main/docs)

### 开发流程

```bash
# 1. Fork 本仓库
# 2. 创建特性分支
git checkout -b feature/amazing-feature

# 3. 提交更改
git commit -m "feat: add amazing feature"

# 4. 推送到远程
git push origin feature/amazing-feature

# 5. 创建 Pull Request
```

---

## 📜 许可证

本项目基于 [MIT License](LICENSE) 开源。

---

## 🙏 致谢

- [V3.0 数据采集方案](./docs/PRD.md) — 结构化视频问卷数字人孪生完整数据采集方案
- [Three.js](https://threejs.org/) — JavaScript 3D 渲染引擎
- [@pixiv/three-vrm](https://github.com/pixiv/three-vrm) — VRM 格式 Three.js 加载器
- [Expo](https://expo.dev/) — React Native 开发框架
- [MediaPipe](https://mediapipe.dev/) — 跨平台 ML 解决方案
- [GPT-SoVITS](https://github.com/RVC-Boss/GPT-SoVITS) — 开源语音克隆

---

<div align="center">

**用一部手机，留住一个完整的自己。**

Made with ❤️ by TwinCapture Team

</div>
