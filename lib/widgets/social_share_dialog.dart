import 'dart:async';

import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:share_plus/share_plus.dart' show ShareResultStatus;
import 'package:url_launcher/url_launcher.dart';

import '../core/constants.dart';
import '../models/client.dart';
import '../models/property.dart';
import '../services/property_share_content.dart';
import '../services/share_service.dart';

// ─── Platform definitions ────────────────────────────────────────────────────
class _Platform {
  const _Platform({
    required this.id,
    required this.name,
    required this.icon,
    required this.color,
    required this.label,
  });

  final String id;
  final String name;
  final IconData icon;
  final Color color;
  final String label;
}

const List<_Platform> _platforms = [
  _Platform(id: 'whatsapp', name: 'WhatsApp', icon: Icons.chat_bubble_rounded, color: Color(0xFF25D366), label: 'Send message'),
  _Platform(id: 'facebook', name: 'Facebook', icon: Icons.facebook, color: Color(0xFF1877F2), label: 'Share post'),
  _Platform(id: 'instagram', name: 'Instagram', icon: Icons.photo_camera_rounded, color: Color(0xFFE1306C), label: 'Share to feed'),
  _Platform(id: 'messenger', name: 'Messenger', icon: Icons.message_rounded, color: Color(0xFF0084FF), label: 'Send message'),
  _Platform(id: 'telegram', name: 'Telegram', icon: Icons.send_rounded, color: Color(0xFF0088CC), label: 'Send message'),
  _Platform(id: 'email', name: 'Email', icon: Icons.email_rounded, color: Color(0xFFEA4335), label: 'Compose email'),
  _Platform(id: 'sms', name: 'SMS', icon: Icons.sms_rounded, color: Color(0xFFFF6B00), label: 'Send text'),
  _Platform(id: 'copy', name: 'Copy Details', icon: Icons.copy_rounded, color: Color(0xFF5F6368), label: 'Copy to clipboard'),
];

// ─── Public entry points ─────────────────────────────────────────────────────

/// Opens the modern social share dialog for a property.
Future<void> showSocialShareSheet(
  BuildContext context, {
  required Property property,
  String? agentName,
  String? agentPhone,
}) {
  return showDialog<void>(
    context: context,
    barrierColor: Colors.black54,
    builder: (_) => SocialShareDialog(
      property: property,
      agentName: agentName,
      agentPhone: agentPhone,
    ),
  );
}

/// Opens the modern social share dialog for a client.
Future<void> showClientSocialShare(
  BuildContext context, {
  required Client client,
}) {
  return showDialog<void>(
    context: context,
    barrierColor: Colors.black54,
    builder: (_) => _ClientShareDialog(client: client),
  );
}

// ─── Shared message builder ─────────────────────────────────────────────────

/// Full client-focused property sheet. Delegates to the shared content module
/// so the dialog preview and every platform render identical text.
String _propertyMessage(Property p, {String? agentName, String? agentPhone}) {
  return buildPropertyClientSheet(p, agentName: agentName, agentPhone: agentPhone);
}

/// Concise SMS variant (no emojis, no separators).
String _propertySmsMessage(Property p, {String? agentName, String? agentPhone}) {
  return buildPropertySmsSheet(p, agentName: agentName, agentPhone: agentPhone);
}

String _clientMessage(Client c) {
  return [
    '👤 *CLIENT LEAD INQUIRY*',
    '',
    if (c.name.isNotEmpty) '👤 *Name:* ${c.name}',
    if (c.phone.isNotEmpty) '📞 *Phone:* ${c.phone}',
    if (c.purpose.isNotEmpty) '🎯 *Purpose:* ${c.purpose}',
    if (c.type.isNotEmpty) '🏠 *Type:* ${c.type}',
    if (c.resolvedBedrooms.isNotEmpty) '🛏 *Bedrooms:* ${c.resolvedBedrooms}',
    '💰 *Budget:* ${c.budgetLabel}',
    '📍 *Location:* ${c.location.isNotEmpty ? c.location : 'Not specified'}',
    if (c.requirements.isNotEmpty) ...['', '📝 *Requirements:*', c.requirements],
    '',
    '------------------------------',
    'Generated via EstateFlow 🚀',
  ].join('\n');
}

// ─── Platform action dispatcher ──────────────────────────────────────────────

