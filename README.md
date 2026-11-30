# HudFramework - RPGツクールMZ 汎用UIプラグイン

## 概要
HudFrameworkは、FlexSpriteTweenMZ / UniversalHudOverlayMZ / DialogueFramework を統合した**汎用UI基盤プラグイン**です。

画面内に複数のUI Windowを自由に配置し、その中にText/Image/Gauge/Button等の要素を組み立てることができます。

## 機能
- 複数Windowの同時表示
- Window内にPage/Elementによる構造化UI
- Tween/アニメーション対応
- Typewriter（文字送り）表現
- 変数テンプレ表示（`{v1:02}` 形式）
- ボタンによるコモンイベント呼び出し
- Map/Battle両対応

## ファイル構成（読み込み順）
1. `HudFramework.js` - コア（パラメータ定義・グローバルAPI）
2. `HudFrameworkManager.js` - Window/Page/Element管理
3. `HudFrameworkWindow.js` - Windowクラス実装
4. `HudFrameworkPage.js` - Pageクラス実装
5. `HudFrameworkElements.js` - Element種別定義
6. `HudFrameworkTypewriter.js` - 文字送り制御
7. `HudFrameworkVars.js` - 変数テンプレ
8. `HudFrameworkRenderer.js` - 描画ユーティリティ
9. `HudFrameworkInterop.js` - Tween処理
10. `HudFrameworkCommands.js` - プラグインコマンド

## プラグインコマンド

### Window操作
- `WindowCreate` - UIウィンドウを作成
  - ID, 座標(x/y), サイズ(width/height), Z順, 不透明度, 背景画像等を指定
- `WindowDestroy` - UIウィンドウを破棄
- `WindowShow` - UIウィンドウを表示
- `WindowHide` - UIウィンドウを非表示
- `WindowSet` - Windowのプロパティを変更（座標、サイズ、背景等）
- `WindowTween` - Windowをアニメーション
  - 座標・スケール・不透明度・回転をTween可能
  - イージング選択可（linear/inQuad/outQuad等）
  - 完了まで待つか選択可能

### Page操作
- `PageAdd` - Window内にPage（ページ）を追加
- `PageShow` - 表示するPageを切り替え
- `PageClear` - Pageの全要素をクリア

### Element操作（追加）
- `ElementAddText` - テキスト要素を追加
  - 描写モード選択可（`fit`: 幅に合わせて圧縮 / `normal`: 自然な幅で表示）
  - Typewriter対応
  - フェードイン可能（`fadeIn: true`, `fadeInDuration`）
- `ElementAddImage` - 画像要素を追加
  - スケール・アンカー設定可能
  - フェードイン可能
- `ElementAddVarText` - 変数テンプレ表示要素を追加
  - テンプレート式で変数や状態を表示
  - 描写モード選択可能
  - フェードイン可能
- `ElementAddButton` - ボタン要素を追加
  - 通常時・押下時の画像指定可
  - コモンイベント呼び出し
  - フェードイン可能
- `ElementAddGauge` - ゲージ要素を追加
  - 値と最大値で自動計算
  - グラデーション色指定可能
  - フェードイン可能
- `ElementAddBackground` - 背景要素を追加
  - 画像または単色背景
  - フェードイン可能

### Element操作（制御）
- `ElementUpdate` - 要素のプロパティを更新
  - テキスト内容、位置、サイズ等を変更
- `ElementRemove` - 要素を削除
  - フェードアウト可能（`fadeOut: true`）
  - 完了まで待つか選択可能
- `ElementTween` - 要素をアニメーション
  - 座標・スケール・不透明度・回転をTween
  - イージング選択可能
  - 相対/絶対値指定可能
  - 完了まで待つか選択可能
- `ElementTweenStop` - 要素のTweenを停止

## 使用例

### 1. 固定HUD（変数表示）
```
WindowCreate: id=1, sizeMode=fixed, width=320, height=96, x=10, y=10
PageAdd: windowId=1, pageId=default
ElementAddVarText: windowId=1, pageId=default, elementId=ammo,
                   template="残弾: {v1:02}/{v2:02}", 
                   varId1=1, varId2=2, fontSize=20
```

### 2. 会話表示（Typewriter + フェードイン）
```
WindowCreate: id=2, sizeMode=auto, x=100, y=400, width=500, height=200
PageAdd: windowId=2, pageId=default, typewriterEnabled=true
ElementAddText: windowId=2, pageId=default, elementId=msg,
                text="これはサンプルテキストです\n複数行対応しています",
                typewriter=true, drawMode=normal,
                fadeIn=true, fadeInDuration=20
```

