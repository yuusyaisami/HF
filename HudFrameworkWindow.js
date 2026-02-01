/*:
 * @target MZ
 * @plugindesc [v0.1.0] HudFramework - Window Module
 * @author ABC事件開発チーム
 * @base HudFramework
 * @orderAfter HudFrameworkManager
 * 
 * @help
 * HudFramework の Window クラス実装モジュールです。
 * HudFrameworkManager.js の後に読み込んでください。
 */

(() => {
    'use strict';

    const HF = window.HudFramework;
    const Params = HF.Params;
    const Utils = HF.Utils;
    const Ease = HF.Ease;
    const Rect = HF.Rect;

    //=============================================================================
    // HF_Window
    //=============================================================================
    // UIコンテナ。座標・サイズ・Page管理・Tween
    //=============================================================================

    class HF_Window {
        constructor(options = {}) {
            this.initialize(options);
        }

        initialize(options) {
            // 基本情報
            this.id = Number(options.id) || 0;
            this.name = String(options.name || '');

            // サイズモード
            this.sizeMode = String(options.sizeMode || 'fixed'); // 'auto' or 'fixed'
            this._fixedWidth = Utils.toNum(options.width, Params.defaultWidth);
            this._fixedHeight = Utils.toNum(options.height, Params.defaultHeight);

            // 座標
            this._x = Utils.evalExpr(options.x, 0);
            this._y = Utils.evalExpr(options.y, 0);
            this._z = Utils.evalExpr(options.z, Params.defaultLayerZ);

            // pivot / anchor
            this.anchor = String(options.anchor || Params.defaultAnchor);
            this.pivotX = Utils.toNum(options.pivotX, 0);
            this.pivotY = Utils.toNum(options.pivotY, 0);

            // 座標系/スコープ
            this.space = String(options.space || 'screen');
            this.scope = String(options.scope || 'mapOnly');

            // 表示
            this._visible = options.visible !== false;
            this._opacity = Utils.toNum(options.opacity, Params.defaultOpacity);

            // スケール/回転
            this._scaleX = Utils.toNum(options.scaleX, 1);
            this._scaleY = Utils.toNum(options.scaleY, 1);
            this._rotation = Utils.toNum(options.rotationDeg, 0);

            // 背景
            this.backgroundPicture = String(options.backgroundPicture || Params.defaultBackgroundPicture);
            this.backgroundColor = String(options.backgroundColor || '');

            // ページ
            /** @type {Map<string, HF_Page>} */
            this._pages = new Map();
            this._currentPageId = null;

            // Tween
            this._tweenState = null;

            // Sprite
            this.sprite = this._createSprite();
            this._backgroundSprite = null;
            this._contentSprite = null;

            this._setupSprite();
            this._applyTransform();

            // 再描画シグネチャ
            this._lastSig = '';
        }

        //-----------------------------------------------------------------------------
        // Sprite生成
        //-----------------------------------------------------------------------------

        _createSprite() {
            const sprite = new Sprite();
            sprite.z = this._z;
            return sprite;
        }

        ensureSprite() {
            const destroyed = this.sprite && (this.sprite.destroyed || this.sprite._destroyed);
            if (!this.sprite || destroyed) {
                if (this.sprite && this.sprite.parent) {
                    this.sprite.parent.removeChild(this.sprite);
                }
                if (this.sprite) {
                    this.sprite.destroy();
                }
                this.sprite = this._createSprite();
                this._backgroundSprite = null;
                this._contentSprite = null;
                this._setupSprite();
                this._applyTransform();
                this._lastSig = '';
                this._redraw();
            }
        }

        _setupSprite() {
            // 背景スプライト
            this._backgroundSprite = new Sprite();
            this.sprite.addChild(this._backgroundSprite);

            // コンテンツスプライト
            this._contentSprite = new Sprite();
            this.sprite.addChild(this._contentSprite);

            this._loadBackground();
        }

        _loadBackground() {
            if (this.backgroundPicture) {
                this._backgroundSprite.bitmap = ImageManager.loadPicture(this.backgroundPicture);
            } else if (this.backgroundColor) {
                // 色背景はBitmapで対応（後で描画）
            }
        }

        //-----------------------------------------------------------------------------
        // サイズ取得
        //-----------------------------------------------------------------------------

        get width() {
            if (this.sizeMode === 'auto') {
                const page = this.getCurrentPage();
                return page ? page.getPageSize().width : this._fixedWidth;
            }
            return this._fixedWidth;
        }

        get height() {
            if (this.sizeMode === 'auto') {
                const page = this.getCurrentPage();
                return page ? page.getPageSize().height : this._fixedHeight;
            }
            return this._fixedHeight;
        }

        //-----------------------------------------------------------------------------
        // Transform適用
        //-----------------------------------------------------------------------------

        _applyTransform() {
            if (!this.sprite) return;

            // pivot適用
            this.sprite.anchor.x = this.pivotX;
            this.sprite.anchor.y = this.pivotY;

            // 位置
            this.sprite.x = this._x;
            this.sprite.y = this._y;
            this.sprite.z = this._z;

            // スケール/回転
            this.sprite.scale.x = this._scaleX;
            this.sprite.scale.y = this._scaleY;
            this.sprite.rotation = Utils.deg2rad(this._rotation);

            // 不透明度/可視
            this.sprite.opacity = this._opacity;
            this.sprite.visible = this._visible;
        }

        //-----------------------------------------------------------------------------
        // プロパティ設定
        //-----------------------------------------------------------------------------

        setProperties(props = {}) {
            if (props.x !== undefined) this._x = Utils.evalExpr(props.x, this._x);
            if (props.y !== undefined) this._y = Utils.evalExpr(props.y, this._y);
            if (props.z !== undefined) this._z = Utils.evalExpr(props.z, this._z);
            if (props.opacity !== undefined) this._opacity = Utils.clamp(Utils.evalExpr(props.opacity, this._opacity), 0, 255);
            if (props.scaleX !== undefined) this._scaleX = Utils.evalExpr(props.scaleX, this._scaleX);
            if (props.scaleY !== undefined) this._scaleY = Utils.evalExpr(props.scaleY, this._scaleY);
            if (props.rotationDeg !== undefined) this._rotation = Utils.evalExpr(props.rotationDeg, this._rotation);

            if (props.anchor !== undefined) this.anchor = String(props.anchor);
            if (props.pivotX !== undefined) this.pivotX = Utils.toNum(props.pivotX, this.pivotX);
            if (props.pivotY !== undefined) this.pivotY = Utils.toNum(props.pivotY, this.pivotY);

            if (props.sizeMode !== undefined) this.sizeMode = String(props.sizeMode);
            if (props.width !== undefined) this._fixedWidth = Utils.evalExpr(props.width, this._fixedWidth);
            if (props.height !== undefined) this._fixedHeight = Utils.evalExpr(props.height, this._fixedHeight);

            if (props.space !== undefined) this.space = String(props.space);
            if (props.scope !== undefined) this.scope = String(props.scope);

            if (props.backgroundPicture !== undefined) {
                this.backgroundPicture = String(props.backgroundPicture);
                this._loadBackground();
            }
            if (props.backgroundColor !== undefined) {
                this.backgroundColor = String(props.backgroundColor);
            }

            this._applyTransform();
        }

        setVisible(visible) {
            this._visible = !!visible;
            if (this.sprite) this.sprite.visible = this._visible;
        }

        //-----------------------------------------------------------------------------
        // Page管理
        //-----------------------------------------------------------------------------

        addPage(pageId, options = {}) {
            const pid = String(pageId);
            if (this._pages.has(pid)) {
                this._pages.get(pid).clear();
            }

            const page = new HF.Page(pid, this, options);
            this._pages.set(pid, page);

            // 最初のページなら表示
            if (this._currentPageId === null) {
                this._currentPageId = pid;
            }

            return page;
        }

        getPage(pageId) {
            return this._pages.get(String(pageId)) || null;
        }

        getCurrentPage() {
            return this._currentPageId ? this.getPage(this._currentPageId) : null;
        }

        showPage(pageId) {
            const pid = String(pageId);
            if (this._pages.has(pid)) {
                this._currentPageId = pid;
                this._needsRedraw = true;
            }
        }

        clearPage(pageId) {
            const page = this.getPage(pageId);
            if (page) page.clear();
        }

        //-----------------------------------------------------------------------------
        // Tween
        //-----------------------------------------------------------------------------

        startTween(toProps, options = {}) {
            const duration = Math.max(1, Math.floor(Utils.evalExpr(options.duration, Params.defaultTweenDuration)));
            const ease = Ease.get(options.ease || Params.defaultEase);
            const relative = !!options.relative;
            const relativeRotation = !!options.relativeRotation;
            const cancelPrevious = options.cancelPrevious !== false;

            if (cancelPrevious) {
                this._tweenState = null;
            }

            // from値
            const from = {
                x: this._x,
                y: this._y,
                scaleX: this._scaleX,
                scaleY: this._scaleY,
                rotation: this._rotation,
                opacity: this._opacity,
            };

            // target値
            const target = { ...from };

            if (toProps.x !== undefined) {
                const v = Utils.evalExpr(toProps.x, 0);
                target.x = relative ? from.x + v : v;
            }
            if (toProps.y !== undefined) {
                const v = Utils.evalExpr(toProps.y, 0);
                target.y = relative ? from.y + v : v;
            }
            if (toProps.scaleX !== undefined) {
                const v = Utils.evalExpr(toProps.scaleX, 1);
                target.scaleX = relative ? from.scaleX + v : v;
            }
            if (toProps.scaleY !== undefined) {
                const v = Utils.evalExpr(toProps.scaleY, 1);
                target.scaleY = relative ? from.scaleY + v : v;
            }
            if (toProps.rotationDeg !== undefined) {
                const v = Utils.evalExpr(toProps.rotationDeg, 0);
                target.rotation = relativeRotation ? from.rotation + v : v;
            }
            if (toProps.opacity !== undefined) {
                const v = Utils.evalExpr(toProps.opacity, 255);
                target.opacity = Utils.clamp(relative ? from.opacity + v : v, 0, 255);
            }

            this._tweenState = {
                from,
                target,
                t: 0,
                duration,
                ease,
            };
        }

        isTweening() {
            return this._tweenState !== null;
        }

        _updateTween() {
            const tw = this._tweenState;
            if (!tw) return;

            tw.t++;
            const u = Utils.clamp(tw.t / tw.duration, 0, 1);
            const e = tw.ease(u);

            this._x = tw.from.x + (tw.target.x - tw.from.x) * e;
            this._y = tw.from.y + (tw.target.y - tw.from.y) * e;
            this._scaleX = tw.from.scaleX + (tw.target.scaleX - tw.from.scaleX) * e;
            this._scaleY = tw.from.scaleY + (tw.target.scaleY - tw.from.scaleY) * e;
            this._rotation = tw.from.rotation + (tw.target.rotation - tw.from.rotation) * e;
            this._opacity = Math.round(tw.from.opacity + (tw.target.opacity - tw.from.opacity) * e);

            this._applyTransform();

            if (u >= 1) {
                this._tweenState = null;
            }
        }

        //-----------------------------------------------------------------------------
        // 更新
        //-----------------------------------------------------------------------------

        update() {
            this._updateTween();

            const page = this.getCurrentPage();
            if (page) {
                page.update();
            }

            // 再描画チェック
            this._checkRedraw();
        }

        _checkRedraw() {
            const page = this.getCurrentPage();
            if (!page) return;

            const sig = page.getSignature();
            if (sig !== this._lastSig) {
                this._lastSig = sig;
                this._redraw();
            }
        }

        _redraw() {
            const page = this.getCurrentPage();
            if (!page) return;

            // コンテンツをクリアして再描画
            this._contentSprite.removeChildren();

            const elements = page.getElements();
            for (const elem of elements) {
                if (elem.ensureSprite) {
                    elem.ensureSprite();
                }
                const elemSprite = elem.render();
                if (elemSprite) {
                    this._contentSprite.addChild(elemSprite);
                }
            }

            // 背景サイズ調整（auto時）
            this._updateBackgroundSize();
        }

        _updateBackgroundSize() {
            if (this.backgroundColor && !this.backgroundPicture) {
                const w = this.width;
                const h = this.height;
                if (w > 0 && h > 0) {
                    this._backgroundSprite.bitmap = new Bitmap(w, h);
                    this._backgroundSprite.bitmap.fillRect(0, 0, w, h, this.backgroundColor);
                }
            }
        }

        //-----------------------------------------------------------------------------
        // 破棄
        //-----------------------------------------------------------------------------

        destroy() {
            this._pages.forEach((page) => page.destroy());
            this._pages.clear();

            if (this.sprite) {
                const sprite = this.sprite;
                if (this.sprite.parent) {
                    this.sprite.parent.removeChild(this.sprite);
                }
                const destroyed = sprite.destroyed || sprite._destroyed;
                const hasTexture = !!(sprite.texture && sprite.texture.baseTexture);
                if (!destroyed && hasTexture) {
                    sprite.destroy();
                }
                this.sprite = null;
            }
        }

        toState() {
            return {
                id: this.id,
                name: this.name,
                sizeMode: this.sizeMode,
                width: this._fixedWidth,
                height: this._fixedHeight,
                x: this._x,
                y: this._y,
                z: this._z,
                anchor: this.anchor,
                pivotX: this.pivotX,
                pivotY: this.pivotY,
                space: this.space,
                scope: this.scope,
                visible: this._visible,
                opacity: this._opacity,
                scaleX: this._scaleX,
                scaleY: this._scaleY,
                rotationDeg: this._rotation,
                backgroundPicture: this.backgroundPicture,
                backgroundColor: this.backgroundColor,
                currentPageId: this._currentPageId,
                pages: Array.from(this._pages.values()).map((page) => page.toState()),
            };
        }
    }

    //=============================================================================
    // Export
    //=============================================================================

    HF.Window = HF_Window;

})();
