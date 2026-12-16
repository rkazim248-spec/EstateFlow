import 'dart:math' as math;
import 'package:flutter/material.dart';

/// The official Google "G" mark, vector-drawn with exact paths for pixel-perfect rendering across all viewports.
class GoogleLogo extends StatelessWidget {
  const GoogleLogo({super.key, this.size = 20});

  final double size;

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      width: size,
      height: size,
      child: AspectRatio(
        aspectRatio: 1,
        child: CustomPaint(painter: _GoogleLogoPainter()),
      ),
    );
  }
}

class _GoogleLogoPainter extends CustomPainter {
  @override
  void paint(Canvas canvas, Size size) {
    final side = math.min(size.width, size.height);
    if (side <= 0) return;

    canvas.save();
    canvas.translate((size.width - side) / 2, (size.height - side) / 2);
    canvas.scale(side / 48.0, side / 48.0);

    final paint = Paint()
      ..style = PaintingStyle.fill
      ..isAntiAlias = true;

    // Blue
    paint.color = const Color(0xFF4285F4);
    final blue = Path()
      ..moveTo(45.12, 24.5)
      ..relativeCubicTo(0, -1.56, -0.14, -3.06, -0.4, -4.5)
      ..lineTo(24, 20)
      ..relativeLineTo(0, 8.51)
      ..relativeLineTo(11.84, 0)
      ..relativeCubicTo(-0.51, 2.75, -2.06, 5.08, -4.39, 6.64)
      ..relativeLineTo(0, 5.52)
      ..relativeLineTo(7.1, 0)
      ..relativeCubicTo(4.16, -3.83, 6.57, -9.47, 6.57, -16.17)
      ..close();
    canvas.drawPath(blue, paint);

    // Green
    paint.color = const Color(0xFF34A853);
    final green = Path()
      ..moveTo(24, 46)
      ..relativeCubicTo(5.94, 0, 10.92, -1.97, 14.55, -5.33)
      ..relativeLineTo(-7.1, -5.52)
      ..relativeCubicTo(-1.97, 1.32, -4.49, 2.1, -7.45, 2.1)
      ..relativeCubicTo(-5.73, 0, -10.58, -3.87, -12.31, -9.07)
      ..lineTo(4.34, 28.18)
      ..relativeLineTo(0, 5.7)
      ..arcToPoint(
        const Offset(24, 46),
        radius: const Radius.circular(21.99),
        largeArc: false,
        clockwise: false,
      )
      ..close();
    canvas.drawPath(green, paint);

    // Yellow
    paint.color = const Color(0xFFFBBC05);
    final yellow = Path()
      ..moveTo(11.69, 28.18)
      ..arcToPoint(
        const Offset(11, 24),
        radius: const Radius.circular(13.2),
        largeArc: false,
        clockwise: true,
      )
      ..relativeCubicTo(0, -1.45, 0.25, -2.86, 0.69, -4.18)
      ..relativeLineTo(0, -5.7)
      ..lineTo(4.34, 14.12)
      ..arcToPoint(
        const Offset(2, 24),
        radius: const Radius.circular(21.99),
        largeArc: false,
        clockwise: false,
      )
      ..relativeCubicTo(0, 3.55, 0.85, 6.91, 2.34, 9.88)
      ..relativeLineTo(7.35, -5.7)
      ..close();
    canvas.drawPath(yellow, paint);

    // Red
    paint.color = const Color(0xFFEA4335);
    final red = Path()
      ..moveTo(24, 10.75)
      ..relativeCubicTo(3.23, 0, 6.13, 1.11, 8.41, 3.29)
      ..relativeLineTo(6.31, -6.31)
      ..cubicTo(34.91, 4.18, 29.93, 2, 24, 2)
      ..arcToPoint(
        const Offset(4.34, 14.12),
        radius: const Radius.circular(21.99),
        largeArc: false,
        clockwise: false,
      )
      ..relativeLineTo(7.35, 5.7)
      ..relativeCubicTo(1.73, -5.2, 6.58, -9.07, 12.31, -9.07)
      ..close();
    canvas.drawPath(red, paint);

    canvas.restore();
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}
