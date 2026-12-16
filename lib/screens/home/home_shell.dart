import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../widgets/estateflow_logo.dart';

/// Navigation host for the signed-in experience.
///
/// The page body comes from the router, so the browser URL always matches the
/// visible page. The navigation adapts to the window width:
/// - 1080 px and wider: expandable sidebar;
/// - 700 px and wider: icon rail with labels;
/// - below 700 px: bottom bar.
class HomeShell extends StatefulWidget {
  const HomeShell({super.key, required this.location, required this.child});

  /// Current router path, for example `/properties`.
  final String location;

  final Widget child;

  @override
  State<HomeShell> createState() => _HomeShellState();
}

class _HomeShellState extends State<HomeShell> {
  static const double _desktopBreakpoint = 1080;
  static const double _tabletBreakpoint = 700;

  static const List<_Destination> _destinations = [
    _Destination(
      path: '/dashboard',
      label: 'Dashboard',
      icon: Icons.dashboard_outlined,
      selectedIcon: Icons.dashboard,
    ),
    _Destination(
      path: '/properties',
      label: 'Properties',
      icon: Icons.home_work_outlined,
      selectedIcon: Icons.home_work,
    ),
    _Destination(
      path: '/clients',
      label: 'Clients',
      icon: Icons.people_outline,
      selectedIcon: Icons.people,
    ),
    _Destination(
      path: '/settings',
      label: 'Settings',
      icon: Icons.settings_outlined,
      selectedIcon: Icons.settings,
    ),
  ];

  /// Desktop sidebar starts open and can be collapsed by the user.
  bool _sidebarExpanded = true;

  int get _selectedIndex {
    final index = _destinations.indexWhere(
      (destination) =>
          widget.location == destination.path ||
          widget.location.startsWith('${destination.path}/'),
    );
    return index < 0 ? 0 : index;
  }

  void _go(int index) => context.go(_destinations[index].path);

  @override
  Widget build(BuildContext context) {
    return LayoutBuilder(
      builder: (context, constraints) {
        final width = constraints.maxWidth;

        if (width >= _desktopBreakpoint) {
          return Scaffold(
            body: Row(
              children: [
                _Sidebar(
                  destinations: _destinations,
                  selectedIndex: _selectedIndex,
                  expanded: _sidebarExpanded,
                  onToggle: () =>
                      setState(() => _sidebarExpanded = !_sidebarExpanded),
                  onSelect: _go,
                ),
                const VerticalDivider(width: 1),
                Expanded(child: widget.child),
              ],
            ),
          );
        }

        if (width >= _tabletBreakpoint) {
          return Scaffold(
            body: Row(
              children: [
                NavigationRail(
                  selectedIndex: _selectedIndex,
                  onDestinationSelected: _go,
                  labelType: NavigationRailLabelType.all,
                  leading: const Padding(
                    padding: EdgeInsets.only(top: 8, bottom: 16),
                    child: EstateFlowSymbol(size: 30),
                  ),
                  destinations: [
                    for (final destination in _destinations)
                      NavigationRailDestination(
                        icon: Icon(destination.icon),
                        selectedIcon: Icon(destination.selectedIcon),
                        label: Text(destination.label),
                      ),
                  ],
                ),
                const VerticalDivider(width: 1),
                Expanded(child: widget.child),
              ],
            ),
          );
        }

        return Scaffold(
          body: widget.child,
          bottomNavigationBar: NavigationBar(
            selectedIndex: _selectedIndex,
            onDestinationSelected: _go,
            destinations: [
              for (final destination in _destinations)
                NavigationDestination(
                  icon: Icon(destination.icon),
                  selectedIcon: Icon(destination.selectedIcon),
                  label: destination.label,
                ),
            ],
          ),
        );
      },
    );
  }
}

/// Expandable desktop sidebar. Collapsed it keeps the icons and tooltips.
class _Sidebar extends StatelessWidget {
  const _Sidebar({
    required this.destinations,
    required this.selectedIndex,
    required this.expanded,
    required this.onToggle,
    required this.onSelect,
  });

