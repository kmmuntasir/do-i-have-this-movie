# Chrome Web Store listing text

Copy each block into the matching dashboard field. Keep brand names to a minimum: a description that lists many of them was rejected as keyword spam.

## Description

Do I Have This Movie? shows a small badge on movie posters when the movie is already in your own media library.

Browse Netflix, IMDb or YTS as usual. Titles you already own get a badge, on browse pages, detail pages and "similar movies" lists. No more searching your library by hand.

FEATURES
- Works with Jellyfin, Emby and Plex, and with a local movie folder you pick in settings
- Matches by title and year, tolerating punctuation and naming differences
- Add extra sites in settings when a supported site moves to a new domain
- Handles pages that load content as you scroll
- Your server address and API key stay in your browser and your own Chrome account. Sync can be turned off in settings
- Open source (GPL-3.0): https://github.com/kmmuntasir/do-i-have-this-movie

SETUP
Open the extension's settings, enable a source, enter its server URL and API key, click Test, then Save. Chrome asks once to allow access to your server's address.

This is a convenience tool for organizing a personal media collection. It does not download, stream, host or link to any content, and does not promote piracy. Not affiliated with any of the mentioned websites or tools.

## Single purpose

Show a badge on movies and shows on Netflix, IMDb, YTS, Made2Seed, yFetch and Goojara pages, and on similar sites the user adds, that are already in the user's own Jellyfin, Emby, Plex or local library.

## Permission justifications

- storage: saves the user's media server settings and the local movie file-name index.
- scripting: registers the badge content script on the extra sites the user adds in settings.
- Host permission: requested at runtime, one host at a time. (1) The media server address the user enters, to query it for matching titles. (2) Each extra site the user adds, to read movie titles and show the badge there. Both are chosen by the user, so they cannot be listed in advance.
- Content scripts (Netflix, IMDb, YTS, Made2Seed, yFetch, Goojara domains): read movie titles on the page and show the badge.
- Remote code: No. All code is in the package.

## Data usage (Privacy practices)

- Nothing collected. The developer receives no data: settings and API keys stay in the browser (or the user's own Chrome sync, which also holds the extra sites list) and are sent only to the user's own media server.
- Certify: not sold or transferred to third parties; not used for unrelated purposes; not used for creditworthiness or lending.

## Links

- Privacy policy: https://github.com/kmmuntasir/do-i-have-this-movie/blob/main/PRIVACY.md
- Homepage: https://github.com/kmmuntasir/do-i-have-this-movie
- Support: https://github.com/kmmuntasir/do-i-have-this-movie/issues
- Category: Lifestyle > Entertainment. Language: English.