### 3. ボタンUI（フェードイン付き）
```
WindowCreate: id=3, x=700, y=10, width=100, height=100
PageAdd: windowId=3, pageId=default
ElementAddButton: windowId=3, pageId=default, elementId=btn1,
                  picture=ButtonNormal, picturePressed=ButtonPressed,
                  x=10, y=10, commonEventId=1,
                  fadeIn=true, fadeInDuration=30
```

### 4. ゲージ表示
```
WindowCreate: id=4, x=20, y=300, width=200, height=30
PageAdd: windowId=4, pageId=default
ElementAddGauge: windowId=4, pageId=default, elementId=hpbar,
                 x=10, y=5, width=180, height=20,
                 value="50", max="100",
                 color1=#00ff00, color2=#88ff88
```

### 5. 複雑なレイアウト（背景 + テキスト + ボタン）
```
WindowCreate: id=5, x=100, y=100, width=400, height=300, sizeMode=fixed
PageAdd: windowId=5, pageId=main
ElementAddBackground: windowId=5, pageId=main, elementId=bg,
                     color=rgba(0,0,0,0.7), x=0, y=0, width=400, height=300,
                     fadeIn=true, fadeInDuration=40
ElementAddText: windowId=5, pageId=main, elementId=title,
               text="タイトル", fontSize=28, x=20, y=20, width=360, height=40
ElementAddText: windowId=5, pageId=main, elementId=content,
               text="本文テキスト", fontSize=18, x=20, y=70, 
               width=360, height=180, drawMode=normal
ElementAddButton: windowId=5, pageId=main, elementId=okbtn,
                 picture=ButtonOK, x=320, y=250, commonEventId=2
```

### 6. 要素の削除とフェードアウト
```
ElementRemove: windowId=5, pageId=main, elementId=title,
             fadeOut=true, duration=30, wait=true
```

### 7. 要素のアニメーション
```
ElementTween: windowId=5, pageId=main, elementId=content,
            x=200, y=100, opacity=200,
            duration=60, ease=outCubic, wait=true
```

## 主要機能の詳細

### テキスト描写モード（ElementAddText）
- **fit**（デフォルト）: テキストを指定幅に圧縮して描写
  - 固定幅UIに最適
- **normal**: テキストを自然な幅で描写（最長行に合わせて自動拡張）
  - 動的幅UIに最適
  - 改行も自動計算
  
**例:**
```
ElementAddText: windowId=1, pageId=default, elementId=text1,
               text="これはテキストです", drawMode=normal
```

### Typewriter（文字送り）
- テキストを1フレームずつ表示
- 完了後のコールバック対応
- スキップモード・オートモード対応（パラメータで速度調整）

**例:**
```
ElementAddText: windowId=1, pageId=default, elementId=msg,
               text="キャラクター\nボイス", typewriter=true
```

### フェードイン/フェードアウト
- 要素追加時にフェードイン可能
  - `fadeIn: true`, `fadeInDuration` で時間設定
- 要素削除時にフェードアウト可能
  - `ElementRemove` で `fadeOut: true` を指定

**例:**
```
ElementAddText: windowId=1, pageId=default, elementId=text1,
               text="表示", fadeIn=true, fadeInDuration=30

ElementRemove: windowId=1, pageId=default, elementId=text1,
             fadeOut=true, duration=20, wait=true
```

### Tween/アニメーション
- Window と Element の両方をTween可能
- プロパティ: x, y, opacity, scaleX, scaleY, rotationDeg
- イージング: linear, inQuad, outQuad, inOutQuad, inCubic, outCubic, inOutCubic, outBack
- 相対/絶対値指定可能
- 完了待機可能

**例:**
```
ElementTween: windowId=1, pageId=default, elementId=text1,
            x=100, y=200, opacity=200,
            duration=60, ease=outCubic, relative=false, wait=true
```

### 変数テンプレート
テンプレート式で動的に値を表示

| 記法 | 説明 | 例 |
|------|------|-----|
| `{v1}` | varId1の変数値 | `{v1}` → "42" |
| `{v1:02}` | varId1を2桁ゼロ埋め | `{v1:02}` → "05" |
| `{v[10]}` | 変数ID 10の値 | `{v[10]}` → "100" |
| `{v[10]:03}` | 変数ID 10を3桁ゼロ埋め | `{v[10]:03}` → "050" |
| `{s[5]}` | スイッチ5（ON=1, OFF=0） | `{s[5]}` → "1" |
| `{hp}` `{mhp}` | アクターHP/最大HP | `{hp}/{mhp}` → "75/100" |
| `{mp}` `{mmp}` | アクターMP/最大MP | `{mp}/{mmp}` → "30/40" |
| `{tp}` | アクターTP | `{tp}` → "85" |
| `{name}` | アクター名 | `{name}` → "太郎" |
| `{level}` | アクターレベル | `{level}` → "5" |

