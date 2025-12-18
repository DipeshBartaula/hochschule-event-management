export const CATEGORY_OPTIONS = [
  { id: 1, label: 'Technology' },
  { id: 2, label: 'Social' },
  { id: 3, label: 'Business' },
  { id: 4, label: 'Art' },
  { id: 5, label: 'Sports' },
  { id: 6, label: 'Fairs' },
];

export const CATEGORY_LABEL_BY_ID = CATEGORY_OPTIONS.reduce((acc, c) => {
  acc[c.id] = c.label;
  return acc;
}, {});
