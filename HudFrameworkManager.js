/*:
 * @target MZ
 * @plugindesc [v0.1.0] HudFramework - Manager Module
 * @author ABC事件開発チーム
 * @base HudFramework
 * @orderAfter HudFramework
 * 
 * @help
 * HudFramework の Window/Page/Element 管理モジュールです。
 * HudFramework.js の後に読み込んでください。
 */

(() => {
    'use strict';

    const HF = window.HudFramework;
    const Params = HF.Params;
    const Utils = HF.Utils;

    //=============================================================================
    // HudFrameworkManager
    //=============================================================================
    // Window/Page/Elementの生成・更新・破棄・状態管理
    //=============================================================================

    class HudFrameworkManager_Class {
        constructor() {
            this.initialize();
        }

        initialize() {
            /** @type {Map<number, HF_Window>} */
            this._windows = new Map();

            // Sceneレイヤー参照
            this._sceneLayers = {
                map: { screen: null, world: null },
                battle: { screen: null, world: null },
            };

            // Tween待機用
            this._waitingTweenIds = [];

            // 更新カウンタ（負荷抑制用）
            this._updateCounter = 0;
        }

        reset() {
            this.destroyAllWindows();

            const layers = [
                this._sceneLayers.map.screen,
                this._sceneLayers.map.world,
                this._sceneLayers.battle.screen,
                this._sceneLayers.battle.world,
            ];
            for (const layer of layers) {
                if (layer && layer.parent) {
                    layer.parent.removeChild(layer);
                }
                if (layer) {
                    const destroyed = layer.destroyed || layer._destroyed;
                    const hasTexture = !!(layer.texture && layer.texture.baseTexture);
                    if (!destroyed && hasTexture) {
                        layer.destroy();
                    }
                }
            }
            this._sceneLayers.map.screen = null;
            this._sceneLayers.map.world = null;
            this._sceneLayers.battle.screen = null;
            this._sceneLayers.battle.world = null;

            this._waitingTweenIds = [];
            this._updateCounter = 0;
        }

        //-----------------------------------------------------------------------------
        // Scene管理
        //-----------------------------------------------------------------------------

        /**
         * Sceneにレイヤーをアタッチ
         */
        ensure(scene) {
            if (!scene) return;
            if (scene instanceof Scene_Map) this._ensureMap(scene);
            else if (scene instanceof Scene_Battle) this._ensureBattle(scene);
        }

        _ensureMap(scene) {
            const layers = this._sceneLayers.map;

            // screenレイヤー
            if (!layers.screen || !layers.screen.parent) {
                layers.screen = new Sprite();
                this._insertBeforeWindowLayer(scene, layers.screen);
            }

            // worldレイヤー（tilemap）
            if (scene._spriteset && scene._spriteset._tilemap) {
                if (!layers.world || !layers.world.parent) {
                    layers.world = new Sprite();
                    scene._spriteset._tilemap.addChild(layers.world);
                }
            }

            this._reattachAllWindows(scene);
        }

        _ensureBattle(scene) {
            const layers = this._sceneLayers.battle;

            if (!layers.screen || !layers.screen.parent) {
                layers.screen = new Sprite();
                this._insertBeforeWindowLayer(scene, layers.screen);
            }

            if (scene._spriteset && scene._spriteset._battleField) {
                if (!layers.world || !layers.world.parent) {
                    layers.world = new Sprite();
                    scene._spriteset._battleField.addChild(layers.world);
                }
            }

            this._reattachAllWindows(scene);
        }

        _insertBeforeWindowLayer(scene, sprite) {
            if (scene && scene._windowLayer && scene.children) {
                const idx = scene.children.indexOf(scene._windowLayer);
                if (idx >= 0) {
                    scene.addChildAt(sprite, idx);
                } else {
                    scene.addChild(sprite);
                }
            } else if (scene) {
                scene.addChild(sprite);
            }
        }

        _getLayer(scene, space) {
            const s = String(space || 'screen').toLowerCase();
            const isMap = scene instanceof Scene_Map;
            const isBattle = scene instanceof Scene_Battle;

            if (isMap) {
                return s === 'world' ? this._sceneLayers.map.world : this._sceneLayers.map.screen;
            }
            if (isBattle) {
                return s === 'world' ? this._sceneLayers.battle.world : this._sceneLayers.battle.screen;
            }
            return null;
        }

        _scopeAllows(scene, scope) {
            const sc = String(scope || 'mapOnly');
            if (scene instanceof Scene_Map) return sc === 'mapOnly' || sc === 'both';
            if (scene instanceof Scene_Battle) return sc === 'battleOnly' || sc === 'both';
            return false;
        }

        _reattachAllWindows(scene) {
            for (const win of this._windows.values()) {
                this._attachWindow(win, scene);
            }
        }

        _attachWindow(win, scene) {
            if (!win) return;
            if (win.ensureSprite) {
                win.ensureSprite();
            }
            if (!win.sprite) return;
            if (!this._scopeAllows(scene, win.scope)) {
                if (win.sprite.parent) win.sprite.parent.removeChild(win.sprite);
                return;
            }

            const layer = this._getLayer(scene, win.space);
            if (layer && win.sprite.parent !== layer) {
                if (win.sprite.parent) win.sprite.parent.removeChild(win.sprite);
                layer.addChild(win.sprite);
                this._sortLayerChildren(layer);
            }
        }

        _sortLayerChildren(layer) {
            if (!layer) return;
            layer.children.sort((a, b) => (Number(a.z || 0) - Number(b.z || 0)));
        }

        //-----------------------------------------------------------------------------
        // Window CRUD
        //-----------------------------------------------------------------------------

        /**
         * Windowを生成
         */
        createWindow(options = {}) {
            const id = Number(options.id);
            if (!Number.isFinite(id) || id <= 0) {
                console.warn('HudFrameworkManager: Invalid window id');
                return null;
            }

            // 既存削除
            this.destroyWindow(id);

            const win = new HF.Window(options);
            this._windows.set(id, win);

            // Sceneにアタッチ
            const scene = SceneManager._scene;
            this.ensure(scene);
            this._attachWindow(win, scene);

            return win;
        }

        /**
         * Window取得
         */
        getWindow(id) {
            return this._windows.get(Number(id)) || null;
        }

        /**
         * Window破棄
         */
        destroyWindow(id) {
            const win = this._windows.get(Number(id));
            if (!win) return;

            if (win.sprite && win.sprite.parent) {
                win.sprite.parent.removeChild(win.sprite);
            }
            win.destroy();
            this._windows.delete(Number(id));
        }

        /**
         * 全Window破棄
         */
        destroyAllWindows() {
            for (const id of Array.from(this._windows.keys())) {
                this.destroyWindow(id);
            }
        }

        /**
         * Windowプロパティ設定
         */
        setWindow(id, props) {
            const win = this.getWindow(id);
            if (!win) return;
            win.setProperties(props);

            // レイヤー再アタッチ（scope/spaceが変わった場合）
            const scene = SceneManager._scene;
            this._attachWindow(win, scene);
        }

        /**
         * Window表示/非表示
         */
        showWindow(id) {
            const win = this.getWindow(id);
            if (win) win.setVisible(true);
        }

        hideWindow(id) {
            const win = this.getWindow(id);
            if (win) win.setVisible(false);
        }

        //-----------------------------------------------------------------------------
        // Page管理
        //-----------------------------------------------------------------------------

        addPage(windowId, pageId, options = {}) {
            const win = this.getWindow(windowId);
            if (!win) return null;
            return win.addPage(pageId, options);
        }

        showPage(windowId, pageId) {
            const win = this.getWindow(windowId);
            if (win) win.showPage(pageId);
        }

        clearPage(windowId, pageId) {
            const win = this.getWindow(windowId);
            if (win) win.clearPage(pageId);
        }

        //-----------------------------------------------------------------------------
        // Element管理
        //-----------------------------------------------------------------------------

        addElement(windowId, pageId, elementId, type, options = {}) {
            const win = this.getWindow(windowId);
            if (!win) return null;

            const page = win.getPage(pageId);
            if (!page) return null;

            return page.addElement(elementId, type, options);
        }

        updateElement(windowId, pageId, elementId, props) {
            const win = this.getWindow(windowId);
            if (!win) return;

            const page = win.getPage(pageId);
            if (!page) return;

            page.updateElement(elementId, props);
        }

        getElement(windowId, pageId, elementId) {
            const win = this.getWindow(windowId);
            if (!win) return null;

            const page = win.getPage(pageId);
            if (!page) return null;

            return page.getElement(elementId);
        }

        removeElement(windowId, pageId, elementId, options = {}) {
            const win = this.getWindow(windowId);
            if (!win) return null;

            const page = win.getPage(pageId);
            if (!page) return null;

            const elem = page.getElement(elementId);
            if (!elem) return null;

            const fadeOut = !!options.fadeOut;
            const tweenManager = HF.TweenManager;

            if (!fadeOut || !tweenManager) {
                page.removeElement(elementId);
                return null;
            }

            if (elem.ensureSprite) {
                elem.ensureSprite();
            }

            const sprite = elem.render ? elem.render() : null;
            if (!sprite) {
                page.removeElement(elementId);
                return null;
            }

            if (options.cancelPrevious !== false && tweenManager.killBySprite) {
                tweenManager.killBySprite(sprite);
            }

            const duration = Math.max(1, Math.floor(Utils.evalExpr(options.duration, Params.defaultTweenDuration)));
            const ease = String(options.ease || Params.defaultEase);

            const result = tweenManager.add(sprite, { opacity: 0 }, { duration, ease });

            result.promise.then(() => {
                const still = page.getElement(elementId);
                if (still) {
                    page.removeElement(elementId);
                }
            });

            return result;
        }

        tweenElement(windowId, pageId, elementId, toProps, tweenOptions = {}) {
            const elem = this.getElement(windowId, pageId, elementId);
            if (!elem) return null;

            if (elem.ensureSprite) {
                elem.ensureSprite();
            }

            const sprite = elem.render ? elem.render() : null;
            if (!sprite) return null;

            const tweenManager = HF.TweenManager;
            if (!tweenManager) return null;

            if (tweenOptions.cancelPrevious !== false && tweenManager.killBySprite) {
                tweenManager.killBySprite(sprite);
            }

            return tweenManager.add(sprite, toProps || {}, tweenOptions);
        }

        stopElementTween(windowId, pageId, elementId) {
            const elem = this.getElement(windowId, pageId, elementId);
            if (!elem) return;

            if (elem.ensureSprite) {
                elem.ensureSprite();
            }

            const sprite = elem.render ? elem.render() : null;
            if (!sprite) return;

            const tweenManager = HF.TweenManager;
            if (tweenManager && tweenManager.killBySprite) {
                tweenManager.killBySprite(sprite);
            }
        }

        //-----------------------------------------------------------------------------
        // Tween
        //-----------------------------------------------------------------------------

        tweenWindow(id, toProps, tweenOptions = {}) {
            const win = this.getWindow(id);
            if (!win) return null;
            return win.startTween(toProps, tweenOptions);
        }

        //-----------------------------------------------------------------------------
        // 更新ループ
        //-----------------------------------------------------------------------------

        update(scene) {
            if (!scene) return;
            if (!Utils.isEnabled()) return;

            this.ensure(scene);

            // 更新間隔チェック
            this._updateCounter++;
            if (Params.updateInterval > 0 && this._updateCounter < Params.updateInterval) {
                return;
            }
            this._updateCounter = 0;

            // 各Windowの更新
            for (const win of this._windows.values()) {
                win.update();
            }
        }

        //-----------------------------------------------------------------------------
        // Tween待機（Interpreter用）
        //-----------------------------------------------------------------------------

        isAnyTweenRunning() {
            for (const win of this._windows.values()) {
                if (win.isTweening()) return true;
            }
            return false;
        }

        isTweenRunning(windowId) {
            const win = this.getWindow(windowId);
            return win ? win.isTweening() : false;
        }

        exportState() {
            const state = {
                version: 1,
                windows: Array.from(this._windows.values()).map((win) => win.toState()),
            };
            return this._sanitizeState(state);
        }

        importState(state) {
            this.destroyAllWindows();

            if (!state || !Array.isArray(state.windows)) return;

            for (const w of state.windows) {
                if (!w || !Number.isFinite(Number(w.id))) continue;

                const win = this.createWindow({
                    id: w.id,
                    name: w.name,
                    sizeMode: w.sizeMode,
                    width: w.width,
                    height: w.height,
                    x: w.x,
                    y: w.y,
                    z: w.z,
                    anchor: w.anchor,
                    pivotX: w.pivotX,
                    pivotY: w.pivotY,
                    space: w.space,
                    scope: w.scope,
                    visible: w.visible,
                    opacity: w.opacity,
                    scaleX: w.scaleX,
                    scaleY: w.scaleY,
                    rotationDeg: w.rotationDeg,
                    backgroundPicture: w.backgroundPicture,
                    backgroundColor: w.backgroundColor,
                });

                if (!win) continue;

                const pages = Array.isArray(w.pages) ? w.pages : [];
                for (const p of pages) {
                    if (!p || p.pageId === undefined || p.pageId === null) continue;
                    const page = win.addPage(p.pageId, {
                        typewriterEnabled: p.typewriterEnabled,
                        showBackgroundOnly: p.showBackgroundOnly,
                        padding: p.padding,
                    });

                    if (page && p.localVars) {
                        for (const [key, value] of Object.entries(p.localVars)) {
                            page.setLocalVar(key, value);
                        }
                    }

                    const elements = Array.isArray(p.elements) ? p.elements : [];
                    for (const e of elements) {
                        if (!e || !e.type || e.id === undefined || e.id === null) continue;
                        page.addElement(e.id, e.type, e.options || {});
                    }
                }

                if (w.currentPageId !== null && w.currentPageId !== undefined) {
                    win.showPage(w.currentPageId);
                }
            }
        }

        _sanitizeState(value, depth = 0) {
            if (depth > 10) return undefined;
            if (value === null) return null;
            const t = typeof value;
            if (t === 'string' || t === 'number' || t === 'boolean') return value;
            if (t === 'function' || t === 'symbol' || t === 'bigint' || t === 'undefined') return undefined;

            if (Array.isArray(value)) {
                const out = [];
                for (const item of value) {
                    const v = this._sanitizeState(item, depth + 1);
                    if (v !== undefined) out.push(v);
                }
                return out;
            }

            const proto = Object.getPrototypeOf(value);
            if (proto !== Object.prototype) return undefined;

            const out = {};
            for (const [key, item] of Object.entries(value)) {
                const v = this._sanitizeState(item, depth + 1);
                if (v !== undefined) out[key] = v;
            }
            return out;
        }
    }

    //=============================================================================
    // Export
    //=============================================================================

    const Manager = new HudFrameworkManager_Class();
    window.HudFramework.Manager = Manager;
    window.HudFrameworkManager = Manager;

    //=============================================================================
    // Save/Load Hooks
    //=============================================================================

    const _DataManager_createGameObjects = DataManager.createGameObjects;
    DataManager.createGameObjects = function() {
        _DataManager_createGameObjects.call(this);
        Manager.reset();
    };

    const _DataManager_makeSaveContents = DataManager.makeSaveContents;
    DataManager.makeSaveContents = function() {
        const contents = _DataManager_makeSaveContents.call(this);
        try {
            contents.hudFrameworkState = Manager.exportState();
        } catch (e) {
            console.warn('HudFrameworkManager: Failed to export state', e);
        }
        return contents;
    };

    const _DataManager_extractSaveContents = DataManager.extractSaveContents;
    DataManager.extractSaveContents = function(contents) {
        _DataManager_extractSaveContents.call(this, contents);
        try {
            Manager.importState(contents.hudFrameworkState);
        } catch (e) {
            console.warn('HudFrameworkManager: Failed to import state', e);
        }
    };

    //=============================================================================
    // Scene Hooks
    //=============================================================================

    const _Scene_Map_createAllWindows = Scene_Map.prototype.createAllWindows;
    Scene_Map.prototype.createAllWindows = function() {
        Manager.ensure(this);
        _Scene_Map_createAllWindows.call(this);
    };

    const _Scene_Map_update = Scene_Map.prototype.update;
    Scene_Map.prototype.update = function() {
        _Scene_Map_update.call(this);
        Manager.update(this);
    };

    const _Scene_Battle_createAllWindows = Scene_Battle.prototype.createAllWindows;
    Scene_Battle.prototype.createAllWindows = function() {
        Manager.ensure(this);
        _Scene_Battle_createAllWindows.call(this);
    };

    const _Scene_Battle_update = Scene_Battle.prototype.update;
    Scene_Battle.prototype.update = function() {
        _Scene_Battle_update.call(this);
        Manager.update(this);
    };

    //=============================================================================
    // Interpreter待機モード
    //=============================================================================

    const WAIT_MODE = 'hudFrameworkTween';

    const _Game_Interpreter_updateWaitMode = Game_Interpreter.prototype.updateWaitMode;
    Game_Interpreter.prototype.updateWaitMode = function() {
        if (this._waitMode === WAIT_MODE) {
            const windowId = this._hfWaitWindowId || 0;
            if (windowId > 0 && Manager.isTweenRunning(windowId)) {
                return true;
            }
            if (this._hfWaitAny && Manager.isAnyTweenRunning()) {
                return true;
            }
            const tweenManager = HF.TweenManager;
            if (tweenManager && Array.isArray(this._hfWaitTweenIds) && this._hfWaitTweenIds.length > 0) {
                this._hfWaitTweenIds = this._hfWaitTweenIds.filter((id) => tweenManager.isRunning(id));
                if (this._hfWaitTweenIds.length > 0) {
                    return true;
                }
            }
            this._hfWaitWindowId = 0;
            this._hfWaitAny = false;
            this._hfWaitTweenIds = [];
            return false;
        }
        return _Game_Interpreter_updateWaitMode.call(this);
    };

    window.HudFramework.setWaitForTween = function(interpreter, windowId) {
        interpreter._hfWaitWindowId = windowId;
        interpreter._hfWaitAny = false;
        interpreter.setWaitMode(WAIT_MODE);
    };

    window.HudFramework.setWaitForAnyTween = function(interpreter) {
        interpreter._hfWaitWindowId = 0;
        interpreter._hfWaitAny = true;
        interpreter.setWaitMode(WAIT_MODE);
    };

    window.HudFramework.setWaitForTweenId = function(interpreter, tweenId) {
        if (!Array.isArray(interpreter._hfWaitTweenIds)) {
            interpreter._hfWaitTweenIds = [];
        }
        interpreter._hfWaitTweenIds.push(tweenId);
        interpreter.setWaitMode(WAIT_MODE);
    };

})();
