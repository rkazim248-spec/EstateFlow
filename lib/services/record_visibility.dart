/// Decides whether a Firestore record belongs in the signed-in user's lists.
///
/// A record is visible when it belongs to [uid], or when it has no owner at
/// all. Records without `ownerId` were written before per-user ownership was
/// added, and the app shows them so no old data is lost.
bool isRecordVisible(Map<String, dynamic> data, String uid) {
  if (!hasOwner(data)) return true;
  return data['ownerId'] == uid;
}

/// True when the record names an owner.
///
/// Only such records can be found by an `ownerId` query; a legacy record
/// without an owner can never be returned by one.
bool hasOwner(Map<String, dynamic> data) {
  final owner = data['ownerId'];
  return owner is String && owner.isNotEmpty;
}
