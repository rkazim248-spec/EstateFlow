import 'dart:async';

import 'package:firebase_auth/firebase_auth.dart';
import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../screens/auth/login_screen.dart';
import '../screens/auth/signup_screen.dart';
import '../screens/clients/client_detail_screen.dart';
import '../screens/clients/client_form_screen.dart';
import '../screens/clients/client_list_screen.dart';
import '../screens/dashboard/dashboard_screen.dart';
import '../screens/home/home_shell.dart';
import '../screens/properties/property_detail_screen.dart';
import '../screens/properties/property_form_screen.dart';
import '../screens/properties/property_list_screen.dart';
import '../screens/public/public_property_screen.dart';
import '../screens/settings/settings_screen.dart';
import '../services/auth_service.dart';
import '../widgets/estateflow_logo.dart';

/// Mirrors the Firebase auth state so the router can redirect and refresh.
///
/// It starts as "not ready" and becomes ready on the first auth event, which
/// stops the app from flashing the login page while Firebase restores a
/// cached session.
class AuthNotifier extends ChangeNotifier {
  AuthNotifier(AuthService authService) {
    _subscription = authService.authStateChanges.listen((User? user) {
      _user = user;
      _ready = true;
      notifyListeners();
    });
  }

  late final StreamSubscription<User?> _subscription;

  User? _user;
  bool _ready = false;

  User? get user => _user;

  bool get isReady => _ready;

  @override
  void dispose() {
    _subscription.cancel();
    super.dispose();
  }
}

const Set<String> _authPaths = {'/login', '/signup'};

/// Public share links open without an account.
bool _isPublicPath(String path) => path.startsWith('/property/');

/// Builds the URL-aware router used by the app.
///
/// Every top-level page has its own path, so browser refresh, direct links and
/// the back/forward buttons all keep the current location.
GoRouter createAppRouter({
  required AuthService authService,
  required AuthNotifier auth,
}) {
  return GoRouter(
    initialLocation: '/',
    refreshListenable: auth,
    redirect: (BuildContext context, GoRouterState state) {
      if (!auth.isReady) return null;

      final path = state.uri.path;
      final signedIn = auth.user != null;

      // A visitor with a share link never sees the login page.
      if (_isPublicPath(path)) return null;

      if (!signedIn) {
        if (_authPaths.contains(path)) return null;
        return '/login';
      }

      if (_authPaths.contains(path) || path == '/') return '/dashboard';
      return null;
    },
    routes: [
      GoRoute(
        path: '/',
        builder: (context, state) => const _SplashScreen(),
      ),
      GoRoute(
        path: '/login',
        builder: (context, state) => LoginScreen(authService: authService),
      ),
      GoRoute(
        path: '/signup',
        builder: (context, state) => SignupScreen(authService: authService),
      ),
      GoRoute(
        path: '/property/:token',
        builder: (context, state) =>
            PublicPropertyPage(token: state.pathParameters['token']!),
      ),
      ShellRoute(
        builder: (context, state, child) =>
            HomeShell(location: state.uri.path, child: child),
        routes: [
          GoRoute(
            path: '/dashboard',
            builder: (context, state) => DashboardScreen(
              onOpenProperties: () => context.go('/properties'),
              onOpenClients: () => context.go('/clients'),
            ),
          ),
          GoRoute(
            path: '/properties',
            builder: (context, state) => const PropertyListScreen(),
            routes: [
              // Declared before `:id` so `/properties/new` is the form, not a
              // detail page for a property called "new".
              GoRoute(
                path: 'new',
                builder: (context, state) => const PropertyFormPage(),
              ),
              GoRoute(
                path: ':id',
                builder: (context, state) => PropertyDetailPage(
                  propertyId: state.pathParameters['id']!,
                ),
                routes: [
                  GoRoute(
                    path: 'edit',
                    builder: (context, state) => PropertyFormPage(
                      propertyId: state.pathParameters['id']!,
                    ),
                  ),
                ],
              ),
            ],
          ),
          GoRoute(
            path: '/clients',
            builder: (context, state) => const ClientListScreen(),
            routes: [
              GoRoute(
                path: 'new',
                builder: (context, state) => const ClientFormPage(),
              ),
              GoRoute(
                path: ':id',
                builder: (context, state) => ClientDetailPage(
                  clientId: state.pathParameters['id']!,
                ),
                routes: [
                  GoRoute(
                    path: 'edit',
                    builder: (context, state) => ClientFormPage(
                      clientId: state.pathParameters['id']!,
                    ),
                  ),
                ],
              ),
            ],
          ),
          GoRoute(
            path: '/settings',
            builder: (context, state) =>
                SettingsScreen(authService: authService),
          ),
        ],
      ),
    ],
    errorBuilder: (context, state) =>
        _NotFoundScreen(location: state.uri.toString()),
  );
}

/// First frame while Firebase restores the session.
class _SplashScreen extends StatelessWidget {
  const _SplashScreen();

  @override
  Widget build(BuildContext context) {
    return const Scaffold(
      body: Center(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            EstateFlowLogo(width: 220),
            SizedBox(height: 28),
            SizedBox(
              height: 22,
              width: 22,
              child: CircularProgressIndicator(strokeWidth: 2.4),
            ),
          ],
        ),
      ),
    );
  }
}

/// Shown for a URL that does not match a page.
class _NotFoundScreen extends StatelessWidget {
  const _NotFoundScreen({required this.location});

  final String location;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Scaffold(
      body: Center(
        child: Padding(
          padding: const EdgeInsets.all(32),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Icon(
                Icons.explore_off_outlined,
                size: 48,
                color: theme.colorScheme.onSurfaceVariant,
              ),
              const SizedBox(height: 16),
              Text(
                'Page not found',
                style: theme.textTheme.titleLarge?.copyWith(
                  fontWeight: FontWeight.w700,
                ),
              ),
              const SizedBox(height: 6),
              Text(
                location,
                textAlign: TextAlign.center,
                style: theme.textTheme.bodySmall?.copyWith(
                  color: theme.colorScheme.onSurfaceVariant,
                ),
              ),
              const SizedBox(height: 16),
              FilledButton(
                onPressed: () => context.go('/dashboard'),
                child: const Text('Go to dashboard'),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
