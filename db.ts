import { Sequelize } from "sequelize-typescript"
import * as process from "node:process"

const dbConfig: Record<string, unknown> = {
  database: process.env.DATABASE_NAME,
  dialect: process.env.DATABASE_DIALECT,
  host: process.env.DATABASE_HOST,
  password: process.env.DATABASE_PASSWORD,
  username: process.env.DATABASE_USERNAME
}

const sequelize = new Sequelize({
  ...dbConfig,
  modelMatch: () => true,
  models: [`${__dirname}/models`]
})

export default sequelize
