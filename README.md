# Pop Patrol · Triple Crossing

**[Play Pop Patrol](https://parambidja.github.io/pop-patrol/)** · [Play classic 2D](https://parambidja.github.io/pop-patrol/classic.html)

Defend three bridges against waves of color-layered balloons. New games start at round 1 with 200 tokens. Place a tower on grass and hit **Start round**.

![Turrets defending a river crossing against shielded balloons](screenshots/3d.png)

Scroll to zoom, drag to pan, and right-drag to orbit the battlefield. Use **Recenter** to reset the camera.

## What’s new

Inspired by the original Bloons Tower Defense, Pop Patrol keeps the balloon color layers and adds original artwork, towers, and a branching map.

### Tougher rounds

- **Endless play** continues past round 50 as balloons get faster and tougher.
- **Two entrances, three bridges, two exits.** Balloons split up, regroup, or take the middle shortcut.
- **Bosses** arrive every fifth round. From round 10, cyan shields resist most area damage.
- **A tighter start** gives you one free Blaster and 200 tokens to cover both entrances.
- **Bigger rewards** kick in at round 20. Milestone payouts reach 2,700 tokens at round 50 and 5,200 at round 100.

### More ways to defend

- **Ten towers** mix classic dart, tack, ice, and bomb attacks with chain lightning, knockback, lasers, and more.
- **Nova** costs 4,000 tokens, twice the price of Hyper. Its direct shot pierces shields and its blast hits up to six more balloons.
- **Fifteen upgrades per tower** give you five levels each of power, speed, and range. Colored badges show what you’ve bought.
- **Four targeting modes** let you prioritize the first, strongest, last, or shielded balloons.
- **Closer placement** fits more towers around bends. The preview snaps to nearby open ground.

### Faster decisions

- **Hover over a tower** to see its attack, damage, firing speed, and range before buying.
- **Live pop rankings** number towers on the map by finishing hits. Click a row to upgrade that tower.
- **Auto-play and 2× or 4× speed** let you move through early rounds quickly.
- **Round retries** restore 30 lives and your starting setup for the round you lost. Adjust your defenses before restarting.

![Classic 2D pop rankings matching individual towers to their numbered map markers](screenshots/rankings.png)

**Controls** · Space pauses or resumes · F changes speed · L opens rankings · Shift-click places multiple towers.

Both games save separately in local storage on this device. Refreshing mid-round brings the action back paused. Press **Resume** to continue. Existing 2D runs continue under **Play classic 2D**. For offline play, download [index.html](index.html) and open it directly.

## Development

Edit `src/game.js` and `src/template.html`. Run `npm ci` and `npm run build` to rebuild the self-contained game with Three.js.
