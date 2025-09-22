import type { WebContentsView, BrowserWindow } from "electron";

class ViewLayerManager {
    private window: BrowserWindow;
    private layers: WebContentsView[] = [];
    private maxZIndex: number = 0;
    private keepFrontViews: WebContentsView[] = [];

    constructor(window: BrowserWindow) {
        this.window = window;
    }

    private addAction(view: WebContentsView, index?: number) {
        if (index) {
            this.window.contentView.addChildView(view, index);
        } else {
            this.window.contentView.addChildView(view);
        }
        if (this.keepFrontViews.length) {
            this.keepFrontViews.forEach(view => {
                this.window.contentView.addChildView(view);
            })
        }
    }

    public addView(view: WebContentsView, zIndex?: number): void {
        let nowZ;
        if (!zIndex) {
            nowZ = this.maxZIndex + 1;
        } else {
            nowZ = zIndex;
        }
        Object.defineProperty(view, 'zIndex', {
            value: nowZ,
            writable: false,
            configurable: true,
        });
        if (zIndex && zIndex < this.maxZIndex) {
            this.addAction(view, 0);
        } else {
            this.addAction(view);
        }
        if (!this.layers.find((v: WebContentsView) => v === view)) {
            this.layers.push(view)
        }
        this.maxZIndex = nowZ;
    }

    public setKeepFrontView(view: WebContentsView): void {
        if (!this.keepFrontViews.find((v: WebContentsView) => v === view)) {
            this.keepFrontViews.push(view);
        }
        this.window.contentView.addChildView(view);
    }

    public cancelKeepFront(view: WebContentsView): void {
        this.keepFrontViews = this.keepFrontViews.filter((v: WebContentsView) => v !== view);
        this.reload();
    }

    // 移除视图
    public removeView(view: WebContentsView): void {
        if (!view) return;
        this.layers = this.layers.filter((v: WebContentsView) => v !== view);
        if (view && view.webContents && !view.webContents.isDestroyed()) {
            this.window.contentView.removeChildView(view);
        }
        this.maxZIndex = Math.max(...this.layers.map(layer => (layer as any).zIndex))
    }

    // 设置视图的zIndex
    public setZIndex(view: WebContentsView, zIndex: number, needLoad: boolean = false): boolean {
        const layerInfo = this.layers.find((v: WebContentsView) => v === view);
        if (!layerInfo) return false;
        Object.defineProperty(layerInfo, 'zIndex', {
            value: zIndex,
            writable: false,
            configurable: true,
        });
        this.maxZIndex = Math.max(this.maxZIndex, zIndex);
        if (needLoad) {
            this.reload();
        }
        return true;
    }

    public toTop(view: WebContentsView): boolean {
        const layerInfo = this.layers.find((v: WebContentsView) => v === view);
        if (!layerInfo) return false
        this.maxZIndex += 1;
        Object.defineProperty(layerInfo, 'zIndex', {
            value: this.maxZIndex,
            writable: false,
            configurable: true,
        });
        this.addAction(layerInfo);
        return true;
    }

    public toBottom(view: WebContentsView): boolean {
        const layerInfo = this.layers.find((v: WebContentsView) => v === view);
        if (!layerInfo) return false
        const minZIndex = Math.min(...this.layers.map(layer => (layer as any).zIndex));
        Object.defineProperty(layerInfo, 'zIndex', {
            value: minZIndex - 1,
            writable: false,
            configurable: true,
        });
        this.reload();
        return true;
    }

    public reload(): void {
        if (!this.window || !this.window.contentView) return;

        const sortedLayers = this.layers
            .sort((a, b) => (a as any).zIndex - (b as any).zIndex);

        for (const layer of sortedLayers) {
            this.window.contentView.addChildView(layer);
        }
        if (this.keepFrontViews.length) {
            this.keepFrontViews.forEach(view => {
                this.window.contentView.addChildView(view);
            })
        }
    }

    // 获取当前最大层级
    public getMaxZIndex(): number {
        return this.maxZIndex;
    }

    public getMinZIndex(): number {
        return Math.min(...this.layers.map(layer => (layer as any).zIndex));
    }

    // 获取当前最高层的视图
    public getTopView(): WebContentsView | undefined {
        if (this.layers.length === 0) return undefined;
        if (this.keepFrontViews.length) {
            return this.keepFrontViews[this.keepFrontViews.length - 1]
        }
        return this.layers.reduce((highest, current) =>
            (current as any).zIndex > (highest as any).zIndex ? current : highest
        );
    }

    // 获取所有视图的层级信息
    public getAllLayers(): WebContentsView[] {
        return this.layers;
    }
}

module.exports = ViewLayerManager