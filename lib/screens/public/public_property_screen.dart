import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:url_launcher/url_launcher.dart';

import '../../services/property_sharing.dart';
import '../../services/public_property_service.dart';
import '../../widgets/estateflow_logo.dart';
import '../../widgets/status_chip.dart';

/// Public page opened by a share link, for example `/property/<token>`.
///
/// It needs no account. It reads the single snapshot document for the token
/// and shows only the fields the owner chose to share.
class PublicPropertyPage extends StatefulWidget {
  const PublicPropertyPage({
    super.key,
    required this.token,
    this.service,
  });

  final String token;

  /// Overridable so the page can be rendered without a live connection.
  final PublicPropertyService? service;

  @override
  State<PublicPropertyPage> createState() => _PublicPropertyPageState();
}

class _PublicPropertyPageState extends State<PublicPropertyPage> {
  late final PublicPropertyService _service =
      widget.service ?? PublicPropertyService();

  late Future<PublicProperty?> _future = _service.fetch(widget.token);

  @override
  void didUpdateWidget(covariant PublicPropertyPage oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (oldWidget.token != widget.token) {
      _future = _service.fetch(widget.token);
    }
  }

  void _retry() {
    setState(() => _future = _service.fetch(widget.token));
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        titleSpacing: 16,
        title: const Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            EstateFlowSymbol(size: 26),
            SizedBox(width: 10),
            Text('EstateFlow'),
          ],
        ),
      ),
      body: FutureBuilder<PublicProperty?>(
        future: _future,
        builder: (context, snapshot) {
          if (snapshot.connectionState == ConnectionState.waiting) {
            return const Center(child: CircularProgressIndicator());
          }
          final listing = snapshot.data;
          if (snapshot.hasError || listing == null) {
            return _Unavailable(
              details: snapshot.hasError ? '${snapshot.error}' : null,
              onRetry: _retry,
            );
          }
          return _ListingView(listing: listing);
        },
      ),
    );
  }
}

class _ListingView extends StatelessWidget {
  const _ListingView({required this.listing});

  final PublicProperty listing;

  Future<void> _call() async {
    final phone = listing.contactPhone.replaceAll(RegExp(r'[^0-9+]'), '');
    if (phone.isEmpty) return;
    await launchUrl(Uri.parse('tel:$phone'));
  }

