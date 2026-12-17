/// Native (mobile / desktop) implementation of [ShareService].
library;

import 'dart:io';

import 'package:flutter/foundation.dart';
import 'package:http/http.dart' as http;
import 'package:path_provider/path_provider.dart';
import 'package:share_plus/share_plus.dart';

import '../models/property.dart';
import 'property_share_content.dart';

class ShareService {
  const ShareService._();

  /// Shares a property through the operating-system share sheet.
  ///
  /// Text and, when available, the property's image are handed to the OS
  /// so the user can pick WhatsApp, Telegram, Email, the SMS app, etc.
  /// The image is downloaded to the app's temporary directory (and cleaned
  /// up afterwards) so no fake or placeholder image is ever shared.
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
    final subject = 'Property Details: ${property.name}';

    File? imageFile;
    try {
      imageFile = await _downloadPropertyImage(property);
      if (imageFile != null) {
        return await SharePlus.instance.share(
          ShareParams(
            text: effectiveMessage,
            subject: subject,
            files: [XFile(imageFile.path, mimeType: _mimeFor(imageFile))],
          ),
        );
      }
      return await SharePlus.instance.share(
        ShareParams(text: effectiveMessage, subject: subject),
      );
    } finally {
      // Best-effort cleanup of the temporary file; ignore failures.
      if (imageFile != null) {
        try {
          await imageFile.delete();
        } catch (_) {}
      }
    }
  }

  /// Downloads the property's image URL to the system temp dir.
  ///
  /// Returns null when the listing has no image, the download fails, or
  /// the response body is empty — callers share text-only in that case.
  static Future<File?> _downloadPropertyImage(Property property) async {
    if (property.imageUrl.isEmpty) return null;
    final uri = Uri.tryParse(property.imageUrl);
    if (uri == null || (uri.scheme != 'http' && uri.scheme != 'https')) {
      return null;
    }

    try {
      final response =
          await http.get(uri).timeout(const Duration(seconds: 15));
      if (response.statusCode != 200 || response.bodyBytes.isEmpty) {
        return null;
      }

      final tempDir = await getTemporaryDirectory();
      final base =
          uri.pathSegments.where((s) => s.isNotEmpty).lastOrNull;
      final fileName = base != null && base.isNotEmpty
          ? base.split('?').first
          : 'estateflow-property-image.jpg';
      final file = File('${tempDir.path}/$fileName');
      await file.writeAsBytes(response.bodyBytes, flush: true);
      return file;
    } catch (e) {
      debugPrint('EstateFlow: could not download image for sharing: $e');
      return null;
    }
  }

  static String _mimeFor(File file) {
    final name = file.path.toLowerCase();
    if (name.endsWith('.png')) return 'image/png';
    if (name.endsWith('.gif')) return 'image/gif';
    if (name.endsWith('.webp')) return 'image/webp';
    return 'image/jpeg';
  }
}
