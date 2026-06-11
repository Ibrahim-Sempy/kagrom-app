import {
  BarChart3,
  BriefcaseBusiness,
  FileText,
  GraduationCap,
  HandCoins,
  House,
  ReceiptText,
  Receipt,
  Settings,
  ShieldCheck,
  Star,
  UserRoundPlus,
  Users,
  UserSquare2,
  Waypoints,
} from "lucide-react";

export const navigationItems: {
  href: string;
  label: string;
  icon: any;
  section: string | null;
  roles: string[];
  requiredPermissions?: string[];
}[] = [
  {
    href: "/dashboard",
    label: "Tableau de bord",
    icon: BarChart3,
    section: null,
    roles: ["Admin", "Manager", "Accountant", "Trainer", "HR"],
  },

  // ─── Formation ───────────────────────────────────────────────────────────────
  {
    href: "/dashboard/inscriptions",
    label: "Inscriptions",
    icon: UserRoundPlus,
    section: "Formation",
    roles: ["Admin", "Manager", "Trainer", "HR"],
    requiredPermissions: ["enrollments:read"],
  },
  {
    href: "/dashboard/apprenants",
    label: "Apprenants",
    icon: Users,
    section: "Formation",
    roles: ["Admin", "Manager", "Trainer"],
    requiredPermissions: ["learners:read"],
  },
  {
    href: "/dashboard/formations",
    label: "Sessions",
    icon: GraduationCap,
    section: "Formation",
    roles: ["Admin", "Manager", "Trainer"],
    requiredPermissions: ["training_sessions:read"],
  },
  {
    href: "/dashboard/notes-evaluations",
    label: "Évaluations",
    icon: Star,
    section: "Formation",
    roles: ["Admin", "Manager", "Trainer"],
    requiredPermissions: ["notes:read"],
  },
  {
    href: "/dashboard/documents",
    label: "Documents",
    icon: FileText,
    section: "Formation",
    roles: ["Admin", "Manager", "Accountant", "Trainer"],
    requiredPermissions: ["certificates:read"],
  },

  // ─── Finance ─────────────────────────────────────────────────────────────────
  {
    href: "/dashboard/factures",
    label: "Factures",
    icon: Receipt,
    section: "Finance",
    roles: ["Admin", "Manager", "Accountant"],
    requiredPermissions: ["invoices:read"],
  },
  {
    href: "/dashboard/paiements",
    label: "Paiements",
    icon: ReceiptText,
    section: "Finance",
    roles: ["Admin", "Manager", "Accountant"],
    requiredPermissions: ["payments:read"],
  },
  {
    href: "/dashboard/gestion-caisse",
    label: "Caisse",
    icon: HandCoins,
    section: "Finance",
    roles: ["Admin", "Manager", "Accountant"],
    requiredPermissions: ["cash_entries:read"],
  },

  // ─── Services Ménagers ───────────────────────────────────────────────────────
  {
    href: "/dashboard/services",
    label: "Types de Services",
    icon: BriefcaseBusiness,
    section: "Services Ménagers",
    roles: ["Admin", "Manager", "HR"],
    requiredPermissions: ["services_ref:read"],
  },
  {
    href: "/dashboard/employes",
    label: "Employés",
    icon: UserSquare2,
    section: "Services Ménagers",
    roles: ["Admin", "Manager", "HR"],
    requiredPermissions: ["employees:read"],
  },
  {
    href: "/dashboard/foyers",
    label: "Foyers",
    icon: House,
    section: "Services Ménagers",
    roles: ["Admin", "Manager", "HR"],
    requiredPermissions: ["households:read"],
  },
  {
    href: "/dashboard/affectations",
    label: "Affectations",
    icon: Waypoints,
    section: "Services Ménagers",
    roles: ["Admin", "Manager", "HR"],
    requiredPermissions: ["assignments:read"],
  },
  {
    href: "/dashboard/formations?tab=employes",
    label: "Formation Continue",
    icon: GraduationCap,
    section: "Services Ménagers",
    roles: ["Admin", "Manager", "HR", "Trainer"],
    requiredPermissions: ["employees:read"],
  },

  // ─── Configuration ───────────────────────────────────────────────────────────
  {
    href: "/dashboard/parametres",
    label: "Paramètres",
    icon: Settings,
    section: "Configuration",
    roles: ["Admin"],
  },
  {
    href: "/dashboard/securite",
    label: "Utilisateurs",
    icon: ShieldCheck,
    section: "Configuration",
    roles: ["Admin"],
  },
  {
    href: "/dashboard/roles",
    label: "Rôles & Permissions",
    icon: ShieldCheck,
    section: "Configuration",
    roles: ["Admin"],
  },
];
