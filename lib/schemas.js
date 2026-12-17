
/**
 * Section type definitions.
 * Each type describes (a) the editable fields shown in the admin panel and
 * (b) the default content a freshly-added section starts with.
 *
 * Field types: text | textarea | html | url | number | color | select | toggle | image | list
 * "list" fields carry their own `fields` (nested lists are supported).
 */

const U = '/uploads/';

const ICONS = [
  ['pin', 'Location pin'], ['home', 'Home'], ['dollar', 'Dollar'], ['size', 'Ruler / size'],
  ['bed', 'Bed'], ['bath', 'Bath'], ['building', 'Building'], ['search', 'Search'],
  ['calendar', 'Calendar'], ['tag', 'Tag'], ['key', 'Key'], ['phone', 'Phone'], ['mail', 'Mail'], ['star', 'Star'],
];

const FILTER_FIELDS = [
  ['location', 'Property → Location'], ['type', 'Property → Type'], ['price', 'Property → Price (number)'],
  ['sqft', 'Property → Size in sqft (number)'], ['beds', 'Property → Bedrooms (number)'],
  ['baths', 'Property → Bathrooms (number)'], ['title', 'Property → Title'], ['badge', 'Property → Badge'],
  ['extra', 'Property → Floor / extra label'],
];

const common = [
  { key: 'anchor', label: 'Anchor ID (for menu links, e.g. "properties" → #properties)', type: 'text', common: true },
];

