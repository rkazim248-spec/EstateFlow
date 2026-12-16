import 'dart:async';

/// Combines several record streams into one list stream.
///
/// The visible list is the union of the latest list from each source, so one
/// denied or failed source does not hide the records of the other source.
Stream<List<T>> mergeRecordStreams<T>(List<Stream<List<T>>> sources) {
  late final StreamController<List<T>> controller;
  final latest = List<List<T>?>.filled(sources.length, null);
  final subscriptions = <StreamSubscription<List<T>>>[];
  var finished = 0;

  void emit() {
    if (controller.isClosed) return;
    final merged = <T>[];
    for (final list in latest) {
      if (list != null) merged.addAll(list);
    }
    controller.add(List<T>.unmodifiable(merged));
  }

  void onDone() {
    finished++;
    if (finished == sources.length && !controller.isClosed) {
      controller.close();
    }
  }

  controller = StreamController<List<T>>(
    onListen: () {
      for (var index = 0; index < sources.length; index++) {
        final source = sources[index];
        subscriptions.add(
          source.listen(
            (list) {
              latest[index] = list;
              emit();
            },
            onError: (Object _) {
              // A failing source (for example a rules denial) only clears its
              // own records; the other sources keep showing theirs.
              latest[index] = <T>[];
              emit();
            },
            onDone: onDone,
          ),
        );
      }
    },
    onCancel: () async {
      for (final subscription in subscriptions) {
        await subscription.cancel();
      }
    },
  );

  return controller.stream;
}
