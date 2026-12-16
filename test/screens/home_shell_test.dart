import 'package:estateflow/core/app_theme.dart';
import 'package:estateflow/screens/home/home_shell.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:go_router/go_router.dart';

Widget harness({required Size size}) {
  final router = GoRouter(
    initialLocation: '/dashboard',
    routes: [
      ShellRoute(
        builder: (context, state, child) =>
            HomeShell(location: state.uri.path, child: child),
        routes: [
          GoRoute(
            path: '/dashboard',
            builder: (context, state) => const Center(child: Text('Dashboard page')),
          ),
          GoRoute(
            path: '/properties',
            builder: (context, state) => const Center(child: Text('Properties page')),
          ),
          GoRoute(
            path: '/clients',
            builder: (context, state) => const Center(child: Text('Clients page')),
          ),
          GoRoute(
            path: '/settings',
            builder: (context, state) => const Center(child: Text('Settings page')),
          ),
        ],
      ),
    ],
  );

  return MaterialApp.router(
    theme: AppTheme.light(Colors.teal),
    routerConfig: router,
  );
}

Future<void> pumpShell(WidgetTester tester, Size size) async {
  tester.view.physicalSize = size;
  tester.view.devicePixelRatio = 1.0;
  addTearDown(tester.view.reset);

  await tester.pumpWidget(harness(size: size));
  await tester.pumpAndSettle();
}

void main() {
  testWidgets('desktop shows the expandable sidebar', (tester) async {
    await pumpShell(tester, const Size(1400, 900));

    expect(tester.takeException(), isNull);
    expect(find.byType(NavigationRail), findsNothing);
    expect(find.byType(NavigationBar), findsNothing);

    // Expanded state: wordmark and labels, plus the collapse control.
    expect(find.text('EstateFlow'), findsOneWidget);
    expect(find.text('Properties'), findsOneWidget);
    expect(find.byIcon(Icons.chevron_left), findsOneWidget);

    // Collapsing hides the wordmark and keeps the icons reachable.
    await tester.tap(find.byIcon(Icons.chevron_left));
    await tester.pumpAndSettle();

    expect(find.text('EstateFlow'), findsNothing);
    expect(find.byIcon(Icons.chevron_right), findsOneWidget);
    expect(tester.takeException(), isNull);
  });

  testWidgets('desktop navigation changes the page', (tester) async {
    await pumpShell(tester, const Size(1400, 900));

    await tester.tap(find.text('Properties'));
    await tester.pumpAndSettle();

    expect(find.text('Properties page'), findsOneWidget);
  });

  testWidgets('tablet shows the rail', (tester) async {
    await pumpShell(tester, const Size(820, 1000));

    expect(tester.takeException(), isNull);
    expect(find.byType(NavigationRail), findsOneWidget);
    expect(find.byType(NavigationBar), findsNothing);
    expect(find.text('Dashboard page'), findsOneWidget);
  });

  testWidgets('mobile shows the bottom bar', (tester) async {
    await pumpShell(tester, const Size(400, 800));

    expect(tester.takeException(), isNull);
    expect(find.byType(NavigationBar), findsOneWidget);
    expect(find.byType(NavigationRail), findsNothing);
    expect(find.text('Dashboard page'), findsOneWidget);
  });
}
