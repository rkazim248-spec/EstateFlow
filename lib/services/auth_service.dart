import 'package:firebase_auth/firebase_auth.dart';
import 'package:flutter/foundation.dart' show kIsWeb;
import 'package:flutter/services.dart' show MissingPluginException;
import 'package:google_sign_in/google_sign_in.dart';

import '../core/constants.dart';

/// Wraps Firebase Authentication and the Google Sign-In flow.
class AuthService {
  AuthService([this._auth, this._googleSignIn]);

  final FirebaseAuth? _auth;
  final GoogleSignIn? _googleSignIn;

  /// Resolved lazily so the service can be constructed before Firebase has
  /// been initialised, and so tests can inject a fake.
  FirebaseAuth get _firebaseAuth => _auth ?? FirebaseAuth.instance;

  /// A web sign-in error that was caught at startup (after the browser
  /// returned from Google's redirect) and has not yet been shown to the user.
  ///
  /// On web, `getRedirectResult()` in `main.dart` catches this so a failed
  /// redirect does not block startup; the first auth screen reads it via
  /// [consumePendingWebSignInError] and shows the friendly message.
  static String? _pendingWebSignInError;

  /// Returns the pending web sign-in error message, clearing it.
  ///
  /// Returns null when there is nothing to report.
  static String? consumePendingWebSignInError() {
    final message = _pendingWebSignInError;
    _pendingWebSignInError = null;
    return message;
  }

  /// Records a web sign-in error for the auth screens to surface.
  static void setPendingWebSignInError(String message) {
    _pendingWebSignInError = message;
  }

  GoogleSignIn get _google => _googleSignIn ?? GoogleSignIn.instance;

  /// `GoogleSignIn.initialize` must run exactly once per process.
  static bool _googleInitialized = false;

  Future<void> _ensureGoogleInitialized() async {
    if (_googleInitialized) return;
    await _google.initialize(
      clientId: kIsWeb ? GoogleOAuth.webClientId : null,
    );
    _googleInitialized = true;
  }

  Stream<User?> get authStateChanges => _firebaseAuth.authStateChanges();

  User? get currentUser => _firebaseAuth.currentUser;

  Future<UserCredential> signInWithEmail(String email, String password) {
    return _firebaseAuth.signInWithEmailAndPassword(
      email: email,
      password: password,
    );
  }

  Future<UserCredential> signUpWithEmail(String email, String password) {
    return _firebaseAuth.createUserWithEmailAndPassword(
      email: email,
      password: password,
    );
  }

  /// Signs in with Google.
  ///
  /// Web: uses a full-page **redirect** instead of a popup. The popup that
  /// Firebase opens for `signInWithPopup` runs Google's sign-in inside an
  /// iframe, and that iframe can fail its own connectivity check and render
  /// Google's "Offline" sign-in page even when the browser is online. A
  /// top-level redirect uses the real, connected tab, so it is reliable. The
  /// returned session is completed on app start by `getRedirectResult()`
  /// (see `main.dart`).
  ///
  /// Mobile/desktop: uses the native Google Sign-In flow.
  Future<void> signInWithGoogle() async {
    if (kIsWeb) {
      await _firebaseAuth.signInWithRedirect(GoogleAuthProvider());
      return;
    }

    try {
      await _ensureGoogleInitialized();
      final account = await _google.authenticate(
        scopeHint: const ['email', 'profile'],
      );
      final idToken = account.authentication.idToken;
      if (idToken == null) {
        throw FirebaseAuthException(
          code: 'missing-id-token',
          message: 'Google sign-in did not return an ID token.',
        );
      }
      final credential = GoogleAuthProvider.credential(idToken: idToken);
      await _firebaseAuth.signInWithCredential(credential);
    } on MissingPluginException {
      throw FirebaseAuthException(
        code: 'google-sign-in-unavailable',
        message: 'Google Sign-In is not available on this platform. Use email/password sign-in instead.',
      );
    } catch (e) {
      throw FirebaseAuthException(
        code: 'google-sign-in-failed',
        message: 'Google sign-in failed. Use email/password sign-in instead.',
      );
    }
  }

  Future<void> signOut() async {
    try {
      if (!kIsWeb) {
        await _google.signOut();
      }
    } catch (_) {
      // The Google session may never have been started; ignore.
    }
    await _firebaseAuth.signOut();
  }

  Future<String?> getIdToken() async {
    return _firebaseAuth.currentUser?.getIdToken();
  }
}