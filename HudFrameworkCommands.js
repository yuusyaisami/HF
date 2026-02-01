/*:
 * @target MZ
 * @plugindesc [v0.1.0] HudFramework - Commands Module
 * @author ABC事件開発チーム
 * @base HudFramework
 * @orderAfter HudFrameworkInterop
 * 
 * @help
 * HudFramework の プラグインコマンド登録モジュールです。
 * HudFrameworkInterop.js の後に読み込んでください。
 * 
 * ============================================================================
 * プラグインコマンド一覧
 * ============================================================================
 * 
 * ● WindowCreate - Window作成
 * ● WindowDestroy - Window破棄
 * ● WindowShow - Window表示
 * ● WindowHide - Window非表示
 * ● WindowSet - Windowプロパティ設定
 * ● WindowTween - WindowをTween
 * ● PageAdd - Page追加
 * ● PageShow - Page表示切替
 * ● PageClear - Pageクリア
 * ● ElementAddText - Text要素追加
 * ● ElementAddImage - Image要素追加
 * ● ElementAddVarText - VarText要素追加
 * ● ElementAddButton - Button要素追加
 * ● ElementAddGauge - Gauge要素追加
 * ● ElementAddBackground - Background要素追加
 * ● ElementRemove - 要素削除
 * ● ElementTween - 要素Tween
 * ● ElementTweenStop - 要素Tween停止
 * ● ElementUpdate - 要素プロパティ更新
 * 
 * ============================================================================
 * 
 * @command WindowCreate
 * @text Window作成
 * @desc UIウィンドウを作成します
 * 
 * @arg id
 * @text ID
 * @type number
 * @min 1
 * @default 1
 * 
 * @arg name
 * @text 名前
 * @type string
 * @default
 * 
 * @arg sizeMode
 * @text サイズモード
 * @type select
 * @option fixed
 * @option auto
 * @default fixed
 * 
 * @arg width
 * @text 幅（fixedのみ）
 * @type string
 * @default 320
 * 
 * @arg height
 * @text 高さ（fixedのみ）
 * @type string
 * @default 120
 * 
 * @arg x
 * @text X座標
 * @type string
 * @default 0
 * 
 * @arg y
 * @text Y座標
 * @type string
 * @default 0
 * 
 * @arg anchor
 * @text アンカー
 * @type select
 * @option topLeft
 * @option center
 * @option bottomRight
 * @default topLeft
 * 
 * @arg pivotX
 * @text PivotX（0-1）
 * @type string
 * @default 0
 * 
 * @arg pivotY
 * @text PivotY（0-1）
 * @type string
 * @default 0
 * 
 * @arg space
 * @text 座標系
 * @type select
 * @option screen
 * @option world
 * @default screen
 * 
 * @arg scope
 * @text 表示スコープ
 * @type select
 * @option mapOnly
 * @option battleOnly
 * @option both
 * @default mapOnly
 * 
 * @arg z
 * @text Z順
 * @type string
 * @default 100
 * 
 * @arg opacity
 * @text 不透明度
 * @type string
 * @default 255
 * 
 * @arg backgroundPicture
 * @text 背景画像
 * @type file
 * @dir img/pictures/
 * @default
 * 
 * @arg backgroundColor
 * @text 背景色
 * @type string
 * @default
 * 
 * @command WindowDestroy
 * @text Window破棄
 * @desc UIウィンドウを破棄します
 * 
 * @arg id
 * @text ID
 * @type number
 * @min 1
 * @default 1
 * 
 * @command WindowShow
 * @text Window表示
 * @desc UIウィンドウを表示します
 * 
 * @arg id
 * @text ID
 * @type number
 * @min 1
 * @default 1
 * 
 * @command WindowHide
 * @text Window非表示
 * @desc UIウィンドウを非表示にします
 * 
 * @arg id
 * @text ID
 * @type number
 * @min 1
 * @default 1
 * 
 * @command WindowSet
 * @text Windowプロパティ設定
 * @desc Windowのプロパティを設定します（空欄は変更なし）
 * 
 * @arg id
 * @text ID
 * @type number
 * @min 1
 * @default 1
 * 
 * @arg x
 * @text X座標
 * @type string
 * @default
 * 
 * @arg y
 * @text Y座標
 * @type string
 * @default
 * 
 * @arg z
 * @text Z順
 * @type string
 * @default
 * 
 * @arg opacity
 * @text 不透明度
 * @type string
 * @default
 * 
 * @arg anchor
 * @text アンカー
 * @type select
 * @option (no change)
 * @value
 * @option topLeft
 * @option center
 * @option bottomRight
 * @default
 * 
 * @arg pivotX
 * @text PivotX
 * @type string
 * @default
 * 
 * @arg pivotY
 * @text PivotY
 * @type string
 * @default
 * 
 * @arg sizeMode
 * @text サイズモード
 * @type select
 * @option (no change)
 * @value
 * @option fixed
 * @option auto
 * @default
 * 
 * @arg width
 * @text 幅
 * @type string
 * @default
 * 
 * @arg height
 * @text 高さ
 * @type string
 * @default
 * 
 * @arg backgroundPicture
 * @text 背景画像
 * @type file
 * @dir img/pictures/
 * @default
 * 
 * @arg backgroundColor
 * @text 背景色
 * @type string
 * @default
 * 
 * @command WindowTween
 * @text WindowをTween
 * @desc Windowをアニメーションさせます
 * 
 * @arg id
 * @text ID
 * @type number
 * @min 1
 * @default 1
 * 
 * @arg duration
 * @text 時間（フレーム）
 * @type string
 * @default 60
 * 
 * @arg ease
 * @text イージング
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
 * @arg wait
 * @text 完了まで待つ
 * @type boolean
 * @default true
 * 
 * @arg relative
 * @text 相対（x/y/scale/opacity）
 * @type boolean
 * @default false
 * 
 * @arg relativeRotation
 * @text 相対回転
 * @type boolean
 * @default false
 * 
 * @arg cancelPrevious
 * @text 既存Tweenを停止
 * @type boolean
 * @default true
 * 
 * @arg x
 * @text X（空=対象外）
 * @type string
 * @default
 * 
 * @arg y
 * @text Y（空=対象外）
 * @type string
 * @default
 * 
 * @arg opacity
 * @text 不透明度（空=対象外）
 * @type string
 * @default
 * 
 * @arg scaleX
 * @text scaleX（空=対象外）
 * @type string
 * @default
 * 
 * @arg scaleY
 * @text scaleY（空=対象外）
 * @type string
 * @default
 * 
 * @arg rotationDeg
 * @text 回転（度）（空=対象外）
 * @type string
 * @default
 * 
 * @command PageAdd
 * @text Page追加
 * @desc WindowにPageを追加します
 * 
 * @arg windowId
 * @text Window ID
 * @type number
 * @min 1
 * @default 1
 * 
 * @arg pageId
 * @text Page ID
 * @type string
 * @default default
 * 
 * @arg typewriterEnabled
 * @text Typewriter有効
 * @type boolean
 * @default true
 * 
 * @arg showBackgroundOnly
 * @text 背景のみ表示
 * @type boolean
 * @default false
 * 
 * @command PageShow
 * @text Page表示切替
 * @desc 表示するPageを切り替えます
 * 
 * @arg windowId
 * @text Window ID
 * @type number
 * @min 1
 * @default 1
 * 
 * @arg pageId
 * @text Page ID
 * @type string
 * @default default
 * 
 * @command PageClear
 * @text Pageクリア
 * @desc Pageの要素をクリアします
 * 
 * @arg windowId
 * @text Window ID
 * @type number
 * @min 1
 * @default 1
 * 
 * @arg pageId
 * @text Page ID
 * @type string
 * @default default
 * 
 * @command ElementAddText
 * @text Text要素追加
 * @desc テキスト要素を追加します
 * 
 * @arg windowId
 * @text Window ID
 * @type number
 * @min 1
 * @default 1
 * 
 * @arg pageId
 * @text Page ID
 * @type string
 * @default default
 * 
 * @arg elementId
 * @text Element ID
 * @type string
 * @default text1
 * 
 * @arg text
 * @text テキスト
 * @type multiline_string
 * @default Hello
 * 
 * @arg x
 * @text X
 * @type string
 * @default 0
 * 
 * @arg y
 * @text Y
 * @type string
 * @default 0
 * 
 * @arg width
 * @text 幅
 * @type string
 * @default 200
 * 
 * @arg height
 * @text 高さ
 * @type string
 * @default 48
 * 
 * @arg fontSize
 * @text フォントサイズ
 * @type number
 * @default 20
 * 
 * @arg color
 * @text 文字色
 * @type string
 * @default #ffffff
 * 
 * @arg outlineColor
 * @text アウトライン色
 * @type string
 * @default rgba(0,0,0,0.6)
 * 
 * @arg outlineWidth
 * @text アウトライン幅
 * @type number
 * @default 4
 * 
 * @arg align
 * @text 揃え
 * @type select
 * @option left
 * @option center
 * @option right
 * @default left
 * 
 * @arg drawMode
 * @text 描写モード
 * @type select
 * @option normal
 * @option fit
 * @default fit
 * 
 * @arg fadeIn
 * @text フェードイン
 * @type boolean
 * @default false
 * 
 * @arg fadeInDuration
 * @text フェードイン時間
 * @type number
 * @default 20
 * 
 * @arg typewriter
 * @text Typewriter有効
 * @type boolean
 * @default false
 * 
 * @arg fadeIn
 * @text フェードイン
 * @type boolean
 * @default false
 * 
 * @arg fadeInDuration
 * @text フェードイン時間
 * @type number
 * @default 20
 * 
 * @command ElementAddImage
 * @text Image要素追加
 * @desc 画像要素を追加します
 * 
 * @arg windowId
 * @text Window ID
 * @type number
 * @min 1
 * @default 1
 * 
 * @arg pageId
 * @text Page ID
 * @type string
 * @default default
 * 
 * @arg elementId
 * @text Element ID
 * @type string
 * @default image1
 * 
 * @arg picture
 * @text 画像
 * @type file
 * @dir img/pictures/
 * @default
 * 
 * @arg x
 * @text X
 * @type string
 * @default 0
 * 
 * @arg y
 * @text Y
 * @type string
 * @default 0
 * 
 * @arg scaleX
 * @text scaleX
 * @type string
 * @default 1
 * 
 * @arg scaleY
 * @text scaleY
 * @type string
 * @default 1
 * 
 * @arg anchor
 * @text アンカー
 * @type select
 * @option topLeft
 * @option center
 * @default topLeft
 * 
 * @arg fadeIn
 * @text フェードイン
 * @type boolean
 * @default false
 * 
 * @arg fadeInDuration
 * @text フェードイン時間
 * @type number
 * @default 20
 * 
 * @command ElementAddVarText
 * @text VarText要素追加
 * @desc 変数テンプレテキスト要素を追加します
 * 
 * @arg windowId
 * @text Window ID
 * @type number
 * @min 1
 * @default 1
 * 
 * @arg pageId
 * @text Page ID
 * @type string
 * @default default
 * 
 * @arg elementId
 * @text Element ID
 * @type string
 * @default vartext1
 * 
 * @arg template
 * @text テンプレート
 * @type string
 * @default 残弾: {v1:02}/{v2:02}
 * 
 * @arg varId1
 * @text 変数ID1（v1）
 * @type variable
 * @default 1
 * 
 * @arg varId2
 * @text 変数ID2（v2）
 * @type variable
 * @default 2
 * 
 * @arg varId3
 * @text 変数ID3（v3）
 * @type variable
 * @default 0
 * 
 * @arg x
 * @text X
 * @type string
 * @default 0
 * 
 * @arg y
 * @text Y
 * @type string
 * @default 0
 * 
 * @arg width
 * @text 幅
 * @type string
 * @default 200
 * 
 * @arg fontSize
 * @text フォントサイズ
 * @type number
 * @default 20
 * 
 * @arg color
 * @text 文字色
 * @type string
 * @default #ffffff
 * 
 * @arg outlineColor
 * @text アウトライン色
 * @type string
 * @default rgba(0,0,0,0.6)
 * 
 * @arg outlineWidth
 * @text アウトライン幅
 * @type number
 * @default 4
 * 
 * @arg align
 * @text 揃え
 * @type select
 * @option left
 * @option center
 * @option right
 * @default left
 * 
 * @arg drawMode
 * @text 描写モード
 * @type select
 * @option normal
 * @option fit
 * @default fit
 * 
 * @command ElementAddButton
 * @text Button要素追加
 * @desc ボタン要素を追加します
 * 
 * @arg windowId
 * @text Window ID
 * @type number
 * @min 1
 * @default 1
 * 
 * @arg pageId
 * @text Page ID
 * @type string
 * @default default
 * 
 * @arg elementId
 * @text Element ID
 * @type string
 * @default button1
 * 
 * @arg picture
 * @text 画像（通常）
 * @type file
 * @dir img/pictures/
 * @default
 * 
 * @arg picturePressed
 * @text 画像（押下）
 * @type file
 * @dir img/pictures/
 * @default
 * 
 * @arg x
 * @text X
 * @type string
 * @default 0
 * 
 * @arg y
 * @text Y
 * @type string
 * @default 0
 * 
 * @arg commonEventId
 * @text コモンイベントID
 * @type common_event
 * @default 0
 * 
 * @arg consumeMapTouch
 * @text マップタップ無効化
 * @type boolean
 * @default true
 * 
 * @arg fadeIn
 * @text フェードイン
 * @type boolean
 * @default false
 * 
 * @arg fadeInDuration
 * @text フェードイン時間
 * @type number
 * @default 20
 * 
 * @command ElementAddGauge
 * @text Gauge要素追加
 * @desc ゲージ要素を追加します
 * 
 * @arg windowId
 * @text Window ID
 * @type number
 * @min 1
 * @default 1
 * 
 * @arg pageId
 * @text Page ID
 * @type string
 * @default default
 * 
 * @arg elementId
 * @text Element ID
 * @type string
 * @default gauge1
 * 
 * @arg x
 * @text X
 * @type string
 * @default 0
 * 
 * @arg y
 * @text Y
 * @type string
 * @default 0
 * 
 * @arg width
 * @text 幅
 * @type string
 * @default 200
 * 
 * @arg height
 * @text 高さ
 * @type string
 * @default 12
 * 
 * @arg value
 * @text 値
 * @type string
 * @default 50
 * 
 * @arg max
 * @text 最大値
 * @type string
 * @default 100
 * 
 * @arg color1
 * @text 色1
 * @type string
 * @default #00ff00
 * 
 * @arg color2
 * @text 色2
 * @type string
 * @default #88ff88
 * 
 * @arg fadeIn
 * @text フェードイン
 * @type boolean
 * @default false
 * 
 * @arg fadeInDuration
 * @text フェードイン時間
 * @type number
 * @default 20
 * 
 * @command ElementAddBackground
 * @text Background要素追加
 * @desc 背景要素を追加します
 * 
 * @arg windowId
 * @text Window ID
 * @type number
 * @min 1
 * @default 1
 * 
 * @arg pageId
 * @text Page ID
 * @type string
 * @default default
 * 
 * @arg elementId
 * @text Element ID
 * @type string
 * @default bg1
 * 
 * @arg picture
 * @text 画像
 * @type file
 * @dir img/pictures/
 * @default
 * 
 * @arg color
 * @text 色
 * @type string
 * @default
 * 
 * @arg x
 * @text X
 * @type string
 * @default 0
 * 
 * @arg y
 * @text Y
 * @type string
 * @default 0
 * 
 * @arg width
 * @text 幅
 * @type string
 * @default 320
 * 
 * @arg height
 * @text 高さ
 * @type string
 * @default 120
 * 
 * @arg opacity
 * @text 不透明度
 * @type string
 * @default 255
 * 
 * @arg fadeIn
 * @text フェードイン
 * @type boolean
 * @default false
 * 
 * @arg fadeInDuration
 * @text フェードイン時間
 * @type number
 * @default 20
 * 
 * @command ElementRemove
 * @text 要素削除
 * @desc 要素を削除します（フェードアウト可）
 * 
 * @arg windowId
 * @text Window ID
 * @type number
 * @min 1
 * @default 1
 * 
 * @arg pageId
 * @text Page ID
 * @type string
 * @default default
 * 
 * @arg elementId
 * @text Element ID
 * @type string
 * @default text1
 * 
 * @arg fadeOut
 * @text フェードアウト
 * @type boolean
 * @default false
 * 
 * @arg duration
 * @text フェードアウト時間
 * @type number
 * @default 20
 * 
 * @arg ease
 * @text イージング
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
 * @arg wait
 * @text 完了まで待つ
 * @type boolean
 * @default false
 * 
 * @command ElementTween
 * @text 要素Tween
 * @desc 要素をアニメーションさせます
 * 
 * @arg windowId
 * @text Window ID
 * @type number
 * @min 1
 * @default 1
 * 
 * @arg pageId
 * @text Page ID
 * @type string
 * @default default
 * 
 * @arg elementId
 * @text Element ID
 * @type string
 * @default text1
 * 
 * @arg duration
 * @text 時間（フレーム）
 * @type string
 * @default 60
 * 
 * @arg ease
 * @text イージング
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
 * @arg wait
 * @text 完了まで待つ
 * @type boolean
 * @default true
 * 
 * @arg relative
 * @text 相対（x/y/scale/opacity）
 * @type boolean
 * @default false
 * 
 * @arg relativeRotation
 * @text 相対回転
 * @type boolean
 * @default false
 * 
 * @arg cancelPrevious
 * @text 既存Tweenを停止
 * @type boolean
 * @default true
 * 
 * @arg x
 * @text X（空=対象外）
 * @type string
 * @default
 * 
 * @arg y
 * @text Y（空=対象外）
 * @type string
 * @default
 * 
 * @arg opacity
 * @text 不透明度（空=対象外）
 * @type string
 * @default
 * 
 * @arg scaleX
 * @text scaleX（空=対象外）
 * @type string
 * @default
 * 
 * @arg scaleY
 * @text scaleY（空=対象外）
 * @type string
 * @default
 * 
 * @arg rotationDeg
 * @text 回転（度）（空=対象外）
 * @type string
 * @default
 * 
 * @command ElementTweenStop
 * @text 要素Tween停止
 * @desc 要素のTweenを停止します
 * 
 * @arg windowId
 * @text Window ID
 * @type number
 * @min 1
 * @default 1
 * 
 * @arg pageId
 * @text Page ID
 * @type string
 * @default default
 * 
 * @arg elementId
 * @text Element ID
 * @type string
 * @default text1
 * 
 * @command ElementUpdate
 * @text 要素プロパティ更新
 * @desc 要素のプロパティを更新します（空欄は変更なし）
 * 
 * @arg windowId
 * @text Window ID
 * @type number
 * @min 1
 * @default 1
 * 
 * @arg pageId
 * @text Page ID
 * @type string
 * @default default
 * 
 * @arg elementId
 * @text Element ID
 * @type string
 * @default text1
 * 
 * @arg text
 * @text テキスト
 * @type multiline_string
 * @default
 * 
 * @arg drawMode
 * @text 描写モード
 * @type select
 * @option normal
 * @option fit
 * @default
 * 
 * @arg x
 * @text X
 * @type string
 * @default
 * 
 * @arg y
 * @text Y
 * @type string
 * @default
 * 
 * @arg width
 * @text 幅
 * @type string
 * @default
 * 
 * @arg height
 * @text 高さ
 * @type string
 * @default
 * 
 * @arg opacity
 * @text 不透明度
 * @type string
 * @default
 * 
 * @arg value
 * @text 値（Gauge用）
 * @type string
 * @default
 * 
 * @arg max
 * @text 最大値（Gauge用）
 * @type string
 * @default
 * 
 * @arg template
 * @text テンプレート（VarText用）
 * @type string
 * @default
 */

