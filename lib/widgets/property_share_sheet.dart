import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:share_plus/share_plus.dart';
import 'package:url_launcher/url_launcher.dart';

import '../core/constants.dart';
import '../models/property.dart';
import '../services/property_repository.dart';

/// Opens the secure public-sharing sheet for one property.
Future<void> showPropertyShareSheet(
  BuildContext context, {
  required Property property,
  required PropertyRepository repository,
}) {
  return showModalBottomSheet<void>(
    context: context,
    showDragHandle: true,
    isScrollControlled: true,
    builder: (context) =>
        PropertyShareSheet(property: property, repository: repository),
  );
}

class PropertyShareSheet extends StatefulWidget {
  const PropertyShareSheet({
    super.key,
    required this.property,
    required this.repository,
  });

  final Property property;
  final PropertyRepository repository;

  @override
  State<PropertyShareSheet> createState() => _PropertyShareSheetState();
}

class _PropertyShareSheetState extends State<PropertyShareSheet> {
  late String _token = widget.property.shareEnabled
      ? widget.property.shareToken
      : '';
  late bool _showContact = widget.property.shareShowContact;
  late bool _savedContact = widget.property.shareShowContact;
  bool _busy = false;

  bool get _hasLink => _token.isNotEmpty;

  String get _url => ShareConfig.propertyUrl(_token);

  bool get _contactChanged => _showContact != _savedContact;

