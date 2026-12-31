const fs = require("node:fs");
const path = require("node:path");
const { DatabaseSync } = require("node:sqlite");

const projectRoot = path.resolve(__dirname, "../..");
const databaseDirectory = path.join(projectRoot, "database");
const databasePath = path.join(databaseDirectory, "affiliatehub.sqlite");
const schemaPath = path.join(databaseDirectory, "schema.sql");

fs.mkdirSync(databaseDirectory, { recursive: true });

if (!fs.existsSync(schemaPath)) {
    throw new Error(`Database schema not found: ${schemaPath}`);
}

const db = new DatabaseSync(databasePath);

db.exec("PRAGMA foreign_keys = ON;");
db.exec("PRAGMA journal_mode = WAL;");
db.exec("PRAGMA busy_timeout = 5000;");

const schema = fs.readFileSync(schemaPath, "utf8");
db.exec(schema);

module.exports = db;