[Setup]
AppName=SoundCloud Presence
AppVersion=1.4.0
DefaultDirName={localappdata}\Programs\SoundCloudPresence
PrivilegesRequired=lowest
ArchitecturesAllowed=x64compatible
OutputDir=..\..\outputs
OutputBaseFilename=SoundCloud-Presence-Setup-1.4.0-x64
Compression=zip
UninstallDisplayName=SoundCloud Presence
DisableProgramGroupPage=yes
[Languages]
Name: "ru"; MessagesFile: "compiler:Languages\Russian.isl"
[Files]
Source: "..\runtime\node.exe"; DestDir: "{app}"; Flags: ignoreversion
Source: "..\runtime\LICENSE.txt"; DestDir: "{app}"; Flags: ignoreversion
Source: "bridge\*.cjs"; DestDir: "{app}\bridge"; Flags: ignoreversion
Source: "bridge\config.json"; DestDir: "{app}\bridge"; Flags: onlyifdoesntexist
Source: "extension\*"; DestDir: "{app}\extension"; Flags: ignoreversion
Source: "start.vbs"; DestDir: "{app}"; Flags: ignoreversion
Source: "configure.cjs"; DestDir: "{app}"; Flags: ignoreversion
Source: "*-guide.html"; DestDir: "{app}"; Flags: ignoreversion
Source: "firefox\manifest.json"; DestDir: "{app}\firefox\addon"; Flags: ignoreversion
Source: "firefox\background.js"; DestDir: "{app}\firefox\addon"; Flags: ignoreversion
Source: "extension\content.js"; DestDir: "{app}\firefox\addon"; Flags: ignoreversion
Source: "extension\room.js"; DestDir: "{app}\firefox\addon"; Flags: ignoreversion
Source: "extension\vendor\*"; DestDir: "{app}\extension\vendor"; Flags: ignoreversion
Source: "extension\vendor\*"; DestDir: "{app}\firefox\addon\vendor"; Flags: ignoreversion
Source: "extension\chrome.js"; DestDir: "{app}\firefox\addon"; Flags: ignoreversion
Source: "extension\popup.*"; DestDir: "{app}\firefox\addon"; Flags: ignoreversion
Source: "extension\ad-rules.json"; DestDir: "{app}\firefox\addon"; Flags: ignoreversion
[Registry]
Root: HKCU; Subkey: "Software\Mozilla\ManagedStorage\soundcloud-presence@kairoeng"; ValueType: string; ValueName: ""; ValueData: "{app}\firefox\managed.json"; Flags: uninsdeletekey
[UninstallDelete]
Type: files; Name: "{app}\guide.html"
Type: files; Name: "{app}\firefox\managed.json"
Type: files; Name: "{app}\firefox\SoundCloud-Presence.user.js"
[Icons]
Name: "{userprograms}\SoundCloud Presence — настройка браузера"; Filename: "{app}\guide.html"
Name: "{userstartup}\SoundCloud Presence"; Filename: "{sys}\wscript.exe"; Parameters: """{app}\start.vbs"""
[Messages]
FinishedLabel=После закрытия установщика откроется инструкция для выбранного браузера.
[InstallDelete]
Type: files; Name: "{userprograms}\SoundCloud Presence — настройка Chrome.lnk"
[Code]
var
  BrowserPage: TInputOptionWizardPage;

procedure InitializeWizard;
begin
  BrowserPage := CreateInputOptionPage(wpWelcome, 'Каким браузером вы пользуетесь?',
    'Выберите браузер, в котором слушаете SoundCloud.',
    'После установки откроются настройки и инструкция для этого браузера.', True, False);
  BrowserPage.Add('Google Chrome');
  BrowserPage.Add('Mozilla Firefox');
  BrowserPage.SelectedValueIndex := 0;
end;

function BrowserName: String;
begin
  if BrowserPage.SelectedValueIndex = 1 then Result := 'firefox' else Result := 'chrome';
end;

procedure OpenGuide;
var
  Browser, Guide, Target: String;
  Code: Integer;
begin
  Browser := BrowserName + '.exe';
  Guide := ExpandConstant('{app}\guide.html');
  if BrowserName = 'firefox' then Target := 'about:debugging#/runtime/this-firefox'
  else Target := 'chrome://extensions/';
  if not ShellExec('open', Browser, '"' + Guide + '" "' + Target + '"', '', SW_SHOWNORMAL, ewNoWait, Code) then
    ShellExec('open', Guide, '', '', SW_SHOWNORMAL, ewNoWait, Code);
end;
procedure CurStepChanged(CurStep: TSetupStep);
var
  ResultCode: Integer;
begin
  if CurStep = ssPostInstall then
    if not Exec(ExpandConstant('{app}\node.exe'), 'configure.cjs ' + BrowserName, ExpandConstant('{app}'), SW_HIDE, ewWaitUntilTerminated, ResultCode) or (ResultCode <> 0) then
      RaiseException('Не удалось настроить локальное соединение.');
  if CurStep = ssDone then
    Exec(ExpandConstant('{sys}\wscript.exe'), ExpandConstant('"{app}\start.vbs"'), '', SW_HIDE, ewNoWait, ResultCode);
  if (CurStep = ssDone) and not WizardSilent then
    OpenGuide;
end;