/// Opens a URL, returning whether it actually launched. Catches popup-blocker
/// and "application not installed" failures so callers never report a false
/// success.
Future<bool> _open(Uri uri) async {
  try {
    if (!await canLaunchUrl(uri)) {
      return false;
    }
    return await launchUrl(uri, mode: LaunchMode.externalApplication);
  } catch (_) {
    return false;
  }
}

/// The social platforms that benefit from the OS share sheet (text + image)
/// on native, and from their official web share URLs on the web.
///
/// Every one of these has a *preferred native* action (the operating-system
/// share sheet, which lets the user pick WhatsApp / Facebook / Messenger /
/// Telegram / Instagram and attach the property image) plus a *web* URL
/// fallback for browsers.
Future<void> _launchPlatform(
  BuildContext context,
  String platformId,
  String message,
  String subject, {
  String? smsMessage,
  Property? property,
  String? agentName,
  String? agentPhone,
}) async {
  // Capture the messenger before any async gap.
  final messenger = ScaffoldMessenger.maybeOf(context);

  void info(String text) => messenger?.showSnackBar(
        SnackBar(content: Text(text), behavior: SnackBarBehavior.floating),
      );

  Future<void> copyAndNote(String platform) async {
    await Clipboard.setData(ClipboardData(text: message));
    info('Could not open $platform. Details copied — open it manually and paste.');
  }

  // SMS uses its own concise variant.
  final effectiveMessage =
      platformId == 'sms' ? (smsMessage ?? message) : message;

  /// Native OS share sheet (text + image). Returns true when the sheet was
  /// actually presented.
  Future<bool> shareNative() async {
    if (property == null) return false;
    try {
      final result = await ShareService.shareProperty(
        property,
        agentName: agentName,
        agentPhone: agentPhone,
        message: effectiveMessage,
      );
      // Only report success when the user actually chose an app.
      return result.status == ShareResultStatus.success;
    } catch (_) {
      return false;
    }
  }

  switch (platformId) {
    case 'whatsapp':
      if (!kIsWeb) {
        // Native: OS share sheet lets the user pick WhatsApp (with image).
        if (await shareNative()) {
          info('Share sheet opened — choose WhatsApp and select a recipient.');
          return;
        }
      }
      // Web / native fallback: native scheme, then universal wa.me composer.
      final native = Uri.parse(
        'whatsapp://send?text=${Uri.encodeComponent(effectiveMessage)}',
      );
      final web = Uri.parse(
        'https://wa.me/?text=${Uri.encodeComponent(effectiveMessage)}',
      );
      var launched = await _open(native);
      if (!launched) launched = await _open(web);
      if (launched) {
        unawaited(Clipboard.setData(ClipboardData(text: effectiveMessage)));
        info('WhatsApp opened — select a recipient to send. '
            'The message is also on your clipboard.');
      } else {
        await copyAndNote('WhatsApp');
      }

    case 'facebook':
      // Facebook's official web sharer requires a URL (it does not accept
      // prefilled post text). On native we prefer the OS share sheet, which
      // hands Facebook the property image + details; on web we hand the
      // sharer the best real URL we have.
      if (!kIsWeb) {
        if (await shareNative()) {
          info('Share sheet opened — choose Facebook to post.');
          return;
        }
      }
      String shareable;
      if (property != null &&
          property.shareEnabled &&
          property.shareToken.isNotEmpty) {
        shareable = ShareConfig.propertyUrl(property.shareToken);
      } else {
        shareable =
            (property?.imageUrl.isNotEmpty ?? false) ? property!.imageUrl : subject;
      }
      final uri = Uri.parse(
        'https://www.facebook.com/sharer/sharer.php?u='
        '${Uri.encodeComponent(shareable)}',
      );
      if (await _open(uri)) {
        info('Facebook opened — add a note and post. '
            'The property details are on your clipboard for pasting.');
      } else {
        await copyAndNote('Facebook');
      }

    case 'instagram':
      // Instagram has no programmatic feed-composer URL. On native, the OS
      // share sheet (with the property image) is the only supported way to
      // hand the content to Instagram; on web we fall back to copying the
      // details and opening the site so the user can save the image.
      if (!kIsWeb) {
        if (await shareNative()) {
          info('Share sheet opened — choose Instagram to post.');
          return;
        }
      }
      unawaited(Clipboard.setData(ClipboardData(text: effectiveMessage)));
      if (await _open(Uri.parse('https://www.instagram.com/'))) {
        info('Details copied. Instagram is open — save the image and paste.');
      } else {
        await copyAndNote('Instagram');
      }

    case 'messenger':
      // Messenger: prefer the OS share sheet on native (handles text + image
      // and the actual Messenger app); on web open the official composer.
      if (!kIsWeb) {
        if (await shareNative()) {
          info('Share sheet opened — choose Messenger and a contact.');
          return;
        }
      }
      final uri = Uri.parse(
        'https://www.messenger.com/t?text=${Uri.encodeComponent(effectiveMessage)}',
      );
      if (await _open(uri)) {
        info('Messenger opened — select a contact to send.');
      } else {
        await copyAndNote('Messenger');
      }

    case 'telegram':
      // Telegram: official web share URL (works on desktop/mobile web).
      // On native the OS share sheet reaches the Telegram app with the
      // property image attached.
      if (!kIsWeb) {
        if (await shareNative()) {
          info('Share sheet opened — choose Telegram and a chat.');
          return;
        }
      }
      final uri = Uri.parse(
        'https://t.me/share/url?text=${Uri.encodeComponent(effectiveMessage)}',
      );
      if (await _open(uri)) {
        info('Telegram opened — select a chat to send.');
      } else {
        await copyAndNote('Telegram');
      }

    case 'email':
      // Native: the OS share sheet's Mail option attaches the image and
      // prefills subject + body. Fallback / web: mailto: with body only
      // (mailto: cannot carry image attachments — the image is available
      // via the share sheet or by opening the URL directly).
      if (!kIsWeb) {
        if (await shareNative()) {
          info('Share sheet opened — choose Mail to send with the image attached.');
          return;
        }
      }
      final uri = Uri.parse(
        'mailto:?subject=${Uri.encodeComponent(subject)}'
        '&body=${Uri.encodeComponent(effectiveMessage)}',
      );
      if (await _open(uri)) {
        info('Email draft opened — review and send.');
      } else {
        await copyAndNote('Email');
      }

    case 'sms':
      // SMS: native scheme on mobile; web has no SMS handler, so we copy
      // the concise variant and explain.
      final uri = Uri.parse('sms:?body=${Uri.encodeComponent(effectiveMessage)}');
      if (await _open(uri)) {
        info('Messaging app opened with the details prefilled.');
      } else {
        await copyAndNote('SMS');
      }

    case 'copy':
      try {
        await Clipboard.setData(ClipboardData(text: effectiveMessage));
        info('Property details copied to clipboard.');
      } catch (_) {
        info('Clipboard is unavailable in this environment.');
      }
  }
}

