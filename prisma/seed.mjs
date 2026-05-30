import pkg from "@prisma/client";
import bcrypt from "bcryptjs";

const { PrismaClient } = pkg;

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("Kagrom2026!", 10);

  // Create roles
  const adminRole = await prisma.role.upsert({
    where: { name: "Admin" },
    update: {},
    create: {
      name: "Admin",
      description: "Accès complet à toutes les fonctionnalités",
    },
  });

  const managerRole = await prisma.role.upsert({
    where: { name: "Manager" },
    update: {},
    create: {
      name: "Manager",
      description: "Gestion des opérations et du personnel",
    },
  });

  const trainerRole = await prisma.role.upsert({
    where: { name: "Trainer" },
    update: {},
    create: {
      name: "Trainer",
      description: "Gestion des formations et apprenants",
    },
  });

  const hrRole = await prisma.role.upsert({
    where: { name: "HR" },
    update: {},
    create: {
      name: "HR",
      description: "Gestion des ressources humaines",
    },
  });

  const accountantRole = await prisma.role.upsert({
    where: { name: "Accountant" },
    update: {},
    create: {
      name: "Accountant",
      description: "Gestion financière et comptabilité",
    },
  });

  // Create permissions for each resource
  const resources = ["learners", "employees", "affectations", "formations", "invoices", "roles"];
  const permissionMap = {};

  for (const resource of resources) {
    for (const action of ["read", "manage"]) {
      const perm = await prisma.permission.upsert({
        where: { resource_action: { resource, action } },
        update: {},
        create: { resource, action, description: `${action} ${resource}` },
      });
      permissionMap[`${resource}:${action}`] = perm.id;
    }
  }

  // Assign all permissions to Admin role
  for (const permissionId of Object.values(permissionMap)) {
    await prisma.rolePermission.upsert({
      where: { roleId_permissionId: { roleId: adminRole.id, permissionId } },
      update: {},
      create: { roleId: adminRole.id, permissionId },
    });
  }

  // Assign specific permissions to Manager
  const managerPermissions = [
    "learners:read", "learners:manage",
    "employees:read", "employees:manage",
    "affectations:read", "affectations:manage",
    "formations:read", "formations:manage",
    "invoices:read",
  ];
  for (const perm of managerPermissions) {
    await prisma.rolePermission.upsert({
      where: { roleId_permissionId: { roleId: managerRole.id, permissionId: permissionMap[perm] } },
      update: {},
      create: { roleId: managerRole.id, permissionId: permissionMap[perm] },
    });
  }

  // Assign specific permissions to Trainer
  const trainerPermissions = [
    "learners:read", "learners:manage",
    "formations:read", "formations:manage",
  ];
  for (const perm of trainerPermissions) {
    await prisma.rolePermission.upsert({
      where: { roleId_permissionId: { roleId: trainerRole.id, permissionId: permissionMap[perm] } },
      update: {},
      create: { roleId: trainerRole.id, permissionId: permissionMap[perm] },
    });
  }

  // Assign specific permissions to HR
  const hrPermissions = [
    "employees:read", "employees:manage",
    "affectations:read", "affectations:manage",
  ];
  for (const perm of hrPermissions) {
    await prisma.rolePermission.upsert({
      where: { roleId_permissionId: { roleId: hrRole.id, permissionId: permissionMap[perm] } },
      update: {},
      create: { roleId: hrRole.id, permissionId: permissionMap[perm] },
    });
  }

  // Assign specific permissions to Accountant
  const accountantPermissions = [
    "invoices:read", "invoices:manage",
  ];
  for (const perm of accountantPermissions) {
    await prisma.rolePermission.upsert({
      where: { roleId_permissionId: { roleId: accountantRole.id, permissionId: permissionMap[perm] } },
      update: {},
      create: { roleId: accountantRole.id, permissionId: permissionMap[perm] },
    });
  }

  // Create admin user with Admin role
  const admin = await prisma.user.upsert({
    where: { email: "admin@kagrom.com" },
    update: { roleId: adminRole.id },
    create: {
      name: "Admin",
      email: "admin@kagrom.com",
      passwordHash,
      roleId: adminRole.id,
      phone: "628483054",
    },
  });

  console.log(`Seed terminé: ${admin.email}`);
  console.log(`Rôles créés: Admin, Manager, Trainer, HR, Accountant`);
  console.log(`Permissions créées: read et manage pour chaque ressource`);
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
