import { Sequelize } from 'sequelize';

export class CustomDatabaseHelper {
  public SequelizeActiveDatabase() {
    let databaseString: any = process.env.DATABASE_URL;
    const connection = {
      host: '',
      dbname: '',
      user: '',
      password: '',
      port: '',
    };
    if (databaseString) {
      databaseString = databaseString.replace('postgres://', '').split(':');
      if (databaseString[1] && databaseString[2]) {
        const [password, host] = databaseString[1].split('@');
        const [port, dbname] = databaseString[2].split('/');
        connection.dbname = dbname;
        connection.host = host;
        connection.password = password;
        connection.port = port;
        connection.user = databaseString[0];
      }
    }
    return new Sequelize({
      database: connection.dbname,
      username: connection.user,
      password: connection.password,
      host: connection.host,
      port: Number(connection.port),
      dialect: 'postgres',
    });
  }
}
