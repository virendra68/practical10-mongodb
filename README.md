# Practical 10 – MongoDB

The Practical 9 students API, now saving data permanently in MongoDB with Mongoose. Data survives server restarts.

## 1. Get a MongoDB database (pick one)

### Option A: Local MongoDB (Windows)

1. Download **MongoDB Community Server** from https://www.mongodb.com/try/download/community and install it with the defaults. Leave **"Install MongoDB as a Service"** ticked so it runs in the background, and keep **"Install MongoDB Compass"** ticked.
2. You don't need to change anything: `.env` already points to your local database:
   ```
   MONGODB_URI=mongodb://127.0.0.1:27017/practical10
   ```

### Option B: MongoDB Atlas (free, in the cloud)

1. Sign up at https://www.mongodb.com/atlas and create a free **M0** cluster.
2. **Database Access** → add a database user with a username and password.
3. **Network Access** → **Add IP Address** → **Allow access from anywhere** (`0.0.0.0/0`), or add your current IP.
4. **Clusters** → **Connect** → **Drivers** → copy the connection string.
5. Open `.env` and replace the `MONGODB_URI` line with your string. Put your real password in place of `<password>`, and add the database name `practical10` before the `?`:
   ```
   MONGODB_URI=mongodb+srv://myuser:mypassword@cluster0.abcde.mongodb.net/practical10?retryWrites=true&w=majority
   ```
   If your password has special characters like `@` or `#`, change the password to letters and numbers only, or URL-encode it.

## 2. Run the server

Open a terminal **in the folder that contains `package.json`**:

```bash
npm install
npm run seed     # optional: adds 3 sample students (deletes existing ones first)
npm run dev
```

You should see:

```
Connected to MongoDB (database: practical10)
Server running at http://localhost:3000
```

Open http://localhost:3000/api/students in your browser.

## 3. Check the data survives a restart

1. Add a student (PowerShell, in a second terminal):
   ```powershell
   Invoke-RestMethod http://localhost:3000/api/students -Method Post -ContentType "application/json" -Body '{"name":"Sneha Iyer","email":"sneha@example.com","course":"BCA"}'
   ```
2. Stop the server with **Ctrl + C**, then start it again with `npm run dev`.
3. Reload http://localhost:3000/api/students. Sneha is still there, because she's stored in MongoDB, not in an array.

## 4. See the data in MongoDB Compass or Atlas

- **Compass:** open it, connect to `mongodb://127.0.0.1:27017` (or paste your Atlas string), then open **practical10 → students**.
- **Atlas website:** **Clusters → Browse Collections → practical10 → students**.

## Endpoints

| Action  | Method | URL                 | Success | Errors        |
|---------|--------|---------------------|---------|---------------|
| Get all | GET    | `/api/students`     | 200     | –             |
| Get one | GET    | `/api/students/:id` | 200     | 400, 404      |
| Add     | POST   | `/api/students`     | 201     | 400, 409      |
| Update  | PUT    | `/api/students/:id` | 200     | 400, 404, 409 |
| Delete  | DELETE | `/api/students/:id` | 200     | 400, 404      |

MongoDB creates the ids. They look like `6750a1b2c3d4e5f6a7b8c9d0` and appear as `_id` in the data. Copy one from "Get all" to use in the other requests.

**Status codes:** 400 = invalid fields, invalid id format or broken JSON; 404 = no student with that id; 409 = email already used.

More PowerShell commands (replace `ID` with a real `_id`):

```powershell
Invoke-RestMethod http://localhost:3000/api/students/ID
Invoke-RestMethod http://localhost:3000/api/students/ID -Method Put -ContentType "application/json" -Body '{"name":"Sneha Iyer","email":"sneha.iyer@example.com","course":"MCA"}'
Invoke-RestMethod http://localhost:3000/api/students/ID -Method Delete
```

Or use `requests.http` with the VS Code **REST Client** extension.

## What changed from Practical 9

| Practical 9 (array)                      | Practical 10 (MongoDB)                          |
|------------------------------------------|-------------------------------------------------|
| `let students = [...]`                   | `models/Student.js`, a Mongoose schema and model |
| `students.find(...)`                     | `await Student.findById(id)`                    |
| `students.push(newStudent)`              | `await Student.create({...})`                   |
| Change fields on the object              | Change fields, then `await student.save()`      |
| `students.filter(...)`                   | `await Student.findByIdAndDelete(id)`           |
| Manual `validateStudent()` function      | Rules in the schema (`required`, `match`, `unique`) |
| Numeric ids from a counter               | MongoDB ObjectIds (`_id`)                        |
| Data lost on restart                     | Data saved permanently                          |

## Files

```
server.js          – Express app, connects to MongoDB, CRUD routes
models/Student.js  – Mongoose schema and model
seed.js            – optional sample data (npm run seed)
.env               – connection string (not committed to git)
.env.example       – template for .env
requests.http      – test requests for VS Code REST Client
```

## Troubleshooting

- **`Could not connect to MongoDB ... ECONNREFUSED 127.0.0.1:27017`**: local MongoDB isn't running. Open **Services** (Win + R → `services.msc`), find **MongoDB Server**, and click **Start**.
- **`bad auth : authentication failed`** (Atlas): the username or password in `.env` is wrong.
- **Timeout connecting to Atlas**: your IP isn't allowed. Check **Network Access** in Atlas.
