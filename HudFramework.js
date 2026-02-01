/*:
 * @target MZ
 * @plugindesc [v0.1.0] HudFramework - 汎用UI基盤プラグイン（コアモジュール）
 * @author ABC事件開発チーム
 * @url https://github.com/your-repo/hud-framework-mz
 *
 * @help
 * ============================================================================
 * HudFramework MZ
 * ============================================================================
 * 
 * FlexSpriteTweenMZ / UniversalHudOverlayMZ / DialogueFramework を
 * 統合した汎用UI基盤プラグインです。
 * 
 * ■ 主な機能
 * - 画面内に複数のUI Windowを自由に配置
 * - Window内にPageを持ち、Text/Image/Gauge/VarText/Button等を配置
 * - すべてのUIがTween・アニメーション可能
 * - 文字はTypewriter表現が可能
 * - 変数テンプレ表示（{v1:02}など）
 * 
 * ■ ファイル構成
 * - HudFramework.js（本体：パラメータ定義・グローバルAPI）
 * - HudFrameworkManager.js（Window/Page/Element管理）
 * - HudFrameworkRenderer.js（描画）
 * - HudFrameworkWindow.js（Windowクラス）
 * - HudFrameworkPage.js（Pageクラス）
 * - HudFrameworkElements.js（Element種別）
 * - HudFrameworkTypewriter.js（文字送り）
 * - HudFrameworkVars.js（変数テンプレ）
 * - HudFrameworkCommands.js（プラグインコマンド）
 * - HudFrameworkInterop.js（Tween処理）
 * 
 * ============================================================================
 * @param General
 * @text 一般設定
 * 
 * @param enabledSwitchId
 * @parent General
 * @text システム有効スイッチ（0=常時有効）
 * @type switch
 * @default 0
 * 
 * @param defaultLayerZ
 * @parent General
 * @text Windowの標準Z順
 * @type number
 * @default 100
 * 
 * @param updateInterval
 * @parent General
 * @text 再描画の最小間隔（フレーム）
 * @type number
 * @min 0
 * @default 0
 * 
 * @param Typewriter
 * @text 文字送り設定
 * 
 * @param typingSpeed
 * @parent Typewriter
 * @text 文字送り速度
 * @type number
 * @min 1
 * @max 100
 * @default 2
 * @desc 1フレームあたりの表示文字数
 * 
 * @param autoModeDelay
 * @parent Typewriter
 * @text オート送り待機時間
 * @type number
 * @default 60
 * @desc オートモード時の待機フレーム数
 * 
 * @param skipSpeed
 * @parent Typewriter
 * @text スキップ速度
 * @type number
 * @default 10
 * @desc スキップ時の文字送り速度
 * 
 * @param WindowDefaults
 * @text Window標準設定
 * 
 * @param defaultWidth
 * @parent WindowDefaults
 * @text 標準幅
 * @type number
 * @default 320
 * 
 * @param defaultHeight
 * @parent WindowDefaults
 * @text 標準高さ
 * @type number
 * @default 120
 * 
 * @param defaultAnchor
 * @parent WindowDefaults
 * @text 標準アンカー
 * @type select
 * @option topLeft
 * @option center
 * @option bottomRight
 * @default topLeft
 * 
 * @param defaultOpacity
 * @parent WindowDefaults
 * @text 標準不透明度
 * @type number
 * @min 0
 * @max 255
 * @default 255
 * 
 * @param defaultBackgroundPicture
 * @parent WindowDefaults
 * @text 標準背景画像
 * @type file
 * @dir img/pictures/
 * @default
 * 
 * @param Tween
 * @text Tween設定
 * 
 * @param defaultTweenDuration
 * @parent Tween
 * @text Tweenデフォルト時間（フレーム）
 * @type number
 * @min 1
 * @default 60
 * 
 * @param defaultEase
 * @parent Tween
 * @text Tweenデフォルトイージング
 * @type select
 * @option linear
 * @option inQuad
 * @option outQuad
 * @option inOutQuad
 * @option inCubic
 * @option outCubic
 * @option inOutCubic
 * @option outBack
 * @default outCubic
 * 
 * @param VariableTemplate
 * @text 変数テンプレ設定
 * 
 * @param enableTemplate
 * @parent VariableTemplate
 * @text テンプレ式有効
 * @type boolean
 * @default true
 * 
 * @param defaultPadding
 * @parent VariableTemplate
 * @text 標準ゼロ埋め桁数
 * @type number
 * @default 0
 */

