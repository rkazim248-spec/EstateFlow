/// Web implementation of [ShareService].
///
/// Uses the Web Share API through `share_plus` (v13), which is available in
/// mobile browsers and some desktop browsers. Sharing is text-only: the
/// Web Share API cannot carry remote image URLs, so image sharing on the
/// web relies on the user saving the image (see the dialog's fallbacks).
library;

import 'package:share_plus/share_plus.dart';

import '../models/property.dart';
import 'property_share_content.dart';

/// Thrown when the browser does not support the Web Share API so the
/// caller can fall back to "copy details + open the site" instead of
/// assuming the share happened.
class WebShareUnsupportedException implements Exception {
  const WebShareUnsupportedException();

  @override
  String toString() => 'Web Share API is not supported in this browser.';
}

class ShareService {
  const ShareService._();

  /// Shares through the Web Share API.
  ///
  /// Throws [WebShareUnsupportedException] when `navigator.share` is
  /// unavailable or the data cannot be shared. Returns a [ShareResult]
  /// on success so the caller can distinguish "user picked an app" from
  /// "user dismissed without sharing".
  static Future<ShareResult> shareProperty(
    Property property, {
    String? agentName,
    String? agentPhone,
    String? message,
  }) async {
    final effectiveMessage = message ??
        buildPropertyClientSheet(
          property,
          agentName: agentName,
          agentPhone: agentPhone,
        );

    final result = await SharePlus.instance.share(
      ShareParams(text: effectiveMessage, subject: property.name),
    );

    // The web plugin reports an unavailable result when its fallback
    // rules did not apply; treat that as "unsupported".
    if (result.status == ShareResultStatus.unavailable) {
      throw const WebShareUnsupportedException();
    }
    return result;
  }
}
