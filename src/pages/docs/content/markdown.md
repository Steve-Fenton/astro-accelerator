---
title: Markdown
navOrder: 320
pubDate: 2026-04-26
modDate: 2026-12-17
keywords: astro accelerator,markdown,custom markdown
description: How markdown extensions work in Astro Accelerator.
bannerImage:
    src: /img/surface-accessories.png
    alt: Dummy image
---

## Inline Element

Inline elements can be created using the format `:` followed by the element name, i.e. `span`. The text to add to the element is in `[square brackets]`. For example: `:span[text to show]`.

The markdown:

```markdown
You can create :span[inline] elements.
```

Results in the output:

```html
<p>You can create <span>inline</span> elements.
```

## Inline Element Attributes

Attributes can be added to inline elements using curly braces (`{}`). The attributes can specified long-hand, such as `{ title="My title" }` or short-hand for ids `{ #my-id }` and class names `{ .my-class }`.

The markdown:

```markdown
The :abbr[AB]{ title="Astro Accelerator" } site.
```

Results in the output:

```html
<p>The <abbr title="Astro Accelerator">AB</abbr> site.</p>
```

## Block Element

Block elements are started with three-colons and the element name, such as `:::div`. They are ended with three-colons, i.e. `:::`.

The markdown:

```markdown
:::div
Text and *markdown*.
:::
```

Results in the output:

``` html
<div>
<p>Text and <em>markdown</em>.</p>
</div>
```

## Block Element Attributes

Attributes are added to the start of the block.

The markdown:

```markdown
:::div{.note}
Text and *markdown*.
:::
```

Results in the output:

``` html
<div class="note">
<p>Text and <em>markdown</em>.</p>
</div>
```

## Image Attributes and Lazy Loading

You can create images with attributes using an inline element. Images are lazy loaded by default, so you only need to set `loading` when you want an image to load straight away (`loading="eager"`).

The markdown:

```markdown
:img{ src="/img/example.png" alt="Example image" }
```

Results in the output:

```html
<img src="/i/1000/example.avif" alt="Example image" loading="lazy" decoding="async" class="resp-img" width="1000" height="663">
```

Images in `/public/img/` are swapped for their optimized AVIF version, with the width and height added. Other images are used as they are. See [image automation](/docs/content/images/) for details.
