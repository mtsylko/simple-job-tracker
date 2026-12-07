/** Field order per form section; the ids are opaque to the API, and the web app reconciles them with its fields. */
export type FormLayout = Record<string, string[]>;

export type UpdateFormLayoutInput = {
  layout: FormLayout;
};
