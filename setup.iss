[Setup]
AppName=SoundCloud Presence
AppVersion=1.3.0
DefaultDirName={localappdata}\Programs\SoundCloudPresence
PrivilegesRequired=lowest
ArchitecturesAllowed=x64compatible
OutputDir=..\..\outputs
OutputBaseFilename=SoundCloud-Presence-Setup-1.3.0-x64
Compression=zip
UninstallDisplayName=SoundCloud Presence
DisableProgramGroupPage=yes
[Files]
Source: "..\runtime\node.exe"; DestDir: "{app}"; Flags: ignoreversion
Source: "..\runtime\LICENSE.txt"; DestDir: "{app}"; Flags: ignoreversion
Source: "bridge\*.cjs"; DestDir: "{app}\bridge"; Flags: ignoreversion
Source: "bridge\config.json"; DestDir: "{app}\bridge"; Flags: onlyifdoesntexist
Source: "extension\*"; DestDir: "{app}\extension"; Flags: ignoreversion
Source: "start.vbs"; DestDir: "{app}"; Flags: ignoreversion
Source: "configure.cjs"; DestDir: "{app}"; Flags: ignoreversion
Source: "guide.html"; DestDir: "{app}"; Flags: ignoreversion
Source: "firefox\template.js"; DestDir: "{app}\firefox"; Flags: ignoreversion
[Registry]
Root: HKCU; Subkey: "Software\Mozilla\ManagedStorage\soundcloud-presence@kairoeng"; ValueType: string; ValueName: ""; ValueData: "{app}\firefox\managed.json"; Flags: uninsdeletekey
[UninstallDelete]
Type: files; Name: "{app}\firefox\managed.json"
Type: files; Name: "{app}\firefox\SoundCloud-Presence.user.js"
[Icons]
Name: "{userprograms}\SoundCloud Presence — настройка Chrome"; Filename: "{app}\guide.html"
Name: "{userstartup}\SoundCloud Presence"; Filename: "{sys}\wscript.exe"; Parameters: """{app}\start.vbs"""
[Messages]
FinishedLabel=После закрытия установщика откроется инструкция для Chrome и Firefox.
[Code]
procedure CurStepChanged(CurStep: TSetupStep);
var
  ResultCode: Integer;
begin
  if CurStep = ssPostInstall then
    if not Exec(ExpandConstant('{app}\node.exe'), 'configure.cjs', ExpandConstant('{app}'), SW_HIDE, ewWaitUntilTerminated, ResultCode) or (ResultCode <> 0) then
      RaiseException('Не удалось настроить локальное соединение.');
  if CurStep = ssDone then
    Exec(ExpandConstant('{sys}\wscript.exe'), ExpandConstant('"{app}\start.vbs"'), '', SW_HIDE, ewNoWait, ResultCode);
  if (CurStep = ssDone) and not WizardSilent then
    ShellExec('open', ExpandConstant('{app}\guide.html'), '', '', SW_SHOWNORMAL, ewNoWait, ResultCode);
end;



