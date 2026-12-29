// Keeps the compressed face photo data URL in memory across Quiz -> Results
// navigation so large base64 strings never bloat or break WebView history.state.
let pendingPhoto = null;

export function setPendingFacePhoto(dataUrl) {
  pendingPhoto = dataUrl || null;
}

export function getPendingFacePhoto() {
  return pendingPhoto;
}

export function clearPendingFacePhoto() {
  pendingPhoto = null;
}
