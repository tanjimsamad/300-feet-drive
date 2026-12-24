# 300 Feet Drive

An open-world driving game that runs in the browser. It is set in Bashundhara, Dhaka, and on the 300 Feet road.

Play: https://tanjimsamad.github.io/300-feet-drive/

- **Free drive** through the mapped streets of Bashundhara, and get out to walk
- **Race** from Kuril to Kanchan Bridge against three rivals
- Traffic that changes with the hour, day and night

**Controls:** W A S D or arrow keys to drive, mouse to look, Space for the handbrake, C for the camera, R to go back to the road, E to get in or out, M for the menu. On a phone the game always shows sideways, even when the phone itself is held to portrait; use the buttons on the screen.

## On foot

E gets out of the car, braking to a stop first if it is moving, and gets into any car standing within reach: sports car, car, SUV, van, bus, truck or CNG. A car left behind stays where it was parked. W A S D walks, Shift runs, Space jumps, the mouse turns the camera, the wheel moves it closer or further and V switches to the first-person view.

`onfoot.js` holds the third-person camera (wall and car avoidance) and the steps for getting in and out. `rides.js` makes the traffic models drivable and `doors.js` cuts opening doors into them. `player.js` animates the character: step rate and stride length follow measured human gait at each speed, and the legs are solved so that the planted foot does not slide.

## Graphics

The menu has Low, Medium, High, Ultra and Auto. Auto starts from what the device looks capable of, then follows the measured frame time: it adjusts the drawing resolution in small steps first and changes the level only when that is not enough. The choice is remembered. `?graphics=low` (or medium, high, ultra, auto) in the address sets it from outside.

Add `?debug` to the address, or press F3, for frame rate, script and graphics time, draw calls and memory.

It needs a browser with WebGL 2 and hardware acceleration. On a laptop with two graphics cards, the browser may be running on the slower one: in Windows, Settings, System, Display, Graphics, set the browser to High performance.

`perf.js` holds the levels, the automatic choice and view culling; `debug.js` is the read-out and is only loaded when asked for.

## Credits

Streets, building outlines, water and place names: © OpenStreetMap contributors, Open Database License. Building heights, colours and trees are estimates, and traffic is simulated.

Skies and surfaces: Poly Haven (CC0). People: Microsoft Rocketbox (MIT). Trees: ez-tree (MIT). Sports car: adapted from Car Concept by the Khronos Group and contributors (CC BY 4.0), with parts simplified and logos removed. Built with three.js (MIT).
