# What changed

Times are frames per second on an RTX 5060 laptop unless stated. No integrated graphics chip or real phone has been measured yet.

## Performance (23 Dec 2026)

Same view, 1920 x 1080, High. Drawing commands, triangles and graphics time per frame.

| Place | Before | After |
|---|---|---|
| Home street | 1,092 / 14.0 M / 7.0 ms | 607 / 5.0 M / 5.2 ms |
| 300 Feet road | 804 / 14.6 M / 6.8 ms | 513 / 3.8 M / 4.8 ms |
| Main avenue | 700 / 6.3 M / 4.7 ms | 330 / 2.6 M / 3.7 ms |
| Jamuna Future Park | 375 / 5.3 M / 4.3 ms | 232 / 0.8 M / 2.6 ms |

- The water reflection is drawn only when the graphics card reports water in the picture.
- Trees, traffic, balconies and roof parts outside the view are no longer sent.
- Shaders with the same text are shared (240 down to 88) and prepared on the loading screen.
- Low, Medium, High, Ultra and Auto, with drawing resolution that follows measured frame time.

## On foot (24 Dec 2026)

- New third-person camera with wall and car avoidance, zoom and smooth changes between driving and walking.
- Walking and running follow measured human gait. Step rate at 1.5 m/s is 126 a minute, at 4.3 m/s 169.
- Getting in and out with opening doors. Any standing car, SUV, van, bus, truck or CNG can be driven, and cars left behind stay.
- The menu pauses the game. Phones and tablets always show the game sideways.

Sources for the gait: step rate and stride by speed, J NeuroEng Rehabil 2007 4:10, table 1; joint angles, PMC555760, table 3; stance share, Am J Sports Med 1980 8(5):345-50.

Earlier versions are kept in the branches `backup-before-optimization` and `backup-before-third-person`.
