import 'package:estateflow/models/property.dart';
import 'package:estateflow/services/property_sharing.dart';
import 'package:flutter_test/flutter_test.dart';

Property _property() => const Property(
  id: 'p1',
  name: 'House in DHA',
  purpose: 'Sell',
  type: 'House',
  bedrooms: '3 Bed D/D',
  area: 10,
  areaUnit: 'Marla',
  price: 250,
  priceUnit: 'Lakh',
  location: 'Lahore',
  status: 'Available',
  ownerName: 'Ali',
  ownerPhone: '0300 1234567',
  description: 'Near park',
);

void main() {
  group('whatsappPhoneNumber', () {
    test('adds the country code to a local number', () {
      expect(whatsappPhoneNumber('0300 1234567'), '923001234567');
      expect(whatsappPhoneNumber('0300-1234567'), '923001234567');
    });

    test('keeps a number that already has the country code', () {
      expect(whatsappPhoneNumber('+92 300 1234567'), '923001234567');
      expect(whatsappPhoneNumber('00923001234567'), '923001234567');
    });

    test('rejects empty and too-short numbers', () {
      expect(whatsappPhoneNumber(''), '');
      expect(whatsappPhoneNumber('12345'), '');
    });
  });

  group('whatsappUri', () {
    test('builds a chat link with the text', () {
      final uri = whatsappUri('03001234567', 'Hello there')!;
      expect(uri.toString(), 'https://wa.me/923001234567?text=Hello%20there');
    });

    test('is null without a usable number', () {
      expect(whatsappUri('12', 'Hello'), isNull);
    });
  });

  group('buildPropertyShareMessage', () {
    test('includes the public facts only, no link', () {
      const property = Property(
        id: 'p1',
        name: 'House in DHA',
        purpose: 'Sell',
        type: 'House',
        bedrooms: '3 Bed D/D',
        area: 10,
        areaUnit: 'Marla',
        price: 250,
        priceUnit: 'Lakh',
        location: 'Lahore',
        status: 'Available',
        ownerName: 'Ali',
        ownerPhone: '03001234567',
        ownerCondition: 'Cash only',
        brokerName: 'Broker Bob',
        brokerPhone: '03112223333',
        description: 'Near park',
      );
      final text = buildPropertyShareMessage(property);
      expect(text, contains('House in DHA'));
      expect(text, isNot(contains('https://example.com')));
      expect(text, isNot(contains('Cash only')));
      expect(text, isNot(contains('Broker Bob')));
      expect(text, isNot(contains('03112223333')));
      expect(text, isNot(contains('03001234567')));
    });
  });

  test('generateShareToken is long and URL-safe', () {
    final token = generateShareToken();
    expect(token.length, greaterThanOrEqualTo(20));
    expect(token, isNot(contains('/')));
    expect(token, isNot(contains('+')));
  });

  test('buildPublicSnapshot omits contact unless asked', () {
    final property = _property();
    expect(buildPublicSnapshot(property, showContact: false), isNot(contains('contact')));
    final withContact = buildPublicSnapshot(property, showContact: true);
    expect(withContact['contact'], {'name': 'Ali', 'phone': '0300 1234567'});
    expect(withContact, isNot(contains('ownerId')));
  });
}
