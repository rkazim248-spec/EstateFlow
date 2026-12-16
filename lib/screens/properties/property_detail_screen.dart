import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../models/property.dart';
import '../../services/property_repository.dart';
import '../../widgets/record_load_state.dart';
import '../../widgets/social_share_dialog.dart';
import '../../widgets/status_chip.dart';

/// Read-only view of every field on a listing.
class PropertyDetailScreen extends StatelessWidget {
  const PropertyDetailScreen({
    super.key,
    required this.property,
    this.repository,
  });

  final Property property;
  final PropertyRepository? repository;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final scheme = theme.colorScheme;

    return Scaffold(
      appBar: AppBar(
        title: const Text('Property details'),
        leading: IconButton(
          icon: const Icon(Icons.arrow_back),
          tooltip: 'Back to properties',
          onPressed: () => context.go('/properties'),
        ),
        actions: [
          IconButton(
            icon: const Icon(Icons.share_rounded),
            tooltip: 'Share',
            onPressed: () => showSocialShareSheet(
              context,
              property: property,
              agentName: property.brokerName.isNotEmpty
                  ? property.brokerName
                  : property.ownerName,
              agentPhone: property.brokerPhone.isNotEmpty
                  ? property.brokerPhone
                  : property.ownerPhone,
            ),
          ),
        ],
      ),
      body: ListView(
        padding: const EdgeInsets.fromLTRB(16, 8, 16, 32),
        children: [
          if (property.imageUrl.isNotEmpty) ...[
            Card(
              clipBehavior: Clip.antiAlias,
              child: Image.network(
                property.imageUrl,
                height: 190,
                width: double.infinity,
                fit: BoxFit.cover,
                errorBuilder: (context, error, stackTrace) => const SizedBox(
                  height: 120,
                  child: Center(
                    child: Icon(Icons.broken_image_outlined, size: 36),
                  ),
                ),
              ),
            ),
            const SizedBox(height: 16),
          ],
          Card(
            child: Padding(
              padding: const EdgeInsets.all(20),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Flexible(
                        fit: FlexFit.loose,
                        child: Text(
                          property.name,
                          style: theme.textTheme.titleLarge?.copyWith(
                            fontWeight: FontWeight.w700,
                          ),
                        ),
                      ),
                      const SizedBox(width: 8),
                      StatusChip(status: property.status),
                    ],
                  ),
                  const SizedBox(height: 8),
                  Text(
                    property.priceLabel,
                    style: theme.textTheme.titleMedium?.copyWith(
                      color: scheme.primary,
                      fontWeight: FontWeight.w700,
                    ),
                  ),
                  const SizedBox(height: 16),
                  Wrap(
                    spacing: 8,
                    runSpacing: 8,
                    children: [
                      _Tag(label: property.purpose),
                      _Tag(label: property.type),
                      _Tag(label: property.resolvedBedrooms),
                      if (property.bathrooms.isNotEmpty)
                        _Tag(label: '${property.bathrooms} baths'),
                      _Tag(label: property.areaLabel),
                      if (property.location.isNotEmpty)
                        _Tag(label: property.location),
                      if (property.city.isNotEmpty)
                        _Tag(label: property.city),
                    ],
                  ),
                ],
              ),
            ),
          ),
          const SizedBox(height: 16),
          _Section(
            title: 'Listing',
            children: [
              _Row(label: 'Purpose', value: property.purpose),
              _Row(label: 'Type', value: property.type),
              _Row(label: 'Bedrooms', value: property.resolvedBedrooms),
              _Row(
                label: 'Bathrooms',
                value: property.bathrooms.isEmpty ? '—' : property.bathrooms,
              ),
              _Row(label: 'Area', value: property.areaLabel),
              _Row(label: 'Price', value: property.priceLabel),
              _Row(label: 'Location', value: property.location),
              if (property.city.isNotEmpty)
                _Row(label: 'City', value: property.city),
              _Row(label: 'Status', value: property.status),
            ],
          ),
          if (property.description.isNotEmpty) ...[
            const SizedBox(height: 16),
            _Section(
              title: 'Description',
              children: [
                Padding(
                  padding: const EdgeInsets.only(top: 4, bottom: 8),
                  child: Text(
                    property.description,
                    style: theme.textTheme.bodyMedium?.copyWith(height: 1.5),
                  ),
                ),
              ],
            ),
          ],
          const SizedBox(height: 16),
          _Section(
            title: 'Owner',
            children: [
              _Row(label: 'Name', value: property.ownerName),
              _Row(label: 'Phone', value: property.ownerPhone),
              _Row(
                label: 'Conditions',
                value: property.ownerCondition.isEmpty
                    ? '—'
                    : property.ownerCondition,
              ),
            ],
          ),
          const SizedBox(height: 16),
          _Section(
            title: 'Broker',
            children: [
              _Row(
                label: 'Name',
                value: property.brokerName.isEmpty ? '—' : property.brokerName,
              ),
              _Row(
                label: 'Phone',
                value: property.brokerPhone.isEmpty
                    ? '—'
                    : property.brokerPhone,
              ),
            ],
          ),
        ],
      ),
    );
  }
}

