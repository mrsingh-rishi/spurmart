import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
});

const faqs = [
  {
    question: 'How long does shipping take in India?',
    answer:
      'India shipping takes 3–5 business days. Free shipping is available on orders above ₹999 (India only).',
  },
  {
    question: 'How long does shipping take to the USA?',
    answer: 'USA shipping takes 7–12 business days.',
  },
  {
    question: 'Is free shipping available?',
    answer:
      'Free shipping is available on orders above ₹999 in India only. International orders do not qualify for free shipping.',
  },
  {
    question: 'What is your return policy?',
    answer:
      'Returns are accepted within 30 days of delivery. The product must be unused and in its original packaging.',
  },
  {
    question: 'How long does a refund take?',
    answer:
      'Refunds are processed within 5–7 business days after the returned item has been received and inspected.',
  },
  {
    question: 'What are your support hours?',
    answer:
      'Our support team is available Monday to Saturday, 10 AM to 7 PM IST. The AI agent is available around the clock.',
  },
  {
    question: 'What payment methods do you accept?',
    answer:
      'We accept UPI, credit/debit cards, Razorpay, and Stripe. Cash on Delivery (COD) is available in India only.',
  },
  {
    question: 'Is Cash on Delivery available?',
    answer: 'Cash on Delivery (COD) is available only for orders within India.',
  },
  {
    question: 'Can I change or cancel my order?',
    answer:
      'Order changes or cancellations are possible within 2 hours of placing the order. After that, the order is locked for fulfillment. You may still return the item within 30 days of delivery.',
  },
];

async function ensureEnum(name, values) {
  const valueList = values.map((value) => `'${value}'`).join(', ');
  await prisma.$executeRawUnsafe(
    `DO $$ BEGIN CREATE TYPE "${name}" AS ENUM (${valueList}); EXCEPTION WHEN duplicate_object THEN NULL; END $$;`,
  );
}

async function ensureSchema() {
  await prisma.$executeRawUnsafe('CREATE SCHEMA IF NOT EXISTS "public";');

  await ensureEnum('MessageSender', ['user', 'ai']);
  await ensureEnum('MessageStatus', ['streaming', 'complete', 'failed']);

  await prisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS "Conversation" (
      "id" TEXT NOT NULL,
      "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updatedAt" TIMESTAMP(3) NOT NULL,
      "metadata" JSONB,
      CONSTRAINT "Conversation_pkey" PRIMARY KEY ("id")
    );
  `);

  await prisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS "Message" (
      "id" TEXT NOT NULL,
      "conversationId" TEXT NOT NULL,
      "sender" "MessageSender" NOT NULL,
      "text" TEXT NOT NULL,
      "status" "MessageStatus" NOT NULL DEFAULT 'complete',
      "clientMessageId" TEXT,
      "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "metadata" JSONB,
      CONSTRAINT "Message_pkey" PRIMARY KEY ("id")
    );
  `);

  await prisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS "FAQ" (
      "id" TEXT NOT NULL,
      "question" TEXT NOT NULL,
      "answer" TEXT NOT NULL,
      "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT "FAQ_pkey" PRIMARY KEY ("id")
    );
  `);

  await prisma.$executeRawUnsafe(
    'CREATE INDEX IF NOT EXISTS "Conversation_updatedAt_idx" ON "Conversation"("updatedAt");',
  );
  await prisma.$executeRawUnsafe(
    'CREATE UNIQUE INDEX IF NOT EXISTS "Message_clientMessageId_key" ON "Message"("clientMessageId");',
  );
  await prisma.$executeRawUnsafe(
    'CREATE INDEX IF NOT EXISTS "Message_conversationId_idx" ON "Message"("conversationId");',
  );
  await prisma.$executeRawUnsafe(
    'CREATE INDEX IF NOT EXISTS "Message_clientMessageId_idx" ON "Message"("clientMessageId");',
  );

  await prisma.$executeRawUnsafe(`
    DO $$
    BEGIN
      IF NOT EXISTS (
        SELECT 1
        FROM pg_constraint
        WHERE conname = 'Message_conversationId_fkey'
      ) THEN
        ALTER TABLE "Message"
        ADD CONSTRAINT "Message_conversationId_fkey"
        FOREIGN KEY ("conversationId")
        REFERENCES "Conversation"("id")
        ON DELETE CASCADE ON UPDATE CASCADE;
      END IF;
    END $$;
  `);
}

async function seedFaqs() {
  const count = await prisma.fAQ.count();
  if (count > 0) return;
  await prisma.fAQ.createMany({ data: faqs });
}

async function main() {
  await ensureSchema();
  await seedFaqs();
  console.log('Database bootstrap complete.');
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
