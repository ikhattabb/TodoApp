# GitHub Pages demo

This build saves tasks in each visitor's browser. The regular app in `Client` still uses ASP.NET Core.

## Publish

Commit the `docs` and `pages` folders at the repository root. In GitHub, open **Settings → Pages**, choose **Deploy from a branch**, select your branch and **/docs**, then save. Only the files in `docs` are published.

## Update the demo

After changing the frontend, run these commands from the repository root with Node.js 24 and npm installed.

```sh
npm ci --prefix Client
node pages/build.mjs
git add docs pages
git commit -m "Update GitHub Pages demo"
git push
```

The script builds a temporary copy of the UI with a browser storage adapter. It leaves `Client/src` and `TodoApi/wwwroot` unchanged.

[GitHub Pages documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