**例:**
```
ElementAddVarText: windowId=1, pageId=default, elementId=status,
                  template="{name} Lv{level} HP{hp}/{mhp}",
                  varId1=0, varId2=0, varId3=0
```

## スクリプトAPI

### Window操作
```javascript
// Window作成
HudFrameworkManager.createWindow({ 
    id: 1, x: 100, y: 100, width: 200, height: 100,
    sizeMode: 'fixed'
});

// Window取得
const win = HudFrameworkManager.getWindow(1);

// Window破棄
HudFrameworkManager.destroyWindow(1);

// Windowプロパティ設定
HudFrameworkManager.setWindow(1, { x: 200, opacity: 200 });

// WindowTween
HudFrameworkManager.tweenWindow(1, { x: 300, opacity: 128 }, { 
    duration: 60, ease: 'outCubic' 
});
```

### Page操作
```javascript
// Page追加
HudFrameworkManager.addPage(1, 'main', { typewriterEnabled: true });

// Page表示切替
HudFrameworkManager.showPage(1, 'main');

// Pageクリア
HudFrameworkManager.clearPage(1, 'main');
```

### Element操作
```javascript
// Element追加
HudFrameworkManager.addElement(1, 'main', 'text1', 'text', {
    text: 'Hello World',
    x: 10, y: 10, width: 180, height: 48,
    fontSize: 20
});

// Element取得
const elem = HudFrameworkManager.getElement(1, 'main', 'text1');

// Element更新
HudFrameworkManager.updateElement(1, 'main', 'text1', {
    text: 'Updated text',
    color: '#ff0000'
});

// ElementTween
const result = HudFrameworkManager.tweenElement(1, 'main', 'text1',
    { x: 100, opacity: 200 },
    { duration: 60, ease: 'outCubic' }
);

// Tweenを待つ
if (result && result.id) {
    HudFramework.setWaitForTweenId(this, result.id);
}

// ElementTween停止
HudFrameworkManager.stopElementTween(1, 'main', 'text1');

// Element削除（フェードアウト付き）
const delResult = HudFrameworkManager.removeElement(1, 'main', 'text1', {
    fadeOut: true,
    duration: 30
});
```

### Tween待機（イベントコマンド用）
```javascript
// 指定WindowのすべてのTweenを待つ
HudFramework.setWaitForTween(this, 1);

// 全WindowのすべてのTweenを待つ
HudFramework.setWaitForAnyTween(this);

// 特定のTween IDを待つ
HudFramework.setWaitForTweenId(this, tweenId);
```

## 注意事項
- すべてのファイルを正しい順序で読み込んでください
- Window IDは1以上の整数を使用してください
- Page IDは任意の文字列（`default`, `page1` など）
- Element IDは任意の文字列（`text1`, `button_ok` など）
- sizeMode=autoの場合、WindowサイズはPage内Elementから自動算出されます
- Typewriter使用時は `typewriter: true` でElement生成時に自動開始
- フェードイン/アウト使用時はTweenManager（Interop）が自動で処理
- Tween完了待機は `wait: true` または `HudFramework.setWaitForTweenId(this, id)` で実装
- 改行は `\n` で対応（描写モード normal で推奨）

## トラブルシューティング

### テキストが表示されない
- Window/Page が正しく作成されているか確認
- Element ID が重複していないか確認
- drawMode で圧縮されていないか確認（normal に変更）

### Typewriter が動作しない
- `typewriter: true` で要素を追加しているか確認
- Page の `typewriterEnabled` が true か確認

### Tween が完了しない
- `duration` が十分な値か確認
- `ease` が正しく指定されているか確認
- Element が削除されていないか確認

### フェードイン/アウト が反映されない
- Interop プラグイン（Tween）が読み込まれているか確認
- `fadeIn/fadeOut: true` が指定されているか確認

## ライセンス
MIT License

## コード量（LOC）

2026-11-30時点の既定ブランチにあるGit管理下のソースファイルを `cloc 1.98` で集計しました。空行・コメント行、Markdown、設定・データ、ビルド出力は除外しています。生成C#はC#に合算しています。

| 言語 | コード行数 |
| --- | ---: |
| JavaScript | 2,386 |

※LOCはコード行数であり、論理的な処理ステップ数とは異なります。
