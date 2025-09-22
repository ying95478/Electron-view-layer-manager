const { app, BrowserWindow, WebContentsView, ipcMain } = require('electron');
const path = require('path');
const ViewLayerManager = require('electron-view-layer-manager');

class ExampleApp {
    constructor() {
        this.mainWindow = null;
        this.viewManager = null;
        this.views = [];
        
        app.whenReady().then(() => {
            this.createWindow();
            this.setupViewLayers();
        });

        app.on('window-all-closed', () => {
            if (process.platform !== 'darwin') {
                app.quit();
            }
        });

        app.on('activate', () => {
            if (BrowserWindow.getAllWindows().length === 0) {
                this.createWindow();
            }
        });
    }

    createWindow() {
        this.mainWindow = new BrowserWindow({
            width: 1200,
            height: 800,
            webPreferences: {
                nodeIntegration: true,
                contextIsolation: false
            }
        });


        this.viewManager = new ViewLayerManager(this.mainWindow);


        this.mainWindow.loadFile('index.html');


        this.setupIpcHandlers();


        if (process.argv.includes('--dev')) {
            this.mainWindow.webContents.openDevTools();
        }
    }

    setupViewLayers() {

        this.mainWindow.webContents.on('did-finish-load', () => {
            this.createTestViews();
        });
    }

    createTestViews() {
        console.log('正在创建测试视图...');


        const backgroundView = new WebContentsView({
            webPreferences: {
                nodeIntegration: true,
                contextIsolation: false
            }
        });
        backgroundView.webContents.loadFile('views/background.html');
        backgroundView.setBounds({ x: 300, y: 400, width: 600, height: 400 });


        const contentView = new WebContentsView({
            webPreferences: {
                nodeIntegration: true,
                contextIsolation: false
            }
        });
        contentView.webContents.loadFile('views/content.html');
        contentView.setBounds({ x: 350, y: 450, width: 500, height: 300 });


        const floatingView = new WebContentsView({
            webPreferences: {
                nodeIntegration: true,
                contextIsolation: false
            }
        });
        floatingView.webContents.loadFile('views/floating.html');
        floatingView.setBounds({ x: 500, y: 500, width: 300, height: 200 });


        const topView = new WebContentsView({
            webPreferences: {
                nodeIntegration: true,
                contextIsolation: false
            }
        });
        topView.webContents.loadFile('views/top.html');
        topView.setBounds({ x: 700, y: 550, width: 200, height: 150 });


        this.viewManager.addView(backgroundView, 1);  // 最底层
        this.viewManager.addView(contentView, 2);     // 第二层
        this.viewManager.addView(floatingView, 3);    // 第三层
        this.viewManager.addView(topView, 4);         // 最顶层


        this.views = [backgroundView, contentView, floatingView, topView];


        this.testLayerManagement();
    }

    testLayerManagement() {
        console.log('正在测试层级管理功能...');

        this.viewManager.setKeepFrontView(this.views[3])

        setTimeout(() => {
            console.log('测试 1: 将floating视图置顶');
            this.viewManager.toTop(this.views[2]); // floating view
        }, 2000);

        setTimeout(() => {
            console.log('测试 2: 将content视图置底');
            this.viewManager.toBottom(this.views[1]); // content view
        }, 4000);

        setTimeout(() => {
            console.log('测试 3: 设置top视图为保持前置');
            this.viewManager.setKeepFrontView(this.views[0]); // top view
        }, 6000);

        setTimeout(() => {
            console.log('测试 4: 获取当前最高层视图');
            const topView = this.viewManager.getTopView();
            console.log('当前最高层视图:', topView);
            console.log('最大Z-Index:', this.viewManager.getMaxZIndex());
            console.log('最小Z-Index:', this.viewManager.getMinZIndex());
        }, 8000);

        setTimeout(() => {
            console.log('测试 5: 重新排列所有视图');
            this.viewManager.reload();
        }, 10000);

        setTimeout(() => {
            this.viewManager.cancelKeepFront(this.views[0]);
        }, 14000)

        setTimeout(() => {
            this.viewManager.cancelKeepFront(this.views[3]);
        }, 16000)
    }

    setupIpcHandlers() {

        ipcMain.handle('view-to-top', () => {
            if (this.views && this.views[0]) {
                const result = this.viewManager.toTop(this.views[0]);
                console.log('IPC调用：将背景视图置顶，结果:', result);
                this.sendStatusToRenderer('背景视图已置顶');
                return result;
            }
            return false;
        });


        ipcMain.handle('view-to-bottom', () => {
            if (this.views && this.views[0]) {
                const result = this.viewManager.toBottom(this.views[0]);
                console.log('IPC调用：将背景视图置底，结果:', result);
                this.sendStatusToRenderer('背景视图已置底');
                return result;
            }
            return false;
        });


        ipcMain.handle('view-keep-front', () => {
            if (this.views && this.views[0]) {
                this.viewManager.setKeepFrontView(this.views[0]);
                console.log('IPC调用：设置背景视图保持前置');
                this.sendStatusToRenderer('背景视图设置为保持前置');
                return true;
            }
            return false;
        });


        ipcMain.handle('view-cancel-keep-front', () => {
            if (this.views && this.views[0]) {
                this.viewManager.cancelKeepFront(this.views[0]);
                console.log('IPC调用：取消背景视图前置');
                this.sendStatusToRenderer('背景视图前置已取消');
                return true;
            }
            return false;
        });


        ipcMain.handle('view-reload', () => {
            if (this.viewManager) {
                this.viewManager.reload();
                console.log('IPC调用：重新排列所有视图');
                this.sendStatusToRenderer('所有视图已重新排列');
                return true;
            }
            return false;
        });


        ipcMain.handle('view-show-info', () => {
            if (this.viewManager) {
                const info = {
                    maxZIndex: this.viewManager.getMaxZIndex(),
                    minZIndex: this.viewManager.getMinZIndex(),
                    topView: this.viewManager.getTopView() ? '存在' : '无',
                    totalLayers: this.viewManager.getAllLayers().length
                };
                console.log('IPC调用：获取层级信息', info);
                this.sendStatusToRenderer(`层级信息 - 最大Z-Index: ${info.maxZIndex}, 最小Z-Index: ${info.minZIndex}, 总层数: ${info.totalLayers}`);
                return info;
            }
            return null;
        });
    }

    sendStatusToRenderer(message) {
        if (this.mainWindow && this.mainWindow.webContents) {
            this.mainWindow.webContents.send('status-update', message);
        }
    }
}


new ExampleApp();