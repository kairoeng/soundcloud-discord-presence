Set shell = CreateObject("WScript.Shell")
Set fs = CreateObject("Scripting.FileSystemObject")
root = fs.GetParentFolderName(WScript.ScriptFullName)
shell.CurrentDirectory = root
command = Chr(34) & root & "\node.exe" & Chr(34) & " bridge\server.cjs"
For attempt = 1 To 31
  On Error Resume Next
  Err.Clear
  shell.Run command, 0, False
  launchError = Err.Number
  detail = Err.Description
  On Error GoTo 0
  If launchError = 0 Then WScript.Quit 0
  If launchError <> &H80070020 Then Exit For
  If attempt < 31 Then WScript.Sleep 1000
Next
WScript.Echo "SoundCloud Presence: " & detail & " (0x" & Hex(launchError) & ")"
WScript.Quit 1
