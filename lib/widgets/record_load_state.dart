import 'package:flutter/material.dart';

/// Shown while one record loads from its URL id.
class RecordLoadingScaffold extends StatelessWidget {
  const RecordLoadingScaffold({super.key, required this.title});

  final String title;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text(title)),
      body: const Center(child: CircularProgressIndicator()),
    );
  }
}

/// Shown when a URL points at a record that is missing or cannot be read.
class RecordMissingScaffold extends StatelessWidget {
  const RecordMissingScaffold({
    super.key,
    required this.title,
    required this.message,
    required this.backLabel,
    required this.onBack,
    this.icon = Icons.search_off_outlined,
  });

  final String title;
  final String message;
  final String backLabel;
  final VoidCallback onBack;
  final IconData icon;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Scaffold(
      appBar: AppBar(title: Text(title)),
      body: Center(
        child: Padding(
          padding: const EdgeInsets.all(32),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Icon(icon, size: 48, color: theme.colorScheme.onSurfaceVariant),
              const SizedBox(height: 16),
              Text(
                message,
                textAlign: TextAlign.center,
                style: theme.textTheme.bodyMedium?.copyWith(
                  color: theme.colorScheme.onSurfaceVariant,
                ),
              ),
              const SizedBox(height: 16),
              FilledButton(onPressed: onBack, child: Text(backLabel)),
            ],
          ),
        ),
      ),
    );
  }
}
