/*:
 * @target MZ
 * @plugindesc [v0.1.0] HudFramework - Typewriter Module
 * @author ABC事件開発チーム
 * @base HudFramework
 * @orderAfter HudFrameworkElements
 * 
 * @help
 * HudFramework の Typewriter（文字送り）モジュールです。
 * HudFrameworkElements.js の後に読み込んでください。
 */

(() => {
    'use strict';

    const HF = window.HudFramework;
    const Params = HF.Params;
    const Utils = HF.Utils;

    //=============================================================================
    // HF_Typewriter
    //=============================================================================
    // 文字送り制御クラス
    //=============================================================================

    class HF_Typewriter {
        constructor() {
            this.initialize();
        }

        initialize() {
            this._skipMode = false;
            this._autoMode = false;
            this._autoWaitCount = 0;
        }

        //-----------------------------------------------------------------------------
        // モード切替
        //-----------------------------------------------------------------------------

        isSkipMode() {
            return this._skipMode;
        }

        setSkipMode(enabled) {
            this._skipMode = !!enabled;
        }

        toggleSkipMode() {
            this._skipMode = !this._skipMode;
        }

        isAutoMode() {
            return this._autoMode;
        }

        setAutoMode(enabled) {
            this._autoMode = !!enabled;
        }

        toggleAutoMode() {
            this._autoMode = !this._autoMode;
        }

        //-----------------------------------------------------------------------------
        // 速度取得
        //-----------------------------------------------------------------------------

        getSpeed() {
            if (this._skipMode) {
                return Params.skipSpeed;
            }
            return Params.typingSpeed;
        }

        //-----------------------------------------------------------------------------
        // オート待機
        //-----------------------------------------------------------------------------

        startAutoWait() {
            this._autoWaitCount = Params.autoModeDelay;
        }

        updateAutoWait() {
            if (this._autoWaitCount > 0) {
                this._autoWaitCount--;
                return true; // まだ待機中
            }
            return false;
        }

        isAutoWaiting() {
            return this._autoWaitCount > 0;
        }

        //-----------------------------------------------------------------------------
        // リセット
        //-----------------------------------------------------------------------------

        reset() {
            this._skipMode = false;
            this._autoMode = false;
            this._autoWaitCount = 0;
        }
    }

    //=============================================================================
    // Export
    //=============================================================================

    const TypewriterInstance = new HF_Typewriter();
    HF.Typewriter = TypewriterInstance;

})();
