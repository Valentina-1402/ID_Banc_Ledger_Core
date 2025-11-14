# Repository pattern

> NOTE: you can Install this extension to preview your markdown: https://marketplace.visualstudio.com/items?itemName=hnw.vscode-auto-open-markdown-preview

The Repository Design Pattern is a software design pattern that separates the logic that retrieves data from the underlying data storage mechanism. It is an abstraction layer that provides a clean interface for the application code to interact with while hiding the implementation details of the data access layer.
you can [read more about the repository pattern](https://anvilproject.org/guides/content/creating-links).

## How the repository pattern is implemented in this codebase
The repository pattern is implemented by using an abstract class that proxy basic sequelize database CRUD operations. The implementation follows closely the sequelize interface (but doesn't have to be, as a matter of fact, the repository can now conform to any interface we intend it to be.)
This allows the respository to have identical interface with the sequelize orm while at the same time providing a means to add custom database logic. Here is the basic implementation:

```js
@Injectable()
export abstract class ModelRepository<M extends Model> {
  logger: Logger = new Logger('Repository Service');
  sequelizeInstance: Sequelize;
  modelName: string;

  constructor(modelName: string) {
    this.sequelizeInstance = sequelizeFactory();
    this.modelName = modelName;
  }

  async findAll(options?: FindOptions<Attributes<M>>): Promise<M[]> {
    const result = await this.sequelize()
      .model(this.modelName)
      .findAll(options);
    return <M[]>result;
  }
}
```

Every repository created will extend this abstract class so as to inherit the base CRUD operations. See below the steps to use this class.

## How To Use The Repository Pattern
follow the steps below to implement the repository pattern in your feature implementations:
1. Create your sequelize database model in **/core/database/models**
2. Create the corresponding sequelize migration using the cli
3. Create a corresponding repository class inside the **/core/database/repositories**
4. Add your repository to the database providers located at **/core/database/providers**

The following is an example repository class:

```javascript
import { ModelRepository } from './repository';
import TransactionModel from '../models/transaction.model';

export class TransactionRepository extends ModelRepository<TransactionModel> {
  constructor() {
    super(TransactionModel.name);
  }
}
```

> Notice that the above class extends the **ModelRepository** class, hence has most of the basic database CRUD operations. However, you can implement custom database logic inside this repository class.


### How to use your newly created Repository
After creating your repository class, you can then **Inject** the repository into any service of your choice and use it anytime you need to access the database.
If your service implementation requires lots of database specific logics, those logics can be safely moved to the repository. For example:

```js
import { ModelRepository } from './repository';
import TransactionModel from '../models/transaction.model';

export class TransactionRepository extends ModelRepository<TransactionModel> {
  constructor() {
    super(TransactionModel.name);
  }

  getTransactionByExternalReference(externalRef: string): Promise<TransactionModel> {
    // some custom logic to fetch transactions by external ref
  }
}
```

Here is another example for adding custom logic to the user repository
```js
import { ModelRepository } from './repository';
import UserModel from '../models/user.model';

export class UserRepository extends ModelRepository<UserModel> {
  constructor() {
    super(UserModel.name);
  }

  async findByEmailOrPhoneNumber({
    emailAddress,
    phoneNumber,
  }: {
    emailAddress?: string;
    phoneNumber?: string;
  }): Promise<UserRepresentation | undefined> {
    const user = await this.findOne({
      where: {
        [Op.or]: [
          {
            emailAddress,
          },
          {
            phoneNumber,
          },
        ],
      },
    });

    return {
      ...user.dataValues,
      password: undefined,
    };
  }
}

```