  Future<void> _whatsapp() async {
    final property = listing.property;
    final text = [
      property.name,
      if (property.location.isNotEmpty) property.location,
      property.priceLabel,
    ].join('\n');
    final uri = whatsappUri(listing.contactPhone, text);
    if (uri == null) return;
    await launchUrl(uri, mode: LaunchMode.externalApplication);
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final scheme = theme.colorScheme;
    final property = listing.property;

    return Center(
      child: ConstrainedBox(
        constraints: const BoxConstraints(maxWidth: 760),
        child: ListView(
          padding: const EdgeInsets.fromLTRB(20, 16, 20, 32),
          children: [
            if (property.imageUrl.isNotEmpty)
              ClipRRect(
                borderRadius: BorderRadius.circular(16),
                child: AspectRatio(
                  aspectRatio: 16 / 9,
                  child: Image.network(
                    property.imageUrl,
                    fit: BoxFit.cover,
                    errorBuilder: (context, error, stack) =>
                        const SizedBox.shrink(),
                  ),
                ),
              ),
            if (property.imageUrl.isNotEmpty) const SizedBox(height: 16),
            Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Expanded(
                  child: Text(
                    property.name,
                    style: theme.textTheme.headlineSmall?.copyWith(
                      fontWeight: FontWeight.w700,
                    ),
                  ),
                ),
                const SizedBox(width: 12),
                StatusChip(status: property.status),
              ],
            ),
            const SizedBox(height: 6),
            Text(
              property.priceLabel,
              style: theme.textTheme.titleLarge?.copyWith(
                color: scheme.primary,
                fontWeight: FontWeight.w700,
              ),
            ),
            const SizedBox(height: 14),
            Wrap(
              spacing: 8,
              runSpacing: 8,
              children: [
                _Tag(label: property.purpose),
                _Tag(label: property.type),
                if (property.resolvedBedrooms.isNotEmpty)
                  _Tag(label: property.resolvedBedrooms),
                if (property.area > 0) _Tag(label: property.areaLabel),
                if (property.bathrooms.isNotEmpty)
                  _Tag(label: '${property.bathrooms} Bath'),
              ],
            ),
            if (property.location.isNotEmpty) ...[
              const SizedBox(height: 14),
              Row(
                children: [
                  Icon(Icons.place_outlined, size: 18, color: scheme.primary),
                  const SizedBox(width: 6),
                  Expanded(
                    child: Text(
                      property.location,
                      style: theme.textTheme.bodyMedium,
                    ),
                  ),
                ],
              ),
            ],
            if (property.description.isNotEmpty) ...[
              const SizedBox(height: 20),
              Text(
                'Details',
                style: theme.textTheme.titleMedium?.copyWith(
                  fontWeight: FontWeight.w700,
                ),
              ),
              const SizedBox(height: 6),
              Text(
                property.description,
                style: theme.textTheme.bodyMedium?.copyWith(height: 1.5),
              ),
            ],
            const SizedBox(height: 24),
            if (listing.hasContact)
              Card(
                child: Padding(
                  padding: const EdgeInsets.all(16),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        'Contact',
                        style: theme.textTheme.titleMedium?.copyWith(
                          fontWeight: FontWeight.w700,
                        ),
                      ),
                      if (listing.contactName.isNotEmpty) ...[
                        const SizedBox(height: 6),
                        Text(
                          listing.contactName,
                          style: theme.textTheme.bodyMedium,
                        ),
                      ],
                      if (listing.contactPhone.isNotEmpty) ...[
                        const SizedBox(height: 2),
                        Text(
                          listing.contactPhone,
                          style: theme.textTheme.bodyMedium,
                        ),
                        const SizedBox(height: 12),
                        Wrap(
                          spacing: 8,
                          runSpacing: 8,
                          children: [
                            FilledButton.icon(
                              onPressed: _call,
                              icon: const Icon(Icons.call_outlined, size: 18),
                              label: const Text('Call'),
                            ),
                            OutlinedButton.icon(
                              onPressed: _whatsapp,
                              icon: const Icon(
                                Icons.chat_outlined,
                                size: 18,
                              ),
                              label: const Text('WhatsApp'),
                            ),
                          ],
                        ),
                      ],
                    ],
                  ),
                ),
              )
            else
              Text(
                'Contact details are not shown on this link. Use the number you were given.',
                style: theme.textTheme.bodySmall?.copyWith(
                  color: scheme.onSurfaceVariant,
                ),
              ),
            const SizedBox(height: 28),
            Center(
              child: TextButton(
                onPressed: () => context.go('/'),
                child: const Text('Open EstateFlow'),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _Tag extends StatelessWidget {
  const _Tag({required this.label});

  final String label;

  @override
  Widget build(BuildContext context) {
    final scheme = Theme.of(context).colorScheme;
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
      decoration: BoxDecoration(
        color: scheme.surfaceContainerHighest,
        borderRadius: BorderRadius.circular(8),
      ),
      child: Text(
        label,
        style: TextStyle(
          fontSize: 12,
          fontWeight: FontWeight.w600,
          color: scheme.onSurfaceVariant,
        ),
      ),
    );
  }
}

class _Unavailable extends StatelessWidget {
  const _Unavailable({this.details, required this.onRetry});

  final String? details;
  final VoidCallback onRetry;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(32),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Icon(
              Icons.link_off_outlined,
              size: 48,
              color: theme.colorScheme.onSurfaceVariant,
            ),
            const SizedBox(height: 16),
            Text(
              'This link is not available',
              style: theme.textTheme.titleMedium?.copyWith(
                fontWeight: FontWeight.w700,
              ),
            ),
            const SizedBox(height: 6),
            Text(
              'The link may have been turned off by the owner, or it may be typed wrong.',
              textAlign: TextAlign.center,
              style: theme.textTheme.bodyMedium?.copyWith(
                color: theme.colorScheme.onSurfaceVariant,
              ),
            ),
            if (details != null) ...[
              const SizedBox(height: 8),
              Text(
                details!,
                textAlign: TextAlign.center,
                style: theme.textTheme.bodySmall,
              ),
            ],
            const SizedBox(height: 16),
            OutlinedButton(onPressed: onRetry, child: const Text('Retry')),
          ],
        ),
      ),
    );
  }
}
