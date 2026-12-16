import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../models/client.dart';
import '../../services/client_repository.dart';
import '../../widgets/record_load_state.dart';
import '../../widgets/social_share_dialog.dart';
import '../../widgets/status_chip.dart';

/// Read-only view of every field on a client record.
class ClientDetailScreen extends StatelessWidget {
  const ClientDetailScreen({super.key, required this.client});

  final Client client;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final scheme = theme.colorScheme;

    return Scaffold(
      appBar: AppBar(
        title: const Text('Client details'),
        leading: IconButton(
          icon: const Icon(Icons.arrow_back),
          tooltip: 'Back to clients',
          onPressed: () => context.go('/clients'),
        ),
        actions: [
          IconButton(
            icon: const Icon(Icons.share_rounded),
            tooltip: 'Share Client',
            onPressed: () => showClientSocialShare(context, client: client),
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
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Flexible(
                        fit: FlexFit.loose,
                        child: Text(
                          client.name,
                          style: theme.textTheme.titleLarge?.copyWith(
                            fontWeight: FontWeight.w700,
                          ),
                        ),
                      ),
                      const SizedBox(width: 8),
                      StatusChip(status: client.status),
                    ],
                  ),
                  const SizedBox(height: 8),
                  Text(
                    client.budgetLabel,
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
                      _Tag(label: client.purpose),
                      _Tag(label: client.type),
                      _Tag(label: client.resolvedBedrooms),
                      if (client.location.isNotEmpty) _Tag(label: client.location),
                    ],
                  ),
                ],
              ),
            ),
          ),
          const SizedBox(height: 16),
          _Section(
            title: 'Contact',
            children: [
              _Row(label: 'Name', value: client.name),
              _Row(
                label: 'Phone',
                value: client.phone.isEmpty ? '—' : client.phone,
              ),
            ],
          ),
          const SizedBox(height: 16),
          _Section(
            title: 'Preferences',
            children: [
              _Row(label: 'Purpose', value: client.purpose),
              _Row(label: 'Type', value: client.type),
              _Row(label: 'Bedrooms', value: client.resolvedBedrooms),
              _Row(label: 'Budget', value: client.budgetLabel),
              _Row(
                label: 'Location',
                value: client.location.isEmpty ? '—' : client.location,
              ),
              _Row(label: 'Status', value: client.status),
            ],
          ),
          const SizedBox(height: 16),
          _Section(
            title: 'Notes',
            children: [
              _Row(
                label: 'Requirements',
                value: client.requirements.isEmpty ? '—' : client.requirements,
              ),
              _Row(
                label: 'Conditions',
                value: client.condition.isEmpty ? '—' : client.condition,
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

/// Detail page for `/clients/:id`, loaded from the id so a refresh or a direct
/// link shows the same client.
class ClientDetailPage extends StatefulWidget {
  const ClientDetailPage({
    super.key,
    required this.clientId,
    this.repository,
  });

  final String clientId;
  final ClientRepository? repository;

  @override
  State<ClientDetailPage> createState() => _ClientDetailPageState();
}

class _ClientDetailPageState extends State<ClientDetailPage> {
  late final ClientRepository _repository =
      widget.repository ?? ClientRepository();
  late final Stream<Client?> _client = _repository.watchById(widget.clientId);

  @override
  Widget build(BuildContext context) {
    return StreamBuilder<Client?>(
      stream: _client,
      builder: (context, snapshot) {
        if (snapshot.connectionState == ConnectionState.waiting) {
          return const RecordLoadingScaffold(title: 'Client details');
        }
        if (snapshot.hasError) {
          return RecordMissingScaffold(
            title: 'Client details',
            icon: Icons.cloud_off_outlined,
            message: 'Could not load this client.',
            backLabel: 'Back to clients',
            onBack: () => context.go('/clients'),
          );
        }
        final client = snapshot.data;
        if (client == null) {
          return RecordMissingScaffold(
            title: 'Client details',
            message:
                'This client was not found. It may have been deleted, or the link may be wrong.',
            backLabel: 'Back to clients',
            onBack: () => context.go('/clients'),
          );
        }
        return ClientDetailScreen(client: client);
      },
    );
  }
}
