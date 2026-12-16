import 'package:flutter_web_plugins/url_strategy.dart';

/// Web only: removes the `#` from the address bar, so pages are real paths
/// such as `/properties/abc123`.
void configureUrlStrategy() => usePathUrlStrategy();