// ─── Social share dialog widget ─────────────────────────────────────────────

class SocialShareDialog extends StatelessWidget {
  const SocialShareDialog({
    super.key,
    required this.property,
    this.agentName,
    this.agentPhone,
  });

  final Property property;
  final String? agentName;
  final String? agentPhone;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final scheme = theme.colorScheme;
    final msg = _propertyMessage(
      property,
      agentName: agentName,
      agentPhone: agentPhone,
    );

    return Center(
      child: Material(
        color: scheme.surface,
        borderRadius: BorderRadius.circular(20),
        elevation: 24,
        shadowColor: Colors.black26,
        child: ConstrainedBox(
          constraints: BoxConstraints(
            maxWidth: 420,
            maxHeight: MediaQuery.sizeOf(context).height * 0.88,
          ),
          child: SingleChildScrollView(
            child: Padding(
              padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 20),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                // ── Close button ──
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    const Text(
                      'Share Property',
                      style: TextStyle(fontSize: 18, fontWeight: FontWeight.w800),
                    ),
                    GestureDetector(
                      onTap: () => Navigator.of(context).pop(),
                      child: Container(
                        width: 32,
                        height: 32,
                        decoration: BoxDecoration(
                          color: scheme.surfaceContainerHighest,
                          shape: BoxShape.circle,
                        ),
                        child: Icon(Icons.close_rounded, size: 18, color: scheme.onSurfaceVariant),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 12),

                // ── Property header ──
                _PropertyHeader(property: property),
                const SizedBox(height: 14),

                // ── Message preview ──
                _MessagePreview(message: msg, hasImage: property.imageUrl.isNotEmpty),
                const SizedBox(height: 16),

                // ── Platform grid ──
                GridView.count(
                  shrinkWrap: true,
                  crossAxisCount: 2,
                  childAspectRatio: 3.2,
                  mainAxisSpacing: 8,
                  crossAxisSpacing: 8,
                  children: _platforms.map((p) => _PlatformTile(
                    platform: p,
                    onTap: () => _launchPlatform(
                      context,
                      p.id,
                      msg,
                      'Property Details – ${property.name}',
                      smsMessage: _propertySmsMessage(
                        property,
                        agentName: agentName,
                        agentPhone: agentPhone,
                      ),
                      property: property,
                      agentName: agentName,
                      agentPhone: agentPhone,
                    ),
                  )).toList(),
                ),
              ],
            ),
          ),
        ),
      ),
        ),
    );
  }
}

