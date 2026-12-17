import 'package:firebase_auth/firebase_auth.dart';
import 'package:firebase_core/firebase_core.dart';
import 'package:flutter/foundation.dart' show kIsWeb;
import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import 'core/app_router.dart';
import 'core/app_theme.dart';
import 'core/settings_scope.dart';
import 'core/url_strategy.dart';
import 'firebase_options.dart';
import 'services/auth_service.dart';
import 'services/firestore_service.dart';
import 'services/settings_controller.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  // Clean URLs on web, for example /properties/abc123 instead of /#/properties.
  configureUrlStrategy();

  final settings = SettingsController();
  await settings.load();

  try {
    await Firebase.initializeApp(options: DefaultFirebaseOptions.currentPlatform);
    // Complete a Google sign-in that was started on the web via
    // `signInWithRedirect` (the browser returns here after Google). A
    // cancelled or not-applicable result is harmless, so only a Firebase
    // *initialisation* failure below should stop startup.
    if (kIsWeb) {
      try {
        await FirebaseAuth.instance.getRedirectResult();
      } catch (_) {
        // No pending redirect, or the user cancelled it — ignore.
      }
    }
    configureFirestore();
  } catch (error) {
    runApp(_StartupFailureApp(error: error));
    return;
  }

  final authService = AuthService();
  final auth = AuthNotifier(authService);
  final router = createAppRouter(authService: authService, auth: auth);

  runApp(EstateFlowApp(settings: settings, router: router));
}

/// Root widget: owns the theme and the URL router.
class EstateFlowApp extends StatelessWidget {
  const EstateFlowApp({super.key, required this.settings, required this.router});

  final SettingsController settings;
  final GoRouter router;

  @override
  Widget build(BuildContext context) {
    return SettingsScope(
      controller: settings,
      child: AnimatedBuilder(
        animation: settings,
        builder: (context, _) {
          return MaterialApp.router(
            title: 'EstateFlow',
            debugShowCheckedModeBanner: false,
            theme: AppTheme.light(settings.accentSeed),
            darkTheme: AppTheme.dark(settings.accentSeed),
            themeMode: settings.themeMode,
            routerConfig: router,
          );
        },
      ),
    );
  }
}

/// Shown when Firebase cannot start, usually a missing platform config.
class _StartupFailureApp extends StatelessWidget {
  const _StartupFailureApp({required this.error});

  final Object error;

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      debugShowCheckedModeBanner: false,
      home: Scaffold(
        body: Center(
          child: Padding(
            padding: const EdgeInsets.all(32),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                const Icon(Icons.error_outline, size: 48),
                const SizedBox(height: 16),
                const Text(
                  'EstateFlow could not start',
                  style: TextStyle(fontSize: 18, fontWeight: FontWeight.w700),
                ),
                const SizedBox(height: 8),
                Text(
                  '$error',
                  textAlign: TextAlign.center,
                  style: const TextStyle(fontSize: 13),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
