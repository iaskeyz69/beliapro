import { config, fields, collection, singleton } from '@keystatic/core';

const GITHUB_REPO = 'iaskeyz69/beliapro';

/**
 * Local `astro dev` writes content files on this machine.
 * Production (`astro build` / Vercel) uses GitHub mode: only collaborators
 * with write access can sign in, and each save commits to this repo.
 * Set PUBLIC_KEYSTATIC_STORAGE=github to run the GitHub App setup locally.
 */
const useGitHub =
  import.meta.env.PROD || import.meta.env.PUBLIC_KEYSTATIC_STORAGE === 'github';

const storage = useGitHub
  ? { kind: 'github' as const, repo: GITHUB_REPO }
  : { kind: 'local' as const };

const link = fields.object({
  label: fields.text({ label: 'Label' }),
  href: fields.text({
    label: 'Link',
    description: 'A path such as /about, a # placeholder, or a full URL.',
  }),
});

function imageChoice(label: string) {
  return fields.conditional(
    fields.select({
      label: `${label} source`,
      options: [
        { label: 'URL or site path', value: 'url' },
        { label: 'Upload', value: 'upload' },
      ],
      defaultValue: 'url',
    }),
    {
      url: fields.text({
        label: `${label} URL`,
        description: 'Full URL (https://…) or a path such as /images/photo.jpg.',
      }),
      upload: fields.image({
        label: `Upload ${label}`,
        directory: 'public/images/uploads',
        publicPath: '/images/uploads/',
      }),
    },
  );
}

const uploadNote =
  'Saved into this repository. Keep each file under about 20 MB. PDF, Word, Excel, PowerPoint, images, and zip files are the expected types.';

function attachmentFile(directory: string, publicPath: string) {
  return fields.file({
    label: 'File',
    directory,
    publicPath,
    description: uploadNote,
  });
}

const button = fields.object({
  label: fields.text({ label: 'Label' }),
  href: fields.text({ label: 'Link' }),
  style: fields.select({
    label: 'Style',
    options: [
      { label: 'Yellow', value: 'yellow' },
      { label: 'White', value: 'white' },
      { label: 'Black', value: 'black' },
      { label: 'Outline', value: 'outline' },
      { label: 'Outline on yellow', value: 'outline-dark' },
    ],
    defaultValue: 'yellow',
  }),
  icon: fields.text({
    label: 'Icon',
    description: 'Optional Material Symbol name, for example info.',
  }),
});

