/*:
 * @target MZ
 * @plugindesc [v0.1.0] HudFramework - Page Module
 * @author ABC事件開発チーム
 * @base HudFramework
 * @orderAfter HudFrameworkWindow
 * 
 * @help
 * HudFramework の Page クラス実装モジュールです。
 * HudFrameworkWindow.js の後に読み込んでください。
 */

(() => {
    'use strict';

    const HF = window.HudFramework;
    const Rect = HF.Rect;
    const Utils = HF.Utils;

    //=============================================================================
    // HF_Page
    //=============================================================================
    // Window内のページ。Element群・Typewriter状態・Rect算出
    //=============================================================================

    class HF_Page {
        constructor(pageId, parentWindow, options = {}) {
            this.initialize(pageId, parentWindow, options);
        }

        initialize(pageId, parentWindow, options) {
            this.pageId = String(pageId);
            this.parentWindow = parentWindow;

            // オプション
            this.typewriterEnabled = options.typewriterEnabled !== false;
            this.showBackgroundOnly = !!options.showBackgroundOnly;
            this.padding = Utils.toNum(options.padding, 0);

            // Element管理
            /** @type {Map<string, HF_Element>} */
            this._elements = new Map();

            // Typewriter状態
            this._typewriterState = null;

            // ローカル変数（ページ内変数）
            this._localVars = {};

            // キャッシュ
            this._cachedContentBounds = null;
            this._cachedPageSize = null;
            this._signatureCache = '';
        }

        //-----------------------------------------------------------------------------
        // Element管理
        //-----------------------------------------------------------------------------

        addElement(elementId, type, options = {}) {
            const eid = String(elementId);

            // 既存削除
            if (this._elements.has(eid)) {
                this._elements.get(eid).destroy();
            }

            const element = HF.Elements.create(eid, type, options, this);
            if (element) {
                this._elements.set(eid, element);
                this._invalidateCache();
            }

            return element;
        }

        getElement(elementId) {
            return this._elements.get(String(elementId)) || null;
        }

        updateElement(elementId, props) {
            const elem = this.getElement(elementId);
            if (elem) {
                elem.setProperties(props);
                this._invalidateCache();
            }
        }

        removeElement(elementId) {
            const elem = this._elements.get(String(elementId));
            if (elem) {
                elem.destroy();
                this._elements.delete(String(elementId));
                this._invalidateCache();
            }
        }

        getElements() {
            return Array.from(this._elements.values());
        }

        //-----------------------------------------------------------------------------
        // Rect算出
        //-----------------------------------------------------------------------------

        /**
         * 全Elementを覆う最小矩形を算出
         */
        getContentBounds() {
            if (this._cachedContentBounds) return this._cachedContentBounds;

            let bounds = null;
            for (const elem of this._elements.values()) {
                const rect = elem.getRect();
                if (rect && !rect.isEmpty()) {
                    bounds = bounds ? bounds.union(rect) : rect.clone();
                }
            }

            this._cachedContentBounds = bounds || Rect.empty();
            return this._cachedContentBounds;
        }

        /**
         * Pageサイズ（contentBounds + padding）
         */
        getPageSize() {
            if (this._cachedPageSize) return this._cachedPageSize;

            const bounds = this.getContentBounds();
            const w = bounds.width + this.padding * 2;
            const h = bounds.height + this.padding * 2;

            this._cachedPageSize = { width: Math.max(1, w), height: Math.max(1, h) };
            return this._cachedPageSize;
        }

        _invalidateCache() {
            this._cachedContentBounds = null;
            this._cachedPageSize = null;
            this._signatureCache = '';
        }

        //-----------------------------------------------------------------------------
        // シグネチャ（再描画判定）
        //-----------------------------------------------------------------------------

        getSignature() {
            if (this._signatureCache) return this._signatureCache;

            const parts = [];
            parts.push(`page:${this.pageId}`);

            for (const elem of this._elements.values()) {
                parts.push(elem.getSignature());
            }

            // 参照変数も含める
            parts.push(this._getVarSignature());

            this._signatureCache = parts.join('|');
            return this._signatureCache;
        }

        toState() {
            return {
                pageId: this.pageId,
                typewriterEnabled: this.typewriterEnabled,
                showBackgroundOnly: this.showBackgroundOnly,
                padding: this.padding,
                localVars: { ...this._localVars },
                elements: Array.from(this._elements.values()).map((elem) => elem.toState()),
            };
        }

        _getVarSignature() {
            // 各VarText Elementから参照されている変数
            const varIds = new Set();
            for (const elem of this._elements.values()) {
                if (elem.type === 'vartext') {
                    const ids = elem.getReferencedVarIds();
                    ids.forEach((id) => varIds.add(id));
                }
            }

            const parts = [];
            for (const vid of varIds) {
                if (vid > 0 && $gameVariables) {
                    parts.push(`v${vid}=${$gameVariables.value(vid)}`);
                }
            }
            return parts.join(',');
        }

        //-----------------------------------------------------------------------------
        // Typewriter
        //-----------------------------------------------------------------------------

        startTypewriter(elementId, callback) {
            const elem = this.getElement(elementId);
            if (!elem || elem.type !== 'text') {
                if (callback) callback();
                return;
            }

            this._typewriterState = {
                elementId,
                callback,
            };

            elem.startTypewriter();
        }

        updateTypewriter() {
            if (!this._typewriterState) return;

            const elem = this.getElement(this._typewriterState.elementId);
            if (!elem) {
                this._finishTypewriter();
                return;
            }

            elem.updateTypewriter();

            if (elem.isTypewriterComplete()) {
                this._finishTypewriter();
            }
        }

        _finishTypewriter() {
            if (this._typewriterState && this._typewriterState.callback) {
                this._typewriterState.callback();
            }
            this._typewriterState = null;
        }

        isTypewriting() {
            return this._typewriterState !== null;
        }

        //-----------------------------------------------------------------------------
        // ローカル変数
        //-----------------------------------------------------------------------------

        setLocalVar(name, value) {
            this._localVars[name] = value;
            this._invalidateCache();
        }

        getLocalVar(name) {
            return this._localVars[name];
        }

        //-----------------------------------------------------------------------------
        // 更新
        //-----------------------------------------------------------------------------

        update() {
            // Typewriter更新
            if (this._typewriterState) {
                this.updateTypewriter();
            }

            // 各Element更新
            for (const elem of this._elements.values()) {
                elem.update();
            }

            // シグネチャ無効化（変数変化検知）
            this._signatureCache = '';
        }

        //-----------------------------------------------------------------------------
        // クリア/破棄
        //-----------------------------------------------------------------------------

        clear() {
            for (const elem of this._elements.values()) {
                elem.destroy();
            }
            this._elements.clear();
            this._invalidateCache();
        }

        destroy() {
            this.clear();
        }
    }

    //=============================================================================
    // Export
    //=============================================================================

    HF.Page = HF_Page;

})();
