/*:
 * @target MZ
 * @plugindesc [v0.1.0] HudFramework - Vars Module
 * @author ABC事件開発チーム
 * @base HudFramework
 * @orderAfter HudFrameworkTypewriter
 * 
 * @help
 * HudFramework の 変数テンプレ表示モジュールです。
 * UniversalHudOverlayMZ互換のテンプレート機能を提供します。
 * HudFrameworkTypewriter.js の後に読み込んでください。
 */

(() => {
    'use strict';

    const HF = window.HudFramework;
    const Params = HF.Params;
    const Utils = HF.Utils;

    //=============================================================================
    // HF_Vars
    //=============================================================================
    // 変数テンプレート処理
    //=============================================================================

    const HF_Vars = {
        /**
         * テンプレートをフォーマット
         * @param {string} template - テンプレート文字列
         * @param {Game_Actor|null} actor - アクター（hp/mp等用）
         * @param {number[]} varIds - 変数ID配列 [v1, v2, v3]
         * @returns {string}
         */
        formatTemplate(template, actor, varIds) {
            if (!Params.enableTemplate) return template;

            let s = String(template || '');

            // アクター情報
            if (actor) {
                const ctx = {
                    hp: actor.hp || 0,
                    mhp: actor.mhp || 0,
                    mp: actor.mp || 0,
                    mmp: actor.mmp || 0,
                    tp: actor.tp || 0,
                    name: actor.name ? actor.name() : '',
                    level: actor.level || 0,
                };

                s = s.replace(/\{(hp|mhp|mp|mmp|tp|name|level)\}/gi, (_, key) => {
                    return String(ctx[key.toLowerCase()]);
                });
            }

            // 変数 {v1} {v1:02} 形式
            s = s.replace(/\{v([123])(?::(\d+))?\}/gi, (_, idxStr, padStr) => {
                const idx = Number(idxStr) - 1;
                const varIdList = varIds || [];
                const vid = Number(varIdList[idx] || 0);
                const v = vid > 0 && $gameVariables ? $gameVariables.value(vid) : 0;
                const pad = padStr ? Number(padStr) : 0;
                return pad > 0 ? this.padZero(v, pad) : String(v);
            });

            // 汎用変数 {v[10]} {v[10]:03} 形式
            s = s.replace(/\{v\[(\d+)\](?::(\d+))?\}/gi, (_, vidStr, padStr) => {
                const vid = Number(vidStr);
                const v = vid > 0 && $gameVariables ? $gameVariables.value(vid) : 0;
                const pad = padStr ? Number(padStr) : 0;
                return pad > 0 ? this.padZero(v, pad) : String(v);
            });

            // スイッチ {s[10]} 形式（ON=1, OFF=0）
            s = s.replace(/\{s\[(\d+)\]\}/gi, (_, sidStr) => {
                const sid = Number(sidStr);
                const v = sid > 0 && $gameSwitches ? ($gameSwitches.value(sid) ? 1 : 0) : 0;
                return String(v);
            });

            return s;
        },

        /**
         * ゼロ埋め
         * @param {number} value - 値
         * @param {number} width - 桁数
         * @returns {string}
         */
        padZero(value, width) {
            const s = String(value ?? 0);
            const w = Number(width);
            if (!Number.isFinite(w) || w <= 0) return s;
            return s.padStart(w, '0');
        },

        /**
         * パーティリーダー取得
         */
        getLeader() {
            return $gameParty ? $gameParty.leader() : null;
        },

        /**
         * アクター取得
         */
        getActor(actorId) {
            return $gameActors ? $gameActors.actor(actorId) : null;
        },

        /**
         * パーティメンバー取得
         */
        getPartyMember(index) {
            return $gameParty ? $gameParty.members()[index] : null;
        },
    };

    //=============================================================================
    // Export
    //=============================================================================

    HF.Vars = HF_Vars;

})();
