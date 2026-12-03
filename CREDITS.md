# Credits

The Built on page (`/built-on/`) is drawn from `credits.json`. To add a tool, add one object under the right group (name, one line on what PHLASMA uses it for, licence, link). Only list what is actually used, and take the licence from the project's own licence file. Move anything unconfirmed to `pending`.

Check before you push: `python3 -c "import json;json.load(open('credits.json'))"`.
