# Piano Academy｜零基础钢琴自学互动 PWA

专为完全没有钢琴基础的成年人与初学者打造的纯前端、可离线安装的钢琴自学 PWA（Mobile First，适配 iPhone / Android 与桌面端）。

## 核心功能

- **88 键真实采样虚拟钢琴工作室**：内置开源 **Salamander Grand Piano**（CC-BY 3.0）全音域 30 组真实三角钢琴采样（A0–C8，约 1.9 MB 本地可离线缓存），支持**真实钢琴模式 / 数字钢琴模式**一键切换、多点触控和弦、88 键缩略导览条、八度跳转、三档手机键宽、延音/柔音踏板模拟与电脑键盘弹奏。
- **系统课程（12 节完整原创中文内容）**：
  - 钢琴基础（5 章）：认识钢琴、内部机械结构（交互式可点击 SVG 剖面图 + 击弦发声）、认识 88 键（配合可弹示范键盘）、正确坐姿与五指编号、钢琴踏板（延音/柔音真实音频对比）。
  - 乐理学习中心（7 部分）：五线谱、音符与时值、休止符、节拍律动、音程、音阶与调性、和弦与实用伴奏（均含 VexFlow 谱例与音频示范）。
- **6 大互动专项练习**：认识琴键、听音辨音、五线谱识别、指法练习、音阶练习、节奏训练，均带三档难度与实时评分记录。
- **8 首五线谱-琴键联动曲目**：公有领域经典与教学原创曲目（《小星星》《欢乐颂》《生日快乐》《铃儿响叮当》等），使用 VexFlow 渲染五线谱，支持**示范播放 + 等待跟弹（Wait Mode）**、左右手分练、慢速（0.5x–1.15x）、分段循环。
- **独立高精度节拍器**：基于 Web Audio Lookahead Scheduler，支持 40–208 BPM、Tap 测速、2/4・3/4・4/4・6/8 拍号与强拍提示。
- **硬件扩展与离线存储**：内置 IndexedDB + LocalStorage 双重持久化进度、PWA Service Worker 离线缓存、Web MIDI API 外接电钢琴接入（自动兼容检测）与麦克风音高辅助识别。

## 本地运行

```bash
npm install
npm run dev
```

打开终端显示的本地地址（默认 `http://localhost:5173`）即可体验。

## 生产构建与本地预览

```bash
npm run build
npm run preview
```

## GitHub Pages 部署说明

项目默认采用相对路径配置（`base: './'` + Hash 路由），无需修改代码即可直接部署到任意 GitHub Pages 子路径（如 `https://<username>.github.io/piano-academy/`）：

1. 将本目录初始化为 Git 仓库并推送到 GitHub 的 `main` 分支：
   ```bash
   git init
   git add .
   git commit -m "Initial Piano Academy PWA"
   git branch -M main
   git remote add origin https://github.com/<你的用户名>/piano-academy.git
   git push -u origin main
   ```
2. 在 GitHub 仓库的 **Settings → Pages → Build and deployment** 中将 Source 设为 **GitHub Actions**。
3. 仓库已内置 `.github/workflows/deploy.yml`，推送后将自动完成 TypeScript 检查、PWA 构建与发布。
4. 若需指定绝对子路径，也可在构建时传入环境变量：`VITE_BASE_PATH=/piano-academy/ npm run build`。

## 音源致谢

钢琴采样来自 Alexander Holm 录制的 **Salamander Grand Piano**（CC BY 3.0 协议），曲目均为公有领域作品或原创教学练习。