// ─── Sub widgets ──────────────────────────────────────────────────────────────

class _PropertyHeader extends StatelessWidget {
  const _PropertyHeader({required this.property});
  final Property property;

  @override
  Widget build(BuildContext context) {
    final scheme = Theme.of(context).colorScheme;
    return Container(
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: scheme.surfaceContainerHighest.withValues(alpha: .4),
        borderRadius: BorderRadius.circular(14),
      ),
      child: Row(
        children: [
          // Thumbnail
          ClipRRect(
            borderRadius: BorderRadius.circular(10),
            child: SizedBox(
              width: 52,
              height: 52,
              child: property.imageUrl.isNotEmpty
                  ? Image.network(
                      property.imageUrl,
                      fit: BoxFit.cover,
                      errorBuilder: (_, _, _) => Icon(
                        Icons.home_work_rounded,
                        size: 28,
                        color: scheme.onSurfaceVariant,
                      ),
                    )
                  : Icon(Icons.home_work_rounded, size: 28, color: scheme.onSurfaceVariant),
            ),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  property.name,
                  style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 14),
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                ),
                const SizedBox(height: 2),
                Text(
                  '${property.purpose} · ${property.type}',
                  style: TextStyle(fontSize: 12, color: scheme.onSurfaceVariant),
                ),
                const SizedBox(height: 2),
                Text(
                  property.priceLabel,
                  style: TextStyle(fontSize: 13, color: scheme.primary, fontWeight: FontWeight.w700),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class _MessagePreview extends StatelessWidget {
  const _MessagePreview({required this.message, this.hasImage = false});

  final String message;
  final bool hasImage;

  @override
  Widget build(BuildContext context) {
    final scheme = Theme.of(context).colorScheme;
    return Container(
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: scheme.surfaceContainerHighest.withValues(alpha: .3),
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: scheme.outlineVariant),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              const Text(
                'Preview',
                style: TextStyle(fontSize: 11, fontWeight: FontWeight.w700, color: Colors.grey),
              ),
              if (hasImage) ...[
                const SizedBox(width: 8),
                Icon(Icons.image_rounded, size: 14, color: scheme.onSurfaceVariant),
                const SizedBox(width: 4),
                Text(
                  'image attached on native platforms',
                  style: TextStyle(fontSize: 10, color: scheme.onSurfaceVariant),
                ),
              ],
            ],
          ),
          const SizedBox(height: 6),
          ConstrainedBox(
            constraints: const BoxConstraints(maxHeight: 110),
            child: SingleChildScrollView(
              child: Text(
                message,
                style: TextStyle(
                  fontSize: 13,
                  height: 1.5,
                  color: scheme.onSurface,
                  fontFamily: 'monospace',
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class _PlatformTile extends StatelessWidget {
  const _PlatformTile({required this.platform, required this.onTap});
  final _Platform platform;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final color = platform.color;
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(14),
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 150),
        padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
        decoration: BoxDecoration(
          color: color.withValues(alpha: .08),
          borderRadius: BorderRadius.circular(14),
          border: Border.all(color: color.withValues(alpha: .35)),
        ),
        child: Row(
          children: [
            Container(
              padding: const EdgeInsets.all(8),
              decoration: BoxDecoration(
                color: color.withValues(alpha: .15),
                shape: BoxShape.circle,
              ),
              child: Icon(platform.icon, size: 20, color: color),
            ),
            const SizedBox(width: 10),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  Text(
                    platform.name,
                    style: TextStyle(
                      color: color,
                      fontWeight: FontWeight.w800,
                      fontSize: 13,
                    ),
                    overflow: TextOverflow.ellipsis,
                  ),
                  Text(
                    platform.label,
                    style: const TextStyle(color: Colors.grey, fontSize: 10),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}

// ─── Client share dialog ──────────────────────────────────────────────────────

class _ClientShareDialog extends StatelessWidget {
  const _ClientShareDialog({required this.client});
  final Client client;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final scheme = theme.colorScheme;
    final msg = _clientMessage(client);

    // Client-specific platforms: no SMS needed, no property-specific fields.
    const clientPlatforms = [
      _Platform(id: 'whatsapp', name: 'WhatsApp', icon: Icons.chat_bubble_rounded, color: Color(0xFF25D366), label: 'Send message'),
      _Platform(id: 'facebook', name: 'Facebook', icon: Icons.facebook, color: Color(0xFF1877F2), label: 'Share post'),
      _Platform(id: 'messenger', name: 'Messenger', icon: Icons.message_rounded, color: Color(0xFF0084FF), label: 'Send message'),
      _Platform(id: 'telegram', name: 'Telegram', icon: Icons.send_rounded, color: Color(0xFF0088CC), label: 'Send message'),
      _Platform(id: 'email', name: 'Email', icon: Icons.email_rounded, color: Color(0xFFEA4335), label: 'Compose email'),
      _Platform(id: 'copy', name: 'Copy Details', icon: Icons.copy_rounded, color: Color(0xFF5F6368), label: 'Copy to clipboard'),
    ];

    return Center(
      child: Material(
        color: scheme.surface,
        borderRadius: BorderRadius.circular(20),
        elevation: 24,
        shadowColor: Colors.black26,
        child: ConstrainedBox(
          constraints: BoxConstraints(
            maxWidth: 420,
            maxHeight: MediaQuery.sizeOf(context).height * 0.85,
          ),
          child: SingleChildScrollView(
            child: Padding(
              padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 20),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    const Text(
                      'Share Client',
                      style: TextStyle(fontSize: 18, fontWeight: FontWeight.w800),
                    ),
                    GestureDetector(
                      onTap: () => Navigator.of(context).pop(),
                      child: Container(
                        width: 32,
                        height: 32,
                        decoration: BoxDecoration(
                          color: scheme.surfaceContainerHighest,
                          shape: BoxShape.circle,
                        ),
                        child: Icon(Icons.close_rounded, size: 18, color: scheme.onSurfaceVariant),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 12),

                // Client header
                Container(
                  padding: const EdgeInsets.all(12),
                  decoration: BoxDecoration(
                    color: scheme.surfaceContainerHighest.withValues(alpha: .4),
                    borderRadius: BorderRadius.circular(14),
                  ),
                  child: Row(
                    children: [
                      Container(
                        padding: const EdgeInsets.all(10),
                        decoration: BoxDecoration(
                          color: scheme.primaryContainer,
                          shape: BoxShape.circle,
                        ),
                        child: Icon(Icons.person_rounded, color: scheme.onPrimaryContainer),
                      ),
                      const SizedBox(width: 12),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(client.name, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 14)),
                            const SizedBox(height: 2),
                            Text(
                              client.budgetLabel,
                              style: TextStyle(fontSize: 13, color: scheme.primary, fontWeight: FontWeight.w700),
                            ),
                            if (client.location.isNotEmpty)
                              Text(
                                '📍 ${client.location}',
                                style: TextStyle(fontSize: 12, color: scheme.onSurfaceVariant),
                              ),
                          ],
                        ),
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 14),

                _MessagePreview(message: msg),
                const SizedBox(height: 16),

                GridView.count(
                  shrinkWrap: true,
                  crossAxisCount: 2,
                  childAspectRatio: 3.2,
                  mainAxisSpacing: 8,
                  crossAxisSpacing: 8,
                  children: clientPlatforms.map((p) => _PlatformTile(
                    platform: p,
                    onTap: () => _launchPlatform(
                      context,
                      p.id,
                      msg,
                      'Client: ${client.name}',
                    ),
                  )).toList(),
                ),
              ],
            ),
          ),
        ),
      ),
        ),
    );
  }
}
