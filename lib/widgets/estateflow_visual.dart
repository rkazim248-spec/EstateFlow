import 'package:flutter/material.dart';

import '../core/visual_assets.dart';

class EstateFlowVisual extends StatelessWidget {
  const EstateFlowVisual({super.key, this.height = 150, this.label = 'EstateFlow workspace'});

  final double height;
  final String label;

  @override
  Widget build(BuildContext context) {
    final scheme = Theme.of(context).colorScheme;
    return ClipRRect(
      borderRadius: BorderRadius.circular(20),
      child: SizedBox(
        height: height,
        width: double.infinity,
        child: Stack(
          fit: StackFit.expand,
          children: [
            Image.network(
              VisualAssets.workspaceInterior,
              fit: BoxFit.cover,
              errorBuilder: (_, _, _) => ColoredBox(color: scheme.primaryContainer),
              loadingBuilder: (context, child, progress) => progress == null
                  ? child
                  : ColoredBox(color: scheme.primaryContainer),
            ),
            DecoratedBox(
              decoration: BoxDecoration(
                gradient: LinearGradient(
                  begin: Alignment.topCenter,
                  end: Alignment.bottomCenter,
                  colors: [Colors.black.withValues(alpha: .04), Colors.black.withValues(alpha: .58)],
                ),
              ),
            ),
            Positioned(
              left: 16,
              right: 16,
              bottom: 14,
              child: Text(
                label,
                style: Theme.of(context).textTheme.labelLarge?.copyWith(
                      color: Colors.white,
                      fontWeight: FontWeight.w700,
                    ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
