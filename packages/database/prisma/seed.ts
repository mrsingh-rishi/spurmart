import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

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

async function main() {
  console.log('Seeding FAQ data...');
  await prisma.fAQ.deleteMany();
  await prisma.fAQ.createMany({ data: faqs });
  console.log(`Seeded ${faqs.length} FAQ entries.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
