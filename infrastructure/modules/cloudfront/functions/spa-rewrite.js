// Serves index.html for application routes such as /labs/linux-triage.
// Paths whose last segment has a dot are files. They pass through unchanged, so
// a missing file returns a real 404 instead of the HTML page.
function handler(event) {
  var request = event.request;
  var lastSegment = request.uri.substring(request.uri.lastIndexOf('/') + 1);

  if (lastSegment.indexOf('.') === -1) {
    request.uri = '/index.html';
  }

  return request;
}
