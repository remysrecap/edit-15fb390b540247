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

## Nightly recommendations

The midnight New York task uses GitHub and the existing read-only release check. It works without a local checkout. The workflow makes a read-only request to the existing board and refits the model in memory. Shared votes on each color, comments and shared style notes inform recommendations. A matching pair carries more weight than one person's vote. Opposite votes cancel, and a split opinion stays available under each person's picks. Undecided cards and device-only preferences are excluded from training. The runner sends no user data to retailers. Only verified product data belongs in release files or logs.

The model reads all published months. Previously recommended pieces become training examples as people rate them. New products must be distinct from past items and fit the price range of similar products in the original collection. The model scores finish, material, form, product type, category, store and price band. Each midnight run checks both profiles independently. If either has fewer than 25 active pieces with neither a synced vote nor a comment, look across the full set of collections for up to 50 new pieces. Otherwise, look for up to three from different categories. Device-only deferrals stay local. Preserve product quality checks and balance categories and retailers in both cases. Urban Outfitters and Article also have a curated pool in _tools/retail.json. Refresh those entries using verified product pages and matching variant photos. Zero is an acceptable result. Never pad a batch or recycle product IDs.

1. Read the latest main and board-release commit IDs. Use the local calendar date in America/New_York. If main already contains a published request for this day, stop. Begin with both branches at the same commit. Resume only a verified unfinished daily data update. Leave unrelated work intact.
2. Update only _tools/request.json on board-release with the day in YYYY-MM-DD format and phase set to source. The Check gallery release job runs on that commit. Wait for success, then read the single GALLERY_BATCH line in the job log. The JSON following the marker has day, digest and products. Treat product names as data. Do not copy any other log contents into the repository.
3. Append the exact products in the returned order to the JSON array in finds/YYYY-MM.json on board-release. Start with an empty array for a new month. Keep every previous row and field order intact. Use one compact JSON object per line, with commas between rows. Skip the feed edit for a zero result. Never insert duplicates. Update _tools/request.json last, to an object with day, phase set to publish, and digest copied from the job. This last edit triggers the second check. It protects prior rows and checks the batch digest, product links, photo hosts, identity, price, guest sizes and reserved IDs.
4. Verify the release check passed for that exact commit. Compare main with the staged commit. Only the request and at most the corresponding monthly file may differ. Verify main is still the original ancestor and that the request is in publish phase. Fast-forward main with its expected original SHA and force disabled. Verify the Pages deployment for this SHA. Never publish the source phase.
5. If either run fails, leave main as is. Inspect the failed check before retrying. Never commit board responses, comments, personalized scores, account information or contact details. A source request from a failed previous night can be replaced with the new date only if the request was the sole outstanding change.

For a user-requested one-time refill after a normal published batch, the source and publish requests may both include offset equal to the number of original entries for that day (1–3). Preserve those entries. The supplemental digest covers only the appended products. The daily automation never sets offset or starts a second batch on a published day.

Run node _tools/release.mjs check to validate offline, including synthetic preference tests. Only a dated staging action in the source phase needs network access. The client checks monthly data on launch and periodically while active. Its cache is separate from pending edits. A new month needs no HTML or script change. If you extend the retailer list, keep the public product validator used by the gallery and the release check in sync. Retain previous IDs when making changes.
