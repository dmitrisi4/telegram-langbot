import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';

const connectionString = process.env['DATABASE_URL'] || '';
const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

const LANGUAGES = [
  { code: 'en', name: 'English' },
  { code: 'uk', name: 'Українська' },
  { code: 'de', name: 'Deutsch' },
  { code: 'fr', name: 'Français' },
  { code: 'es', name: 'Español' },
  { code: 'ru', name: 'Русский' },
];

async function main(): Promise<void> {
  console.log('Starting seed...');

  for (const lang of LANGUAGES) {
    const language = await prisma.language.upsert({
      where: { code: lang.code },
      update: { name: lang.name, is_active: true },
      create: { code: lang.code, name: lang.name, is_active: true },
    });
    console.log(`Upserted language: ${lang.name} (${lang.code})`);

    if (lang.code === 'en') {
      // Add English placement test if not exists
      const existingTest = await prisma.placementTest.findFirst({
        where: { language_id: language.id },
      });

      if (!existingTest) {
        await prisma.placementTest.create({
          data: {
            language_id: language.id,
            title: 'English Placement Test',
            questions: {
              create: [
                {
                  order: 1,
                  type: 'choice',
                  difficulty: 'A1',
                  question_payload: {
                    text: 'I ___ from Ukraine.',
                    options: ['am', 'is', 'are'],
                  },
                  correct_answer_payload: '0', // am
                },
                {
                  order: 2,
                  type: 'choice',
                  difficulty: 'A1',
                  question_payload: {
                    text: 'She ___ a doctor.',
                    options: ['am', 'is', 'are'],
                  },
                  correct_answer_payload: '1', // is
                },
                {
                  order: 3,
                  type: 'choice',
                  difficulty: 'A2',
                  question_payload: {
                    text: 'Yesterday I ___ to the cinema.',
                    options: ['go', 'went', 'gone'],
                  },
                  correct_answer_payload: '1', // went
                },
              ],
            },
          },
        });
        console.log('Added English placement test.');
      }
    }
  }

  console.log('Seed completed successfully.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