(() => {
    'use strict';

    const PLUGIN_NAME = 'HudFramework';
    const rawParams = PluginManager.parameters(PLUGIN_NAME);

    //=============================================================================
    // パラメータ解析
    //=============================================================================

    const toNum = (v, def = 0) => {
        const n = Number(v);
        return Number.isFinite(n) ? n : def;
    };

    const toBool = (v) => String(v).toLowerCase() === 'true';

    const Params = {
        // General
        enabledSwitchId: toNum(rawParams.enabledSwitchId, 0),
        defaultLayerZ: toNum(rawParams.defaultLayerZ, 100),
        updateInterval: toNum(rawParams.updateInterval, 0),

        // Typewriter
        typingSpeed: toNum(rawParams.typingSpeed, 2),
        autoModeDelay: toNum(rawParams.autoModeDelay, 60),
        skipSpeed: toNum(rawParams.skipSpeed, 10),

        // Window Defaults
        defaultWidth: toNum(rawParams.defaultWidth, 320),
        defaultHeight: toNum(rawParams.defaultHeight, 120),
        defaultAnchor: String(rawParams.defaultAnchor || 'topLeft'),
        defaultOpacity: toNum(rawParams.defaultOpacity, 255),
        defaultBackgroundPicture: String(rawParams.defaultBackgroundPicture || ''),

        // Tween
        defaultTweenDuration: toNum(rawParams.defaultTweenDuration, 60),
        defaultEase: String(rawParams.defaultEase || 'outCubic'),

        // Variable Template
        enableTemplate: toBool(rawParams.enableTemplate),
        defaultPadding: toNum(rawParams.defaultPadding, 0),
    };

    //=============================================================================
    // グローバルAPI
    //=============================================================================

    window.HudFramework = {
        PLUGIN_NAME,
        Params,
        version: '0.1.0',
    };

    //=============================================================================
    // ユーティリティ
    //=============================================================================

    window.HudFramework.Utils = {
        toNum,
        toBool,

        clamp(x, min, max) {
            return Math.max(min, Math.min(max, x));
        },

        deg2rad(d) {
            return (Number(d) * Math.PI) / 180;
        },

        /**
         * 式を評価（FlexSpriteTweenMZ互換）
         */
        evalExpr(expr, fallback = 0) {
            if (expr === undefined || expr === null) return fallback;
            const s = String(expr).trim();
            if (s === '') return fallback;

            const n = Number(s);
            if (Number.isFinite(n)) return n;

            const v = new Proxy({}, { get: (_, k) => $gameVariables.value(Number(k) || 0) });
            const sw = new Proxy({}, { get: (_, k) => ($gameSwitches.value(Number(k) || 0) ? 1 : 0) });

            const w = Graphics.boxWidth;
            const h = Graphics.boxHeight;
            const cx = w / 2;
            const cy = h / 2;

            try {
                const fn = new Function('v', 's', 'w', 'h', 'cx', 'cy', `return (${s});`);
                const r = fn(v, sw, w, h, cx, cy);
                const rn = Number(r);
                return Number.isFinite(rn) ? rn : fallback;
            } catch {
                return fallback;
            }
        },

        /**
         * システム有効判定
         */
        isEnabled() {
            if (Params.enabledSwitchId <= 0) return true;
            return $gameSwitches && $gameSwitches.value(Params.enabledSwitchId);
        },
    };

    //=============================================================================
    // イージング関数
    //=============================================================================

    window.HudFramework.Ease = {
        linear: (t) => t,
        inQuad: (t) => t * t,
        outQuad: (t) => 1 - (1 - t) * (1 - t),
        inOutQuad: (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2),
        inCubic: (t) => t * t * t,
        outCubic: (t) => 1 - Math.pow(1 - t, 3),
        inOutCubic: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
        outBack: (t) => {
            const c1 = 1.70158;
            const c3 = c1 + 1;
            return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
        },

        get(name) {
            return this[name] || this[Params.defaultEase] || this.outCubic;
        },
    };

    //=============================================================================
    // Rect クラス（Element Rect管理用）
    //=============================================================================

    class HF_Rect {
        constructor(x = 0, y = 0, width = 0, height = 0) {
            this.x = x;
            this.y = y;
            this.width = width;
            this.height = height;
        }

        get right() {
            return this.x + this.width;
        }

        get bottom() {
            return this.y + this.height;
        }

        clone() {
            return new HF_Rect(this.x, this.y, this.width, this.height);
        }

        /**
         * 別のRectを包含する最小矩形を返す（union）
         */
        union(other) {
            if (!other) return this.clone();
            const x = Math.min(this.x, other.x);
            const y = Math.min(this.y, other.y);
            const right = Math.max(this.right, other.right);
            const bottom = Math.max(this.bottom, other.bottom);
            return new HF_Rect(x, y, right - x, bottom - y);
        }

        /**
         * 空矩形か判定
         */
        isEmpty() {
            return this.width <= 0 || this.height <= 0;
        }

        static empty() {
            return new HF_Rect(0, 0, 0, 0);
        }
    }

    window.HudFramework.Rect = HF_Rect;

    console.log(`[${PLUGIN_NAME}] v${window.HudFramework.version} loaded.`);

})();
