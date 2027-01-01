function handler(event) {
  var request = event.request;
  var response = event.response;
  var uri = request.uri.toLowerCase();
  var isGiovanna =
    uri === "/giovanna" ||
    uri === "/giovanna/" ||
    uri === "/giovanna.html" ||
    uri.startsWith("/giovanna/");
  var shortCache =
    parseInt(response.statusCode, 10) >= 400 ||
    uri.endsWith("/") ||
    uri.endsWith(".html") ||
    uri.endsWith(".xml") ||
    uri.endsWith(".txt") ||
    uri.endsWith(".webmanifest");

  if (uri === "/giovanna/data.json") {
    response.headers["cache-control"] = {
      value: "no-store, max-age=0",
    };
  } else {
    response.headers["cache-control"] = {
      value: shortCache
        ? "public, max-age=300, must-revalidate"
        : "public, max-age=604800",
    };
  }

  if (isGiovanna) {
    response.headers["x-robots-tag"] = {
      value: "noindex, nofollow",
    };
  }

  response.headers["strict-transport-security"] = {
    value: "max-age=31536000",
  };
  response.headers["x-content-type-options"] = {
    value: "nosniff",
  };
  response.headers["x-frame-options"] = {
    value: "SAMEORIGIN",
  };
  response.headers["referrer-policy"] = {
    value: "strict-origin-when-cross-origin",
  };
  response.headers["permissions-policy"] = {
    value: "camera=(), microphone=(), geolocation=()",
  };

  if (uri.endsWith(".webp")) {
    response.headers["content-type"] = {
      value: "image/webp",
    };
  } else if (uri.endsWith(".webmanifest")) {
    response.headers["content-type"] = {
      value: "application/manifest+json",
    };
  }

  return response;
}
