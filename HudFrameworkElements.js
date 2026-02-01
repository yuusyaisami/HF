/*:
 * @target MZ
 * @plugindesc [v0.1.0] HudFramework - Elements Module
 * @author ABC事件開発チーム
 * @base HudFramework
 * @orderAfter HudFrameworkPage
 * 
 * @help
 * HudFramework の Element 種別定義・描画モジュールです。
 * HudFrameworkPage.js の後に読み込んでください。
 */

(() => {
    'use strict';

    const HF = window.HudFramework;
    const Params = HF.Params;
    const Utils = HF.Utils;
    const Rect = HF.Rect;

    //=============================================================================
    // Element Factory
    //=============================================================================

    const ElementFactory = {
        create(elementId, type, options, parentPage) {
            const t = String(type).toLowerCase();
            switch (t) {
                case 'text':
                    return new HF_Element_Text(elementId, options, parentPage);
                case 'image':
                    return new HF_Element_Image(elementId, options, parentPage);
                case 'gauge':
                    return new HF_Element_Gauge(elementId, options, parentPage);
                case 'vartext':
                    return new HF_Element_VarText(elementId, options, parentPage);
                case 'button':
                    return new HF_Element_Button(elementId, options, parentPage);
                case 'background':
                    return new HF_Element_Background(elementId, options, parentPage);
                default:
                    console.warn(`HudFramework: Unknown element type: ${type}`);
                    return null;
            }
        },
    };

    //=============================================================================
    // HF_Element_Base
    //=============================================================================

    class HF_Element_Base {
        constructor(elementId, options, parentPage) {
            this.elementId = String(elementId);
            this.parentPage = parentPage;
            this.type = 'base';

            // 位置・サイズ
            this._x = Utils.evalExpr(options.x, 0);
            this._y = Utils.evalExpr(options.y, 0);
            this._width = Utils.evalExpr(options.width, 0);
            this._height = Utils.evalExpr(options.height, 0);
            this._baseWidth = this._width;

            // pivot
            this.pivotX = Utils.toNum(options.pivotX, 0);
            this.pivotY = Utils.toNum(options.pivotY, 0);

            // Rect
            this._rect = new Rect(this._x, this._y, this._width, this._height);

            // Sprite
            this._sprite = null;
        }

        getRect() {
            return this._rect;
        }

        setProperties(props) {
            if (props.x !== undefined) this._x = Utils.evalExpr(props.x, this._x);
            if (props.y !== undefined) this._y = Utils.evalExpr(props.y, this._y);
            if (props.width !== undefined) this._width = Utils.evalExpr(props.width, this._width);
            if (props.height !== undefined) this._height = Utils.evalExpr(props.height, this._height);
            if (props.pivotX !== undefined) this.pivotX = Utils.toNum(props.pivotX, this.pivotX);
            if (props.pivotY !== undefined) this.pivotY = Utils.toNum(props.pivotY, this.pivotY);

            this._updateRect();
        }

        _updateRect() {
            this._rect.x = this._x;
            this._rect.y = this._y;
            this._rect.width = this._width;
            this._rect.height = this._height;
        }

        getSignature() {
            return `${this.type}:${this.elementId}`;
        }

        getTargetOpacity() {
            if (this._opacity !== undefined && this._opacity !== null) {
                return Utils.toNum(this._opacity, 255);
            }
            return 255;
        }

        render() {
            return this._sprite;
        }

        toState() {
            return {
                id: this.elementId,
                type: this.type,
                options: {
                    x: this._x,
                    y: this._y,
                    width: this._width,
                    height: this._height,
                    pivotX: this.pivotX,
                    pivotY: this.pivotY,
                },
            };
        }

        ensureSprite() {
            const destroyed = this._sprite && (this._sprite.destroyed || this._sprite._destroyed);
            if (!this._sprite || destroyed) {
                if (this._sprite && this._sprite.parent) {
                    this._sprite.parent.removeChild(this._sprite);
                }
                if (this._sprite && !destroyed) {
                    this._sprite.destroy();
                }
                this._sprite = null;
                if (typeof this._createSprite === 'function') {
                    this._createSprite();
                }
            }
        }

        update() {
            // オーバーライド用
        }

        destroy() {
            const sprite = this._sprite;
            if (!sprite) return;

            const destroyed = sprite.destroyed || sprite._destroyed;
            if (sprite.parent) {
                sprite.parent.removeChild(sprite);
            }
            if (!destroyed) {
                sprite.destroy();
            }
            this._sprite = null;
        }
    }

    //=============================================================================
    // HF_Element_Text
    //=============================================================================

    class HF_Element_Text extends HF_Element_Base {
        constructor(elementId, options, parentPage) {
            super(elementId, options, parentPage);
            this.type = 'text';

            this._text = String(options.text || '');
            this._fontSize = Utils.toNum(options.fontSize, 20);
            this._color = String(options.color || '#ffffff');
            this._outlineColor = String(options.outlineColor || 'rgba(0,0,0,0.6)');
            this._outlineWidth = Utils.toNum(options.outlineWidth, 4);
            this._align = String(options.align || 'left');
            this._drawMode = String(options.drawMode || 'fit'); // 'fit' or 'normal'

            // Typewriter
            this._typewriterEnabled = !!options.typewriter;
            this._typewriterIndex = 0;
            this._typewriterComplete = true;

            this._createSprite();

            if (this._typewriterEnabled && (!this.parentPage || this.parentPage.typewriterEnabled)) {
                this.startTypewriter();
            } else if (this._typewriterEnabled) {
                this._typewriterComplete = true;
            }
        }

        _createSprite() {
            const w = Math.max(1, this._width);
            const h = Math.max(1, this._height);

            this._sprite = new Sprite(new Bitmap(w, h));
            this._sprite.x = this._x;
            this._sprite.y = this._y;

            this._drawText();
        }

        _drawText() {
            if (!this._sprite || !this._sprite.bitmap) return;

            const bmp = this._sprite.bitmap;
            bmp.clear();

            bmp.fontSize = this._fontSize;
            bmp.textColor = this._color;
            bmp.outlineColor = this._outlineColor;
            bmp.outlineWidth = this._outlineWidth;

            const displayText = this._typewriterComplete
                ? this._text
                : this._text.substring(0, this._typewriterIndex);

            const normalized = String(displayText).replace(/\r\n/g, '\n').replace(/\r/g, '\n');
            const lines = normalized.split('\n');
            const lineH = this._fontSize + 8;
            const neededH = Math.max(this._height, lines.length * lineH);
            const maxLineWidth = this._drawMode === 'normal'
                ? lines.reduce((m, line) => Math.max(m, bmp.measureTextWidth(line)), 0)
                : 0;
            const neededW = this._drawMode === 'normal'
                ? Math.max(1, this._baseWidth || 0, maxLineWidth)
                : Math.max(1, this._width);

            if (this._drawMode === 'normal' && neededW !== this._width) {
                this._width = neededW;
                this._updateRect();
            }

            if (bmp.height !== neededH || bmp.width !== neededW) {
                this._sprite.bitmap = new Bitmap(Math.max(1, neededW), Math.max(1, neededH));
                this._sprite.bitmap.fontSize = this._fontSize;
                this._sprite.bitmap.textColor = this._color;
                this._sprite.bitmap.outlineColor = this._outlineColor;
                this._sprite.bitmap.outlineWidth = this._outlineWidth;
            }

            const drawBmp = this._sprite.bitmap;
            drawBmp.clear();

            for (let i = 0; i < lines.length; i++) {
                const line = lines[i];
                if (this._drawMode === 'normal') {
                    const lineW = Math.max(1, drawBmp.measureTextWidth(line));
                    drawBmp.drawText(line, 0, i * lineH, Math.max(lineW, neededW), lineH, this._align);
                } else {
                    drawBmp.drawText(line, 0, i * lineH, this._width, lineH, this._align);
                }
            }

            // Rect更新（テキスト高さ）
            this._height = Math.max(this._height, lines.length * lineH);
            this._updateRect();
        }

        setProperties(props) {
            super.setProperties(props);

            const prevText = this._text;
            const prevTypewriter = this._typewriterEnabled;

            if (props.text !== undefined) this._text = String(props.text);
            if (props.fontSize !== undefined) this._fontSize = Utils.toNum(props.fontSize, this._fontSize);
            if (props.color !== undefined) this._color = String(props.color);
            if (props.outlineColor !== undefined) this._outlineColor = String(props.outlineColor);
            if (props.outlineWidth !== undefined) this._outlineWidth = Utils.toNum(props.outlineWidth, this._outlineWidth);
            if (props.align !== undefined) this._align = String(props.align);
            if (props.typewriter !== undefined) this._typewriterEnabled = !!props.typewriter;
            if (props.drawMode !== undefined) this._drawMode = String(props.drawMode);

            // Bitmapサイズ再生成
            if (props.width !== undefined || props.height !== undefined) {
                this._sprite.bitmap = new Bitmap(Math.max(1, this._width), Math.max(1, this._height));
            }

            if (props.width !== undefined) {
                this._baseWidth = this._width;
            }

            const textChanged = props.text !== undefined && this._text !== prevText;
            const typewriterChanged = props.typewriter !== undefined && this._typewriterEnabled !== prevTypewriter;

            if (this._typewriterEnabled && (textChanged || typewriterChanged)) {
                if (!this.parentPage || this.parentPage.typewriterEnabled) {
                    this.startTypewriter();
                } else {
                    this._typewriterComplete = true;
                    this._typewriterIndex = this._text.length;
                }
            } else if (!this._typewriterEnabled) {
                this._typewriterComplete = true;
                this._typewriterIndex = this._text.length;
            }

            this._drawText();
        }

        getSignature() {
            return `text:${this.elementId}:${this._text}:${this._typewriterIndex}`;
        }

        // Typewriter
        startTypewriter() {
            if (!this._typewriterEnabled) {
                this._typewriterComplete = true;
                return;
            }
            this._typewriterIndex = 0;
            this._typewriterComplete = false;
        }

        updateTypewriter() {
            if (this._typewriterComplete) return;

            const speed = HF.Typewriter ? HF.Typewriter.getSpeed() : Params.typingSpeed;
            this._typewriterIndex += speed;

            if (this._typewriterIndex >= this._text.length) {
                this._typewriterIndex = this._text.length;
                this._typewriterComplete = true;
            }

            this._drawText();
        }

        isTypewriterComplete() {
            return this._typewriterComplete;
        }

        render() {
            return this._sprite;
        }

        update() {
            if (!this._typewriterEnabled) return;

            if (this.parentPage && !this.parentPage.typewriterEnabled) {
                if (!this._typewriterComplete) {
                    this._typewriterComplete = true;
                    this._typewriterIndex = this._text.length;
                    this._drawText();
                }
                return;
            }

            this.updateTypewriter();
        }

        toState() {
            const state = super.toState();
            state.options = {
                ...state.options,
                text: this._text,
                fontSize: this._fontSize,
                color: this._color,
                outlineColor: this._outlineColor,
                outlineWidth: this._outlineWidth,
                align: this._align,
                drawMode: this._drawMode,
                typewriter: this._typewriterEnabled,
            };
            return state;
        }
    }

    //=============================================================================
    // HF_Element_Image
    //=============================================================================

    class HF_Element_Image extends HF_Element_Base {
        constructor(elementId, options, parentPage) {
            super(elementId, options, parentPage);
            this.type = 'image';

            this._picture = String(options.picture || '');
            this._scaleX = Utils.toNum(options.scaleX, 1);
            this._scaleY = Utils.toNum(options.scaleY, 1);
            this._anchor = String(options.anchor || 'topLeft');

            this._createSprite();
        }

        _createSprite() {
            this._sprite = new Sprite();
            this._sprite.x = this._x;
            this._sprite.y = this._y;
            this._sprite.scale.x = this._scaleX;
            this._sprite.scale.y = this._scaleY;

            this._applyAnchor();
            this._loadPicture();
        }

        _applyAnchor() {
            if (this._anchor === 'center') {
                this._sprite.anchor.x = 0.5;
                this._sprite.anchor.y = 0.5;
            } else {
                this._sprite.anchor.x = 0;
                this._sprite.anchor.y = 0;
            }
        }

        _loadPicture() {
            if (this._picture) {
                this._sprite.bitmap = ImageManager.loadPicture(this._picture);
                this._sprite.bitmap.addLoadListener(() => this._onBitmapLoaded());
            }
        }

        _onBitmapLoaded() {
            if (this._sprite && this._sprite.bitmap) {
                this._width = this._sprite.bitmap.width * this._scaleX;
                this._height = this._sprite.bitmap.height * this._scaleY;
                this._updateRect();
            }
        }

        setProperties(props) {
            super.setProperties(props);

            if (props.picture !== undefined) {
                this._picture = String(props.picture);
                this._loadPicture();
            }
            if (props.scaleX !== undefined) {
                this._scaleX = Utils.toNum(props.scaleX, this._scaleX);
                this._sprite.scale.x = this._scaleX;
            }
            if (props.scaleY !== undefined) {
                this._scaleY = Utils.toNum(props.scaleY, this._scaleY);
                this._sprite.scale.y = this._scaleY;
            }
            if (props.anchor !== undefined) {
                this._anchor = String(props.anchor);
                this._applyAnchor();
            }

            this._sprite.x = this._x;
            this._sprite.y = this._y;
        }

        getSignature() {
            return `image:${this.elementId}:${this._picture}`;
        }

        toState() {
            const state = super.toState();
            state.options = {
                ...state.options,
                picture: this._picture,
                scaleX: this._scaleX,
                scaleY: this._scaleY,
                anchor: this._anchor,
            };
            return state;
        }
    }

    //=============================================================================
    // HF_Element_Gauge
    //=============================================================================

    class HF_Element_Gauge extends HF_Element_Base {
        constructor(elementId, options, parentPage) {
            super(elementId, options, parentPage);
            this.type = 'gauge';

            this._value = Utils.toNum(options.value, 0);
            this._max = Utils.toNum(options.max, 100);
            this._color1 = String(options.color1 || '#00ff00');
            this._color2 = String(options.color2 || '#88ff88');

            this._createSprite();
        }

        _createSprite() {
            const w = Math.max(1, this._width);
            const h = Math.max(1, this._height);

            this._sprite = new Sprite(new Bitmap(w, h));
            this._sprite.x = this._x;
            this._sprite.y = this._y;

            this._drawGauge();
        }

        _drawGauge() {
            if (!this._sprite || !this._sprite.bitmap) return;

            const bmp = this._sprite.bitmap;
            bmp.clear();

            const rate = this._max > 0 ? Utils.clamp(this._value / this._max, 0, 1) : 0;
            const w = this._width;
            const h = this._height;

            // 背景
            bmp.fillRect(0, 0, w, h, 'rgba(0,0,0,0.5)');

            // ゲージ
            const fillW = Math.floor(w * rate);
            if (fillW > 0) {
                bmp.gradientFillRect(0, 0, fillW, h, this._color1, this._color2, false);
            }
        }

        setProperties(props) {
            super.setProperties(props);

            if (props.value !== undefined) this._value = Utils.toNum(props.value, this._value);
            if (props.max !== undefined) this._max = Utils.toNum(props.max, this._max);
            if (props.color1 !== undefined) this._color1 = String(props.color1);
            if (props.color2 !== undefined) this._color2 = String(props.color2);

            if (props.width !== undefined || props.height !== undefined) {
                this._sprite.bitmap = new Bitmap(Math.max(1, this._width), Math.max(1, this._height));
            }

            this._drawGauge();
            this._sprite.x = this._x;
            this._sprite.y = this._y;
        }

        getSignature() {
            return `gauge:${this.elementId}:${this._value}:${this._max}`;
        }

        toState() {
            const state = super.toState();
            state.options = {
                ...state.options,
                value: this._value,
                max: this._max,
                color1: this._color1,
                color2: this._color2,
            };
            return state;
        }
    }

    //=============================================================================
    // HF_Element_VarText
    //=============================================================================

    class HF_Element_VarText extends HF_Element_Base {
        constructor(elementId, options, parentPage) {
            super(elementId, options, parentPage);
            this.type = 'vartext';

            this._template = String(options.template || '');
            this._varId1 = Utils.toNum(options.varId1, 0);
            this._varId2 = Utils.toNum(options.varId2, 0);
            this._varId3 = Utils.toNum(options.varId3, 0);

            this._fontSize = Utils.toNum(options.fontSize, 20);
            this._color = String(options.color || '#ffffff');
            this._outlineColor = String(options.outlineColor || 'rgba(0,0,0,0.6)');
            this._outlineWidth = Utils.toNum(options.outlineWidth, 4);
            this._align = String(options.align || 'left');

            this._createSprite();
        }

        _createSprite() {
            const w = Math.max(1, this._width);
            const h = Math.max(1, this._height || this._fontSize + 16);

            this._sprite = new Sprite(new Bitmap(w, h));
            this._sprite.x = this._x;
            this._sprite.y = this._y;

            this._drawText();
        }

        _formatTemplate() {
            return HF.Vars.formatTemplate(this._template, null, [this._varId1, this._varId2, this._varId3]);
        }

        _drawText() {
            if (!this._sprite || !this._sprite.bitmap) return;

            const bmp = this._sprite.bitmap;
            bmp.clear();

            bmp.fontSize = this._fontSize;
            bmp.textColor = this._color;
            bmp.outlineColor = this._outlineColor;
            bmp.outlineWidth = this._outlineWidth;

            const text = this._formatTemplate();
            bmp.drawText(text, 0, 0, this._width, this._fontSize + 8, this._align);
        }

        setProperties(props) {
            super.setProperties(props);

            if (props.template !== undefined) this._template = String(props.template);
            if (props.varId1 !== undefined) this._varId1 = Utils.toNum(props.varId1, this._varId1);
            if (props.varId2 !== undefined) this._varId2 = Utils.toNum(props.varId2, this._varId2);
            if (props.varId3 !== undefined) this._varId3 = Utils.toNum(props.varId3, this._varId3);
            if (props.fontSize !== undefined) this._fontSize = Utils.toNum(props.fontSize, this._fontSize);
            if (props.color !== undefined) this._color = String(props.color);
            if (props.outlineColor !== undefined) this._outlineColor = String(props.outlineColor);
            if (props.outlineWidth !== undefined) this._outlineWidth = Utils.toNum(props.outlineWidth, this._outlineWidth);
            if (props.align !== undefined) this._align = String(props.align);

            this._drawText();
            this._sprite.x = this._x;
            this._sprite.y = this._y;
        }

        getReferencedVarIds() {
            const ids = [];
            if (this._varId1 > 0) ids.push(this._varId1);
            if (this._varId2 > 0) ids.push(this._varId2);
            if (this._varId3 > 0) ids.push(this._varId3);
            return ids;
        }

        getSignature() {
            // テンプレ展開結果を含める
            return `vartext:${this.elementId}:${this._formatTemplate()}`;
        }

        update() {
            // 変数が変わったら再描画
            this._drawText();
        }

        toState() {
            const state = super.toState();
            state.options = {
                ...state.options,
                template: this._template,
                varId1: this._varId1,
                varId2: this._varId2,
                varId3: this._varId3,
                fontSize: this._fontSize,
                color: this._color,
                outlineColor: this._outlineColor,
                outlineWidth: this._outlineWidth,
                align: this._align,
            };
            return state;
        }
    }

    //=============================================================================
    // HF_Element_Button
    //=============================================================================

    class HF_Element_Button extends HF_Element_Base {
        constructor(elementId, options, parentPage) {
            super(elementId, options, parentPage);
            this.type = 'button';

            this._picture = String(options.picture || '');
            this._picturePressed = String(options.picturePressed || '');
            this._commonEventId = Utils.toNum(options.commonEventId, 0);
            this._consumeMapTouch = options.consumeMapTouch !== false;

            this._pressed = false;
            this._bmpNormal = null;
            this._bmpPressed = null;

            this._createSprite();
        }

        _createSprite() {
            this._sprite = new Sprite();
            this._sprite.x = this._x;
            this._sprite.y = this._y;

            this._loadPictures();
        }

        _loadPictures() {
            if (this._picture) {
                this._bmpNormal = ImageManager.loadPicture(this._picture);
                this._sprite.bitmap = this._bmpNormal;
                this._bmpNormal.addLoadListener(() => this._onBitmapLoaded());
            }
            if (this._picturePressed) {
                this._bmpPressed = ImageManager.loadPicture(this._picturePressed);
            }
        }

        _onBitmapLoaded() {
            if (this._bmpNormal) {
                this._width = this._bmpNormal.width;
                this._height = this._bmpNormal.height;
                this._updateRect();
            }
        }

        setProperties(props) {
            super.setProperties(props);

            if (props.picture !== undefined) {
                this._picture = String(props.picture);
                this._loadPictures();
            }
            if (props.picturePressed !== undefined) {
                this._picturePressed = String(props.picturePressed);
                if (this._picturePressed) {
                    this._bmpPressed = ImageManager.loadPicture(this._picturePressed);
                }
            }
            if (props.commonEventId !== undefined) {
                this._commonEventId = Utils.toNum(props.commonEventId, this._commonEventId);
            }
            if (props.consumeMapTouch !== undefined) {
                this._consumeMapTouch = !!props.consumeMapTouch;
            }

            this._sprite.x = this._x;
            this._sprite.y = this._y;
        }

        getSignature() {
            return `button:${this.elementId}:${this._picture}`;
        }

        hitTest(screenX, screenY) {
            if (!this._sprite || !this._sprite.visible) return false;

            const rect = this.getRect();
            const win = this.parentPage.parentWindow;
            if (!win || !win.sprite) return false;

            const wx = win.sprite.x + rect.x;
            const wy = win.sprite.y + rect.y;

            return screenX >= wx && screenX < wx + rect.width &&
                   screenY >= wy && screenY < wy + rect.height;
        }

        update() {
            if (!this._sprite) return;

            // ボタン処理
            if (TouchInput.isTriggered() && this.hitTest(TouchInput.x, TouchInput.y)) {
                this._pressed = true;
                if (this._bmpPressed) {
                    this._sprite.bitmap = this._bmpPressed;
                }
                if (this._consumeMapTouch) {
                    $gameTemp.clearDestination();
                }
            }

            if (TouchInput.isReleased()) {
                const wasPressed = this._pressed;
                this._pressed = false;
                this._sprite.bitmap = this._bmpNormal || this._sprite.bitmap;

                if (wasPressed && this.hitTest(TouchInput.x, TouchInput.y)) {
                    if (this._commonEventId > 0) {
                        $gameTemp.reserveCommonEvent(this._commonEventId);
                    }
                    if (this._consumeMapTouch) {
                        $gameTemp.clearDestination();
                    }
                }
            }
        }

        toState() {
            const state = super.toState();
            state.options = {
                ...state.options,
                picture: this._picture,
                picturePressed: this._picturePressed,
                commonEventId: this._commonEventId,
                consumeMapTouch: this._consumeMapTouch,
            };
            return state;
        }
    }

    //=============================================================================
    // HF_Element_Background
    //=============================================================================

    class HF_Element_Background extends HF_Element_Base {
        constructor(elementId, options, parentPage) {
            super(elementId, options, parentPage);
            this.type = 'background';

            this._picture = String(options.picture || '');
            this._color = String(options.color || '');
            this._opacity = Utils.toNum(options.opacity, 255);

            this._createSprite();
        }

        _createSprite() {
            this._sprite = new Sprite();
            this._sprite.x = this._x;
            this._sprite.y = this._y;
            this._sprite.opacity = this._opacity;

            if (this._picture) {
                this._sprite.bitmap = ImageManager.loadPicture(this._picture);
                this._sprite.bitmap.addLoadListener(() => this._onBitmapLoaded());
            } else if (this._color) {
                this._drawColorBackground();
            }
        }

        _onBitmapLoaded() {
            if (this._sprite && this._sprite.bitmap) {
                this._width = this._sprite.bitmap.width;
                this._height = this._sprite.bitmap.height;
                this._updateRect();
            }
        }

        _drawColorBackground() {
            const w = Math.max(1, this._width);
            const h = Math.max(1, this._height);
            this._sprite.bitmap = new Bitmap(w, h);
            this._sprite.bitmap.fillRect(0, 0, w, h, this._color);
        }

        setProperties(props) {
            super.setProperties(props);

            if (props.picture !== undefined) {
                this._picture = String(props.picture);
                if (this._picture) {
                    this._sprite.bitmap = ImageManager.loadPicture(this._picture);
                }
            }
            if (props.color !== undefined) {
                this._color = String(props.color);
                if (!this._picture && this._color) {
                    this._drawColorBackground();
                }
            }
            if (props.opacity !== undefined) {
                this._opacity = Utils.toNum(props.opacity, this._opacity);
                this._sprite.opacity = this._opacity;
            }

            this._sprite.x = this._x;
            this._sprite.y = this._y;
        }

        getSignature() {
            return `background:${this.elementId}:${this._picture}:${this._color}`;
        }

        toState() {
            const state = super.toState();
            state.options = {
                ...state.options,
                picture: this._picture,
                color: this._color,
                opacity: this._opacity,
            };
            return state;
        }
    }

    //=============================================================================
    // Export
    //=============================================================================

    HF.Elements = ElementFactory;
    HF.Element_Base = HF_Element_Base;
    HF.Element_Text = HF_Element_Text;
    HF.Element_Image = HF_Element_Image;
    HF.Element_Gauge = HF_Element_Gauge;
    HF.Element_VarText = HF_Element_VarText;
    HF.Element_Button = HF_Element_Button;
    HF.Element_Background = HF_Element_Background;

})();
