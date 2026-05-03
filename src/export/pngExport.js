export function exportPNG(canvas) {
  var dataURL = canvas.toDataURL('image/png');
  var parts = dataURL.split(',');
  var b64 = atob(parts[1]);
  var arr = new Uint8Array(b64.length);
  for (var i = 0; i < b64.length; i++) {
    arr[i] = b64.charCodeAt(i);
  }
  var blob = new Blob([arr], { type: 'image/png' });
  var url = URL.createObjectURL(blob);
  var a = document.createElement('a');
  a.href = url;
  a.download = '画作.png';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
}
