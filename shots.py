"""Take the 4 entry screenshots for Missing Link with Camoufox, and
play-test the live game with real keyboard input.

Reads shots.json in the build dir, opens each staged scene in a 1280x720
viewport, waits for html[data-shot-ready="true"], and saves a JPEG to
screenshots/. Then loads the plain game, starts it with Enter, types the
link word from the #debug state, checks it, and reports the state and any
console/page errors.
"""

import json
import sys
from pathlib import Path

from camoufox.sync_api import Camoufox

BUILD = Path('/home/hatch/workspace/makefun/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01-makefun')
BASE = 'http://127.0.0.1:8080'


def debug_state(page):
    return json.loads(page.locator('#debug').inner_text())


def main():
    shots = json.loads((BUILD / 'shots.json').read_text())
    with Camoufox(headless=True, canvas_noise=False) as browser:
        for shot in shots:
            ctx = browser.new_context(
                viewport={'width': shot['w'] if 'w' in shot else 1280,
                          'height': shot['h'] if 'h' in shot else 720},
                ignore_https_errors=True,
            )
            page = ctx.new_page()
            errors = []
            page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
            page.on('pageerror', lambda e: errors.append(str(e)))
            page.goto(BASE + '/' + shot['query'])
            # DOM attribute, not window.__shotReady: Camoufox evaluate runs in
            # a different realm from page scripts, so window globals read None.
            page.wait_for_selector('html[data-shot-ready="true"]', timeout=30000)
            page.wait_for_timeout(400)
            out = BUILD / 'screenshots' / shot['name']
            page.screenshot(path=str(out), type='jpeg', quality=76)
            state = debug_state(page)
            print(f"{shot['name']}: {out.stat().st_size} bytes, errors: {errors[:3]}, debug={state}")
            if errors:
                print('ERRORS:', errors[:10])
                sys.exit(1)
            ctx.close()

        # Live play-test: title -> start -> type the link word -> check.
        ctx = browser.new_context(
            viewport={'width': 1280, 'height': 720},
            ignore_https_errors=True,
        )
        page = ctx.new_page()
        errors = []
        page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.goto(BASE + '/')
        page.wait_for_timeout(1000)
        print('title screen:', debug_state(page))
        page.keyboard.press('Enter')  # start the game
        page.wait_for_timeout(500)
        state = debug_state(page)
        print('round 1:', state)
        link = state['linkWord']
        assert link, 'no link word in debug state'
        # Type the link word letter by letter, then Enter to check it.
        for ch in link:
            page.keyboard.press(f'Key{ch.upper()}')
            page.wait_for_timeout(60)
        page.wait_for_timeout(300)
        mid = debug_state(page)
        print('guess typed:', mid['guess'])
        assert mid['guess'] == link, f"typed guess {mid['guess']} != link {link}"
        page.keyboard.press('Enter')
        page.wait_for_timeout(400)
        after = debug_state(page)
        print('after check:', after)
        assert after['screen'] == 'roundEnd', f"expected roundEnd, got {after['screen']}"
        assert after['solved'] == 1 and after['score'] > 0, 'solve did not score'
        page.screenshot(path='/home/hatch/workspace/makefun/missing-link-live-play.jpg', type='jpeg', quality=76)
        # Enter on the round-end screen must advance to round 2.
        page.keyboard.press('Enter')
        page.wait_for_timeout(400)
        state2 = debug_state(page)
        print('round 2:', state2)
        assert state2['screen'] == 'play' and state2['round'] == 2, 'Enter did not advance to round 2'
        # Empty guess: feedback, still playing, no crash.
        page.keyboard.press('Enter')
        page.wait_for_timeout(300)
        mid2 = debug_state(page)
        print('after empty guess:', mid2)
        assert mid2['screen'] == 'play', 'empty guess left the play screen'
        # Solve round 2 the same way, via the keyboard.
        link2 = state2['linkWord']
        for ch in link2:
            page.keyboard.press(f'Key{ch.upper()}')
            page.wait_for_timeout(60)
        page.keyboard.press('Enter')
        page.wait_for_timeout(400)
        after2 = debug_state(page)
        print('round 2 solved:', after2)
        assert after2['screen'] == 'roundEnd' and after2['solved'] == 2, 'round 2 did not solve'
        if errors:
            print('ERRORS:', errors[:10])
            sys.exit(1)
        print('play-test OK, no console/page errors')


if __name__ == '__main__':
    main()
