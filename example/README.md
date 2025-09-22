# Electron View Layer Manager Example

这是一个用于演示 `electron-view-layer-manager` 插件功能的示例Electron应用。

## 功能演示

这个示例应用创建了4个不同的WebContentsView层级：

1. **背景视图** (Z-Index: 1) - 红色渐变背景，最底层
2. **内容视图** (Z-Index: 2) - 绿色渐变背景，第二层
3. **浮动视图** (Z-Index: 3) - 蓝色渐变背景，第三层  
4. **顶层视图** (Z-Index: 4) - 橙色渐变背景，最高层

## 交互式功能测试

主窗口提供了6个按钮，通过IPC通信与主进程交互：

- **背景视图置顶** - 将红色背景视图移动到最上层
- **背景视图置底** - 将红色背景视图移动到最下层
- **背景视图保持前置** - 设置红色背景视图始终保持在最前面
- **取消背景视图前置** - 取消红色背景视图的保持前置状态
- **重新排列** - 重新排列所有视图层级
- **显示层级信息** - 显示当前层级统计信息

## 自动化测试序列

应用启动后会自动执行以下测试序列：

- **2秒后**: 将浮动视图置顶
- **4秒后**: 将内容视图置底  
- **6秒后**: 设置顶层视图为保持前置
- **8秒后**: 获取并显示当前最高层视图信息
- **10秒后**: 重新排列所有视图

## 运行方式

```bash
# 安装依赖
pnpm install

# 启动应用
npm start

# 或者直接运行 Electron
./node_modules/.pnpm/electron@34.4.1/node_modules/electron/dist/Electron.app/Contents/MacOS/Electron .

# 查看IPC测试指南
cat test-ipc.md
```

## 插件API测试

示例中测试了以下 `ViewLayerManager` 的主要功能：

### 基本操作
- `addView(view, zIndex)` - 添加视图到指定层级
- `removeView(view)` - 移除视图
- `setZIndex(view, zIndex)` - 设置视图层级

### 层级管理
- `toTop(view)` - 将视图置顶
- `toBottom(view)` - 将视图置底
- `reload()` - 重新排列所有视图

### 前置管理
- `setKeepFrontView(view)` - 设置视图保持前置
- `cancelKeepFront(view)` - 取消保持前置

### 信息获取
- `getMaxZIndex()` - 获取最大层级值
- `getMinZIndex()` - 获取最小层级值
- `getTopView()` - 获取当前最高层视图
- `getAllLayers()` - 获取所有视图层级

## IPC通信架构

### 渲染进程 (index.html)
- 使用 `ipcRenderer.invoke()` 调用主进程方法
- 使用 `ipcRenderer.on()` 监听主进程的状态更新
- 所有按钮操作都是异步的，会显示执行结果

### 主进程 (main.js)
- 使用 `ipcMain.handle()` 处理来自渲染进程的调用
- 使用 `webContents.send()` 向渲染进程发送状态更新
- 每个IPC调用都会在控制台输出详细日志

### 支持的IPC方法
- `view-to-top` - 将指定视图置顶
- `view-to-bottom` - 将指定视图置底
- `view-keep-front` - 设置视图保持前置
- `view-cancel-keep-front` - 取消视图保持前置
- `view-reload` - 重新排列所有视图
- `view-show-info` - 获取层级信息

## 测试结果

从控制台输出可以看到：

```
正在创建测试视图...
正在测试层级管理功能...
测试 1: 将floating视图置顶
测试 2: 将content视图置底
测试 3: 设置top视图为保持前置
测试 4: 获取当前最高层视图
当前最高层视图: WebContentsView {}
最大Z-Index: 5
最小Z-Index: 0
测试 5: 重新排列所有视图
```

这证明所有的层级管理功能都在正常工作！

## 文件结构

```
example/
├── index.html          # 主窗口页面
├── main.js             # 主进程文件 (集成ViewLayerManager)
├── package.json        # 项目配置
├── views/              # 视图文件目录
│   ├── background.html # 背景视图
│   ├── content.html    # 内容视图
│   ├── floating.html   # 浮动视图
│   └── top.html        # 顶层视图
└── README.md           # 本文档
```

## 注意事项

1. 插件通过CommonJS模块导入：`require('electron-view-layer-manager')`
2. 每个视图都有独特的颜色和动画效果，便于观察层级变化
3. 控制台会输出详细的测试过程信息
4. 支持Electron 26.0.0及以上版本