  final List<_Destination> destinations;
  final int selectedIndex;
  final bool expanded;
  final VoidCallback onToggle;
  final ValueChanged<int> onSelect;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final scheme = theme.colorScheme;

    return AnimatedContainer(
      duration: const Duration(milliseconds: 180),
      curve: Curves.easeOut,
      width: expanded ? 244 : 80,
      color: scheme.surface,
      child: SafeArea(
        right: false,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Padding(
              padding: EdgeInsets.fromLTRB(expanded ? 18 : 12, 18, 12, 10),
              child: Row(
                children: [
                  const EstateFlowSymbol(size: 30),
                  if (expanded) ...[
                    const SizedBox(width: 10),
                    Expanded(
                      child: Text(
                        'EstateFlow',
                        overflow: TextOverflow.ellipsis,
                        style: theme.textTheme.titleMedium?.copyWith(
                          fontWeight: FontWeight.w800,
                          letterSpacing: -0.4,
                        ),
                      ),
                    ),
                  ],
                ],
              ),
            ),
            Align(
              alignment: expanded ? Alignment.centerRight : Alignment.center,
              child: Padding(
                padding: const EdgeInsets.symmetric(horizontal: 10),
                child: IconButton(
                  onPressed: onToggle,
                  tooltip: expanded ? 'Collapse sidebar' : 'Expand sidebar',
                  icon: Icon(
                    expanded ? Icons.chevron_left : Icons.chevron_right,
                    color: scheme.onSurfaceVariant,
                  ),
                ),
              ),
            ),
            const SizedBox(height: 4),
            Expanded(
              child: ListView(
                padding: const EdgeInsets.symmetric(horizontal: 10),
                children: [
                  for (var index = 0; index < destinations.length; index++)
                    _SidebarItem(
                      destination: destinations[index],
                      selected: index == selectedIndex,
                      expanded: expanded,
                      onTap: () => onSelect(index),
                    ),
                ],
              ),
            ),
            Padding(
              padding: const EdgeInsets.fromLTRB(18, 8, 18, 16),
              child: Text(
                expanded ? 'Find · Manage · Grow' : 'EF',
                maxLines: 1,
                overflow: TextOverflow.clip,
                style: theme.textTheme.labelSmall?.copyWith(
                  color: scheme.onSurfaceVariant,
                  fontWeight: FontWeight.w600,
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _SidebarItem extends StatelessWidget {
  const _SidebarItem({
    required this.destination,
    required this.selected,
    required this.expanded,
    required this.onTap,
  });

  final _Destination destination;
  final bool selected;
  final bool expanded;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final scheme = theme.colorScheme;
    final foreground = selected ? scheme.onSecondaryContainer : scheme.onSurfaceVariant;

    final tile = Padding(
      padding: const EdgeInsets.only(bottom: 4),
      child: Material(
        color: selected ? scheme.secondaryContainer : Colors.transparent,
        borderRadius: BorderRadius.circular(12),
        child: InkWell(
          onTap: onTap,
          borderRadius: BorderRadius.circular(12),
          child: SizedBox(
            height: 46,
            child: Row(
              mainAxisAlignment:
                  expanded ? MainAxisAlignment.start : MainAxisAlignment.center,
              children: [
                if (expanded) const SizedBox(width: 14),
                Icon(
                  selected ? destination.selectedIcon : destination.icon,
                  size: 21,
                  color: foreground,
                ),
                if (expanded) ...[
                  const SizedBox(width: 12),
                  Expanded(
                    child: Text(
                      destination.label,
                      overflow: TextOverflow.ellipsis,
                      style: theme.textTheme.bodyMedium?.copyWith(
                        color: foreground,
                        fontWeight: selected ? FontWeight.w700 : FontWeight.w500,
                      ),
                    ),
                  ),
                ],
              ],
            ),
          ),
        ),
      ),
    );

    if (expanded) return tile;
    return Tooltip(message: destination.label, child: tile);
  }
}

class _Destination {
  const _Destination({
    required this.path,
    required this.label,
    required this.icon,
    required this.selectedIcon,
  });

  final String path;
  final String label;
  final IconData icon;
  final IconData selectedIcon;
}
