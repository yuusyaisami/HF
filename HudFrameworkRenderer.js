/*:
 * @target MZ
 * @plugindesc [v0.1.0] HudFramework - Renderer Module
 * @author ABC事件開発チーム
 * @base HudFramework
 * @orderAfter HudFrameworkVars
 * 
 * @help
 * HudFramework の 描画モジュールです。
 * HudFrameworkVars.js の後に読み込んでください。
 */

(() => {
    'use strict';

    const HF = window.HudFramework;
    const Utils = HF.Utils;

    //=============================================================================
    // HF_Renderer
    //=============================================================================
    // Window/Page/Elementの描画担当
    //=============================================================================

    class HF_Renderer_Class {
        constructor() {
            this.initialize();
        }

        initialize() {
            // 描画キャッシュ
            this._bitmapCache = new Map();
        }

        //-----------------------------------------------------------------------------
        // Bitmap再利用
        //-----------------------------------------------------------------------------

        /**
         * キャッシュからBitmapを取得または生成
         */
        getOrCreateBitmap(key, width, height) {
            const cacheKey = `${key}_${width}_${height}`;
            if (this._bitmapCache.has(cacheKey)) {
                return this._bitmapCache.get(cacheKey);
            }

            const bitmap = new Bitmap(width, height);
            this._bitmapCache.set(cacheKey, bitmap);
            return bitmap;
        }

        /**
         * キャッシュクリア
         */
        clearCache() {
            this._bitmapCache.clear();
        }

        //-----------------------------------------------------------------------------
        // ゲージ描画ユーティリティ
        //-----------------------------------------------------------------------------

        drawGauge(bitmap, x, y, width, height, rate, color1, color2) {
            // 背景
            const back = 'rgba(0,0,0,0.5)';
            bitmap.fillRect(x, y, width, height, back);

            // ゲージ本体
            const fillW = Math.floor(width * Utils.clamp(rate, 0, 1));
            if (fillW > 0) {
                bitmap.gradientFillRect(x, y, fillW, height, color1, color2, false);
            }

            // 枠線
            bitmap.paintOpacity = 80;
            bitmap.fillRect(x, y, width, 1, '#000000');
            bitmap.fillRect(x, y + height - 1, width, 1, '#000000');
            bitmap.fillRect(x, y, 1, height, '#000000');
            bitmap.fillRect(x + width - 1, y, 1, height, '#000000');
            bitmap.paintOpacity = 255;
        }

        //-----------------------------------------------------------------------------
        // テキスト描画ユーティリティ
        //-----------------------------------------------------------------------------

        drawText(bitmap, text, x, y, width, height, options = {}) {
            const fontSize = options.fontSize || 20;
            const color = options.color || '#ffffff';
            const outlineColor = options.outlineColor || 'rgba(0,0,0,0.6)';
            const outlineWidth = options.outlineWidth !== undefined ? options.outlineWidth : 4;
            const align = options.align || 'left';

            bitmap.fontSize = fontSize;
            bitmap.textColor = color;
            bitmap.outlineColor = outlineColor;
            bitmap.outlineWidth = outlineWidth;

            bitmap.drawText(text, x, y, width, height, align);
        }

        //-----------------------------------------------------------------------------
        // 矩形描画
        //-----------------------------------------------------------------------------

        drawRect(bitmap, x, y, width, height, color) {
            bitmap.fillRect(x, y, width, height, color);
        }

        drawRoundRect(bitmap, x, y, width, height, radius, color) {
            const ctx = bitmap.context;
            if (!ctx) return;

            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.moveTo(x + radius, y);
            ctx.lineTo(x + width - radius, y);
            ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
            ctx.lineTo(x + width, y + height - radius);
            ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
            ctx.lineTo(x + radius, y + height);
            ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
            ctx.lineTo(x, y + radius);
            ctx.quadraticCurveTo(x, y, x + radius, y);
            ctx.closePath();
            ctx.fill();

            bitmap._baseTexture.update();
        }
    }

    //=============================================================================
    // Export
    //=============================================================================

    const Renderer = new HF_Renderer_Class();
    HF.Renderer = Renderer;

})();