(() => {
    'use strict';

    const HF = window.HudFramework;
    const Params = HF.Params;
    const Manager = HF.Manager;
    const Utils = HF.Utils;

    const PLUGIN_NAME = 'HudFrameworkCommands';

    //=============================================================================
    // ヘルパー
    //=============================================================================

    const has = (v) => v !== undefined && v !== null && String(v).trim() !== '';

    const buildProps = (args, keys) => {
        const props = {};
        for (const key of keys) {
            if (has(args[key])) {
                props[key] = args[key];
            }
        }
        return props;
    };

    const getElement = (windowId, pageId, elementId) => {
        if (Manager.getElement) {
            return Manager.getElement(windowId, pageId, elementId);
        }
        const win = Manager.getWindow(windowId);
        if (!win) return null;
        const page = win.getPage(pageId);
        return page ? page.getElement(elementId) : null;
    };

    const getElementSprite = (element) => {
        if (!element) return null;
        if (element.ensureSprite) {
            element.ensureSprite();
        }
        return element.render ? element.render() : null;
    };

    const applyFadeIn = (element, args) => {
        const fadeIn = String(args.fadeIn || 'false') === 'true';
        if (!fadeIn) return null;

        const sprite = getElementSprite(element);
        if (!sprite) return null;

        const tweenManager = HF.TweenManager;
        if (!tweenManager) return null;

        const targetOpacity = element.getTargetOpacity ? element.getTargetOpacity() : 255;
        sprite.opacity = 0;

        const duration = Math.max(1, Math.floor(Utils.evalExpr(args.fadeInDuration, 20)));
        const ease = String(args.fadeInEase || Params.defaultEase);

        return tweenManager.add(sprite, { opacity: targetOpacity }, { duration, ease });
    };

    //=============================================================================
    // コマンド登録
    //=============================================================================

    // WindowCreate
    PluginManager.registerCommand(PLUGIN_NAME, 'WindowCreate', function(args) {
        Manager.createWindow({
            id: Number(args.id || 1),
            name: String(args.name || ''),
            sizeMode: String(args.sizeMode || 'fixed'),
            width: args.width,
            height: args.height,
            x: args.x,
            y: args.y,
            anchor: String(args.anchor || 'topLeft'),
            pivotX: args.pivotX,
            pivotY: args.pivotY,
            space: String(args.space || 'screen'),
            scope: String(args.scope || 'mapOnly'),
            z: args.z,
            opacity: args.opacity,
            backgroundPicture: String(args.backgroundPicture || ''),
            backgroundColor: String(args.backgroundColor || ''),
        });
    });

    // WindowDestroy
    PluginManager.registerCommand(PLUGIN_NAME, 'WindowDestroy', function(args) {
        Manager.destroyWindow(Number(args.id || 1));
    });

    // WindowShow
    PluginManager.registerCommand(PLUGIN_NAME, 'WindowShow', function(args) {
        Manager.showWindow(Number(args.id || 1));
    });

    // WindowHide
    PluginManager.registerCommand(PLUGIN_NAME, 'WindowHide', function(args) {
        Manager.hideWindow(Number(args.id || 1));
    });

    // WindowSet
    PluginManager.registerCommand(PLUGIN_NAME, 'WindowSet', function(args) {
        const props = buildProps(args, [
            'x', 'y', 'z', 'opacity', 'anchor', 'pivotX', 'pivotY',
            'sizeMode', 'width', 'height', 'backgroundPicture', 'backgroundColor'
        ]);
        Manager.setWindow(Number(args.id || 1), props);
    });

    // WindowTween
    PluginManager.registerCommand(PLUGIN_NAME, 'WindowTween', function(args) {
        const id = Number(args.id || 1);
        const toProps = buildProps(args, ['x', 'y', 'opacity', 'scaleX', 'scaleY', 'rotationDeg']);
        
        const tweenOptions = {
            duration: args.duration,
            ease: String(args.ease || 'outCubic'),
            relative: String(args.relative || 'false') === 'true',
            relativeRotation: String(args.relativeRotation || 'false') === 'true',
            cancelPrevious: String(args.cancelPrevious || 'true') === 'true',
        };

        Manager.tweenWindow(id, toProps, tweenOptions);

        const wait = String(args.wait || 'true') === 'true';
        if (wait) {
            HF.setWaitForTween(this, id);
        }
    });

    // PageAdd
    PluginManager.registerCommand(PLUGIN_NAME, 'PageAdd', function(args) {
        Manager.addPage(
            Number(args.windowId || 1),
            String(args.pageId || 'default'),
            {
                typewriterEnabled: String(args.typewriterEnabled || 'true') === 'true',
                showBackgroundOnly: String(args.showBackgroundOnly || 'false') === 'true',
            }
        );
    });

    // PageShow
    PluginManager.registerCommand(PLUGIN_NAME, 'PageShow', function(args) {
        Manager.showPage(
            Number(args.windowId || 1),
            String(args.pageId || 'default')
        );
    });

    // PageClear
    PluginManager.registerCommand(PLUGIN_NAME, 'PageClear', function(args) {
        Manager.clearPage(
            Number(args.windowId || 1),
            String(args.pageId || 'default')
        );
    });

    // ElementAddText
    PluginManager.registerCommand(PLUGIN_NAME, 'ElementAddText', function(args) {
        const elem = Manager.addElement(
            Number(args.windowId || 1),
            String(args.pageId || 'default'),
            String(args.elementId || 'text1'),
            'text',
            {
                text: String(args.text || ''),
                x: args.x,
                y: args.y,
                width: args.width,
                height: args.height,
                fontSize: Number(args.fontSize || 20),
                color: String(args.color || '#ffffff'),
                outlineColor: String(args.outlineColor || 'rgba(0,0,0,0.6)'),
                outlineWidth: Number(args.outlineWidth || 4),
                align: String(args.align || 'left'),
                drawMode: String(args.drawMode || 'fit'),
                typewriter: String(args.typewriter || 'false') === 'true',
            }
        );
        applyFadeIn(elem, args);
    });

    // ElementAddImage
    PluginManager.registerCommand(PLUGIN_NAME, 'ElementAddImage', function(args) {
        const elem = Manager.addElement(
            Number(args.windowId || 1),
            String(args.pageId || 'default'),
            String(args.elementId || 'image1'),
            'image',
            {
                picture: String(args.picture || ''),
                x: args.x,
                y: args.y,
                scaleX: args.scaleX,
                scaleY: args.scaleY,
                anchor: String(args.anchor || 'topLeft'),
            }
        );
        applyFadeIn(elem, args);
    });

    // ElementAddVarText
    PluginManager.registerCommand(PLUGIN_NAME, 'ElementAddVarText', function(args) {
        const elem = Manager.addElement(
            Number(args.windowId || 1),
            String(args.pageId || 'default'),
            String(args.elementId || 'vartext1'),
            'vartext',
            {
                template: String(args.template || ''),
                varId1: Number(args.varId1 || 0),
                varId2: Number(args.varId2 || 0),
                varId3: Number(args.varId3 || 0),
                x: args.x,
                y: args.y,
                width: args.width,
                fontSize: Number(args.fontSize || 20),
                color: String(args.color || '#ffffff'),
                outlineColor: String(args.outlineColor || 'rgba(0,0,0,0.6)'),
                outlineWidth: Number(args.outlineWidth || 4),
                align: String(args.align || 'left'),
            }
        );
        applyFadeIn(elem, args);
    });

    // ElementAddButton
    PluginManager.registerCommand(PLUGIN_NAME, 'ElementAddButton', function(args) {
        const elem = Manager.addElement(
            Number(args.windowId || 1),
            String(args.pageId || 'default'),
            String(args.elementId || 'button1'),
            'button',
            {
                picture: String(args.picture || ''),
                picturePressed: String(args.picturePressed || ''),
                x: args.x,
                y: args.y,
                commonEventId: Number(args.commonEventId || 0),
                consumeMapTouch: String(args.consumeMapTouch || 'true') === 'true',
            }
        );
        applyFadeIn(elem, args);
    });

    // ElementAddGauge
    PluginManager.registerCommand(PLUGIN_NAME, 'ElementAddGauge', function(args) {
        const elem = Manager.addElement(
            Number(args.windowId || 1),
            String(args.pageId || 'default'),
            String(args.elementId || 'gauge1'),
            'gauge',
            {
                x: args.x,
                y: args.y,
                width: args.width,
                height: args.height,
                value: Utils.evalExpr(args.value, 50),
                max: Utils.evalExpr(args.max, 100),
                color1: String(args.color1 || '#00ff00'),
                color2: String(args.color2 || '#88ff88'),
            }
        );
        applyFadeIn(elem, args);
    });

    // ElementAddBackground
    PluginManager.registerCommand(PLUGIN_NAME, 'ElementAddBackground', function(args) {
        const elem = Manager.addElement(
            Number(args.windowId || 1),
            String(args.pageId || 'default'),
            String(args.elementId || 'bg1'),
            'background',
            {
                picture: String(args.picture || ''),
                color: String(args.color || ''),
                x: args.x,
                y: args.y,
                width: args.width,
                height: args.height,
                opacity: args.opacity,
            }
        );
        applyFadeIn(elem, args);
    });

    // ElementRemove
    PluginManager.registerCommand(PLUGIN_NAME, 'ElementRemove', function(args) {
        const windowId = Number(args.windowId || 1);
        const pageId = String(args.pageId || 'default');
        const elementId = String(args.elementId || 'text1');

        const fadeOut = String(args.fadeOut || 'false') === 'true';
        const duration = args.duration;
        const ease = String(args.ease || Params.defaultEase);
        const wait = String(args.wait || 'false') === 'true';

        const result = Manager.removeElement(windowId, pageId, elementId, {
            fadeOut,
            duration,
            ease,
        });

        if (wait && result && result.id) {
            HF.setWaitForTweenId(this, result.id);
        }
    });

    // ElementTween
    PluginManager.registerCommand(PLUGIN_NAME, 'ElementTween', function(args) {
        const windowId = Number(args.windowId || 1);
        const pageId = String(args.pageId || 'default');
        const elementId = String(args.elementId || 'text1');
        const toProps = buildProps(args, ['x', 'y', 'opacity', 'scaleX', 'scaleY', 'rotationDeg']);

        const tweenOptions = {
            duration: args.duration,
            ease: String(args.ease || Params.defaultEase),
            relative: String(args.relative || 'false') === 'true',
            relativeRotation: String(args.relativeRotation || 'false') === 'true',
            cancelPrevious: String(args.cancelPrevious || 'true') === 'true',
        };

        const result = Manager.tweenElement(windowId, pageId, elementId, toProps, tweenOptions);

        const wait = String(args.wait || 'true') === 'true';
        if (wait && result && result.id) {
            HF.setWaitForTweenId(this, result.id);
        }
    });

    // ElementTweenStop
    PluginManager.registerCommand(PLUGIN_NAME, 'ElementTweenStop', function(args) {
        Manager.stopElementTween(
            Number(args.windowId || 1),
            String(args.pageId || 'default'),
            String(args.elementId || 'text1')
        );
    });

    // ElementUpdate
    PluginManager.registerCommand(PLUGIN_NAME, 'ElementUpdate', function(args) {
        const props = buildProps(args, [
            'text', 'drawMode', 'x', 'y', 'width', 'height', 'opacity',
            'value', 'max', 'template'
        ]);

        Manager.updateElement(
            Number(args.windowId || 1),
            String(args.pageId || 'default'),
            String(args.elementId || 'text1'),
            props
        );
    });

})();
