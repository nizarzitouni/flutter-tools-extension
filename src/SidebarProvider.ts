import * as vscode from "vscode";

export class SidebarProvider implements vscode.WebviewViewProvider {
  constructor(private readonly _extensionUri: vscode.Uri) {}

  resolveWebviewView(webviewView: vscode.WebviewView) {
    webviewView.webview.options = { enableScripts: true };
    webviewView.webview.html = this._getHtml();

    webviewView.webview.onDidReceiveMessage((message) => {
      switch (message.command) {
        case "flutterClean":
          vscode.commands.executeCommand("flutterTools.flutterClean");
          break;
        case "flutterPubGet":
          vscode.commands.executeCommand("flutterTools.flutterPubGet");
          break;
        case "androidClean":
          vscode.commands.executeCommand("flutterTools.androidClean");
          break;
        case "iosClean":
          vscode.commands.executeCommand("flutterTools.iosClean");
          break;
        case "fullNuke":
          vscode.commands.executeCommand("flutterTools.fullNuke");
          break;
        case "pubOutdated":
          vscode.commands.executeCommand("flutterTools.pubOutdated");
          break;
      }
    });
  }

  private _getHtml(): string {
    return /*html*/ `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    body {
      padding: 10px;
      font-family: var(--vscode-font-family);
      color: var(--vscode-foreground);
    }
    h3 {
      margin: 16px 0 8px 0;
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      color: var(--vscode-descriptionForeground);
    }
    h3:first-child {
      margin-top: 4px;
    }
    button {
      display: flex;
      align-items: center;
      gap: 8px;
      width: 100%;
      padding: 8px 12px;
      margin-bottom: 6px;
      border: none;
      border-radius: 4px;
      background: var(--vscode-button-secondaryBackground);
      color: var(--vscode-button-secondaryForeground);
      font-size: 13px;
      cursor: pointer;
      text-align: left;
    }
    button:hover {
      background: var(--vscode-button-secondaryHoverBackground);
    }
    button.primary {
      background: var(--vscode-button-background);
      color: var(--vscode-button-foreground);
    }
    button.primary:hover {
      background: var(--vscode-button-hoverBackground);
    }
    .icon {
      font-size: 16px;
      width: 20px;
      text-align: center;
      flex-shrink: 0;
    }
    .description {
      font-size: 11px;
      color: var(--vscode-descriptionForeground);
      margin: -4px 0 8px 28px;
    }
  </style>
</head>
<body>
  <h3>Cleanup</h3>

  <button onclick="send('flutterClean')">
    <span class="icon">&#128465;</span>
    Flutter Clean
  </button>
  <div class="description">Removes build/ and .dart_tool/</div>

  <button onclick="send('androidClean')">
    <span class="icon">&#129302;</span>
    Android Clean
  </button>
  <div class="description">Runs gradlew clean in android/</div>

  <button onclick="send('iosClean')">
    <span class="icon">&#127822;</span>
    iOS Clean
  </button>
  <div class="description">Pod deintegrate + pod install in ios/</div>

  <h3>Dependencies</h3>

  <button onclick="send('flutterPubGet')">
    <span class="icon">&#128230;</span>
    Pub Get
  </button>
  <div class="description">Fetches all dependencies</div>

  <button onclick="send('pubOutdated')">
    <span class="icon">&#128200;</span>
    Pub Outdated
  </button>
  <div class="description">Shows outdated packages</div>

  <h3>Combo</h3>

  <button class="primary" onclick="send('fullNuke')">
    <span class="icon">&#9889;</span>
    Full Reset
  </button>
  <div class="description">Clean + Pub Get in one shot</div>

  <script>
    const vscode = acquireVsCodeApi();
    function send(command) {
      vscode.postMessage({ command });
    }
  </script>
</body>
</html>`;
  }
}
