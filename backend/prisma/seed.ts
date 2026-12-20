import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  if ((await prisma.identitySnapshot.count()) > 0) return;

  await prisma.identitySnapshot.createMany({
    data: [
      {
        principal: 'j.doe@corp.local',
        systemName: 'ERP-Finance',
        roles: 'CREATE_VENDOR,APPROVE_PAYMENT',
        daysInactive: 4,
        riskFlag: 'SOD_CONFLICT',
        status: 'ACTIVE',
      },
      {
        principal: 'contractor-9@corp.local',
        systemName: 'AWS-Prod',
        roles: 'ADMIN_FULL',
        daysInactive: 112,
        riskFlag: 'DORMANT',
        status: 'ACTIVE',
      },
      {
        principal: 's.patel@corp.local',
        systemName: 'Okta-SSO',
        roles: 'APP_USER',
        daysInactive: 1,
        riskFlag: 'NONE',
        status: 'ACTIVE',
      },
    ],
  });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
