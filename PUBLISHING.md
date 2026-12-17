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

Run `node _tools/release.mjs check --base="$(git rev-parse origin/main)"` with a current remote reference to compare product identities to the live catalog. Check the diff and add only the reviewed files. Confirm the page loads, both profile views work, and Swipe and Our picks open. Use isolated test storage and a mock sync endpoint for test votes.

Stage the assets first and the index last. Check the staged bytes, then fast-forward main once to the reviewed commit. Stop and reconcile if main has moved. Wait for Pages deployment to succeed. Open the site with `?v=` followed by the new commit ID and check the Settings build matches the local check. On an older phone tab use **Settings → Load latest** once pending edits finish syncing. Keep the same site origin and storage keys.

For rollback, restore the previous index in a new commit after checking its referenced files are present. Do not reset the branch, delete shared records or clear browser storage.
