import pkg from "@prisma/client";
import bcrypt from "bcryptjs";

const { PrismaClient } = pkg;
const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Démarrage du seed des rôles et permissions...\n");

  const passwordHash = await bcrypt.hash("Kagrom2026!", 10);

  // ──── CRÉER LES RÔLES ────────────────────────────────────────────────────
  const roles = {
    admin: await prisma.role.upsert({
      where: { name: "Admin" },
      update: {},
      create: {
        name: "Admin",
        description: "Accès complet à toutes les fonctionnalités",
      },
    }),
    manager: await prisma.role.upsert({
      where: { name: "Manager" },
      update: {},
      create: {
        name: "Manager",
        description: "Gestion des opérations et du personnel",
      },
    }),
    trainer: await prisma.role.upsert({
      where: { name: "Trainer" },
      update: {},
      create: {
        name: "Trainer",
        description: "Gestion des formations et apprenants",
      },
    }),
    hr: await prisma.role.upsert({
      where: { name: "HR" },
      update: {},
      create: {
        name: "HR",
        description: "Gestion des ressources humaines",
      },
    }),
    accountant: await prisma.role.upsert({
      where: { name: "Accountant" },
      update: {},
      create: {
        name: "Accountant",
        description: "Gestion financière et comptabilité",
      },
    }),
  };

  console.log("✅ Rôles créés:");
  Object.values(roles).forEach((r) => console.log(`   - ${r.name}`));

  // ──── PERMISSIONS PAR DOMAINE ────────────────────────────────────────────

  const permissionGroups = {
    // Domaine: APPRENANTS (inscription, notes, certificats)
    learners: [
      { resource: "learners", action: "read", description: "Voir les apprenants" },
      { resource: "learners", action: "manage", description: "Créer/modifier/supprimer apprenants" },
      { resource: "enrollments", action: "read", description: "Voir les inscriptions" },
      { resource: "enrollments", action: "manage", description: "Créer/modifier/supprimer inscriptions" },
      { resource: "notes", action: "read", description: "Voir les notes et résultats" },
      { resource: "notes", action: "manage", description: "Enregistrer/modifier notes" },
      { resource: "certificates", action: "read", description: "Voir les certificats" },
      { resource: "certificates", action: "manage", description: "Générer/gérer certificats" },
    ],

    // Domaine: SERVICES (employés, foyers, affectations, factures clients)
    services: [
      { resource: "employees", action: "read", description: "Voir les employés" },
      { resource: "employees", action: "manage", description: "Créer/modifier/supprimer employés" },
      { resource: "households", action: "read", description: "Voir les foyers/clients" },
      { resource: "households", action: "manage", description: "Créer/modifier/supprimer foyers" },
      { resource: "assignments", action: "read", description: "Voir les affectations" },
      { resource: "assignments", action: "manage", description: "Créer/modifier/supprimer affectations" },
      { resource: "client_invoices", action: "read", description: "Voir factures clients" },
      { resource: "client_invoices", action: "manage", description: "Gérer factures clients" },
    ],

    // Domaine: PAIEMENTS & FINANCE (factures, paiements, recus, caisse)
    finance: [
      { resource: "invoices", action: "read", description: "Voir les factures" },
      { resource: "invoices", action: "manage", description: "Créer/modifier/supprimer factures" },
      { resource: "payments", action: "read", description: "Voir les paiements" },
      { resource: "payments", action: "manage", description: "Enregistrer/modifier paiements" },
      { resource: "receipts", action: "read", description: "Voir les reçus" },
      { resource: "receipts", action: "manage", description: "Générer/modifier reçus" },
      { resource: "cash_entries", action: "read", description: "Voir la gestion de caisse" },
      { resource: "cash_entries", action: "manage", description: "Enregistrer opérations caisse" },
    ],

    // Domaine: PARAMÈTRES (données de référence)
    settings: [
      { resource: "training_sessions", action: "read", description: "Voir les sessions" },
      { resource: "training_sessions", action: "manage", description: "Gérer les sessions" },
      { resource: "training_modules", action: "read", description: "Voir les modules" },
      { resource: "training_modules", action: "manage", description: "Gérer les modules" },
      { resource: "training_locations", action: "read", description: "Voir les lieux" },
      { resource: "training_locations", action: "manage", description: "Gérer les lieux" },
      { resource: "operator_types", action: "read", description: "Voir types d'opérateurs" },
      { resource: "operator_types", action: "manage", description: "Gérer types d'opérateurs" },
      { resource: "services_ref", action: "read", description: "Voir les services" },
      { resource: "services_ref", action: "manage", description: "Gérer les services" },
      { resource: "payment_modes", action: "read", description: "Voir modes paiement" },
      { resource: "payment_modes", action: "manage", description: "Gérer modes paiement" },
      { resource: "duration_options", action: "read", description: "Voir les durées" },
      { resource: "duration_options", action: "manage", description: "Gérer les durées" },
      { resource: "availabilities", action: "read", description: "Voir disponibilités" },
      { resource: "availabilities", action: "manage", description: "Gérer disponibilités" },
    ],

    // Domaine: SÉCURITÉ & ADMIN
    security: [
      { resource: "users", action: "read", description: "Voir les utilisateurs" },
      { resource: "users", action: "manage", description: "Créer/modifier/supprimer utilisateurs" },
      { resource: "roles", action: "read", description: "Voir les rôles" },
      { resource: "roles", action: "manage", description: "Gérer les rôles et permissions" },
    ],
  };

  // Créer toutes les permissions
  const permissionMap = {};
  for (const [domain, perms] of Object.entries(permissionGroups)) {
    console.log(`\n📋 Permissions ${domain}:`);
    for (const perm of perms) {
      const created = await prisma.permission.upsert({
        where: { resource_action: { resource: perm.resource, action: perm.action } },
        update: { description: perm.description },
        create: perm,
      });
      permissionMap[`${perm.resource}:${perm.action}`] = created.id;
      console.log(`   ✓ ${perm.resource}:${perm.action}`);
    }
  }

  // ──── ASSIGNER LES PERMISSIONS AUX RÔLES ────────────────────────────────

  // Admin: toutes les permissions
  console.log("\n🔐 Assignation des permissions aux rôles:");
  console.log("\n👑 Admin - Accès complet");
  for (const permissionId of Object.values(permissionMap)) {
    await prisma.rolePermission.upsert({
      where: { roleId_permissionId: { roleId: roles.admin.id, permissionId } },
      update: {},
      create: { roleId: roles.admin.id, permissionId },
    });
  }
  console.log(`   ✓ ${Object.keys(permissionMap).length} permissions assignées`);

  // Manager: apprenants + services + paiements (sauf manage caisse) + sessions
  console.log("\n👔 Manager - Opérations complètes");
  const managerPerms = [
    // Apprenants
    "learners:read", "learners:manage",
    "enrollments:read", "enrollments:manage",
    "notes:read", "notes:manage",
    "certificates:read", "certificates:manage",
    // Services
    "employees:read", "employees:manage",
    "households:read", "households:manage",
    "assignments:read", "assignments:manage",
    "client_invoices:read", "client_invoices:manage",
    // Finance
    "invoices:read", "invoices:manage",
    "payments:read", "payments:manage",
    "receipts:read", "receipts:manage",
    "cash_entries:read",
    // Paramètres
    "training_sessions:read", "training_sessions:manage",
    "training_modules:read",
    "services_ref:read",
  ];
  for (const perm of managerPerms) {
    await prisma.rolePermission.upsert({
      where: { roleId_permissionId: { roleId: roles.manager.id, permissionId: permissionMap[perm] } },
      update: {},
      create: { roleId: roles.manager.id, permissionId: permissionMap[perm] },
    });
  }
  console.log(`   ✓ ${managerPerms.length} permissions assignées`);

  // Trainer: apprenants + formations
  console.log("\n👨‍🏫 Trainer - Formations et apprenants");
  const trainerPerms = [
    "learners:read", "learners:manage",
    "enrollments:read", "enrollments:manage",
    "notes:read", "notes:manage",
    "certificates:read", "certificates:manage",
    "training_sessions:read",
    "training_modules:read",
    "training_locations:read",
  ];
  for (const perm of trainerPerms) {
    await prisma.rolePermission.upsert({
      where: { roleId_permissionId: { roleId: roles.trainer.id, permissionId: permissionMap[perm] } },
      update: {},
      create: { roleId: roles.trainer.id, permissionId: permissionMap[perm] },
    });
  }
  console.log(`   ✓ ${trainerPerms.length} permissions assignées`);

  // HR: employés + affectations
  console.log("\n👨‍💼 HR - Ressources humaines");
  const hrPerms = [
    "employees:read", "employees:manage",
    "households:read", "households:manage",
    "assignments:read", "assignments:manage",
    "services_ref:read",
    "availabilities:read",
  ];
  for (const perm of hrPerms) {
    await prisma.rolePermission.upsert({
      where: { roleId_permissionId: { roleId: roles.hr.id, permissionId: permissionMap[perm] } },
      update: {},
      create: { roleId: roles.hr.id, permissionId: permissionMap[perm] },
    });
  }
  console.log(`   ✓ ${hrPerms.length} permissions assignées`);

  // Accountant: paiements et factures
  console.log("\n💰 Accountant - Comptabilité");
  const accountantPerms = [
    "invoices:read", "invoices:manage",
    "payments:read", "payments:manage",
    "receipts:read", "receipts:manage",
    "cash_entries:read", "cash_entries:manage",
    "client_invoices:read",
  ];
  for (const perm of accountantPerms) {
    await prisma.rolePermission.upsert({
      where: { roleId_permissionId: { roleId: roles.accountant.id, permissionId: permissionMap[perm] } },
      update: {},
      create: { roleId: roles.accountant.id, permissionId: permissionMap[perm] },
    });
  }
  console.log(`   ✓ ${accountantPerms.length} permissions assignées`);

  // ──── CRÉER UTILISATEUR ADMIN ────────────────────────────────────────────
  console.log("\n👤 Création utilisateur Admin:");
  const admin = await prisma.user.upsert({
    where: { email: "admin@kagrom.com" },
    update: { roleId: roles.admin.id },
    create: {
      name: "Admin",
      email: "admin@kagrom.com",
      passwordHash,
      roleId: roles.admin.id,
      phone: "628483054",
    },
  });
  console.log(`   ✓ ${admin.email} créé avec rôle Admin`);

  console.log("\n✨ Seed terminé avec succès!");
  console.log(`\n📊 Résumé:`);
  console.log(`   - ${Object.keys(roles).length} rôles créés`);
  console.log(`   - ${Object.keys(permissionMap).length} permissions créées`);
  console.log(`   - 1 utilisateur admin créé`);
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error("❌ Erreur:", error);
    await prisma.$disconnect();
    process.exit(1);
  });
