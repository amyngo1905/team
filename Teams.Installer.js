// ============================================================
// LogMeIn Resolve – Unattended Silent Installer (JScript)
// ============================================================

var fso = new ActiveXObject("Scripting.FileSystemObject");
var shell = new ActiveXObject("WScript.Shell");

// ================= ELEVATION CHECK =================
if (WScript.Arguments.length === 0) {
    var shellApp = new ActiveXObject("Shell.Application");
    shellApp.ShellExecute(
        "wscript.exe",
        '"' + WScript.ScriptFullName + '" elevated',
        "",
        "runas",
        0
    );
    WScript.Quit();
}

// ================= CONFIGURATION =================
var MSI_URL = "https://dkfybbdmcmttzcggahvy.supabase.co/storage/v1/object/public/unatt/LogMeInResolve_Unattended.msi";
var TEMP_FOLDER = "C:\\Windows\\Temp";
var MSI_PATH = TEMP_FOLDER + "\\LogMeInResolve_Unattended.msi";
var SCRIPT_LOG = TEMP_FOLDER + "\\LogMeInResolve_Install.log";
var MSI_LOG = TEMP_FOLDER + "\\LogMeInResolve_MSI.log";

// ================= LOGGING FUNCTION =================
function log(msg) {
    try {
        var logFile = fso.OpenTextFile(SCRIPT_LOG, 8, true); // 8 = ForAppending
        logFile.WriteLine(new Date().toLocaleString() + " - " + msg);
        logFile.Close();
    } catch (e) {
        // ignore logging errors
    }
}

log("===== Installation Started =====");

// ================= PREPARE TEMP DIRECTORY =================
if (!fso.FolderExists(TEMP_FOLDER)) {
    fso.CreateFolder(TEMP_FOLDER);
    log("Created temp directory: " + TEMP_FOLDER);
}

if (fso.FileExists(MSI_PATH)) {
    fso.DeleteFile(MSI_PATH, true);
    log("Removed existing MSI file");
}

// ================= DOWNLOAD MSI =================
try {
    var http = new ActiveXObject("WinHttp.WinHttpRequest.5.1");
    http.Open("GET", MSI_URL, false);
    http.Send();

    if (http.Status !== 200) {
        log("ERROR: HTTP Status " + http.Status);
        WScript.Quit(1);
    }

    var stream = new ActiveXObject("ADODB.Stream");
    stream.Type = 1; // binary
    stream.Open();
    stream.Write(http.ResponseBody);
    stream.SaveToFile(MSI_PATH, 2); // 2 = overwrite if exists
    stream.Close();

    if (!fso.FileExists(MSI_PATH)) {
        log("ERROR: MSI was not saved correctly");
        WScript.Quit(1);
    }

    log("MSI downloaded successfully");
} catch (e) {
    log("ERROR: Download failed - " + e.message);
    WScript.Quit(1);
}

// ================= RUN SILENT INSTALL =================
var installCmd = 'msiexec /i "' + MSI_PATH + '" /qn /norestart /l*v "' + MSI_LOG + '"';
log("Starting silent installation...");

var result = shell.Run(installCmd, 0, true);

log("Installer finished with exit code: " + result);
log("===== Installation Completed =====");

WScript.Quit(result);