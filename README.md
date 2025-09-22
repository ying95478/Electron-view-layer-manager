# ElectronViewLayerManager主要用于Electron WebContentsView的层级管理：在没有这个之前，存在的问题：

- 所有层级的使用都是通过调用window.contentview.addChildView(view)的方式来进行层级的控制（调用addChildView会逐步叠加，最后调用addChildView的view会覆盖在最上面，这导致了某些场景下，希望某个图层永远保持最顶层时，总会被一些意外view给覆盖）
- 一些场景下，希望把某个view放到上面时，同时又需要保持其他窗口view在更上层时，需要同时对多个view调用多次addChildView，可读性非常差

# ElectronViewLayerManager大致介绍：

- 每个window窗口都会存在一个viewLayerManager，所有的viewLayerManager都放在windowManager中，可通过调用windowManager.getViewLayerManager(window.id)来获取对应的viewLayerManager
- 通过viewLayerManager可对当前window窗口的所有view进行统一管理，包括添加、移除、层级控制等操作
- 后续所有view的添加，删除，层级控制请都用此api，不要再使用window.contentview.addChildView以及window.contentview.removeChildView等方法

# ElectronViewLayerManager使用方式：

- 调用viewLayer的addView方法，将view添加到当前window窗口中，同时会将当前添加的view放在最上层
- 调用viewLayer的removeView方法，将view从当前window窗口中移除
- 调用viewLayer的setZIndex(view, zIndex)方法，可调整view的层级，zIndex越大，越靠前，但只调整view的层级，不会立即重排，当传入第三个参数为true时，会立即重排。适用于当需要同时调整多个view层级时，可一次性给多个view设置依次增大的zIndex，然后手动调用reload()方法，会立即根据zIndex重排层级
- 可通过调用getMaxZIndex()方法，获取当前window窗口中所有view的最大zIndex,以便知道当需要让某个view保持在某个层级时，需要设置的zIndex值
- 调用viewLayer的toBottom()方法，将view调整至最底层（需已经添加的view才可使用，即view必须之前调用过addView）
- 调用viewLayer的toTop()方法，将view调整至最顶层（需已经添加的view才可使用，即view必须之前调用过addView）
- 调用viewLayer的setKeepFrontView方法，将view永远保持在最上面，不受前面addView, toTop, setZIndex等方法的影响。此方法会将view永远保持在对顶层，不会被其他view的任何操作覆盖。适用于需要永远保持某个view一直在最顶层的场景，比如弹窗、提示框等。但需要注意的是，调用此方法后，view的层级就固定在最顶层了，不会再受其他方法的影响，需要手动调用cancelKeepFront方法取消保持在最上面，故，一定要记得适当的时候调用cancelKeepFront（setKeepFrontView不会改变view的zIndex值，只是临时调整到最顶层来，取消后，依然会回到原有层级）
- 调用viewLayer的cancelKeepFront方法，取消view的保持在最上面，调用后，会回来原来Zindex值所在的层级位置

## API
| 方法名 | 描述 | 类型 |
|------|------|------|
| addView    | 添加视图，并将视图放置在最顶层（无法覆盖keepFront的视图）| (view: WebContentsView, zIndex?: number) => void |
| removeView | 移除试图 | (view: WebContentsView) => void |
| setZIndex  | 设置试图层级 | (view: WebContentsView, zIndex: number, needLoad: boolean = false) => void |
| toTop      | 将视图移到最顶层，并改变zIndex为最大值 | (view: WebContentsView) => void |
| toBottom   | 将视图移到最底层，并改变zIndex为最小值 | (view: WebContentsView) => void |
| reload     | 重排视图（根据zIndex从大到小重排）| () => void |
| getMaxZIndex | 获取最大层级的ZIndex | () => number |
| getMinZIndex | 获取最小层级的zIndex | () => number |
| getTopView | 获取最高层级的View | () => WebContentsView |
| getAllLayers | 获取所有视图 | () => WebContentsView[] |
| setKeepFrontView | 临时将某个视图设置为最高层（不改变视图zIndex） | (view: WebContentsView) => void |
| cancelKeepFrontView | 取消某个临时视图的最高层（还原为原本zIndex时的位置） | (view: WebContentsView) => void |