const SECTION_TYPES = {
  /* ------------------------------------------------------------ HEADER */
  header: {
    label: 'Header & Navigation Menu', icon: '🧭',
    description: 'Logo, menu links and phone button at the top of the page.',
    fields: [
      { key: 'logoImage', label: 'Logo icon', type: 'image' },
      { key: 'logoTitle', label: 'Logo title', type: 'text' },
      { key: 'logoSubtitle', label: 'Logo subtitle', type: 'text' },
      { key: 'logoLink', label: 'Logo link', type: 'url' },
      { key: 'menu', label: 'Navigation menu', type: 'list', itemLabel: 'label', addLabel: 'Add menu item', fields: [
        { key: 'label', label: 'Label', type: 'text' },
        { key: 'url', label: 'Link (/, #anchor or full URL)', type: 'url' },
        { key: 'newTab', label: 'Open in new tab', type: 'toggle' },
        { key: 'children', label: 'Dropdown sub-menu (optional)', type: 'list', itemLabel: 'label', addLabel: 'Add sub-item', fields: [
          { key: 'label', label: 'Label', type: 'text' },
          { key: 'url', label: 'Link', type: 'url' },
          { key: 'newTab', label: 'Open in new tab', type: 'toggle' },
        ] },
      ] },
      { key: 'showPhone', label: 'Show phone button', type: 'toggle' },
      { key: 'phoneText', label: 'Phone button text', type: 'text' },
      { key: 'phoneLink', label: 'Phone button link', type: 'url' },
      { key: 'sticky', label: 'Keep header fixed while scrolling', type: 'toggle' },
    ],
    defaults: () => ({
      logoImage: U + 'logo.png', logoTitle: 'SKYLINE', logoSubtitle: 'PROPERTIES', logoLink: '/',
      menu: [
        { label: 'Home', url: '/', newTab: false, children: [] },
        { label: 'Properties', url: '#properties', newTab: false, children: [] },
        { label: 'About Us', url: '#why-us', newTab: false, children: [] },
        { label: 'Services', url: '#steps', newTab: false, children: [] },
        { label: 'Agents', url: '#agents', newTab: false, children: [] },
        { label: 'Blog', url: '#testimonials', newTab: false, children: [] },
        { label: 'Contact', url: '#contact', newTab: false, children: [] },
      ],
      showPhone: true, phoneText: '+1 (800) 123 4567', phoneLink: 'tel:+18001234567', sticky: true,
    }),
  },

  /* -------------------------------------------------------------- HERO */
  hero: {
    label: 'Hero Banner', icon: '🏙️',
    description: 'Big headline, buttons, hero picture and headline statistic.',
    fields: [
      { key: 'eyebrow', label: 'Small heading above title', type: 'text' },
      { key: 'title', label: 'Title (use new lines for line breaks)', type: 'textarea' },
      { key: 'highlight', label: 'Highlighted title word (blue)', type: 'text' },
      { key: 'subtitle', label: 'Sub-title (new lines allowed)', type: 'textarea' },
      { key: 'button1Text', label: 'Primary button text', type: 'text' },
      { key: 'button1Url', label: 'Primary button link', type: 'url' },
      { key: 'button2Text', label: 'Secondary button text', type: 'text' },
      { key: 'button2Url', label: 'Secondary button link', type: 'url' },
      { key: 'statIcon', label: 'Statistic icon', type: 'image' },
      { key: 'statNumber', label: 'Statistic number', type: 'text' },
      { key: 'statLabel', label: 'Statistic label', type: 'text' },
      { key: 'image', label: 'Hero picture (right side)', type: 'image' },
      { key: 'imageAlt', label: 'Picture alt text', type: 'text' },
    ],
    defaults: () => ({
      eyebrow: 'PREMIUM LIVING. PRIME LOCATIONS.', title: 'Live Above\nthe', highlight: 'Skyline.',
      subtitle: 'Luxury residences in prime locations.\nElevated living, unmatched views.',
      button1Text: 'Explore Properties', button1Url: '#properties',
      button2Text: 'Book a Consultation', button2Url: '#contact',
      statIcon: U + 'icon-people.png', statNumber: '8,000+', statLabel: 'Premium Properties Listed',
      image: U + 'hero.jpg', imageAlt: 'Luxury waterfront skyline towers',
    }),
  },

  /* ------------------------------------------------------ SEARCH / FILTERS */
  search: {
    label: 'Property Search Filters', icon: '🔎',
    description: 'The filter bar. Every dropdown, its options and the property field it filters are editable.',
    fields: [
      { key: 'filters', label: 'Filters (dropdowns)', type: 'list', itemLabel: 'label', addLabel: 'Add filter', fields: [
        { key: 'label', label: 'Small label (e.g. Location)', type: 'text' },
        { key: 'placeholder', label: 'Default option text (e.g. Select Location)', type: 'text' },
        { key: 'icon', label: 'Icon', type: 'select', options: ICONS },
        { key: 'field', label: 'Filters which property field?', type: 'select', options: FILTER_FIELDS },
        { key: 'mode', label: 'How to match', type: 'select', options: [
          ['contains', 'Text contains the option value'], ['equals', 'Text equals the option value'],
          ['range', 'Number is within min – max'],
        ] },
        { key: 'options', label: 'Options', type: 'list', itemLabel: 'label', addLabel: 'Add option', fields: [
          { key: 'label', label: 'Option label shown to visitors', type: 'text' },
          { key: 'value', label: 'Value to match (text modes)', type: 'text' },
          { key: 'min', label: 'Minimum (range mode, blank = no limit)', type: 'number' },
          { key: 'max', label: 'Maximum, exclusive (range mode, blank = no limit)', type: 'number' },
        ] },
      ] },
      { key: 'buttonText', label: 'Search button text', type: 'text' },
      { key: 'target', label: 'After searching, scroll to anchor', type: 'text' },
      { key: 'resultsText', label: 'Results message ({count} = number)', type: 'text' },
      { key: 'emptyText', label: 'No-results message', type: 'text' },
      { key: 'resetText', label: 'Reset link text', type: 'text' },
    ],
    defaults: () => ({
      filters: [
        { label: 'Location', placeholder: 'Select Location', icon: 'pin', field: 'location', mode: 'contains', options: [
          { label: 'New York', value: 'New York' }, { label: 'Miami', value: 'Miami' }, { label: 'Chicago', value: 'Chicago' },
        ] },
        { label: 'Type', placeholder: 'Property Type', icon: 'home', field: 'type', mode: 'equals', options: [
          { label: 'Penthouse', value: 'Penthouse' }, { label: 'Villa', value: 'Villa' }, { label: 'Luxury Apartment', value: 'Luxury Apartment' },
        ] },
        { label: 'Budget', placeholder: 'Select Budget', icon: 'dollar', field: 'price', mode: 'range', options: [
          { label: 'Under $3M', min: '', max: 3000000 }, { label: '$3M – $4M', min: 3000000, max: 4000000 }, { label: '$4M and above', min: 4000000, max: '' },
        ] },
        { label: 'Size', placeholder: 'Select Size', icon: 'size', field: 'sqft', mode: 'range', options: [
          { label: 'Under 4,000 sqft', min: '', max: 4000 }, { label: '4,000 – 5,000 sqft', min: 4000, max: 5000 }, { label: '5,000 sqft and above', min: 5000, max: '' },
        ] },
      ],
      buttonText: 'Search Now', target: 'properties',
      resultsText: 'Properties found: {count}', emptyText: 'No properties match your filters. Try different options.', resetText: 'Reset filters',
    }),
  },

  /* ----------------------------------------------------------- FEATURES */
  features: {
    label: 'Highlights Strip', icon: '✨',
    description: 'White strip with 4 icon highlights (500+ Luxury Properties, Verified Agents…).',
    fields: [
      { key: 'items', label: 'Highlights', type: 'list', itemLabel: 'title', addLabel: 'Add highlight', fields: [
        { key: 'image', label: 'Icon', type: 'image' },
        { key: 'title', label: 'Bold text', type: 'text' },
        { key: 'text', label: 'Small text', type: 'text' },
      ] },
    ],
    defaults: () => ({ items: [
      { image: U + 'icon-building.png', title: '500+', text: 'Luxury Properties' },
      { image: U + 'icon-shield.png', title: 'Verified', text: 'Agents' },
      { image: U + 'icon-tag.png', title: 'Best', text: 'Market Price' },
      { image: U + 'icon-clock.png', title: 'Fast', text: 'Closing' },
    ] }),
  },

  /* --------------------------------------------------------- PROPERTIES */
  properties: {
    label: 'Property Cards', icon: '🏠',
    description: 'Grid of property cards. These are the items the search filters act on.',
    fields: [
      { key: 'heading', label: 'Section heading', type: 'text' },
      { key: 'columns', label: 'Cards per row (desktop)', type: 'select', options: [['2', '2'], ['3', '3'], ['4', '4']] },
      { key: 'items', label: 'Properties', type: 'list', itemLabel: 'title', addLabel: 'Add property', fields: [
        { key: 'image', label: 'Photo', type: 'image' },
        { key: 'badge', label: 'Badge text (FEATURED, NEW…) – blank = none', type: 'text' },
        { key: 'badgeColor', label: 'Badge colour', type: 'color' },
        { key: 'title', label: 'Title', type: 'text' },
        { key: 'location', label: 'Location (e.g. Downtown, New York)', type: 'text' },
        { key: 'type', label: 'Property type (used by Type filter)', type: 'text' },
        { key: 'price', label: 'Price in dollars (number)', type: 'number' },
        { key: 'beds', label: 'Bedrooms', type: 'number' },
        { key: 'baths', label: 'Bathrooms', type: 'number' },
        { key: 'sqft', label: 'Size in sqft', type: 'number' },
        { key: 'extra', label: 'Fourth detail (e.g. 28th Floor)', type: 'text' },
        { key: 'buttonText', label: 'Button text', type: 'text' },
        { key: 'url', label: 'Button link', type: 'url' },
      ] },
    ],
    defaults: () => ({
      heading: 'Signature Properties', columns: '3',
      items: [
        { image: U + 'property-1.jpg', badge: 'FEATURED', badgeColor: '#0b5bd8', title: 'Skyline Penthouse', location: 'Downtown, New York', type: 'Penthouse', price: 2800000, beds: 4, baths: 4, sqft: 3200, extra: '28th Floor', buttonText: 'View Property', url: '#contact' },
        { image: U + 'property-2.jpg', badge: 'NEW', badgeColor: '#16a06f', title: 'Rooftop Haven', location: 'Waterfront, Miami', type: 'Villa', price: 3600000, beds: 4, baths: 5, sqft: 4100, extra: 'Penthouse', buttonText: 'View Property', url: '#contact' },
        { image: U + 'property-3.jpg', badge: '⚡ LUXURY', badgeColor: '#6c3fd1', title: 'Executive Residence', location: 'Business District, Chicago', type: 'Luxury Apartment', price: 4500000, beds: 5, baths: 6, sqft: 5500, extra: '45th Floor', buttonText: 'View Property', url: '#contact' },
      ],
    }),
  },

  /* ---------------------------------------------------------- LOCATIONS */
  locations: {
    label: 'Prime Locations Tiles', icon: '📍',
    description: 'Row of picture tiles with a label.',
    fields: [
      { key: 'heading', label: 'Section heading', type: 'text' },
      { key: 'items', label: 'Tiles', type: 'list', itemLabel: 'label', addLabel: 'Add tile', fields: [
        { key: 'image', label: 'Photo', type: 'image' },
        { key: 'label', label: 'Label', type: 'text' },
        { key: 'url', label: 'Link', type: 'url' },
      ] },
    ],
    defaults: () => ({
      heading: 'Prime Locations',
      items: [
        { image: U + 'loc-downtown.jpg', label: 'Downtown', url: '#properties' },
        { image: U + 'loc-waterfront.jpg', label: 'Waterfront', url: '#properties' },
        { image: U + 'loc-business.jpg', label: 'Business District', url: '#properties' },
        { image: U + 'loc-skygardens.jpg', label: 'Sky Gardens', url: '#properties' },
        { image: U + 'loc-harbor.jpg', label: 'Harbor View', url: '#properties' },
      ],
    }),
  },

  /* -------------------------------------------------------------- BANNER */
  banner: {
    label: 'Promo Banner', icon: '🎯',
    description: 'Wide picture banner with a headline and button.',
    fields: [
      { key: 'title', label: 'Headline (new lines allowed)', type: 'textarea' },
      { key: 'buttonText', label: 'Button text', type: 'text' },
      { key: 'buttonUrl', label: 'Button link', type: 'url' },
      { key: 'image', label: 'Background picture', type: 'image' },
      { key: 'titleColor', label: 'Headline colour', type: 'color' },
    ],
    defaults: () => ({
      title: 'Zero Agent Fees —\nThis Quarter Only', buttonText: 'Discover Deals', buttonUrl: '#contact',
      image: U + 'banner.jpg', titleColor: '#1a4cae',
    }),
  },

  /* --------------------------------------------------------------- STEPS */
  steps: {
    label: 'Steps (How it works)', icon: '🪜',
    description: 'Numbered journey with icons joined by a dotted line.',
    fields: [
      { key: 'heading', label: 'Section heading', type: 'text' },
      { key: 'items', label: 'Steps', type: 'list', itemLabel: 'title', addLabel: 'Add step', fields: [
        { key: 'image', label: 'Icon', type: 'image' },
        { key: 'title', label: 'Title', type: 'text' },
        { key: 'text', label: 'Description (new lines allowed)', type: 'textarea' },
      ] },
    ],
    defaults: () => ({
      heading: 'Own Your Sky in 4 Steps',
      items: [
        { image: U + 'icon-search.png', title: 'Browse Listings', text: 'Explore premium properties' },
        { image: U + 'icon-eye.png', title: 'Schedule Viewing', text: 'Visit in person or take a virtual tour' },
        { image: U + 'icon-handshake.png', title: 'Make Offer', text: 'Secure your dream home' },
        { image: U + 'icon-key.png', title: 'Move In', text: 'Start your new life in the skies' },
      ],
    }),
  },

  /* -------------------------------------------------------------- AGENTS */
  agents: {
    label: 'Agents', icon: '🧑‍💼',
    description: 'Agent cards with photo, role, phone, rating and contact button.',
    fields: [
      { key: 'heading', label: 'Section heading', type: 'text' },
      { key: 'items', label: 'Agents', type: 'list', itemLabel: 'name', addLabel: 'Add agent', fields: [
        { key: 'image', label: 'Photo', type: 'image' },
        { key: 'name', label: 'Name', type: 'text' },
        { key: 'role', label: 'Role', type: 'text' },
        { key: 'phone', label: 'Phone', type: 'text' },
        { key: 'rating', label: 'Rating (0 – 5, halves allowed)', type: 'number', step: '0.5' },
        { key: 'buttonText', label: 'Button text', type: 'text' },
        { key: 'url', label: 'Button link (mailto:, tel:, #anchor…)', type: 'url' },
      ] },
    ],
    defaults: () => ({
      heading: 'Our Elite Agents',
      items: [
        { image: U + 'agent-1.jpg', name: 'James Anderson', role: 'Luxury Property Specialist', phone: '+1 (555) 123 4567', rating: 4.5, buttonText: 'Contact', url: '#contact' },
        { image: U + 'agent-2.jpg', name: 'Sophia Martinez', role: 'Residential Expert', phone: '+1 (555) 234 5678', rating: 4.5, buttonText: 'Contact', url: '#contact' },
        { image: U + 'agent-3.jpg', name: 'Michael Roberts', role: 'Investment Consultant', phone: '+1 (555) 345 6789', rating: 4.5, buttonText: 'Contact', url: '#contact' },
        { image: U + 'agent-4.jpg', name: 'Olivia Bennett', role: 'Relocation Specialist', phone: '+1 (555) 456 7890', rating: 3.5, buttonText: 'Contact', url: '#contact' },
      ],
    }),
  },

  /* -------------------------------------------------------- TESTIMONIALS */
  testimonials: {
    label: 'Testimonials', icon: '💬',
    description: 'Customer quotes with photo and star rating.',
    fields: [
      { key: 'heading', label: 'Section heading', type: 'text' },
      { key: 'items', label: 'Testimonials', type: 'list', itemLabel: 'name', addLabel: 'Add testimonial', fields: [
        { key: 'image', label: 'Photo', type: 'image' },
        { key: 'quote', label: 'Quote', type: 'textarea' },
        { key: 'name', label: 'Name', type: 'text' },
        { key: 'rating', label: 'Rating (0 – 5)', type: 'number', step: '0.5' },
      ] },
    ],
    defaults: () => ({
      heading: 'From Our Homeowners',
      items: [
        { image: U + 'person-1.jpg', quote: '"The best real estate experience I\'ve ever had. Professional, transparent, and truly caring."', name: 'David Thompson', rating: 4.5 },
        { image: U + 'person-2.jpg', quote: '"They helped us find our dream home with the perfect view. Highly recommended!"', name: 'Emily Carter', rating: 4.5 },
        { image: U + 'person-3.jpg', quote: '"Exceptional service and incredible attention to detail. Highly satisfied!"', name: 'Robert Williams', rating: 4.5 },
      ],
    }),
  },

  /* ------------------------------------------------------------------ CTA */
  cta: {
    label: 'Newsletter & Call-to-action Band', icon: '📣',
    description: 'Dark blue band with e-mail sign-up (stored in the admin), phone number and social icons.',
    fields: [
      { key: 'title', label: 'Title (new lines allowed)', type: 'textarea' },
      { key: 'text', label: 'Text', type: 'textarea' },
      { key: 'placeholder', label: 'E-mail placeholder', type: 'text' },
      { key: 'buttonText', label: 'Subscribe button text', type: 'text' },
      { key: 'successText', label: 'Message after subscribing', type: 'text' },
      { key: 'phoneLabel', label: 'Phone label', type: 'text' },
      { key: 'phone', label: 'Phone number', type: 'text' },
      { key: 'phoneLink', label: 'Phone link', type: 'url' },
      { key: 'socials', label: 'Social icons', type: 'list', itemLabel: 'network', addLabel: 'Add social link', fields: [
        { key: 'network', label: 'Network', type: 'select', options: [['facebook', 'Facebook'], ['instagram', 'Instagram'], ['linkedin', 'LinkedIn'], ['twitter', 'Twitter / X'], ['youtube', 'YouTube']] },
        { key: 'url', label: 'Link', type: 'url' },
      ] },
      { key: 'image', label: 'Background picture', type: 'image' },
    ],
    defaults: () => ({
      title: 'Your Sky\nAddress Awaits', text: 'Find your dream home in the world\'s most prestigious locations.',
      placeholder: 'Enter your email', buttonText: 'Subscribe', successText: 'Thank you! You are subscribed.',
      phoneLabel: 'Call Us Anytime', phone: '+1 (800) 123 4567', phoneLink: 'tel:+18001234567',
      socials: [
        { network: 'facebook', url: '#' }, { network: 'instagram', url: '#' },
        { network: 'linkedin', url: '#' }, { network: 'twitter', url: '#' },
      ],
      image: U + 'cta.jpg',
    }),
  },

  /* -------------------------------------------------------------- FOOTER */
  footer: {
    label: 'Footer', icon: '🦶',
    description: 'Logo, tagline, link columns and copyright.',
    fields: [
      { key: 'logoImage', label: 'Logo icon', type: 'image' },
      { key: 'logoTitle', label: 'Logo title', type: 'text' },
      { key: 'logoSubtitle', label: 'Logo subtitle', type: 'text' },
      { key: 'tagline', label: 'Tagline', type: 'textarea' },
      { key: 'columns', label: 'Link columns', type: 'list', itemLabel: 'title', addLabel: 'Add column', fields: [
        { key: 'title', label: 'Column title', type: 'text' },
        { key: 'links', label: 'Links', type: 'list', itemLabel: 'label', addLabel: 'Add link', fields: [
          { key: 'label', label: 'Label', type: 'text' },
          { key: 'url', label: 'Link', type: 'url' },
          { key: 'newTab', label: 'Open in new tab', type: 'toggle' },
        ] },
      ] },
      { key: 'copyright', label: 'Copyright text', type: 'text' },
    ],
    defaults: () => ({
      logoImage: U + 'logo.png', logoTitle: 'SKYLINE', logoSubtitle: 'PROPERTIES',
      tagline: 'Elevating lifestyles with premium\nproperties in prime locations.',
      columns: [
        { title: 'Explore', links: [{ label: 'Properties', url: '#properties' }, { label: 'Locations', url: '#locations' }, { label: 'About Us', url: '#why-us' }, { label: 'Blog', url: '#' }] },
        { title: 'Company', links: [{ label: 'Careers', url: '#' }, { label: 'Press', url: '#' }, { label: 'Partners', url: '#' }, { label: 'How It Works', url: '#steps' }] },
        { title: 'Support', links: [{ label: 'Help Center', url: '#' }, { label: 'Terms & Conditions', url: '#' }, { label: 'Privacy Policy', url: '#' }, { label: 'FAQ', url: '#' }] },
      ],
      copyright: '© 2025 Skyline Properties. All rights reserved.',
    }),
  },

  /* ---------------------------------------------- GENERIC (new sections) */
  text: {
    label: 'Text Block', icon: '📝',
    description: 'Centered or left heading with rich text.',
    fields: [
      { key: 'heading', label: 'Heading', type: 'text' },
      { key: 'subheading', label: 'Sub-heading', type: 'text' },
      { key: 'body', label: 'Body (HTML allowed)', type: 'html' },
      { key: 'align', label: 'Alignment', type: 'select', options: [['center', 'Center'], ['left', 'Left']] },
      { key: 'buttonText', label: 'Button text (optional)', type: 'text' },
      { key: 'buttonUrl', label: 'Button link', type: 'url' },
    ],
    defaults: () => ({ heading: 'New Section', subheading: '', body: '<p>Write something about your properties here.</p>', align: 'center', buttonText: '', buttonUrl: '#' }),
  },
  imagetext: {
    label: 'Image + Text', icon: '🖼️',
    description: 'Picture next to a heading, text and button.',
    fields: [
      { key: 'image', label: 'Picture', type: 'image' },
      { key: 'heading', label: 'Heading', type: 'text' },
      { key: 'body', label: 'Body (HTML allowed)', type: 'html' },
      { key: 'buttonText', label: 'Button text', type: 'text' },
      { key: 'buttonUrl', label: 'Button link', type: 'url' },
      { key: 'reverse', label: 'Picture on the right', type: 'toggle' },
    ],
    defaults: () => ({ image: U + 'banner.jpg', heading: 'Why choose us', body: '<p>Tell visitors what makes your service special.</p>', buttonText: 'Learn more', buttonUrl: '#contact', reverse: false }),
  },
  cards: {
    label: 'Card Grid', icon: '🗂️',
    description: 'Generic grid of cards with picture, title, text and link.',
    fields: [
      { key: 'heading', label: 'Section heading', type: 'text' },
      { key: 'columns', label: 'Cards per row (desktop)', type: 'select', options: [['2', '2'], ['3', '3'], ['4', '4']] },
      { key: 'items', label: 'Cards', type: 'list', itemLabel: 'title', addLabel: 'Add card', fields: [
        { key: 'image', label: 'Picture', type: 'image' },
        { key: 'title', label: 'Title', type: 'text' },
        { key: 'text', label: 'Text', type: 'textarea' },
        { key: 'buttonText', label: 'Link text', type: 'text' },
        { key: 'url', label: 'Link', type: 'url' },
      ] },
    ],
    defaults: () => ({
      heading: 'New Card Section', columns: '3',
      items: [
        { image: U + 'property-1.jpg', title: 'Card title', text: 'Short description.', buttonText: 'Read more', url: '#' },
        { image: U + 'property-2.jpg', title: 'Card title', text: 'Short description.', buttonText: 'Read more', url: '#' },
        { image: U + 'property-3.jpg', title: 'Card title', text: 'Short description.', buttonText: 'Read more', url: '#' },
      ],
    }),
  },
  html: {
    label: 'Custom HTML', icon: '🧩',
    description: 'Paste any HTML / embed code (maps, videos, forms).',
    fields: [{ key: 'code', label: 'HTML code', type: 'html' }],
    defaults: () => ({ code: '<div style="text-align:center;padding:30px">Custom HTML block</div>' }),
  },
};

/** Default order & anchors used for the first-run seed (replicates the design). */
const SEED_ORDER = [
  ['header', 'top'], ['hero', 'home'], ['search', 'search'], ['features', 'why-us'],
  ['properties', 'properties'], ['locations', 'locations'], ['banner', 'deals'],
  ['steps', 'steps'], ['agents', 'agents'], ['testimonials', 'testimonials'],
  ['cta', 'contact'], ['footer', 'footer'],
];

export { SECTION_TYPES, SEED_ORDER, common, ICONS };
