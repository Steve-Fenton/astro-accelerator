---
title: Image automation
navTitle: Images
navOrder: 330
pubDate: 2025-02-12
modDate: 2026-12-17
keywords: astro accelerator,image,automation,conversion,resizing,responsive
description: How image automation helps with conversion, resizing, and responsive images.
bannerImage:
    src: /img/surface-accessories.png
    alt: Dummy image
---

When authoring images, use JPEG (`.jpg`) or PNG (`.png`) formats and place images in the `/public/img/` folder.

These will be used to create a set of images to use on your site.

## Conversion and resizing

JPEG, PNG, WebP, and AVIF images in the `/public/img/` folder will have compressed AVIF versions created at different widths, for use in automatic responsive image sets.

You can run this manually using `npm run img`. Only changed images will be processed.

By default, this is part of the `npm run dev` script in `package.json` for Astro Accelerator:

```json
"dev": "node ./src/themes/accelerator/utilities/img.mjs && astro dev",
```

As part of the conversion, a set of sizes will be created to use with responsive images. For example, if you have an image named `/public/img/example.png` the following images will be generated:

- `/public/i/500/example.avif` (500px wide AVIF)
- `/public/i/1000/example.avif` (1000px wide AVIF)

Images are never enlarged. If the original is narrower than a width, the larger widths are skipped. For example, a 700px image gets a 500px version and a 700px version (in the `1000` folder), and a 300px image only gets a 300px version (in the `500` folder).

The widths are set in `src/data/image-size.mjs`. If you change them, missing versions are created the next time the utility runs.

A metadata file will be placed next to the image, named `example.png.json`.

You shouldn't create a `/public/i/` folder as this is reserved for image automation.

You can reference these images directly in your markdown files or take advantage of automatic responsive images (see below).

:::div{.note}
Earlier releases also created a compressed copy of the original in `/public/i/x/`, and used 400, 700, and 1000 pixel widths. If you upgrade, missing versions are created automatically. Once you have updated any direct references in your content, you can delete the `/public/i/x/`, `/public/i/400/`, and `/public/i/700/` folders. If you use the automated `:img` markdown helper for images, you won't need to worry about references.
:::

## Updating or re-processing an image

If you delete the metadata file, for example `example.png.json` the image will be regenerated the next time you run the utility (usually when you run `pnpm dev`).

If you update an image, delete the metadata file to update all the resized versions of the image.

## Responsive Images

If you use the markdown extension for images, responsive source sets and sizes will be added for you.

The responsive source sets will load an optimal AVIF image based on the user's device size.

Images are lazy loaded by default, which lets the browser use `sizes="auto"` to pick an image that matches the width the image is actually displayed at. Browsers without support for `sizes="auto"` use the sizes from `SITE.images` in your config.

For an image near the top of the page, set `loading="eager"` so it isn't delayed. Eager images use the sizes from your config.

```markdown
:img{
    src=/img/example.png
    width=1000
    height=600
    alt="An example image"}
```

Notes:

- It is optional but best practice to specify a **width** and **height**
- It is optional but best practice to add meaningful **alt**-text

When this tag is processed, it will create HTML *similar* to the following (the implementation may change in minor ways).

```html
<img
    src="/i/1000/example.avif"
    width="1000"
    height="663"
    alt="A diagram showing web requests routed to different web servers"
    loading="lazy"
    decoding="async"
    srcset="/i/500/example.avif 500w, /i/1000/example.avif 1000w"
    sizes="auto, (min-width: 1280px) 668px, (min-width: 880px) calc(72.11vw - 241px), calc(100vw - 64px)"
    class="resp-img">
```
