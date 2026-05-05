import bcrypt from 'bcrypt';
import dotenv from 'dotenv';
import fs from 'node:fs/promises';
import mysql from 'mysql2/promise';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

dotenv.config({ quiet: true });

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const schemaPath = path.resolve(__dirname, '../database/schema.sql');

const dbName = process.env.DB_NAME || 'ai_chatbot_demo';

function quoteIdentifier(identifier) {
  return `\`${identifier.replace(/`/g, '``')}\``;
}

async function main() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    multipleStatements: true
  });

  await connection.query(
    `CREATE DATABASE IF NOT EXISTS ${quoteIdentifier(dbName)} CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
  );
  await connection.changeUser({ database: dbName });

  const schema = await fs.readFile(schemaPath, 'utf8');
  await connection.query(schema);

  const adminName = process.env.ADMIN_NAME || 'Demo Admin';
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@example.com';
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@12345';
  const passwordHash = await bcrypt.hash(adminPassword, 12);

  await connection.execute(
    `INSERT INTO admins (name, email, password_hash)
     VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE name = VALUES(name), password_hash = VALUES(password_hash)`,
    [adminName, adminEmail, passwordHash]
  );

  const faqs = [
    {
      question: 'What services do you offer?',
      answer:
        'We build AI chatbots, website automation, CRM integrations, lead capture workflows, and support assistants for service businesses.',
      category: 'Services',
      tags: 'services,automation,chatbot,website,crm'
    },
    {
      question: 'How much does an AI chatbot cost?',
      answer:
        'A demo chatbot usually starts from a small fixed setup fee. Final pricing depends on integrations, knowledge volume, branding, and handoff requirements. We can share a tailored estimate after a short discovery call.',
      category: 'Pricing',
      tags: 'pricing,cost,quote,estimate,package'
    },
    {
      question: 'Can the chatbot capture leads?',
      answer:
        'Yes. The chatbot can collect name, email, phone number, and the visitor requirement, then store the lead in the admin panel for follow-up.',
      category: 'Lead Capture',
      tags: 'lead,email,phone,contact,enquiry'
    },
    {
      question: 'Can I update chatbot answers without coding?',
      answer:
        'Yes. The admin knowledge panel lets you add, edit, and delete FAQ items. Updated knowledge is used by the chatbot immediately.',
      category: 'Admin Panel',
      tags: 'admin,knowledge,faq,edit,update'
    },
    {
      question: 'Does the chatbot work on mobile?',
      answer:
        'Yes. The widget is responsive and designed to work smoothly on desktop, tablet, and mobile screens.',
      category: 'Compatibility',
      tags: 'mobile,responsive,website,embed'
    }
  ];

  for (const item of faqs) {
    await connection.execute(
      `INSERT INTO knowledge_base (question, answer, category, tags)
       VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         answer = VALUES(answer),
         category = VALUES(category),
         tags = VALUES(tags),
         is_active = 1`,
      [item.question, item.answer, item.category, item.tags]
    );
  }

  await connection.end();

  console.log(`Database "${dbName}" is ready.`);
  console.log(`Admin login: ${adminEmail} / ${adminPassword}`);
}

main().catch((error) => {
  console.error('Database setup failed:', error.message);
  process.exit(1);
});
