# Content to confirm

Facts on the site come only from this repo, the owner's GitHub account (Warid27) and the live project pages. Where a source didn't settle something, it is listed here. Items marked in `data/projects.json` carry a `todo` field that the site does not render.

| Where | What is missing or unsure |
|---|---|
| `projects.json` · Pemiyos | What Pemiyos does, who it is for, and which parts you built. The live page shows only its title to a text reader. |
| `projects.json` · Saga Advisor | Your role, and whether the frontend is Next.js (the repo is `saga-advisor-frontend`). |
| `projects.json` · BOOMSMEA | The LKS level (regional, provincial or national) and the stack. GitHub lists the repo as mostly PHP; the old site said pure HTML, CSS and JS. |
| `projects.json` · CHAILLUBOT | Which part of the team site you built. |
| `contact.json` · email | `warid@al-warid.web.id` sits on the older domain. Confirm it still receives mail. |
| `timeline.json` | Month and end date of the PT Teknoreka Inovasi internship, and graduation year from SMKN 2 Kota Magelang. |
| `blog.json` · picked posts | The home page shows three tech posts picked by slug. Change the picks, or switch to the newest posts, in the admin. The post with a vulgar word in its title is on the hide list. |
| `projects.json` · Bandar Nusa, Arena Interaktif, Lentera, Streak, Saga Advisor, Pemiyos | Their repositories are private, so they show no code link. Add a `repo` if one becomes public. |
| `src/assets/projects/` · NUI Hand Tracking | No screenshot yet. The capture browser had no webcam or WebGL, so the live page showed only an error. Add one from your own device as `nui.jpg` and set `"image": "nui.jpg"` in `projects.json`. |
| `src/assets/projects/` · Pemiyos | The screenshot is the sign-in page, the only screen open without an account. A screenshot from inside the app would show it better. |
| `src/assets/projects/` · Crossy Road Three.js | The character preview is empty because the capture browser had no WebGL. A screenshot from your device would show the 3D scene. |
| `video/` · Crossy Road and NUI | No preview video. Both need WebGL, and NUI also needs a webcam, which the recording browser lacked. A screen recording from your own device can be cut into frames under `video/public/frames/<id>/` and rendered the same way. |
| `video/` · Pemiyos | The loop shows only the splash screen and the sign-in page, since the app needs an account. Frames from inside the app would show more. |

