# Updating the shared gallery

The live site comes from `main`. Work on `board-release` from the current live commit. Use the published files in this repository as the starting point. The local standalone edition includes additional planning material and must stay separate.

## Before editing

1. Read `index.html` for the current filenames. The active catalog is the script with the `catalog-` prefix. It holds public retailer information and display order. The `app-` script controls the interface. The `sync-` script contains stable mappings and the sync client. Votes, notes and device storage belong outside Git.
2. Run `node _tools/release.mjs check` on a checkout. This uses standard Node modules, reads local files and needs no service credentials.
3. Copy the asset you intend to change to a draft outside the checkout. Keep previously published files intact so an older tab can still load them. A draft catalog can be either the current catalog script or its JSON object.

## Prepare the change

Run the appropriate command from the repository root. Multiple options can be combined.

```sh
node _tools/release.mjs prepare --catalog=../draft-catalog.js
node _tools/release.mjs prepare --app=../draft-app.js
node _tools/release.mjs prepare --styles=../draft-gallery.css
node _tools/release.mjs prepare --index=../draft-index.html
```

Use `--sync=../draft-sync.js` only for an intentional sync change. For a release that includes markup, pass `--index` first. The tool checks the inputs, writes new content-addressed assets and refreshes the links, piece count and build ID in the page. It does not commit or publish. For a catalog update the expected change is one new catalog and `index.html`.

## Protect existing picks

- Give each new finish a permanent ID with one uppercase letter A through Y followed by two digits. Check the current catalog, archived cards and the original IDs in the sync script first. Z is reserved for general preferences. Keep old IDs, including their brand, product, SKU, finish and parent. Mark a retired piece with `"archived":true`.
- Each color needs its own photo. A new variation can reference an existing parent using `family` and its own retailer `imageUrl`. For new bundled photos, review the contents and add the new hash-named data script and matching preload before the catalog. Keep the catalog, sync and app scripts last in that order.
- Review new retailer domains and changes to the data schema explicitly. Inspect images visually before publishing. The checks cannot determine what a picture shows. Keep addresses, measured plans, personal feedback, backups, credentials and local exports out of the public release.

## Release and verify

Run `node _tools/release.mjs check --base="$(git rev-parse origin/main)"` with a current remote reference. The base comparison checks product identities, legacy color mappings, browser storage keys, the sync address and which files will be published. The standalone check only validates the current files.

1. Review the diff before pushing. Staging is public. Include only the intended changes. Confirm the page loads, both profiles open, and Swipe and Our picks work. Use isolated test storage and a mock sync endpoint for test votes.
2. Stage all new assets before the index or include them together. Push to `board-release`. The **Check gallery release** workflow runs when the index, validation tools, release guide or workflow changes. Asset uploads alone do not trigger a run. GitHub compares the staged revision with the current main branch. The job has read access only.
3. Confirm the check passed for the exact staging commit you intend to release. Inspect any failure before proceeding. If main has moved, reconcile the edits and check again. Fast-forward main to the verified staging commit without forcing the update. The check itself never publishes.
4. Wait for Pages deployment to succeed. Open the site with `?v=` followed by the new commit ID. Check that the Settings version matches the build ID in the check output. On an older phone tab use **Settings → Load latest** once pending edits finish syncing.

For rollback, restore the last working interface and styles in a new release. Preserve all current product IDs, including any recent additions. Archive unwanted items. Do not reset the branch, delete shared records or clear browser storage.
