const path = require("path");
const { DataSource } = require("typeorm");
const dotenv = require("dotenv");

dotenv.config();

module.exports = new DataSource({
  type: "postgres",
  host: process.env.DB_HOST,
  port: 5432,
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE,
  synchronize: false,
  logging: true,
  entities: [path.join(__dirname, "dist/entities/*.js")],
  migrations: [path.join(__dirname, "dist/migrations/*.js")],
});
