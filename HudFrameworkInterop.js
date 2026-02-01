/*:
 * @target MZ
 * @plugindesc [v0.1.0] HudFramework - Interop Module
 * @author ABC事件開発チーム
 * @base HudFramework
 * @orderAfter HudFrameworkRenderer
 * 
 * @help
 * HudFramework の FlexSpriteTweenMZ互換レイヤー・共通Tween処理モジュールです。
 * HudFrameworkRenderer.js の後に読み込んでください。
 */

(() => {
    'use strict';

    const HF = window.HudFramework;
    const Utils = HF.Utils;
    const Ease = HF.Ease;

    //=============================================================================
    // HF_TweenManager
    //=============================================================================
    // Tween管理（FlexSpriteTweenMZ互換）
    //=============================================================================

    class HF_TweenManager_Class {
        constructor() {
            this.initialize();
        }

        initialize() {
            this._nextId = 1;
            /** @type {Map<number, Object>} */
            this._tweens = new Map();
        }

        /**
         * Tweenを追加
         * @param {Sprite} sprite - 対象スプライト
         * @param {Object} toProps - 目標プロパティ
         * @param {Object} options - オプション
         * @returns {{ id: number, promise: Promise }}
         */
        add(sprite, toProps, options = {}) {
            const id = this._nextId++;
            const duration = Math.max(1, Math.floor(options.duration || HF.Params.defaultTweenDuration));
            const ease = Ease.get(options.ease || HF.Params.defaultEase);
            const relative = !!options.relative;
            const relativeRotation = !!options.relativeRotation;

            // 現在値
            const from = {
                x: sprite.x,
                y: sprite.y,
                scaleX: sprite.scale.x,
                scaleY: sprite.scale.y,
                rotation: sprite.rotation,
                opacity: sprite.opacity,
            };

            // 目標値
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
                const v = Utils.deg2rad(Utils.evalExpr(toProps.rotationDeg, 0));
                target.rotation = relativeRotation ? from.rotation + v : v;
            }
            if (toProps.opacity !== undefined) {
                const v = Utils.evalExpr(toProps.opacity, 255);
                target.opacity = Utils.clamp(relative ? from.opacity + v : v, 0, 255);
            }

            let _resolve;
            const promise = new Promise((res) => (_resolve = res));

            this._tweens.set(id, {
                id,
                sprite,
                from,
                target,
                t: 0,
                duration,
                ease,
                resolve: _resolve,
            });

            return { id, promise };
        }

        /**
         * スプライトに紐づくTweenを停止
         */
        killBySprite(sprite) {
            for (const [id, tw] of this._tweens.entries()) {
                if (tw.sprite === sprite) {
                    tw.resolve();
                    this._tweens.delete(id);
                }
            }
        }

        /**
         * Tween実行中判定
         */
        isRunning(id) {
            return this._tweens.has(id);
        }

        /**
         * 更新
         */
        update() {
            for (const [id, tw] of this._tweens.entries()) {
                const sp = tw.sprite;
                if (!sp || !sp.parent) {
                    tw.resolve();
                    this._tweens.delete(id);
                    continue;
                }

                tw.t++;
                const u = Utils.clamp(tw.t / tw.duration, 0, 1);
                const e = tw.ease(u);

                sp.x = tw.from.x + (tw.target.x - tw.from.x) * e;
                sp.y = tw.from.y + (tw.target.y - tw.from.y) * e;
                sp.scale.x = tw.from.scaleX + (tw.target.scaleX - tw.from.scaleX) * e;
                sp.scale.y = tw.from.scaleY + (tw.target.scaleY - tw.from.scaleY) * e;
                sp.rotation = tw.from.rotation + (tw.target.rotation - tw.from.rotation) * e;
                sp.opacity = Math.round(tw.from.opacity + (tw.target.opacity - tw.from.opacity) * e);

                if (u >= 1) {
                    tw.resolve();
                    this._tweens.delete(id);
                }
            }
        }

        /**
         * 全Tween停止
         */
        clear() {
            for (const tw of this._tweens.values()) {
                tw.resolve();
            }
            this._tweens.clear();
        }
    }

    //=============================================================================
    // Export
    //=============================================================================

    const TweenManager = new HF_TweenManager_Class();
    HF.TweenManager = TweenManager;

    //=============================================================================
    // Scene更新フック
    //=============================================================================

    const _Scene_Map_update = Scene_Map.prototype.update;
    Scene_Map.prototype.update = function() {
        _Scene_Map_update.call(this);
        TweenManager.update();
    };

    const _Scene_Battle_update = Scene_Battle.prototype.update;
    Scene_Battle.prototype.update = function() {
        _Scene_Battle_update.call(this);
        TweenManager.update();
    };

})();
