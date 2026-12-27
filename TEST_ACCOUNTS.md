# Green Tunisia — Test Accounts

Seeded in MongoDB via [`backend/scripts/create-test-accounts.js`](backend/scripts/create-test-accounts.js).

To re-seed or reset these accounts at any time, run:

```bash
node backend/scripts/create-test-accounts.js
```

## Credentials

| Role / Type | Email | Password | Affiliation | Activities | Login URL |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Admin** | `admin@ghars.tn` | `Admin123!` | — | `PLANTER`, `WATERER`, `MONEY_DONOR` | `/admin/login` |
| **Multi-Role Volunteer** | `yassine@greentunisia.tn` | `Volunteer123!` | Association Soli & Green | `PLANTER`, `WATERER`, `MONEY_DONOR` | `/auth/signin` |
| **Independent Volunteer** | `syrine@greentunisia.tn` | `Volunteer123!` | Independent (`متطوع حر`) | `PLANTER`, `WATERER` | `/auth/signin` |
| **Donor Volunteer** | `karim@greentunisia.tn` | `Volunteer123!` | Tounes Clean Movement | `MONEY_DONOR` | `/auth/signin` |

## Auth Routes

- **Admin Login**: `/admin/login`
- **Volunteer Sign In**: `/auth/signin`
- **Volunteer Sign Up (Multi-Role)**: `/auth/signup`
- **Verify Email**: `/auth/verify-email`
- **Forgot Password**: `/auth/forgot-password`
- **Reset Password**: `/auth/reset-password`
- **Delete Account**: `/auth/delete-account`
