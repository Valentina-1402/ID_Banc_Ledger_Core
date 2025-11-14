/* eslint-disable @typescript-eslint/no-explicit-any */
export type Class<T extends Record<any, any> = Record<string, any>> = new (
  ...args: T extends new (...argsY: never[]) => never
    ? ConstructorParameters<T>
    : any[]
) => T;

export type AbstractClass<T extends Record<any, any> = Record<any, any>> =
  abstract new (
    ...args: T extends new (...argsY: never[]) => never
      ? ConstructorParameters<T>
      : any[]
  ) => T;

export type EnumType = { [key: string | number]: string | number };

export type EnumKeyType<T extends EnumType> = keyof T;

export type EnumValueType<T extends EnumType> = T[keyof T];

export type HttpHeaders = Record<string, string> & {
  Accept?: string;
  Authorization?: string;
};

export type ImplementationOf<T> = new (...args: unknown[]) => T;

export type FunctionProperties<TObject> = {
  // eslint-disable-next-line @typescript-eslint/ban-types
  [Field in keyof TObject as TObject[Field] extends Function
    ? Field
    : never]: TObject[Field];
};

export type NonFunctionProperties<TObject> = {
  // eslint-disable-next-line @typescript-eslint/ban-types
  [Field in keyof TObject as TObject[Field] extends Function
    ? never
    : Field]: TObject[Field];
};

export type AsyncReturnType<T extends (...args: any) => Promise<any>> =
  T extends (...args: any) => Promise<infer R> ? R : any;

export enum FilterQueryOrder {
  NEWEST_FIRST = 'NEWEST_FIRST',
  OLDEST_FIRST = 'OLDEST_FIRST',
}

export type PaginationInput = {
  order: FilterQueryOrder;
  pageSize: number;
  pageNumber: number;
  filter?: Record<string, unknown>;
  join?: {
    type?: string;
    joins?: {
      table: string;
      include?: boolean;
      fields: {
        fieldList: string[];
        processedString: string;
        fieldMap: Record<string, string>;
      };
      relation: {
        mainColumn: string;
        joinColumn: string;
        commonType: string;
      };
      on: Record<string, unknown>;
    }[];
  };
};

export type PaginatedResponse<T> = {
  list: T[];
  vector: number;
  total: number;
};

export type PaginatedResponseWithJoins<T> = {
  list: {
    data: T;
    includes?: any;
  }[];
  vector: number;
  total: number;
};
