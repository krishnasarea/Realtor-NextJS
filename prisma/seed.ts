import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const [residential, commercial] = await prisma.$transaction([
    prisma.type.upsert({
      where: { system_name: "residential" },
      update: {},
      create: { system_lable: "Residential", system_name: "residential" },
    }),
    prisma.type.upsert({
      where: { system_name: "commercial" },
      update: {},
      create: { system_lable: "Commercial", system_name: "commercial" },
    }),
  ]);

  const property1 = await prisma.property.upsert({
    where: { property_name: "123 Main St" },
    update: {},
    create: {
      property_name: "123 Main St",
      property_address: "Austin, TX 78701",
      price: 500000,
    },
  });

  const checklist1 = await prisma.checklist.upsert({
    where: { checklist_name: "123 Oak St - Buyer" },
    update: {},
    create: { checklist_name: "123 Oak St - Buyer" },
  });

  const roleCount = await prisma.role.count();
  if (roleCount === 0) {
    await prisma.role.createMany({
      data: [
        { system_lable: "Agent", sort_order: 1 },
        { system_lable: "Admin", sort_order: 2 },
        { system_lable: "Assistant", sort_order: 3 },
      ],
    });
  }

  const statusCount = await prisma.status.count();
  if (statusCount === 0) {
    await prisma.status.createMany({
      data: [
        { system_lable: "New", sort_order: 1 },
        { system_lable: "In Progress", sort_order: 2 },
        { system_lable: "Closed", sort_order: 3 },
      ],
    });
  }

  const dateCount = await prisma.dynamicDate.count();
  if (dateCount === 0) {
    await prisma.dynamicDate.createMany({
      data: [
        { title: "Listing Date", show: true, sort_order: 1 },
        { title: "Contract Date", show: true, sort_order: 2 },
        { title: "Closing Date", show: true, sort_order: 3 },
      ],
    });
  }

  const templateCount = await prisma.emailTemplate.count();
  if (templateCount === 0) {
    await prisma.emailTemplate.createMany({
      data: [
        {
          title: "Welcome",
          email_subject: "Welcome to the process",
          email_body: "<p>Welcome! We'll guide you through the transaction.</p>",
          sort_order: 1,
        },
        {
          title: "Closing Reminder",
          email_subject: "Closing details",
          email_body: "<p>Here are your closing details.</p>",
          sort_order: 2,
        },
      ],
    });
  }

  const configCount = await prisma.emailConfig.count();
  if (configCount === 0) {
    await prisma.emailConfig.create({
      data: {
        smtp_server: "smtp.example.com",
        port: 587,
        username: "user@example.com",
        password: "password",
        encryption: "TLS",
        is_active: true,
      },
    });
  }

  const signatureCount = await prisma.signature.count();
  if (signatureCount === 0) {
    await prisma.signature.create({
      data: {
        title: "Default Signature",
        content:
          "<p><strong>Krishna Chinnam</strong><br>Real Estate Agent - TOP 1% AGENT<br>Ph: +1 (601) 301-3579<br><a href=\"https://krishnaarea.com\">https://krishnaarea.com</a></p>",
        is_default: true,
      },
    });
  }

  const taskTemplateCount = await prisma.taskTemplate.count();
  if (taskTemplateCount === 0) {
    const [role] = await prisma.role.findMany({ take: 1, orderBy: { id: "asc" } });
    const [date] = await prisma.dynamicDate.findMany({ take: 1, orderBy: { id: "asc" } });
    const [emailTemplate] = await prisma.emailTemplate.findMany({ take: 1, orderBy: { id: "asc" } });
    const template = await prisma.taskTemplate.create({
      data: { template_name: "Standard Buyer Tasks" },
    });
    await prisma.taskTemplateItem.createMany({
      data: [
        {
          template_id: template.id,
          task_name: "Initial outreach",
          mail_template_id: emailTemplate?.id ?? null,
          assign_to_role_id: role?.id ?? null,
          due_date_id: date?.id ?? null,
          sort_order: 1,
        },
        {
          template_id: template.id,
          task_name: "Schedule inspection",
          mail_template_id: emailTemplate?.id ?? null,
          assign_to_role_id: role?.id ?? null,
          due_date_id: date?.id ?? null,
          sort_order: 2,
        },
      ],
    });
  }

  const commission = await prisma.commission.create({
    data: {
      year: new Date().getFullYear(),
      checklist_id: checklist1.id,
      property_id: property1.id,
      property: property1.property_name,
      type: residential.system_name,
      commissionable_price: 500000,
      percentage: 2.5,
      commission_amount: 12500,
      commission_received: 12500,
      flat_fees_percent: 5,
      flat_fees_amount: 25000,
      flat_fees_received: 25000,
      to_client_percent: 1.0,
      to_client_amount: 5000,
      total_gifts2buyer: 1200,
      referral_bonus: 0,
      to_agent_percent: 1.5,
      to_agent_amount: 7500,
      balance_to_client: 3800,
      loan_officer: "Kim Lee",
      loan_amount_percent: 1.0,
      loan_amount_value: 5000,
      final_agent_commission: 36200,
      google_review_client: true,
      zillow_review_client: false,
      is_settled: false,
    },
  });

  await prisma.commissionExpense.createMany({
    data: [
      {
        commission_id: commission.id,
        taxable: false,
        expense_date: new Date(),
        description: "Closing gift",
        amount: 800,
        paid_thru: "Broker",
        used_at: "Closing",
      },
      {
        commission_id: commission.id,
        taxable: false,
        expense_date: new Date(),
        description: "Staging",
        amount: 400,
        paid_thru: "Agent",
        used_at: "Listing",
      },
    ],
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
