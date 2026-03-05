GrokBlock!

A userscript for X (Twitter) that automatically blocks any account whose tweets mention `@grok` indiscriminately.

## What does it do?

- Scans your timeline for tweets containing `@grok` and blocks the author automatically
- Draggable, always-on-top UI overlay showing a live blocked count
- Auto-scroll option to let it rip in a list
- Start/Stop toggle

## Installation

1. Install the [Tampermonkey](https://www.tampermonkey.net/) extension (Tested on Firefox, it'll probably work on Chromium based too, rest I have no idea)
2. 'Create a new script' in the Tampermonkey dashboard
3. Paste the contents of `X Auto-Blocker (@grok) v1.4-1.4.user.js` and save
   - Alternatively, drag and drop the js file onto the Tampermonkey dashboard

## How to Use:

1. When you browse "X" a small panel will appear in the top-left corner of the page
3. Click 'Start' to begin scanning; the counter will increment as accounts are blocked
4. Toggle 'Smooth Scroll' on/off to control automatic page scrolling

## Notes

- The script only blocks accounts whose tweets contain the literal string `@grok` (case-insensitive)
- Blocking is performed through X's native UI actions, so standard rate limits apply, I'm not responsible for your accounts well being.


## License

See [LICENSE.md](LICENSE.md)
