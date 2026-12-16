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

/// Builds the ready-to-send message for a shared property.
///
/// Only public listing facts appear here. Owner conditions and broker
/// details are never included.
String buildPropertyShareMessage(Property property) {
  return [
    '🏠 *${property.name}*',
    if (property.location.isNotEmpty) '📍 Location: ${property.location}',
    '💰 Price: ${property.priceLabel}',
    if (property.type.isNotEmpty) '🏷️ Type: ${property.type}',
    if (property.resolvedBedrooms.isNotEmpty)
      '🛏️ Bedrooms: ${property.resolvedBedrooms}',
    if (property.area > 0) '📏 Area: ${property.areaLabel}',
    if (property.description.isNotEmpty)
      '\n📝 Details:\n${property.description}',
  ].join('\n');
}

/// Turns a typed phone number into the digits WhatsApp needs.
///
/// Local Pakistani numbers start with `0`. WhatsApp needs the country code
/// instead, for example `03001234567` becomes `923001234567`. A number that
/// is too short, or has no usable digits, returns an empty string.
String whatsappPhoneNumber(String raw) {
  var digits = raw.replaceAll(RegExp(r'[^0-9]'), '');
  if (digits.startsWith('00')) digits = digits.substring(2);
  if (digits.startsWith('0')) digits = '92${digits.substring(1)}';
  if (digits.length < 10 || digits.length > 15) return '';
  return digits;
}

/// Builds a WhatsApp chat link for [rawPhone] with [text] pre-filled.
///
/// Returns null when the number cannot be used, so the caller can copy the
/// message instead of opening a broken page.
Uri? whatsappUri(String rawPhone, String text) {
  final phone = whatsappPhoneNumber(rawPhone);
  final encoded = Uri.encodeComponent(text);
  if (phone.isEmpty) return null;
  return Uri.parse('https://wa.me/$phone?text=$encoded');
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
