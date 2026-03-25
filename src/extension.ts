import * as vscode from "vscode";
import { SidebarProvider } from "./SidebarProvider";

function getWorkspaceFolder(): string | undefined {
  return vscode.workspace.workspaceFolders?.[0]?.uri.fsPath;
}

function runInTerminal(name: string, command: string) {
  const terminal = vscode.window.createTerminal(name);
  terminal.show();
  terminal.sendText(command);
}

function registerCommand(
  context: vscode.ExtensionContext,
  id: string,
  label: string,
  buildCommand: (cwd: string) => string
) {
  context.subscriptions.push(
    vscode.commands.registerCommand(id, () => {
      const cwd = getWorkspaceFolder();
      if (!cwd) {
        vscode.window.showWarningMessage("No workspace folder open.");
        return;
      }

      vscode.window.withProgress(
        {
          location: vscode.ProgressLocation.Notification,
          title: label,
          cancellable: false,
        },
        () => {
          return new Promise<void>((resolve) => {
            const cmd = buildCommand(cwd);
            runInTerminal(label, cmd);
            // Resolve after a short delay — the terminal runs async,
            // so the notification serves as a "kicked off" indicator.
            setTimeout(resolve, 2000);
          });
        }
      );
    })
  );
}

export function activate(context: vscode.ExtensionContext) {
  // Sidebar
  const sidebarProvider = new SidebarProvider(context.extensionUri);
  context.subscriptions.push(
    vscode.window.registerWebviewViewProvider(
      "flutterTools.sidebar",
      sidebarProvider
    )
  );

  // Individual commands
  registerCommand(
    context,
    "flutterTools.flutterClean",
    "Flutter Clean",
    () => "flutter clean"
  );

  registerCommand(
    context,
    "flutterTools.flutterPubGet",
    "Flutter Pub Get",
    () => "flutter pub get"
  );

  registerCommand(
    context,
    "flutterTools.androidClean",
    "Android Clean",
    (cwd) => {
      const isWin = process.platform === "win32";
      const gradlew = isWin ? "gradlew.bat" : "./gradlew";
      return `cd "${cwd}/android" && ${gradlew} clean`;
    }
  );

  registerCommand(
    context,
    "flutterTools.iosClean",
    "iOS Clean",
    (cwd) =>
      `cd "${cwd}/ios" && pod deintegrate && pod install`
  );

  registerCommand(
    context,
    "flutterTools.pubOutdated",
    "Pub Outdated",
    () => "flutter pub outdated"
  );

  // Full Reset — chains clean + pub get
  context.subscriptions.push(
    vscode.commands.registerCommand("flutterTools.fullNuke", () => {
      const cwd = getWorkspaceFolder();
      if (!cwd) {
        vscode.window.showWarningMessage("No workspace folder open.");
        return;
      }

      vscode.window.withProgress(
        {
          location: vscode.ProgressLocation.Notification,
          title: "Full Reset (Clean + Pub Get)",
          cancellable: false,
        },
        () => {
          return new Promise<void>((resolve) => {
            runInTerminal(
              "Full Reset",
              "flutter clean && flutter pub get"
            );
            setTimeout(resolve, 2000);
          });
        }
      );
    })
  );
}

export function deactivate() {}
