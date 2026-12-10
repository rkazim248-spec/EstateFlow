import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:firebase_auth/firebase_auth.dart';

import '../core/constants.dart';
import '../models/property.dart';
import 'property_sharing.dart';

/// Reads and writes the `properties` collection.
class PropertyRepository {
  PropertyRepository([this._firestore]);

  final FirebaseFirestore? _firestore;

  /// Resolved lazily so the repository can be constructed before Firebase is
  /// initialised, and so tests can inject a fake.
  FirebaseFirestore get _db => _firestore ?? FirebaseFirestore.instance;

  CollectionReference<Map<String, dynamic>> get _collection =>
      _db.collection(Collections.properties);

  CollectionReference<Map<String, dynamic>> get _sharedCollection =>
      _db.collection(Collections.sharedProperties);

  /// Streams listings owned by the current user, newest first.
  Stream<List<Property>> watchAll() {
    final uid = FirebaseAuth.instance.currentUser?.uid;
    if (uid == null) return Stream.value(const <Property>[]);
    return _collection
        .where('ownerId', isEqualTo: uid)
        .orderBy('name')
        .snapshots()
        .map(
          (snapshot) =>
              snapshot.docs.map(Property.fromDocument).toList(growable: false),
        );
  }

  /// Creates or updates a listing and refreshes an existing public snapshot.
  Future<void> save(Property property) async {
    final uid = FirebaseAuth.instance.currentUser?.uid;
    final data = property.toMap();
    data['ownerId'] = uid;

    if (property.id == null) {
      await _collection.add(data);
      return;
    }

    final ref = _collection.doc(property.id);
    final existing = await ref.get();
    await ref.set(data, SetOptions(merge: true));

    final existingData = existing.data();
    final token = existingData?['shareToken'];
    if (existingData?['shareEnabled'] == true &&
        token is String &&
        token.isNotEmpty) {
      await _writeShareDocument(
        token,
        property.id!,
        property,
        showContact: existingData?['shareShowContact'] == true,
        merge: true,
      );
    }
  }

  /// Creates a public link, or reuses the active one.
  Future<SharedPropertyLink> ensureShareLink(
    Property property, {
    bool showContact = false,
  }) async {
    if (property.shareEnabled && property.shareToken.isNotEmpty) {
      return SharedPropertyLink(
        token: property.shareToken,
        url: ShareConfig.propertyUrl(property.shareToken),
        showContact: property.shareShowContact,
      );
    }
    return createShareLink(property, showContact: showContact);
  }

  /// Creates a random-token public snapshot and marks the property as shared.
  Future<SharedPropertyLink> createShareLink(
    Property property, {
    bool showContact = false,
  }) async {
    final propertyId = property.id;
    if (propertyId == null) {
      throw ArgumentError('Save the property before creating a public link.');
    }
    if (FirebaseAuth.instance.currentUser?.uid == null) {
      throw StateError('Sign in before creating a public link.');
    }

    final token = generateShareToken();
    try {
      await _writeShareDocument(
        token,
        propertyId,
        property,
        showContact: showContact,
        merge: false,
        create: true,
      );
      await _markPropertyShared(propertyId, token, showContact);
    } catch (error) {
      try {
        await _sharedCollection.doc(token).delete();
      } catch (_) {
        // Best-effort cleanup; the original error is more useful.
      }
      rethrow;
    }

    return SharedPropertyLink(
      token: token,
      url: ShareConfig.propertyUrl(token),
      showContact: showContact,
    );
  }

  /// Rewrites the public snapshot after property/contact changes.
  Future<void> refreshShareLink(
    Property property, {
    required String token,
    required bool showContact,
  }) async {
    final propertyId = property.id;
    if (propertyId == null) return;
    await _writeShareDocument(
      token,
      propertyId,
      property,
      showContact: showContact,
      merge: true,
    );
    await _markPropertyShared(propertyId, token, showContact);
  }

  /// Revokes a link first, then clears the property's sharing fields.
  Future<void> revokeShareLink(
    Property property, {
    required String token,
  }) async {
    final propertyId = property.id;
    if (propertyId == null) return;
    await _sharedCollection.doc(token).delete();
    await _collection.doc(propertyId).update({
      'shareEnabled': false,
      'shareToken': '',
      'shareShowContact': false,
      'shareUpdatedAt': FieldValue.serverTimestamp(),
    });
  }

  /// Deletes the public snapshot before the property record it belongs to.
  Future<void> delete(String id) async {
    final ref = _collection.doc(id);
    final existing = await ref.get();
    final token = existing.data()?['shareToken'];
    if (existing.exists && token is String && token.isNotEmpty) {
      await _sharedCollection.doc(token).delete();
    }
    await ref.delete();
  }

  Future<void> _markPropertyShared(
    String propertyId,
    String token,
    bool showContact,
  ) {
    return _collection.doc(propertyId).update({
      'shareEnabled': true,
      'shareToken': token,
      'shareShowContact': showContact,
      'shareUpdatedAt': FieldValue.serverTimestamp(),
    });
  }

  Future<void> _writeShareDocument(
    String token,
    String propertyId,
    Property property, {
    required bool showContact,
    required bool merge,
    bool create = false,
  }) {
    final data = <String, dynamic>{
      'propertyId': propertyId,
      'enabled': true,
      'snapshot': buildPublicSnapshot(property, showContact: showContact),
      if (create) 'createdAt': FieldValue.serverTimestamp(),
      'updatedAt': FieldValue.serverTimestamp(),
    };
    return _sharedCollection.doc(token).set(data, SetOptions(merge: merge));
  }
}