class _Section extends StatelessWidget {
  const _Section({required this.title, required this.children});
  final String title;
  final List<Widget> children;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Card(
      child: Padding(
        padding: const EdgeInsets.fromLTRB(20, 16, 20, 12),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              title,
              style: theme.textTheme.titleSmall?.copyWith(
                fontWeight: FontWeight.w700,
                color: theme.colorScheme.primary,
              ),
            ),
            const SizedBox(height: 8),
            ...children,
          ],
        ),
      ),
    );
  }
}

class _Row extends StatelessWidget {
  const _Row({required this.label, required this.value});

  final String label;
  final String value;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 8),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SizedBox(
            width: 110,
            child: Text(
              label,
              style: theme.textTheme.bodyMedium?.copyWith(
                color: theme.colorScheme.onSurfaceVariant,
              ),
            ),
          ),
          Expanded(
            child: Text(
              value,
              style: theme.textTheme.bodyMedium?.copyWith(
                fontWeight: FontWeight.w500,
              ),
            ),
          ),
        ],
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
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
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

/// Detail page for `/properties/:id`.
///
/// It loads the listing from its id instead of taking a pushed object, so a
/// refresh or a direct link shows the same page.
class PropertyDetailPage extends StatefulWidget {
  const PropertyDetailPage({
    super.key,
    required this.propertyId,
    this.repository,
  });

  final String propertyId;
  final PropertyRepository? repository;

  @override
  State<PropertyDetailPage> createState() => _PropertyDetailPageState();
}

class _PropertyDetailPageState extends State<PropertyDetailPage> {
  late final PropertyRepository _repository =
      widget.repository ?? PropertyRepository();
  late final Stream<Property?> _property = _repository.watchById(
    widget.propertyId,
  );

  @override
  Widget build(BuildContext context) {
    return StreamBuilder<Property?>(
      stream: _property,
      builder: (context, snapshot) {
        if (snapshot.connectionState == ConnectionState.waiting) {
          return const RecordLoadingScaffold(title: 'Property details');
        }
        if (snapshot.hasError) {
          return RecordMissingScaffold(
            title: 'Property details',
            icon: Icons.cloud_off_outlined,
            message: 'Could not load this property.',
            backLabel: 'Back to properties',
            onBack: () => context.go('/properties'),
          );
        }
        final property = snapshot.data;
        if (property == null) {
          return RecordMissingScaffold(
            title: 'Property details',
            message:
                'This property was not found. It may have been deleted, or the link may be wrong.',
            backLabel: 'Back to properties',
            onBack: () => context.go('/properties'),
          );
        }
        return PropertyDetailScreen(
          property: property,
          repository: _repository,
        );
      },
    );
  }
}
