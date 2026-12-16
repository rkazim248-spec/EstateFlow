/// Builds the property sharing payloads.
///
/// Kept platform-free so the native and web share services (and the
/// dialog's preview) all render the exact same content.
library;

import '../models/property.dart';

/// Joins the [Property.location] and [Property.city] into one readable line,
/// without duplicating the city when it is already part of the location.
String _locationLine(Property p) {
  final city = p.city.trim();
  var location = p.location.trim();
  if (city.isNotEmpty &&
      !location.toLowerCase().contains(city.toLowerCase())) {
    location = location.isEmpty ? city : '$location, $city';
  }
  return location;
}

/// Full client-focused property sheet (WhatsApp / Email / Messenger /
/// Telegram / native share sheet).
String buildPropertyClientSheet(
  Property p, {
  String? agentName,
  String? agentPhone,
}) {
  final sep = '━━━━━━━━━━━━━━━━━━';
  final purposeLabel = p.purpose == 'Sell' ? 'For Sale' : 'For Rent';

  // Price line — only when the price is non-zero
  final priceLine =
      p.price == 0 ? '' : 'PKR ${formatAmount(p.price)} ${p.priceUnit}';

  // Contact: prefer the owner's details, fall back to the agent's
  final contactName = p.ownerName.isNotEmpty ? p.ownerName : (agentName ?? '');
  final contactPhone =
      p.ownerPhone.isNotEmpty ? p.ownerPhone : (agentPhone ?? '');

  final lines = <String>[
    '🏡 *PROPERTY DETAILS*',
    '',
    '*${p.name.isNotEmpty ? p.name : 'Property'}*',
    '',
    sep,
    '',
    '📍 *Location:* ${_locationLine(p).isNotEmpty ? _locationLine(p) : 'Not specified'}',
    '🏢 *Property Type:* ${p.type}',
    '📋 *Purpose:* $purposeLabel',
    if (priceLine.isNotEmpty) '💰 *Demand:* $priceLine',
    if (p.resolvedBedrooms.isNotEmpty) '🛏 *Bedrooms:* ${p.resolvedBedrooms}',
    if (p.bathrooms.isNotEmpty) '🚿 *Bathrooms:* ${p.bathrooms}',
    if (p.area > 0) '📐 *Area:* ${p.areaLabel}',
    if (p.floorNumber.isNotEmpty) '🏢 *Floor:* ${p.floorNumber}',
    if (p.condition.isNotEmpty) '🔧 *Condition:* ${p.condition}',
    if (p.furnishing.isNotEmpty) '🪑 *Furnishing:* ${p.furnishing}',
    if (p.features.isNotEmpty) '✨ *Features:* ${p.features}',
    if (p.status.isNotEmpty) '📌 *Status:* ${p.status}',
    if (p.description.isNotEmpty) ...[
      '',
      '📝 *Description:*',
      p.description,
    ],
    '',
    sep,
    '',
    '👤 *CONTACT DETAILS*',
    '',
    if (contactName.isNotEmpty) '*Contact Person:* $contactName',
    if (contactPhone.isNotEmpty) '📞 *Phone:* $contactPhone',
    '',
    sep,
    '',
    'Thank you for your interest in this property.',
    '',
    '*Shared via EstateFlow*',
  ];
  return lines.join('\n');
}

/// Concise SMS variant (no emojis, no separators) that fits one or two
/// SMS segments.
String buildPropertySmsSheet(
  Property p, {
  String? agentName,
  String? agentPhone,
}) {
  final purposeLabel = p.purpose == 'Sell' ? 'For Sale' : 'For Rent';
  final priceLine =
      p.price == 0 ? '' : 'PKR ${formatAmount(p.price)} ${p.priceUnit}';
  final contactName = p.ownerName.isNotEmpty ? p.ownerName : (agentName ?? '');
  final contactPhone =
      p.ownerPhone.isNotEmpty ? p.ownerPhone : (agentPhone ?? '');

  final parts = <String>[
    'PROPERTY: ${p.name.isNotEmpty ? p.name : 'Listing'}',
    'Location: ${_locationLine(p)}',
    'Type: ${p.type} | $purposeLabel',
    if (priceLine.isNotEmpty) 'Demand: $priceLine',
    if (p.resolvedBedrooms.isNotEmpty) 'Bedrooms: ${p.resolvedBedrooms}',
    if (p.area > 0) 'Area: ${p.areaLabel}',
    if (p.status.isNotEmpty) 'Status: ${p.status}',
    if (contactPhone.isNotEmpty)
      'Contact: ${contactName.isNotEmpty ? '$contactName ' : ''}$contactPhone',
  ];
  return parts.where((s) => s.isNotEmpty).join('\n');
}
