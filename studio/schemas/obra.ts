import { defineField, defineType } from 'sanity';

export const obra = defineType({
  name: 'obra',
  title: 'Obra',
  type: 'document',
  groups: [
    { name: 'basic', title: 'Dades', default: true },
    { name: 'venda', title: 'Preu i venda' },
    { name: 'filtres', title: 'Mides i filtres' },
    { name: 'textos', title: 'Textos i imatges' },
  ],
  fields: [
    defineField({ name: 'titol', title: 'Títol', type: 'string', group: 'basic', validation: r => r.required() }),
    defineField({ name: 'slug', title: 'Slug (adreça web)', type: 'slug', group: 'basic', options: { source: 'titol' }, validation: r => r.required() }),
    defineField({ name: 'artista', title: 'Artista', type: 'reference', group: 'basic', to: [{ type: 'artista' }] }),
    defineField({
      name: 'exposicio',
      title: 'Exposició',
      type: 'reference',
      group: 'basic',
      to: [{ type: 'exposicio' }],
      description: "Si l'obra forma part d'una exposició, surt a la pàgina de l'exposició i al filtre «A l'exposició actual».",
    }),
    defineField({
      name: 'tipus',
      title: 'Tipus',
      type: 'string',
      group: 'basic',
      description: 'Per als filtres de la pàgina Obres.',
      options: {
        list: [
          { title: 'Pintura', value: 'pintura' },
          { title: 'Escultura i ceràmica', value: 'escultura-ceramica' },
          { title: 'Tèxtil', value: 'textil' },
          { title: 'Obra gràfica', value: 'obra-grafica' },
        ],
        layout: 'radio',
      },
    }),
    // Camp antic: es conserva per no perdre dades; el web el tradueix a «Tipus» si aquest és buit.
    defineField({ name: 'categoria', title: 'Categoria (antiga)', type: 'string', group: 'basic', hidden: ({ value }) => !value, readOnly: true }),
    defineField({ name: 'any', title: 'Any', type: 'number', group: 'basic' }),
    defineField({ name: 'tecnica', title: 'Tècnica', type: 'string', group: 'basic', description: 'Ex.: Oli sobre tela' }),
    defineField({ name: 'edicio', title: 'Edició', type: 'string', group: 'basic', description: 'Ex.: Obra única, signada · Edició limitada de 25, signada i numerada' }),

    defineField({
      name: 'preu',
      title: 'Preu (€, IVA inclòs)',
      type: 'number',
      group: 'venda',
      validation: r => r.positive().custom((preu, ctx) => {
        const doc = ctx.document as { preuAConsultar?: boolean } | undefined;
        if (!doc?.preuAConsultar && typeof preu !== 'number') return 'Cal un preu, o marcar «Preu a consultar».';
        return true;
      }),
    }),
    defineField({
      name: 'preuAConsultar',
      title: 'Preu a consultar',
      type: 'boolean',
      group: 'venda',
      initialValue: false,
      description: "No es mostra el preu ni el botó Comprar: només «Consultar l'obra».",
    }),
    defineField({ name: 'sold', title: 'Venuda', type: 'boolean', group: 'venda', initialValue: false, description: 'Es marca sola quan es paga amb targeta. Les venudes es veuen al catàleg amb «Venuda».' }),

    defineField({ name: 'alt', title: 'Alt (cm)', type: 'number', group: 'filtres', validation: r => r.positive() }),
    defineField({ name: 'ample', title: 'Ample (cm)', type: 'number', group: 'filtres', validation: r => r.positive() }),
    defineField({ name: 'profunditat', title: 'Fondària (cm)', type: 'number', group: 'filtres', description: 'Només per a escultura o peces amb volum.', validation: r => r.positive() }),
    defineField({
      name: 'dimensions',
      title: 'Mides (text lliure, antic)',
      type: 'string',
      group: 'filtres',
      description: "Es fa servir només si no s'omplen Alt i Ample. Ex.: 80 × 60 cm",
    }),
    defineField({
      name: 'colors',
      title: 'Colors dominants',
      type: 'array',
      group: 'filtres',
      of: [{ type: 'string' }],
      options: {
        list: [
          { title: 'Blau', value: 'blau' },
          { title: 'Verd', value: 'verd' },
          { title: 'Vermell', value: 'vermell' },
          { title: 'Taronja', value: 'taronja' },
          { title: 'Groc', value: 'groc' },
          { title: 'Negre', value: 'negre' },
        ],
        layout: 'grid',
      },
      description: 'Per al filtre de color. Un o dos com a màxim.',
    }),

    defineField({ name: 'imatges', title: 'Imatges', type: 'array', group: 'textos', of: [{ type: 'image', options: { hotspot: true }, fields: [{ name: 'alt', title: 'Text alternatiu', type: 'string' }] }], validation: r => r.required().min(1) }),
    defineField({ name: 'imatgeDetall', title: 'Imatge de detall', type: 'image', group: 'textos', options: { hotspot: true }, description: 'Un primer pla de la textura o la signatura.' }),
    defineField({ name: 'imatgeSala', title: "Imatge a la sala / a una paret", type: 'image', group: 'textos', options: { hotspot: true }, description: "Per a l'apartat «Com viu a una paret»." }),
    defineField({
      name: 'textCuratorial',
      title: "Sobre l'obra",
      type: 'array',
      group: 'textos',
      of: [{ type: 'block' }],
      description: "80 a 120 paraules. Què hi ha a la tela, d'on ve, per què ara.",
    }),
  ],
  preview: {
    select: { title: 'titol', subtitle: 'artista.nom', media: 'imatges.0', sold: 'sold' },
    prepare({ title, subtitle, media, sold }) {
      return { title: sold ? `[VENUDA] ${title}` : title, subtitle, media };
    },
  },
  orderings: [{ title: 'Més recents', name: 'createdDesc', by: [{ field: '_createdAt', direction: 'desc' }] }],
});
