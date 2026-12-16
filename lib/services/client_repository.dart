import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:firebase_auth/firebase_auth.dart';

import '../core/constants.dart';
import '../models/client.dart';
import 'record_streams.dart';
import 'record_visibility.dart';

/// Reads and writes the `clients` collection.
class ClientRepository {
  ClientRepository([this._firestore]);

  final FirebaseFirestore? _firestore;

  /// Resolved lazily so the repository can be constructed before Firebase is
  /// initialised, and so tests can inject a fake.
  FirebaseFirestore get _db => _firestore ?? FirebaseFirestore.instance;

  CollectionReference<Map<String, dynamic>> get _collection =>
      _db.collection(Collections.clients);

  /// Streams the clients the current user can see, alphabetically by name.
  ///
  /// Two reads are merged. The first is limited to the user's own documents,
  /// which is the only kind of list the deployed Firestore rules accept. The
  /// second is best effort: it adds the old records that have no `ownerId`,
  /// and a rules denial is ignored so the user's own records still show. See
  /// [isRecordVisible].
  Stream<List<Client>> watchAll() {
    final uid = FirebaseAuth.instance.currentUser?.uid;
    if (uid == null) return Stream.value(const <Client>[]);

    final owned = _collection
        .where('ownerId', isEqualTo: uid)
        .snapshots()
        .map((snapshot) => _toClients(snapshot.docs, uid));

    final legacy = _collection
        .snapshots()
        .handleError((Object _) {})
        .map(
          (snapshot) => _toClients(
            snapshot.docs.where((doc) => !hasOwner(doc.data())),
            uid,
          ),
        );

    return mergeRecordStreams([owned, legacy]);
  }

  List<Client> _toClients(
    Iterable<QueryDocumentSnapshot<Map<String, dynamic>>> docs,
    String uid,
  ) {
    final clients = docs
        .where((doc) => isRecordVisible(doc.data(), uid))
        .map(Client.fromDocument)
        .toList();
    clients.sort(
      (a, b) => a.name.toLowerCase().compareTo(b.name.toLowerCase()),
    );
    return List<Client>.unmodifiable(clients);
  }

  /// Streams one client by document id, or null when it is missing or not
  /// visible to this user.
  Stream<Client?> watchById(String id) {
    final uid = FirebaseAuth.instance.currentUser?.uid;
    if (uid == null) return Stream.value(null);

    return _collection.doc(id).snapshots().map((doc) {
      final data = doc.data();
      if (!doc.exists || data == null) return null;
      if (!isRecordVisible(data, uid)) return null;
      return Client.fromDocument(doc);
    });
  }

  /// Creates or updates a client.
  Future<void> save(Client client) async {
    final uid = FirebaseAuth.instance.currentUser?.uid;
    final data = client.toMap();
    data['ownerId'] = uid;
    if (client.id == null) {
      await _collection.add(data);
      return;
    }

    final ref = _collection.doc(client.id!);
    final existing = await ref.get();
    // An edit must not take ownership of an old record that has no owner.
    if (existing.exists && existing.data()?['ownerId'] is! String) {
      data.remove('ownerId');
    }
    await ref.set(data, SetOptions(merge: true));
  }

  Future<void> delete(String id) => _collection.doc(id).delete();
}