import { defineField, defineType } from 'sanity';

// Agenda: converses, tallers, trobades i visites
export const activitat = defineType({
  name: 'activitat',
  title: 'Activitat (agenda)',
  type: 'document',
  fields: [
    defineField({ name: 'titol', title: 'Títol', type: 'string', validation: r => r.required() }),
    defineField({ name: 'subtitol', title: 'Subtítol', type: 'string', description: 'Ex.: Mariàngela Vilallonga i Catalina Salazar · Material inclòs' }),
    defineField({ name: 'data', title: 'Data', type: 'date', validation: r => r.required() }),
    defineField({ name: 'hora', title: 'Hora', type: 'string', description: 'Ex.: 18 h · 11 a 13 h. Opcional.' }),
    defineField({
      name: 'tipus',
      title: 'Tipus',
      type: 'string',
      options: {
        list: [
          { title: 'Conversa', value: 'conversa' },
          { title: 'Taller', value: 'taller' },
          { title: 'Trobada', value: 'trobada' },
          { title: 'Visita', value: 'visita' },
          { title: 'Inauguració', value: 'inauguracio' },
        ],
        layout: 'radio',
      },
    }),
    defineField({ name: 'exposicio', title: 'Exposició relacionada', type: 'reference', to: [{ type: 'exposicio' }], description: "Surt també a la pàgina de l'exposició, a «Converses i tallers»." }),
    defineField({
      name: 'enllacReserva',
      title: 'Enllaç de reserva',
      type: 'url',
      description: "Opcional. Si es deixa buit, el botó «Reserva» obre un correu a la galeria.",
      validation: r => r.uri({ scheme: ['http', 'https', 'mailto'] }),
    }),
  ],
  preview: {
    select: { title: 'titol', data: 'data', tipus: 'tipus' },
    prepare({ title, data, tipus }) {
      return { title, subtitle: [data, tipus].filter(Boolean).join(' · ') };
    },
  },
  orderings: [{ title: 'Data (properes primer)', name: 'dataAsc', by: [{ field: 'data', direction: 'asc' }] }],
});