export default config({
  storage,
  ui: {
    brand: { name: 'BELIAPRO' },
    navigation: {
      Website: ['settings'],
      Pages: ['pages'],
      News: ['posts'],
    },
  },
  singletons: {
    settings: singleton({
      label: 'Site settings',
      path: 'src/content/settings',
      format: { data: 'json' },
      schema: {
        siteName: fields.text({ label: 'Site name', defaultValue: 'BELIAPRO' }),
        siteUrl: fields.url({
          label: 'Site URL',
          defaultValue: 'https://beliapro.org',
          description:
            'Canonical URL for SEO, Open Graph, and the sitemap. Production should stay https://beliapro.org. Changing this is picked up on the next build.',
          validation: { isRequired: true },
        }),
        tagline: fields.text({ label: 'Tagline' }),
        defaultDescription: fields.text({
          label: 'Default meta description',
          multiline: true,
          description: 'Used when a page does not set its own description.',
        }),
        defaultOgImage: fields.text({
          label: 'Default social image',
          description: 'Path or URL used when a page does not set its own share image.',
        }),
        logo: fields.image({
          label: 'Logo',
          directory: 'public/images',
          publicPath: '/images/',
          description: 'Shown in the header and footer.',
        }),
        logoAlt: fields.text({ label: 'Logo alt text', defaultValue: 'BELIAPRO' }),
        headerCtaLabel: fields.text({ label: 'Header button label', defaultValue: 'Join Us' }),
        headerCtaHref: fields.text({ label: 'Header button link', defaultValue: '/contact' }),
        navigation: fields.array(link, {
          label: 'Navigation menu',
          description:
            'Header links. New pages are created under Pages and go live at /their-slug. Add them here when they should appear in the menu.',
          itemLabel: (props) => props.fields.label.value || 'Link',
        }),
        footerBlurb: fields.text({ label: 'Footer description', multiline: true }),
        footerAddress: fields.text({
          label: 'Footer address',
          multiline: true,
          description: 'Each line break is kept.',
        }),
        footerColumns: fields.array(
          fields.object({
            title: fields.text({ label: 'Column title' }),
            source: fields.select({
              label: 'Column contents',
              options: [
                { label: 'Custom links', value: 'links' },
                { label: 'Social links', value: 'social' },
              ],
              defaultValue: 'links',
              description: 'Social columns reuse the social links below.',
            }),
            links: fields.array(link, {
              label: 'Links',
              itemLabel: (props) => props.fields.label.value || 'Link',
            }),
          }),
          {
            label: 'Footer columns',
            itemLabel: (props) => props.fields.title.value || 'Column',
          },
        ),
        copyright: fields.text({ label: 'Copyright line' }),
        footerTagline: fields.text({ label: 'Footer tagline' }),
        socialLinks: fields.array(
          fields.object({
            label: fields.text({ label: 'Label' }),
            href: fields.text({ label: 'URL' }),
            icon: fields.text({
              label: 'Icon',
              description: 'Material Symbol name used on the contact page. Examples: alternate_email, terminal, work.',
            }),
          }),
          {
            label: 'Social links',
            description: 'Used by the contact page and by any footer column set to “Social links”.',
            itemLabel: (props) => props.fields.label.value || 'Social',
          },
        ),
        dateLocale: fields.text({
          label: 'Date language',
          defaultValue: 'en-US',
          description: 'BCP 47 locale used to format news dates, for example en-US or ms-MY.',
        }),
        articleTitleSuffix: fields.text({
          label: 'News article title suffix',
          defaultValue: '| BeliaPro',
          description: 'Appended to the browser title of each news article.',
        }),
        articleBackLabel: fields.text({
          label: 'News article back link',
          defaultValue: 'Back to News & Media',
        }),
        articleBackHref: fields.text({
          label: 'News article back link URL',
          defaultValue: '/news',
        }),
      },
    }),
  },
  collections: {
    pages: collection({
      label: 'Pages',
      slugField: 'title',
      path: 'src/content/pages/*',
      format: { data: 'json' },
      columns: ['seoTitle'],
      schema: {
        title: fields.slug({
          name: {
            label: 'Page name',
            description:
              'Admin label. The public URL is the slug (the file name). Keep the homepage slug as home — it is served at /. Other pages are served at /slug. Then add the URL to the navigation menu in Site settings.',
            validation: { isRequired: true },
          },
        }),
        published: fields.checkbox({
          label: 'Published',
          defaultValue: true,
          description: 'Unpublished pages are left out of the site. The homepage is always published.',
        }),
        frame: fields.select({
          label: 'Page frame',
          description:
            'Full bleed matches the homepage, about, and contact pages. Padded matches programmes. News matches the news listing.',
          options: [
            { label: 'Full bleed', value: 'plain' },
            { label: 'Padded', value: 'padded' },
            { label: 'News', value: 'news' },
          ],
          defaultValue: 'plain',
        }),
        seoTitle: fields.text({ label: 'SEO title', description: 'Browser tab and social title.' }),
        seoDescription: fields.text({ label: 'SEO description', multiline: true }),
        ogImage: fields.text({
          label: 'Social image URL or path',
          description: 'Used when no social image is uploaded.',
        }),
        ogImageUpload: fields.image({
          label: 'Upload social image',
          directory: 'public/images/uploads',
          publicPath: '/images/uploads/',
        }),
        sections: fields.blocks(
          {
            hero: {
              label: 'Hero',
              itemLabel: (props) => props.fields.heading.value || 'Hero',
              schema: fields.object({
                eyebrow: fields.text({ label: 'Eyebrow' }),
                italic: fields.text({ label: 'Italic line' }),
                heading: fields.text({ label: 'Heading' }),
                body: fields.text({ label: 'Paragraph', multiline: true }),
                buttons: fields.array(button, {
                  label: 'Buttons',
                  itemLabel: (props) => props.fields.label.value || 'Button',
                }),
                scrollLabel: fields.text({ label: 'Scroll hint', description: 'Leave empty to hide it.' }),
              }),
            },
            pageHeader: {
              label: 'Page header',
              itemLabel: (props) => props.fields.heading.value || 'Page header',
              schema: fields.object({
                variant: fields.select({
                  label: 'Layout',
                  options: [
                    { label: 'Centered story (About)', value: 'about' },
                    { label: 'Centered with scroll cue (Contact)', value: 'contact' },
                    { label: 'Left aligned with badge (Programmes)', value: 'programs' },
                    { label: 'News listing', value: 'news' },
                    { label: 'Simple centered', value: 'simple' },
                  ],
                  defaultValue: 'simple',
                }),
                eyebrow: fields.text({ label: 'Eyebrow' }),
                badge: fields.text({ label: 'Badge', description: 'Small pill above the heading on the programmes layout.' }),
                heading: fields.text({ label: 'Heading' }),
                body: fields.text({ label: 'Paragraph', multiline: true }),
                image: imageChoice('Header image'),
                imageAlt: fields.text({ label: 'Image alt text' }),
              }),
            },
            imageText: {
              label: 'Image and text',
              itemLabel: (props) => props.fields.heading.value || 'Image and text',
              schema: fields.object({
                image: imageChoice('Image'),
                imageAlt: fields.text({ label: 'Image alt text' }),
                imageEyebrow: fields.text({ label: 'Caption eyebrow' }),
                imageTitle: fields.text({ label: 'Caption title' }),
                eyebrow: fields.text({ label: 'Eyebrow' }),
                heading: fields.text({ label: 'Heading' }),
                body: fields.text({ label: 'Paragraph', multiline: true }),
                linkLabel: fields.text({ label: 'Link label' }),
                linkHref: fields.text({ label: 'Link URL' }),
                imagePosition: fields.select({
                  label: 'Image position on desktop',
                  options: [
                    { label: 'Left', value: 'left' },
                    { label: 'Right', value: 'right' },
                  ],
                  defaultValue: 'left',
                }),
              }),
            },
            featureGrid: {
              label: 'Feature grid',
              itemLabel: (props) => props.fields.heading.value || 'Feature grid',
              schema: fields.object({
                variant: fields.select({
                  label: 'Layout',
                  options: [
                    { label: 'Glass cards (homepage objectives)', value: 'objectives' },
                    { label: 'Dark cards (about foundation)', value: 'foundation' },
                  ],
                  defaultValue: 'objectives',
                }),
                eyebrow: fields.text({ label: 'Eyebrow' }),
                heading: fields.text({ label: 'Heading' }),
                intro: fields.text({ label: 'Introduction', multiline: true }),
                items: fields.array(
                  fields.object({
                    icon: fields.text({ label: 'Icon', description: 'Material Symbol name.' }),
                    title: fields.text({ label: 'Title' }),
                    description: fields.text({ label: 'Description', multiline: true }),
                  }),
                  { label: 'Cards', itemLabel: (props) => props.fields.title.value || 'Card' },
                ),
              }),
            },
            stats: {
              label: 'Statistics',
              itemLabel: (props) => props.fields.heading.value || 'Statistics',
              schema: fields.object({
                eyebrow: fields.text({ label: 'Eyebrow' }),
                heading: fields.text({ label: 'Heading' }),
                items: fields.array(
                  fields.object({
                    value: fields.text({ label: 'Value' }),
                    label: fields.text({ label: 'Label' }),
                  }),
                  { label: 'Numbers', itemLabel: (props) => props.fields.label.value || props.fields.value.value || 'Stat' },
                ),
              }),
            },
            principles: {
              label: 'Numbered principles',
              itemLabel: (props) => props.fields.heading.value || 'Principles',
              schema: fields.object({
                eyebrow: fields.text({ label: 'Eyebrow' }),
                heading: fields.text({ label: 'Heading' }),
                intro: fields.text({ label: 'Introduction', multiline: true }),
                items: fields.array(
                  fields.object({
                    number: fields.text({ label: 'Number' }),
                    title: fields.text({ label: 'Title' }),
                    subtitle: fields.text({ label: 'Subtitle' }),
                  }),
                  { label: 'Principles', itemLabel: (props) => props.fields.title.value || 'Principle' },
                ),
              }),
            },
            iconList: {
              label: 'Icon list',
              itemLabel: (props) => props.fields.heading.value || 'Icon list',
              schema: fields.object({
                heading: fields.text({ label: 'Heading' }),
                intro: fields.text({ label: 'Introduction', multiline: true }),
                items: fields.array(
                  fields.object({
                    icon: fields.text({ label: 'Icon', description: 'Material Symbol name.' }),
                    text: fields.text({ label: 'Text', multiline: true }),
                  }),
                  { label: 'Rows', itemLabel: (props) => props.fields.text.value || 'Row' },
                ),
              }),
            },
            team: {
              label: 'Team',
              itemLabel: (props) => props.fields.heading.value || 'Team',
              schema: fields.object({
                heading: fields.text({ label: 'Heading' }),
                members: fields.array(
                  fields.object({
                    name: fields.text({ label: 'Name' }),
                    title: fields.text({ label: 'Role' }),
                    image: imageChoice('Photo'),
                    imageFocus: fields.select({
                      label: 'Photo crop',
                      options: [
                        { label: 'Top', value: 'top' },
                        { label: 'Upper center', value: 'upper' },
                      ],
                      defaultValue: 'top',
                    }),
                  }),
                  { label: 'People', itemLabel: (props) => props.fields.name.value || 'Person' },
                ),
              }),
            },
            programs: {
              label: 'Programme grid',
              itemLabel: () => 'Programme grid',
              schema: fields.object({
                allLabel: fields.text({
                  label: 'Show-all filter label',
                  defaultValue: 'All Programmes',
                  description: 'The filter button with this label shows every programme.',
                }),
                categories: fields.array(fields.text({ label: 'Category' }), {
                  label: 'Filter buttons',
                  itemLabel: (props) => props.value || 'Category',
                }),
                items: fields.array(
                  fields.object({
                    category: fields.text({ label: 'Category', description: 'Must match a filter button.' }),
                    title: fields.text({ label: 'Title' }),
                    description: fields.text({ label: 'Description', multiline: true }),
                    icon: fields.text({ label: 'Icon', description: 'Material Symbol name.' }),
                    features: fields.array(fields.text({ label: 'Feature' }), {
                      label: 'Features',
                      itemLabel: (props) => props.value || 'Feature',
                    }),
                    enquireLabel: fields.text({ label: 'Button label' }),
                    enquireHref: fields.text({ label: 'Button link' }),
                  }),
                  { label: 'Programmes', itemLabel: (props) => props.fields.title.value || 'Programme' },
                ),
              }),
            },
            cta: {
              label: 'Call to action',
              itemLabel: (props) => props.fields.heading.value || 'Call to action',
              schema: fields.object({
                variant: fields.select({
                  label: 'Layout',
                  options: [
                    { label: 'Dark band (homepage)', value: 'home' },
                    { label: 'Yellow band (about)', value: 'about' },
                    { label: 'Yellow card (programmes)', value: 'programs' },
                  ],
                  defaultValue: 'home',
                }),
                heading: fields.text({ label: 'Heading' }),
                body: fields.text({ label: 'Paragraph', multiline: true }),
                buttons: fields.array(button, {
                  label: 'Buttons',
                  itemLabel: (props) => props.fields.label.value || 'Button',
                }),
              }),
            },
            contactForm: {
              label: 'Contact form',
              itemLabel: () => 'Contact form',
              schema: fields.object({
                nameLabel: fields.text({ label: 'Name label' }),
                namePlaceholder: fields.text({ label: 'Name placeholder' }),
                emailLabel: fields.text({ label: 'Email label' }),
                emailPlaceholder: fields.text({ label: 'Email placeholder' }),
                enquiryLabel: fields.text({ label: 'Enquiry type label' }),
                enquiryOptions: fields.array(fields.text({ label: 'Option' }), {
                  label: 'Enquiry options',
                  itemLabel: (props) => props.value || 'Option',
                }),
                messageLabel: fields.text({ label: 'Message label' }),
                messagePlaceholder: fields.text({ label: 'Message placeholder' }),
                submitLabel: fields.text({ label: 'Submit button' }),
                sendingLabel: fields.text({ label: 'Sending label' }),
                successMessage: fields.text({ label: 'Success message' }),
                errorMessage: fields.text({ label: 'Error message' }),
                networkErrorMessage: fields.text({ label: 'Network error message' }),
                unconfiguredMessage: fields.text({ label: 'Form not configured message' }),
                subjectPrefix: fields.text({
                  label: 'Email subject prefix',
                  description: 'Sent to Web3Forms in front of the enquiry type.',
                }),
                fromNameFallback: fields.text({
                  label: 'Sender name fallback',
                  description: 'Used when the name field is empty.',
                }),
              }),
            },
            contactDetails: {
              label: 'Contact details',
              itemLabel: () => 'Contact details',
              schema: fields.object({
                locationLabel: fields.text({ label: 'Map label' }),
                locationTitle: fields.text({ label: 'Map title' }),
                mapsLinkLabel: fields.text({ label: 'Map link label' }),
                mapsAriaLabel: fields.text({ label: 'Map link description', description: 'Read by screen readers.' }),
                mapFrameTitle: fields.text({ label: 'Map frame title' }),
                addressHeading: fields.text({ label: 'Address heading' }),
                addressLines: fields.array(fields.text({ label: 'Line' }), {
                  label: 'Address lines',
                  itemLabel: (props) => props.value || 'Line',
                }),
                mapsQuery: fields.text({
                  label: 'Google Maps search',
                  multiline: true,
                  description: 'The address searched when someone opens the map.',
                }),
                socialHeading: fields.text({ label: 'Social heading' }),
                emailLabel: fields.text({ label: 'Email label', description: 'Shown only when an email address is set.' }),
                email: fields.text({ label: 'Email address' }),
                phoneLabel: fields.text({ label: 'Phone label', description: 'Shown only when a phone number is set.' }),
                phone: fields.text({ label: 'Phone number' }),
              }),
            },
            downloads: {
              label: 'Downloads',
              itemLabel: (props) => props.fields.heading.value || 'Downloads',
              schema: fields.object({
                eyebrow: fields.text({ label: 'Eyebrow' }),
                heading: fields.text({ label: 'Heading' }),
                intro: fields.text({ label: 'Introduction', multiline: true }),
                files: fields.array(
                  fields.object({
                    label: fields.text({ label: 'Label' }),
                    file: attachmentFile('public/uploads/pages', '/uploads/pages/'),
                  }),
                  {
                    label: 'Files',
                    description: uploadNote,
                    itemLabel: (props) => props.fields.label.value || 'File',
                  },
                ),
              }),
            },
            newsList: {
              label: 'News listing',
              itemLabel: () => 'News listing',
              schema: fields.object({
                featuredLabel: fields.text({ label: 'Featured badge' }),
                archiveLabel: fields.text({ label: 'Archive button' }),
                archiveHref: fields.text({ label: 'Archive link' }),
                emptyMessage: fields.text({ label: 'Empty message', multiline: true }),
              }),
            },
            gallery: {
              label: 'Gallery',
              itemLabel: (props) => props.fields.heading.value || 'Gallery',
              schema: fields.object({
                eyebrow: fields.text({ label: 'Eyebrow' }),
                heading: fields.text({ label: 'Heading' }),
                intro: fields.text({ label: 'Introduction', multiline: true }),
                images: fields.array(
                  fields.object({
                    image: imageChoice('Image'),
                    alt: fields.text({ label: 'Alt text' }),
                    caption: fields.text({ label: 'Caption' }),
                  }),
                  { label: 'Images', itemLabel: (props) => props.fields.caption.value || props.fields.alt.value || 'Image' },
                ),
              }),
            },
            testimonials: {
              label: 'Testimonials',
              itemLabel: (props) => props.fields.heading.value || 'Testimonials',
              schema: fields.object({
                eyebrow: fields.text({ label: 'Eyebrow' }),
                heading: fields.text({ label: 'Heading' }),
                intro: fields.text({ label: 'Introduction', multiline: true }),
                items: fields.array(
                  fields.object({
                    quote: fields.text({ label: 'Quote', multiline: true }),
                    name: fields.text({ label: 'Name' }),
                    role: fields.text({ label: 'Role' }),
                  }),
                  { label: 'Quotes', itemLabel: (props) => props.fields.name.value || 'Quote' },
                ),
              }),
            },
            richText: {
              label: 'Text',
              itemLabel: (props) => props.fields.heading.value || 'Text',
              schema: fields.object({
                variant: fields.select({
                  label: 'Layout',
                  options: [
                    { label: 'Centered mission', value: 'mission' },
                    { label: 'Centered', value: 'center' },
                    { label: 'Left aligned', value: 'left' },
                  ],
                  defaultValue: 'center',
                }),
                eyebrow: fields.text({ label: 'Eyebrow' }),
                heading: fields.text({ label: 'Heading' }),
                body: fields.text({
                  label: 'Body',
                  multiline: true,
                  description: 'Use **double asterisks** for bold text.',
                }),
                showDivider: fields.checkbox({ label: 'Show divider', defaultValue: false }),
              }),
            },
          },
          {
            label: 'Sections',
            description: 'Add, remove, and drag sections to build the page.',
          },
        ),
      },
    }),
    posts: collection({
      label: 'News',
      slugField: 'title',
      path: 'src/content/blog/*',
      format: { contentField: 'content' },
      entryLayout: 'content',
      columns: ['date', 'category', 'featured'],
      schema: {
        title: fields.slug({
          name: {
            label: 'Title',
            validation: { isRequired: true },
          },
        }),
        date: fields.date({ label: 'Date', validation: { isRequired: true } }),
        category: fields.text({ label: 'Category' }),
        excerpt: fields.text({ label: 'Excerpt', multiline: true }),
        image: fields.text({
          label: 'Cover image URL or path',
          description: 'Used when no cover is uploaded. Existing articles keep their current image here.',
        }),
        cover: fields.image({
          label: 'Upload cover image',
          directory: 'public/images/uploads',
          publicPath: '/images/uploads/',
          description: 'Replaces the cover URL when set.',
        }),
        featured: fields.checkbox({
          label: 'Featured',
          defaultValue: false,
          description: 'The featured article is the large story at the top of the news page. If several are featured, the newest one is used.',
        }),
        draft: fields.checkbox({
          label: 'Draft',
          defaultValue: false,
          description: 'Drafts stay out of the public site.',
        }),
        seoDescription: fields.text({
          label: 'SEO description',
          multiline: true,
          description: 'Optional. The excerpt is used when this is empty.',
        }),
        attachments: fields.array(
          fields.object({
            label: fields.text({ label: 'Label', description: 'The name readers see on the download link.' }),
            file: attachmentFile('public/uploads/news', '/uploads/news/'),
          }),
          {
            label: 'Attachments',
            description: `${uploadNote} Shown as a download list at the end of the article.`,
            itemLabel: (props) => props.fields.label.value || 'Attachment',
          },
        ),
        content: fields.mdx({
          label: 'Article',
          description:
            'Use the image button in the editor to upload a picture into the article. Uploads are stored in the repository under public/images/uploads. Keep each image under about 20 MB.',
          extension: 'md',
          options: {
            link: true,
            table: true,
            image: {
              directory: 'public/images/uploads',
              publicPath: '/images/uploads/',
            },
          },
        }),
      },
    }),
  },
});
