/// Cross-platform property sharing.
///
/// The implementation is split by platform so `dart:io` is never referenced
/// in a web build: native platforms get image download + the OS share sheet,
/// while the web uses the Web Share API (via `share_plus`).
library;

export 'share_service_native.dart'
    if (dart.library.js_interop) 'share_service_web.dart';
