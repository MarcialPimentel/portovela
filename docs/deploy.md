# The website (portovela.marz.gg)

Marz said "not unlisted just put it up and make it live whenever it's ready" on 2026-12-30. Once the steps below are done, every merge to `main` puts the new build there by itself, after the tests pass and a full rehearsal on GitHub's own computer.

- **Who can play:** anyone. It's a normal public page, so search engines may list it. marz.gg doesn't link to it.
- **What they need:** a computer with a mouse.
- **Which build:** https://portovela.marz.gg/build.txt, such as "Build 12 abc1234".

## Turning it on (once)

1. **The address (Marz, done 2026-12-30):** an **A** record in SiteGround named `portovela`, pointing at the server.
2. **GitHub's key (Marz, done 2026-12-30):** two repo secrets, `DROPLET_HOST` and `DROPLET_SSH_KEY`.
3. **Add Portovela to the server (Studio Head, on Marz's yes).** Check that the server has at least 500 MB of memory free and a load under 0.7, and that nobody is mid-match. Then:

   ```bash
   scp deploy/hub/add-to-hub.sh deploy@<server IP>:/opt/hub/add-portovela.sh
   ssh deploy@<server IP> "bash /opt/hub/add-portovela.sh"
   ```

   It ends with **Done.** If it says **ERROR**, it has put everything back as it was. Then put the same two blocks in the hub repo.
4. **Turn it on (Studio Head).** Only when a build is ready: tests are green, the Studio Head has reviewed it, and a hidden playthrough works, saving included, and runs smoothly at the village's real size. The 1,000-person crowd test doesn't hold it back. Set the repo variable `SITE_LIVE` to `yes`, then run the **Tests** workflow on `main`.

## Later

- **Pause updates:** change `SITE_LIVE` to `no`. The site keeps the build it has.
- **Go back to an older build:** open that build's run on `main` in GitHub's **Actions** tab, then **Re-run all jobs**. The next merge replaces it, so pause updates too.
- **Take it offline (Claude):** on the server, `cd /opt/hub && docker compose stop portovela`.
- **A red "publish" step:** if it failed while putting the build on the server, the site still has the last build. If it failed at "Check the live site", the new build is up but something's wrong with it.

## How it works (for Claude)

- Copied from Handyland's website on 2026-12-30.
- `tools/site/rehearse.sh` runs on every PR: a stand-in hub in Docker, the real `deploy/hub/add-to-hub.sh` and `tools/site/publish.sh`, a broken Caddyfile, a broken build, and `tools/site/check.sh`.
- `publish.sh` unpacks into a new folder, checks it, then points the `live` link at it.
- `check.sh` compares every served file with the build, and opens the game in headless Chrome. **The game must set `data-ready` on `<html>` once its first frame is drawn,** and log no errors.
