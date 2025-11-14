/* eslint-disable @typescript-eslint/no-non-null-assertion */
import { Controller, Get } from '@nestjs/common';
import { InjectTriggerDevClient } from '@trigger.dev/nestjs';
import { eventTrigger, TriggerClient } from '@trigger.dev/sdk';
import { Supabase } from '@trigger.dev/supabase';
import { Sequelize } from 'sequelize';

// const supabase = new Supabase({
//   id: 'supabase',
//   supabaseKey: process.env.V2_SUPABASE_KEY!,
//   supabaseUrl: process.env.V2_SUPABASE_URL!,
// });

// const supabaseV3 = new Supabase({
//   id: 'supabase',
//   supabaseKey: process.env.V3_SUPABASE_KEY!,
//   supabaseUrl: process.env.V3_SUPABASE_URL!,
// });

// const sequelize2 = new Sequelize({
//   database: 'schoolable_finance',
//   username: 'schoolable',
//   password: 'PUxl0kd59NWwqMHt',
//   host: '65.21.243.179',
//   port: 5432,
//   dialect: 'postgres',
// });

@Controller()
export class LittleJobController {
  private v2DataCache: any = [];
  constructor(
    @InjectTriggerDevClient() private readonly client: TriggerClient,
  ) {
    /*
    this.client.defineJob({
      id: 'test-job',
      name: 'Test Job One',
      version: '0.0.1',
      trigger: eventTrigger({
        name: 'test.event',
      }),
      integrations: {
        supabase,
      },
      run: async (payload, io, ctx) => {
        const { data, error } = await io.supabase.runTask(
          'get_little_temp_wallets',
          async (db) => {
            const records = db.from('temp_little_wallets').select('*').limit(5);
            return records;
          },
        );
        const startDate = new Date('03/01/2024');
        const fromStartDate: any = data?.filter((record: any) => {
          const createdAt = new Date(record.createdAt ?? record.created_at);
          if (createdAt >= startDate && record.transactions.length > 0)
            return record;
        });
        this.v2DataCache = fromStartDate;
        if (fromStartDate.length > 0) {
          io.sendEvent('generate-statement', {
            name: 'generate.statement.event',
            payload: { data: fromStartDate },
          });
        }
        return fromStartDate;
      },
    });

    this.client.defineJob({
      id: 'generate-statement',
      name: 'Generate Statement',
      version: '0.0.1',
      trigger: eventTrigger({
        name: 'generate.statement.event',
      }),
      integrations: {
        supabase: supabaseV3,
      },
      run: async (payload, io, ctx) => {
        const response = await io.supabase.runTask(
          'get_little_wallets',
          async (db) => {
            const accountNumbers = payload.data.map((row: any) => {
              return row.account_number;
            });

            const wallets = await sequelize2.query(
              `SELECT * FROM wallets WHERE account_number LIKE '%${accountNumbers.join(
                ',',
              )}%'`,
            );
            return wallets;
          },
        );
        return response;
      },
    });
    */
  }

  @Get()
  getHello(): string {
    return `Running Trigger.dev with client-id ${this.client.id}`;
  }
}
