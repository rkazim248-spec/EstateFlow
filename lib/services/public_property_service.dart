import 'package:cloud_firestore/cloud_firestore.dart';

import '../core/constants.dart';
import '../models/property.dart';

/// One listing as a visitor sees it through a public link.
class PublicProperty {
  const PublicProperty({
    required this.property,
    this.contactName = '',
    this.contactPhone = '',
  });

  final Property property;

  /// Set only when the owner turned contact sharing on.
  final String contactName;
  final String contactPhone;

  bool get hasContact =>
      contactName.isNotEmpty || contactPhone.isNotEmpty;
}

/// Reads the public snapshot behind a share token.
///
/// The token document is readable without a signed-in user, so a visitor can
/// open the link in any browser. Nothing else in the database is touched.
class PublicPropertyService {
  PublicPropertyService([this._firestore]);

  final FirebaseFirestore? _firestore;

  FirebaseFirestore get _db => _firestore ?? FirebaseFirestore.instance;

  /// Returns null when the token is unknown, turned off or not a token.
  Future<PublicProperty?> fetch(String token) async {
    final clean = token.trim();
    if (clean.isEmpty || clean.contains('/')) return null;

    final DocumentSnapshot<Map<String, dynamic>> doc;
    try {
      doc = await _db.collection(Collections.sharedProperties).doc(clean).get();
    } on FirebaseException catch (error) {
      // A token that does not exist also fails the rules, because they read
      // the document fields. Treat that as "link not available", not a crash.
      if (error.code == 'permission-denied' || error.code == 'not-found') {
        return null;
      }
      rethrow;
    }
    final data = doc.data();
    if (!doc.exists || data == null) return null;
    if (data['enabled'] != true) return null;

    final snapshot = data['snapshot'];
    if (snapshot is! Map) return null;

    final fields = Map<String, dynamic>.from(snapshot);
    final contact = fields['contact'];
    final contactMap = contact is Map
        ? Map<String, dynamic>.from(contact)
        : const <String, dynamic>{};

    return PublicProperty(
      property: Property.fromMap(doc.id, fields),
      contactName: contactMap['name'] as String? ?? '',
      contactPhone: contactMap['phone'] as String? ?? '',
    );
  }
}
