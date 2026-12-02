import { defineField, defineType } from 'sanity';

export const exposicio = defineType({
  name: 'exposicio',
  title: 'Exposició',
  type: 'document',
  groups: [
    { name: 'basic', title: 'Dades', default: true },
    { name: 'textos', title: 'Textos' },
    { name: 'imatges', title: 'Imatges i fitxers' },
  ],
  fields: [
    defineField({ name: 'titol', title: 'Títol', type: 'string', group: 'basic', validation: r => r.required() }),
    defineField({ name: 'subtitol', title: 'Subtítol', type: 'string', group: 'basic', description: 'Ex.: Catalina Salazar. Diàlegs pictòrics amb Aurora Bertrana' }),
    defineField({ name: 'slug', title: 'Slug (adreça web)', type: 'slug', group: 'basic', options: { source: 'titol' }, validation: r => r.required() }),
    defineField({ name: 'dataInici', title: "Data d'inici", type: 'date', group: 'basic', validation: r => r.required() }),
    defineField({ name: 'dataFi', title: 'Data de fi', type: 'date', group: 'basic' }),
    defineField({ name: 'artistes', title: 'Artistes', type: 'array', group: 'basic', of: [{ type: 'reference', to: [{ type: 'artista' }] }] }),
    defineField({
      name: 'color',
      title: "Color de l'exposició",
      type: 'string',
      group: 'basic',
      description: "Fons de la capçalera de l'exposició i del bloc de la portada.",
      initialValue: 'blau',
      options: {
        list: [
          { title: 'Blau cel', value: 'blau' },
          { title: 'Groc', value: 'groc' },
          { title: 'Verd', value: 'verd' },
          { title: 'Vermell', value: 'vermell' },
          { title: 'Taronja', value: 'taronja' },
          { title: 'Calç (gris clar)', value: 'calc' },
        ],
        layout: 'radio',
      },
    }),
    defineField({ name: 'lloc', title: 'Lloc', type: 'string', group: 'basic', initialValue: 'Plaça dels Lledoners, 1, Girona' }),
    defineField({ name: 'suport', title: 'Amb el suport de', type: 'string', group: 'basic', description: 'Ex.: ICEC · Generalitat de Catalunya' }),

    defineField({ name: 'descripcioBreve', title: 'Descripció breu (llistats)', type: 'text', group: 'textos', rows: 2 }),
    defineField({ name: 'entradeta', title: 'Entradeta', type: 'text', group: 'textos', rows: 3, description: "Dues o tres frases: què és l'exposició i per què val la pena venir." }),
    defineField({ name: 'descripcio', title: 'Text curatorial', type: 'array', group: 'textos', of: [{ type: 'block' }] }),
    defineField({
      name: 'destacat',
      title: 'Imatge destacada amb peu',
      type: 'object',
      group: 'textos',
      description: 'Opcional. Ex.: un dibuix o document relacionat, amb el seu peu.',
      fields: [
        { name: 'imatge', title: 'Imatge', type: 'image' },
        { name: 'titol', title: 'Títol', type: 'string', description: 'Ex.: Aurora Bertrana' },
        { name: 'peu', title: 'Peu', type: 'string', description: 'Autor, any, procedència.' },
      ],
    }),

    defineField({ name: 'imatgePrincipal', title: 'Imatge principal', type: 'image', group: 'imatges', options: { hotspot: true } }),
    defineField({
      name: 'portada',
      title: 'Portada (hero de la home)',
      type: 'image',
      group: 'imatges',
      options: { hotspot: true },
      description: "Imatge que es mostra a la portada mentre l'exposició està en curs. Si es deixa buida, s'usa la imatge principal.",
    }),
    defineField({ name: 'imatges', title: "Galeria d'imatges", type: 'array', group: 'imatges', of: [{ type: 'image', options: { hotspot: true } }] }),
    defineField({ name: 'fullDeSala', title: 'Full de sala (PDF)', type: 'file', group: 'imatges', options: { accept: 'application/pdf' } }),
  ],
  preview: { select: { title: 'titol', subtitle: 'dataInici', media: 'imatgePrincipal' } },
  orderings: [{ title: "Data d'inici (més recent)", name: 'dataIniciDesc', by: [{ field: 'dataInici', direction: 'desc' }] }],
});
