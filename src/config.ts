/** @format */

import type { Site } from 'astro-accelerator-utils/types/Site';

const SITE: Site = {
    owner: 'Steve Fenton',
    url: 'https://astro.stevefenton.co.uk',
    useTrailingUrlSlash: true,
    captureStatistics: true,
    feedUrl: '/rss.xml',
    title: 'Astro Accelerator',
    description: 'An Astro quick start project.',
    startYear: '2022',
    themeColor: '#222255',
    subfolder: '',
    defaultLanguage: 'en',
    default: {
        lang: 'en',
        locale: 'en-GB',
        dir: 'ltr',
    },
    search: {
        fallbackUrl: 'https://www.google.com/search',
        fallbackSite: 'q',
        fallbackQuery: 'q',
    },
    pageSize: 2,
    pageLinks: 3,
    rssLimit: 20,
    dateOptions: {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    },
    shortDateOptions: {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    },
    featureFlags: {
        stickyNav: { top: 100 },
        codeBlocks: ['copy'],
        figures: ['enlarge'],
        youTubeLinks: ['embed'],
        headers: ['link'],
        details: ['tabs'],
        search: ['headings'],
    },
};

// Default image for OG: Tags
const OPEN_GRAPH = {
    image: {
        src: '/img/surface-accessories.png',
        alt: 'Alt text for image goes here',
    },
};

const HEADER_SCRIPTS = `
<meta name="copyright" content="Steve Fenton">
<link rel="preload" href="/css/AtkinsonHyperlegibleNext-Bold.otf" as="font" crossorigin>
<link rel="preload" href="/css/AtkinsonHyperlegibleNext-Regular.otf" as="font" crossorigin>
`.trim();

export { SITE, OPEN_GRAPH, HEADER_SCRIPTS };
