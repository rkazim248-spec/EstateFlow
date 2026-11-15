import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';

import '../../models/property.dart';
import '../../widgets/status_chip.dart';

/// Read-only view of every field on a listing.
class PropertyDetailScreen extends StatelessWidget {
  const PropertyDetailScreen({super.key, required this.property});

  final Property property;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final scheme = theme.colorScheme;

    return Scaffold(
      appBar: AppBar(
        title: const Text('Property details'),
        actions: [
          IconButton(
            icon: const Icon(Icons.share_outlined),
            tooltip: 'Share',
            onPressed: () => _shareProperty(context, property),
          ),
        ],
      ),
      body: ListView(
        padding: const EdgeInsets.fromLTRB(16, 8, 16, 32),
        children: [
          Card(
            child: Padding(
              padding: const EdgeInsets.all(20),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      Expanded(
                        child: Text(
                          property.name,
                          style: theme.textTheme.titleLarge?.copyWith(
                            fontWeight: FontWeight.w700,
                          ),
                        ),
                      ),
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
                      _Tag(label: property.areaLabel),
                      if (property.location.isNotEmpty) _Tag(label: property.location),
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
              _Row(label: 'Area', value: property.areaLabel),
              _Row(label: 'Price', value: property.priceLabel),
              _Row(label: 'Location', value: property.location),
              _Row(label: 'Status', value: property.status),
            ],
          ),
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
              _Row(label: 'Name', value: property.brokerName.isEmpty ? '—' : property.brokerName),
              _Row(label: 'Phone', value: property.brokerPhone.isEmpty ? '—' : property.brokerPhone),
            ],
          ),
        ],
      ),
    );
  }
}

Future<void> _shareProperty(BuildContext context, Property property) async {
  final buffer = StringBuffer();
  buffer.writeln('Property: ${property.name}');
  buffer.writeln('Purpose: ${property.purpose}');
  buffer.writeln('Type: ${property.type}');
  buffer.writeln('Bedrooms: ${property.resolvedBedrooms}');
  buffer.writeln('Area: ${property.areaLabel}');
  buffer.writeln('Price: ${property.priceLabel}');
  if (property.location.isNotEmpty) {
    buffer.writeln('Location: ${property.location}');
  }
  buffer.writeln('Status: ${property.status}');
  if (property.ownerName.isNotEmpty) {
    buffer.writeln('Owner: ${property.ownerName}');
  }
  if (property.ownerPhone.isNotEmpty) {
    buffer.writeln('Owner Phone: ${property.ownerPhone}');
  }
  if (property.brokerName.isNotEmpty) {
    buffer.writeln('Broker: ${property.brokerName}');
  }
  if (property.brokerPhone.isNotEmpty) {
    buffer.writeln('Broker Phone: ${property.brokerPhone}');
  }

  final text = buffer.toString();
  final uri = Uri.parse('https://wa.me/?text=${Uri.encodeComponent(text)}');
  if (await canLaunchUrl(uri)) {
    await launchUrl(uri, mode: LaunchMode.externalApplication);
  } else {
    if (context.mounted) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Could not open share dialog')),
      );
    }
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
