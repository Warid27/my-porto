# Design 3D preview

Branch `design3d` adds a standalone 3D portfolio preview at `public/design3d/index.html`.
Astro copies `public/` as-is, so after a preview build it is served at `/design3d/`.

It does not replace the current homepage, blog pages, contact function, or production deploy.
Promote it only after review, by porting the hero and blog sections into Astro components.
