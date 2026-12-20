# Test users

All accounts are fake demo accounts that live only in your browser's localStorage.
Log in at http://127.0.0.1:5173/login (or click the "Fill ..." buttons under the form).

| Role | Email (username) | Password | Plan | Can add / edit / delete questions |
|---|---|---|---|---|
| Learner | `learner@demo.dev` | `demo1234` | Free | No (has some solved questions already) |
| Admin | `admin@demo.dev` | `demo1234` | Free | **Yes** |
| Learner | `user1@demo.dev` | `user11234` | Free | No (fresh, nothing solved) |
| Learner | `user2@demo.dev` | `user21234` | Free | No (fresh, nothing solved) |

Also: **Continue with Google** is simulated and signs in as the account set in your private `.env.local`
(`VITE_DEMO_GOOGLE_EMAIL`). If that email is listed in `VITE_DEMO_ADMIN_EMAILS` it is an admin.
Restart `npm run dev` after changing `.env.local`.

## What to test

- **As a learner (`user1@demo.dev`):** no "Add question" button and no edit/delete icons. Change a status, bookmark a question, add a note, select rows and "Mark solved".
- **As the admin:** "Add question" at the top right, edit and delete icons on every row, and "Delete" in the bulk bar.
- **Separate progress:** mark a question solved as `user1`, log out, log in as `user2`. It must still be Todo.
- **Logout:** account menu (top right) → Log out → lands on the public Home page. While logged in, going to `/` sends you back to the app.

## Start over

To reset all data, open the browser dev tools → Application → Local Storage → delete the keys starting with `dsa:v1:`.

Passwords are stored in plain text in localStorage because this is a local mock. Real auth replaces it later.
