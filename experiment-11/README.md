# Experiment 11

Simple photo page covering cache headers, minified CSS/JS, and lazy-loaded photos. Selected photos stay in your browser; they are not sent to a server.

## Run and test

1. In Terminal: `cd /Users/dimple/Desktop/niti/web-designing/experiment-11`
2. Start it: `python3 preview_server.py`, then open http://localhost:8000.
3. Select several photos. Open Chrome DevTools with **Option+Command+I**, choose **Network**, and reload.
4. Open `style.min.css` and `script.min.js`; under **Headers**, find `Cache-Control`. Reload again with **Disable cache** unchecked to see cached assets.
5. Inspect a photo in **Elements** for `loading="lazy"`. With large photos selected, watch **Network** as you scroll through the page to see image previews load near the viewport.

The local preview server simulates the cache rules in `_headers`. Netlify applies `_headers` when deployed. For Netlify, use **Base directory** `experiment-11`, no build command, and **Publish directory** `.`. [Netlify custom headers](https://docs.netlify.com/manage/routing/headers/).
