# Système de Permissions UI KAGROM

## Guide d'Utilisation

### 1. Vérifier les Permissions dans les Actions Serveur

Toutes les actions critiques vérifient maintenant les permissions:

```typescript
// src/app/actions.ts
export async function createLearnerAction(formData: FormData) {
  await requirePermission("learners", "manage");
  // ... rest of action
}

export async function deleteLearnerAction(id: string) {
  await requirePermission("learners", "manage");
  // ... rest of action
}
```

### 2. Afficher/Masquer du Contenu basé sur les Permissions

Utilisez le composant `PermissionGuard`:

```typescript
import { PermissionGuard } from "@/components/PermissionGuard";

export async function MyPage() {
  return (
    <div>
      <h1>Apprenants</h1>
      
      {/* Afficher seulement si l'utilisateur peut créer des apprenants */}
      <PermissionGuard resource="learners" action="manage">
        <button>Ajouter un apprenant</button>
      </PermissionGuard>

      {/* Afficher seulement si l'utilisateur peut lire les apprenants */}
      <PermissionGuard resource="learners" action="read">
        <LearnersList />
      </PermissionGuard>

      {/* Afficher du contenu alternatif si pas de permission */}
      <PermissionGuard 
        resource="learners" 
        action="manage"
        fallback={<p>Vous n'avez pas les permissions pour gérer les apprenants</p>}
      >
        <button>Gérer les apprenants</button>
      </PermissionGuard>
    </div>
  );
}
```

### 3. Utiliser les Constantes de Permissions

Pour éviter les typos:

```typescript
import { PERMISSIONS } from "@/lib/permissions";
import { PermissionGuard } from "@/components/PermissionGuard";

export async function MyComponent() {
  const [resource, action] = PERMISSIONS.LEARNERS_MANAGE.split(":");
  
  return (
    <PermissionGuard resource={resource} action={action}>
      <DeleteButton>Supprimer</DeleteButton>
    </PermissionGuard>
  );
}
```

### 4. Utiliser les Boutons Pré-configurés

```typescript
import { ManageButton, DeleteButton } from "@/components/ActionButtons";

export async function LearnerRow() {
  return (
    <tr>
      <td>Jean Dupont</td>
      <td>
        <ManageButton resource="learners">
          <button>Éditer</button>
        </ManageButton>
      </td>
      <td>
        <DeleteButton resource="learners">
          <button>Supprimer</button>
        </DeleteButton>
      </td>
    </tr>
  );
}
```

### 5. Permissions par Rôle (Par défaut)

**Admin**
- Accès complet à toutes les permissions

**Manager**
- learners: read, manage
- employees: read, manage
- affectations: read, manage
- formations: read, manage
- invoices: read

**Trainer**
- learners: read, manage
- formations: read, manage

**HR**
- employees: read, manage
- affectations: read, manage

**Accountant**
- invoices: read, manage

### 6. Permissions au Niveau Backend

Toutes les actions serveur vérifient maintenant les permissions:

```typescript
// Avant
export async function createLearnerAction(formData: FormData) {
  await requireRole(["Admin", "Manager", "Trainer", "HR"]);
  // ...
}

// Après (plus précis et flexible)
export async function createLearnerAction(formData: FormData) {
  await requirePermission("learners", "manage");
  // ...
}
```

## Architecture

```
Frontend (Affichage)
    ↓
PermissionGuard (vérifie permissions)
    ↓
Server Component (getCurrentUser + hasPermission)
    ↓
Prisma (charge role + permissions)
    ↓
Database (Role → RolePermission → Permission)
```

## Résumé des Permissions

| Resource | Action | Signification |
|----------|--------|--------------|
| learners | read | Voir les apprenants |
| learners | manage | Créer/modifier/supprimer les apprenants |
| employees | read | Voir les employés |
| employees | manage | Créer/modifier/supprimer les employés |
| affectations | read | Voir les affectations |
| affectations | manage | Créer/modifier/supprimer les affectations |
| formations | read | Voir les formations |
| formations | manage | Créer/modifier/supprimer les formations |
| invoices | read | Voir les factures |
| invoices | manage | Créer/modifier/supprimer les factures |
| roles | read | Voir les rôles |
| roles | manage | Gérer les rôles et permissions |
