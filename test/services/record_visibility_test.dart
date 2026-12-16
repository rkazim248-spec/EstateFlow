import 'package:estateflow/services/record_visibility.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  group('isRecordVisible', () {
    test('shows the signed-in user\'s own record', () {
      expect(isRecordVisible({'ownerId': 'user-a'}, 'user-a'), isTrue);
    });

    test('hides another user\'s record', () {
      expect(isRecordVisible({'ownerId': 'user-b'}, 'user-a'), isFalse);
    });

    test('shows a legacy record without an ownerId key', () {
      expect(isRecordVisible({'name': 'Old listing'}, 'user-a'), isTrue);
    });

    test('shows a legacy record with an empty ownerId', () {
      expect(isRecordVisible({'ownerId': ''}, 'user-a'), isTrue);
    });

    test('shows a legacy record with a null ownerId', () {
      expect(isRecordVisible({'ownerId': null}, 'user-a'), isTrue);
    });
  });
}