  Future<void> _create() async {
    setState(() => _busy = true);
    try {
      final link = await widget.repository.createShareLink(
        widget.property,
        showContact: _showContact,
      );
      if (!mounted) return;
      setState(() {
        _token = link.token;
        _savedContact = link.showContact;
      });
      _showMessage('Public link created');
    } catch (error) {
      if (!mounted) return;
      _showMessage('Could not create the public link: $error');
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  Future<void> _update() async {
    setState(() => _busy = true);
    try {
      await widget.repository.refreshShareLink(
        widget.property,
        token: _token,
        showContact: _showContact,
      );
      if (!mounted) return;
      setState(() => _savedContact = _showContact);
      _showMessage('Public page updated');
    } catch (error) {
      if (!mounted) return;
      _showMessage('Could not update the public page: $error');
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  Future<void> _revoke() async {
    final confirmed = await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Turn off public link?'),
        content: const Text(
          'The URL will stop working immediately. You can create a new link later.',
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.of(context).pop(false),
            child: const Text('Keep link'),
          ),
          FilledButton(
            onPressed: () => Navigator.of(context).pop(true),
            child: const Text('Turn off'),
          ),
        ],
      ),
    );
    if (confirmed != true || !mounted) return;

    setState(() => _busy = true);
    try {
      await widget.repository.revokeShareLink(widget.property, token: _token);
      if (!mounted) return;
      setState(() {
        _token = '';
        _showContact = false;
        _savedContact = false;
      });
      _showMessage('Public link turned off');
    } catch (error) {
      if (!mounted) return;
      _showMessage('Could not turn off the link: $error');
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  Future<void> _copy() async {
    await Clipboard.setData(ClipboardData(text: _url));
    if (!mounted) return;
    _showMessage('Link copied');
  }

  Future<void> _share() async {
    final box = context.findRenderObject() as RenderBox?;
    final origin = box == null
        ? null
        : box.localToGlobal(Offset.zero) & box.size;
    final text = [
      widget.property.name,
      if (widget.property.location.isNotEmpty) widget.property.location,
      widget.property.priceLabel,
      '',
      _url,
    ].join('\n');
    try {
      await SharePlus.instance.share(
        ShareParams(
          text: text,
          subject: widget.property.name,
          sharePositionOrigin: origin,
        ),
      );
    } catch (error) {
      if (!mounted) return;
      _showMessage('Could not open share: $error');
    }
  }

  Future<void> _openPublicPage() async {
    final uri = Uri.tryParse(_url);
    if (uri == null) return;
    if (!await launchUrl(uri, mode: LaunchMode.externalApplication)) {
      if (!mounted) return;
      _showMessage('Could not open the public page');
    }
  }

  void _showMessage(String message) {
    ScaffoldMessenger.of(context)
        .showSnackBar(SnackBar(content: Text(message)));
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final scheme = theme.colorScheme;

    return SafeArea(
      child: SingleChildScrollView(
        padding: EdgeInsets.fromLTRB(
          20,
          0,
          20,
          24 + MediaQuery.viewInsetsOf(context).bottom,
        ),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              'Share property',
              style: theme.textTheme.titleLarge?.copyWith(
                fontWeight: FontWeight.w700,
              ),
            ),
            const SizedBox(height: 2),
            Text(
              widget.property.name,
              style: theme.textTheme.bodyMedium?.copyWith(
                color: scheme.onSurfaceVariant,
              ),
            ),
            const SizedBox(height: 16),
            Container(
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(
                color: scheme.surfaceContainerHighest,
                borderRadius: BorderRadius.circular(12),
              ),
              child: Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Icon(Icons.shield_outlined, size: 18, color: scheme.primary),
                  const SizedBox(width: 8),
                  Expanded(
                    child: Text(
                      'A public link uses a random token. Visitors see only the listing snapshot — never your owner ID, private notes, owner conditions or broker details.',
                      style: theme.textTheme.bodySmall?.copyWith(
                        color: scheme.onSurfaceVariant,
                        height: 1.4,
                      ),
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 16),
            if (!_hasLink) ...[
              Text(
                'This property is private',
                style: theme.textTheme.titleSmall?.copyWith(
                  fontWeight: FontWeight.w700,
                ),
              ),
              const SizedBox(height: 4),
              Text(
                'Creating a link is an explicit choice. The link stays active until you turn it off.',
                style: theme.textTheme.bodySmall?.copyWith(
                  color: scheme.onSurfaceVariant,
                  height: 1.4,
                ),
              ),
            ] else ...[
              Row(
                children: [
                  Icon(Icons.public, size: 18, color: scheme.primary),
                  const SizedBox(width: 6),
                  Text(
                    'Public link active',
                    style: theme.textTheme.labelLarge?.copyWith(
                      color: scheme.primary,
                      fontWeight: FontWeight.w700,
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 10),
              SelectableText(
                _url,
                style: theme.textTheme.bodySmall?.copyWith(
                  color: scheme.onSurface,
                  fontFeatures: const [FontFeature.tabularFigures()],
                ),
              ),
              const SizedBox(height: 10),
              Wrap(
                spacing: 8,
                runSpacing: 8,
                children: [
                  OutlinedButton.icon(
                    onPressed: _busy ? null : _copy,
                    icon: const Icon(Icons.copy_outlined, size: 18),
                    label: const Text('Copy link'),
                  ),
                  FilledButton.icon(
                    onPressed: _busy ? null : _share,
                    icon: const Icon(Icons.share_outlined, size: 18),
                    label: const Text('Share'),
                  ),
                  TextButton.icon(
                    onPressed: _busy ? null : _openPublicPage,
                    icon: const Icon(Icons.open_in_new, size: 18),
                    label: const Text('Preview'),
                  ),
                ],
              ),
            ],
            const SizedBox(height: 12),
            SwitchListTile(
              contentPadding: EdgeInsets.zero,
              value: _showContact,
              onChanged: _busy
                  ? null
                  : (value) => setState(() => _showContact = value),
              title: const Text('Show owner contact on the public page'),
              subtitle: const Text(
                'Off by default. Includes only the owner name and phone recorded on this property. Broker details are never included.',
              ),
            ),
            if (_hasLink && _contactChanged)
              Padding(
                padding: const EdgeInsets.only(top: 4),
                child: FilledButton.tonal(
                  onPressed: _busy ? null : _update,
                  child: _busy
                      ? const SizedBox(
                          height: 18,
                          width: 18,
                          child: CircularProgressIndicator(strokeWidth: 2),
                        )
                      : const Text('Update public page'),
                ),
              ),
            if (!_hasLink)
              Padding(
                padding: const EdgeInsets.only(top: 4),
                child: SizedBox(
                  width: double.infinity,
                  child: FilledButton.icon(
                    onPressed: _busy ? null : _create,
                    icon: _busy
                        ? const SizedBox(
                            height: 18,
                            width: 18,
                            child: CircularProgressIndicator(strokeWidth: 2),
                          )
                        : const Icon(Icons.link),
                    label: Text(
                      _busy ? 'Creating link…' : 'Create public link',
                    ),
                  ),
                ),
              ),
            if (_hasLink) ...[
              const SizedBox(height: 12),
              TextButton(
                onPressed: _busy ? null : _revoke,
                style: TextButton.styleFrom(foregroundColor: scheme.error),
                child: const Text('Turn off public link'),
              ),
            ],
          ],
        ),
      ),
    );
  }
}
