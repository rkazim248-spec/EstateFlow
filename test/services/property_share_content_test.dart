import 'package:estateflow/models/property.dart';
import 'package:estateflow/services/property_share_content.dart';
import 'package:flutter_test/flutter_test.dart';

Property _property({
  String name = 'ML Tower',
  String? floorNumber,
  String? condition,
  String? furnishing,
  String? features,
  String? description,
  String? bathrooms,
  String? city,
  String location = 'Soldier Bazaar',
}) {
  return Property(
    name: name,
    purpose: 'Sell',
    type: 'Apartment',
    bedrooms: '2 Bed D/D',
    area: 120,
    areaUnit: 'Sqyd',
    price: 20000000,
    priceUnit: 'Crore',
    location: location,
    city: city ?? '',
    status: 'Available',
    ownerName: 'Muhammad Ali',
    ownerPhone: '03343668598',
    bathrooms: bathrooms ?? '',
    floorNumber: floorNumber ?? '',
    condition: condition ?? '',
    furnishing: furnishing ?? '',
    features: features ?? '',
    description: description ?? '',
  );
}

void main() {
  group('buildPropertyClientSheet', () {
    test('includes all available details in the client format', () {
      final p = _property(
        bathrooms: '2',
        floorNumber: '5th Floor',
        condition: 'Renovated',
        furnishing: 'Semi-furnished',
        features: 'Lift, Backup Power, Parking',
        description: 'Corner plot with balcony.',
      );
      final msg = buildPropertyClientSheet(p);

      expect(msg, contains('🏡 *PROPERTY DETAILS*'));
      expect(msg, contains('*ML Tower*'));
      expect(msg, contains('📍 *Location:* Soldier Bazaar'));
      expect(msg, contains('🏢 *Property Type:* Apartment'));
      expect(msg, contains('📋 *Purpose:* For Sale'));
      // Crore formatting: 2,00,000,000 → displayed in the price unit.
      expect(msg, contains('💰 *Demand:* PKR 20,000,000 Crore'));
      expect(msg, contains('🛏 *Bedrooms:* 2 Bed D/D'));
      expect(msg, contains('🚿 *Bathrooms:* 2'));
      expect(msg, contains('📐 *Area:* 120 Sqyd'));
      expect(msg, contains('🏢 *Floor:* 5th Floor'));
      expect(msg, contains('🔧 *Condition:* Renovated'));
      expect(msg, contains('🪑 *Furnishing:* Semi-furnished'));
      expect(msg, contains('✨ *Features:* Lift, Backup Power, Parking'));
      expect(msg, contains('📌 *Status:* Available'));
      expect(msg, contains('📝 *Description:*'));
      expect(msg, contains('Corner plot with balcony.'));
      expect(msg, contains('👤 *CONTACT DETAILS*'));
      expect(msg, contains('*Contact Person:* Muhammad Ali'));
      expect(msg, contains('📞 *Phone:* 03343668598'));
      expect(msg, contains('━━━━━━━━━━━━━━━━━━'));
      expect(msg, contains('*Shared via EstateFlow*'));
    });

    test('omits empty fields — no blank lines or placeholder text', () {
      final p = _property();
      final msg = buildPropertyClientSheet(p);

      expect(msg, isNot(contains('Floor:')));
      expect(msg, isNot(contains('Condition:')));
      expect(msg, isNot(contains('Furnishing:')));
      expect(msg, isNot(contains('Features:')));
      expect(msg, isNot(contains('Description:')));
      // No stray empty label lines: every non-separator line is used.
      final lines = msg.split('\n');
      final labelLines = lines
          .where((l) => l.startsWith('📐') || l.startsWith('💰'))
          .toList();
      // Area present, price present (non-zero price).
      expect(labelLines.length, 2);
    });

    test('skips the price line when the price is zero', () {
      final p = Property(
        name: 'Free Plot',
        purpose: 'Rent',
        type: 'Plot',
        bedrooms: 'Custom',
        customBedrooms: '1 Bed',
        area: 20,
        areaUnit: 'Marla',
        price: 0,
        priceUnit: 'Thousand Per Month',
        location: 'DHA Phase 5',
        status: 'Available',
        ownerName: '',
        ownerPhone: '',
      );
      final msg = buildPropertyClientSheet(p, agentName: 'Karan', agentPhone: '03001234567');

      expect(msg, isNot(contains('Demand:')));
      expect(msg, contains('📋 *Purpose:* For Rent'));
      // Owner fields empty → agent details used.
      expect(msg, contains('*Contact Person:* Karan'));
      expect(msg, contains('📞 *Phone:* 03001234567'));
      expect(msg, contains('🛏 *Bedrooms:* 1 Bed'));
      expect(msg, contains('📐 *Area:* 20 Marla'));
    });

    test('never leaks internal identifiers into the message', () {
      final p = Property(
        id: 'doc-id-123',
        name: 'Secret Villa',
        purpose: 'Sell',
        type: 'House',
        bedrooms: '3 Bed D/D',
        area: 400,
        areaUnit: 'Sqyd',
        price: 5000000,
        priceUnit: 'Lakh',
        location: 'Bahria Town',
        status: 'Available',
        ownerName: 'A. Owner',
        ownerPhone: '03000000000',
        ownerId: 'owner-uid-999',
        shareToken: 'tok-abc',
      );
      final msg = buildPropertyClientSheet(p);
      expect(msg, isNot(contains('doc-id-123')));
      expect(msg, isNot(contains('owner-uid-999')));
      expect(msg, isNot(contains('tok-abc')));
      expect(msg, contains('Bahria Town'));
    });
  });

  group('location + city combination', () {
    test('joins city onto the location line when separate', () {
      final p = _property(city: 'Karachi');
      final msg = buildPropertyClientSheet(p);
      expect(msg, contains('📍 *Location:* Soldier Bazaar, Karachi'));
    });

    test('does not duplicate the city when it is already in the location', () {
      final p = _property(city: 'Karachi', location: 'Soldier Bazaar, Karachi');
      final msg = buildPropertyClientSheet(p);
      // Should appear exactly once.
      final matches = msg.split('Karachi').length - 1;
      expect(matches, 1);
    });

    test('uses only the city when the location is empty', () {
      final p = _property(city: 'Lahore', location: '');
      final msg = buildPropertyClientSheet(p);
      expect(msg, contains('📍 *Location:* Lahore'));
    });

    test('SMS variant uses the same combined location', () {
      final p = _property(city: 'Karachi');
      final msg = buildPropertySmsSheet(p);
      expect(msg, contains('Location: Soldier Bazaar, Karachi'));
    });
  });

  group('buildPropertySmsSheet', () {
    test('produces a compact variant without emojis or separators', () {
      final p = _property();
      final msg = buildPropertySmsSheet(p);
      expect(msg, contains('PROPERTY: ML Tower'));
      expect(msg, contains('Location: Soldier Bazaar'));
      expect(msg, contains('Type: Apartment | For Sale'));
      expect(msg, contains('Demand: PKR 20,000,000 Crore'));
      expect(msg, contains('Bedrooms: 2 Bed D/D'));
      expect(msg, contains('Contact: Muhammad Ali 03343668598'));
      expect(msg, isNot(contains('🏡')));
      expect(msg, isNot(contains('━')));
      expect(msg.length, lessThan(400));
    });
  });
}

