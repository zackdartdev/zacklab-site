# ZackLab · Consulting website

[Live site](https://zacklab.vercel.app) · [Method](metodo.html) · [Projects](projetos.html) · [Contact](contato.html)

Each page is a standalone HTML document. Scripts, styles and images live in `assets/`.

## Terminal

Run these commands from the repository root.

```sh
# Python 3 · Press Ctrl+C to stop the server
python -m http.server 8000 --bind 127.0.0.1 --directory "."
```

## Published build

`published/` holds the exact files served at [zacklab.vercel.app](https://zacklab.vercel.app), including the 3D lab, its axolotl mascot and the Terraform Hub section. The site is available in Portuguese (`/`), English (`/en/`), French (`/fr/`) and German (`/de/`). The pages in the repository root are the earlier multipage version.

```sh
python -m http.server 8001 --bind 127.0.0.1 --directory "published"
```

The version published before the 3D lab is kept under the tag [`backup-before-lab`](https://github.com/zackdartdev/zacklab-site/tree/backup-before-lab/published).

## Development notes

Open the [local preview](http://127.0.0.1:8000/index.html). Follow the links to the contact page and return using browser history. Then open [projects](http://127.0.0.1:8000/projetos.html) in a new tab and verify that its images load independently.

The background in `assets/js/bg.js` checks `prefers-reduced-motion`. Test changes with reduced motion both enabled and disabled.
