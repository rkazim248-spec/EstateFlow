import 'dart:convert';
import 'dart:math';

import '../models/property.dart';

/// A live public link returned by the repository.
class SharedPropertyLink {
  const SharedPropertyLink({
    required this.token,
    required this.url,
    required this.showContact,
  });

  final String token;
  final String url;
  final bool showContact;
}

/// Generates a 24-byte URL-safe token. The token, not the Firestore property
/// ID, is the only address for the public snapshot.
String generateShareToken([Random? random]) {
  final source = random ?? Random.secure();
  final bytes = List<int>.generate(24, (_) => source.nextInt(256));
  return base64UrlEncode(bytes).replaceAll('=', '');
}

/// Produces the exact allow-listed map accepted by the Firestore rules.
///
/// Owner IDs, owner conditions, broker details and internal financial fields
/// are deliberately absent. Contact details are included only when the owner
/// explicitly opts in.
Map<String, dynamic> buildPublicSnapshot(
  Property property, {
  required bool showContact,
}) {
  final snapshot = <String, dynamic>{
    'name': property.name.trim(),
    'purpose': property.purpose,
    'type': property.type,
    'bedrooms': property.bedrooms,
    'customBedrooms': property.customBedrooms.trim(),
    'area': property.area,
    'areaUnit': property.areaUnit,
    'price': property.price,
    'priceUnit': property.priceUnit,
    'location': property.location.trim(),
    'status': property.status,
    'description': property.description.trim(),
    'bathrooms': property.bathrooms.trim(),
    'imageUrl': property.imageUrl.trim(),
  };

  if (showContact) {
    final name = property.ownerName.trim();
    final phone = property.ownerPhone.trim();
    if (name.isNotEmpty || phone.isNotEmpty) {
      snapshot['contact'] = {'name': name, 'phone': phone};
    }
  }

  return snapshot;
}
