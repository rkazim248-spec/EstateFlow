import 'package:flutter/material.dart';

import '../../models/client.dart';
import '../../models/property.dart';
import '../../services/client_repository.dart';
import '../../services/property_repository.dart';
import '../../widgets/estateflow_logo.dart';
import '../../widgets/estateflow_visual.dart';

/// Summary dashboard with live counts of properties and clients.
class DashboardScreen extends StatefulWidget {
  const DashboardScreen({
    super.key,
    required this.onOpenProperties,
    required this.onOpenClients,
    this.propertyRepository,
    this.clientRepository,
  });

  final VoidCallback onOpenProperties;
  final VoidCallback onOpenClients;

  /// Overridable so the dashboard can be rendered without a live connection.
  final PropertyRepository? propertyRepository;
  final ClientRepository? clientRepository;

  @override
  State<DashboardScreen> createState() => _DashboardScreenState();
}

class _DashboardScreenState extends State<DashboardScreen> {
  late final PropertyRepository _propertyRepository =
      widget.propertyRepository ?? PropertyRepository();
  late final ClientRepository _clientRepository =
      widget.clientRepository ?? ClientRepository();

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        titleSpacing: 16,
        elevation: 0,
        backgroundColor: Colors.transparent,
        title: const Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            EstateFlowSymbol(size: 28),
            SizedBox(width: 10),
            Text('Dashboard', style: TextStyle(fontWeight: FontWeight.bold)),
          ],
        ),
      ),
      body: Container(
        decoration: BoxDecoration(
          gradient: LinearGradient(
            begin: Alignment.topCenter,
            end: Alignment.bottomCenter,
            colors: [
              Theme.of(context).colorScheme.primaryContainer.withValues(alpha: 0.1),
              Theme.of(context).colorScheme.surface,
            ],
          ),
        ),
        child: StreamBuilder<List<Property>>(
          stream: _propertyRepository.watchAll(),
          builder: (context, propertiesSnapshot) {
            return StreamBuilder<List<Client>>(
              stream: _clientRepository.watchAll(),
              builder: (context, clientsSnapshot) {
                final properties = propertiesSnapshot.data ?? const <Property>[];
                final clients = clientsSnapshot.data ?? const <Client>[];
                final loading =
                    propertiesSnapshot.connectionState ==
                        ConnectionState.waiting ||
                    clientsSnapshot.connectionState == ConnectionState.waiting;

                final stats = <_Stat>[
                  _Stat(
                    'Total Properties',
                    properties.length,
                    Icons.home_work_rounded,
                    widget.onOpenProperties,
                  ),
                  _Stat(
                    'Properties for Rent',
                    properties.where((p) => p.isForRent).length,
                    Icons.key_rounded,
                    widget.onOpenProperties,
                  ),
                  _Stat(
                    'Properties for Sale',
                    properties.where((p) => p.isForSale).length,
                    Icons.sell_rounded,
                    widget.onOpenProperties,
                  ),
                  _Stat(
                    'Total Clients',
                    clients.length,
                    Icons.people_alt_rounded,
                    widget.onOpenClients,
                  ),
                  _Stat(
                    'Clients Buying',
                    clients.where((c) => c.wantsToBuy).length,
                    Icons.shopping_bag_rounded,
                    widget.onOpenClients,
                  ),
                  _Stat(
                    'Clients Renting',
                    clients.where((c) => c.wantsToRent).length,
                    Icons.handshake_rounded,
                    widget.onOpenClients,
                  ),
                ];

                if (loading) {
                  return const Center(child: CircularProgressIndicator());
                }

                return LayoutBuilder(
                  builder: (context, constraints) {
                    final width = constraints.maxWidth;
                    final columns = width >= 840 ? 4 : 2;

                    return CustomScrollView(
                      slivers: [
                        SliverPadding(
                          padding: const EdgeInsets.all(16),
                          sliver: SliverToBoxAdapter(
                            child: Card(
                              elevation: 2,
                              child: Padding(
                                padding: const EdgeInsets.all(20),
                                child: Column(
                                  children: [
                                    const Text('Overview', style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
                                    const SizedBox(height: 10),
                                    EstateFlowVisual(
                                      height: width >= 840 ? 150 : 100,
                                      label: 'Your property desk at a glance',
                                    ),
                                  ],
                                ),
                              ),
                            ),
                          ),
                        ),
                        SliverPadding(
                          padding: const EdgeInsets.fromLTRB(16, 0, 16, 24),
                          sliver: SliverGrid(
                            delegate: SliverChildBuilderDelegate(
                              (context, index) {
                                final stat = stats[index];
                                return Card(
                                  elevation: 1,
                                  child: InkWell(
                                    onTap: stat.onTap,
                                    borderRadius: BorderRadius.circular(12),
                                    child: Column(
                                      mainAxisAlignment: MainAxisAlignment.center,
                                      children: [
                                        Icon(stat.icon, size: 32, color: Theme.of(context).colorScheme.primary),
                                        const SizedBox(height: 8),
                                        Text('${stat.value}', style: const TextStyle(fontSize: 24, fontWeight: FontWeight.bold)),
                                        Text(stat.label, style: const TextStyle(fontSize: 12)),
                                      ],
                                    ),
                                  ),
                                );
                              },
                              childCount: stats.length,
                            ),
                            gridDelegate: SliverGridDelegateWithFixedCrossAxisCount(
                              crossAxisCount: columns,
                              mainAxisSpacing: 16,
                              crossAxisSpacing: 16,
                              childAspectRatio: 1.2,
                            ),
                          ),
                        ),
                      ],
                    );
                  },
                );
              },
            );
          },
        ),
      ),
    );
  }
}

class _Stat {
  const _Stat(this.label, this.value, this.icon, this.onTap);

  final String label;
  final int value;
  final IconData icon;
  final VoidCallback onTap;
}
