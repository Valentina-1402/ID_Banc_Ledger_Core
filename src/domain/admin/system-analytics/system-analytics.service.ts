import { Inject, Injectable } from '@nestjs/common';
import { Op } from 'sequelize';
import { APP_REPOSITORIES } from 'src/core/constants';
import { OrganizationRepository } from 'src/core/database/repositories/organization.repo';
import { UserRepository } from 'src/core/database/repositories/user.repo';
import { VirtualWalletBalanceRepository } from 'src/core/database/repositories/virtual-wallet-balance.repo';
import { WalletTransactionRepository } from 'src/core/database/repositories/wallet-transaction.repo';
import { PaymentMethod, WalletOverdraftTransactionStatus, WalletTransactionStatus, WalletTransactionType } from 'src/core/types/enums';
import { GruppService } from 'src/domain/wallet/wallet-providers/grupp/grupp.service';
import { PayedService } from 'src/domain/wallet/wallet-providers/payed/payed.service';

@Injectable()
export class SystemAnalyticsService {
    private postgresqlAnalyticTableViews = {
        walletTransaction: {
            viewName: 'wallet_tx_view',
            createViewQuery: `
            create view wallet_tx_view as
            select id,customer_name,type,status,payment_method,amount,memo,from_account_number,to_account_number,external_wallet_provider,
                to_timestamp(created_at / 1000) as created_at_date
            from wallet_transactions;`
        },
        wallet: {
            viewName: 'wallet_view',
            createViewQuery: `
            create view wallet_view as
            select id,account_number,
                to_timestamp(created_at / 1000) as created_at_date
            from wallets;`
        },
        users: {
            viewName: 'user_view',
            createViewQuery: `
            create view user_view as
            select id,type,
                to_timestamp(created_at / 1000) as created_at_date
            from users;`
        },
        organization: {
            viewName: 'organization_view',
            createViewQuery: `
            create view organization_view as
            select id,name,
                to_timestamp(created_at / 1000) as created_at_date
            from organizations;`
        },
        dailyCumulativeVirtualBalance: {
            viewName: 'journal_entries_view',
            createViewQuery: `
            create view journal_entries_view as
            select je.id,je.account_number,je.type,je.amount,je.memo,
                to_timestamp(je.created_at / 1000) as created_at_date,
                case
                    when je.type = 'debit' then -1 * je.amount
                    else je.amount
                end as tx_amount
            from journal_entries je
            inner join virtual_wallet_balances vwb
            on je.account_number = vwb.ledger_account_number;
            `
        },
        overdraftWalletTransaction: {
            viewName: 'overdraft_wallet_tx_view',
            createViewQuery: `
            create view overdraft_wallet_tx_view as
            select id,wallet_overdraft_profile_id,status,amount,memo,wallet_overdraft_profile_id,
                to_timestamp(created_at / 1000) as created_at_date
            from wallet_overdraft_transactions;`
        },
    }
    constructor(
        @Inject(APP_REPOSITORIES.VIRTUAL_WALLET_BALANCE)
    private readonly virtualWalletBalanceRepo: VirtualWalletBalanceRepository, 
    @Inject(APP_REPOSITORIES.USER)
    private readonly userRepo: UserRepository,
    @Inject(APP_REPOSITORIES.ORGANIZATION)
    private readonly orgRepo: OrganizationRepository,
    @Inject(APP_REPOSITORIES.WALLET_TRANSACTION)
    private readonly walletTxRepo: WalletTransactionRepository,
    private readonly payedService: PayedService,
    private readonly gruppService: GruppService) {}

    async virtualBalanceAggregate(): Promise<{
        totalBalance: number;
    }> {
        const whereCondition = "1 = 1";
        const [balaceData] =
        await this.virtualWalletBalanceRepo.sequelizeInstance.query(
            `SELECT SUM(balance) from virtual_wallet_balances WHERE ${whereCondition}`
        );
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const balanceD = <any[]>balaceData;

        return {
        totalBalance: <number>balanceD[0].sum,
        };
    }

    async walletCount(params: {
        appId?: string;
    }): Promise<{
        totalWallets: number;
    }> {
        if(params.appId) {
            const count = await this.virtualWalletBalanceRepo.count({
                where: {
                    appId: params.appId,
                }
            });

            return {
                totalWallets: count,
            };
        } else {
            const count = await this.virtualWalletBalanceRepo.count();

            return {
                totalWallets: count,
            };
        }
    }

    async customerAndBusinessCount(): Promise<{
        totalCustomers: number;
        totalBusinesses: number;
    }> {
        const totalUsers = await this.userRepo.count()
        const totalBusinessesResp = await this.orgRepo.sequelizeInstance.query(`SELECT COUNT(*) AS count FROM organizations`)
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const totalBusinessData = (<any>totalBusinessesResp[0])[0].count;

        return {
            totalBusinesses: Number(totalBusinessData),
            totalCustomers: totalUsers,
        }
    }

    async providerPoolWalletBalances(): Promise<{
        gruppBalance: number;
        getPayedBalance: number;
    }> {
        const payedBalance = await this.payedService.listPoolWalletBalance('inflow')
        const gruppBalance = await this.gruppService.getWalletBalance()

        return {
            getPayedBalance: <number>payedBalance.availableBalance,
            gruppBalance: gruppBalance.data.balance
        }
    }

    async totalInflows(params: {
        startDate?: string;
        endDate?: string;
        channel?: string;
        provider?: string;
    }): Promise<{
        count: number;
        volume: number;
    }> {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        let where: any = {
            fromAccountNumber: null,
            amount: {
                [Op.gt]: 0,
            },
            type: WalletTransactionType.EXTERNAL,
            status: WalletTransactionStatus.SUCCESSFUL
        };
        let whereCondition = `from_account_number is null AND amount > 0 AND type = 'external' AND status = 'successful'`

        if(params.provider) {
            where.externalWalletProvider = params.provider;
            whereCondition += ` AND external_wallet_provider = '${params.provider}' `
        }

        if(params.channel) {
            where.paymentMethod = params.channel;
            whereCondition += ` AND payment_method = '${params.channel}' `
        } else {
            where.paymentMethod = PaymentMethod.BANK_TRANSFER;
            whereCondition += ` AND payment_method = 'bank_transfer' `
        }

        if(params.startDate && params.endDate) {
            const startDate = new Date(params.startDate).getTime()
            const endDate = new Date(params.endDate).getTime()

            where = {
                ...where,
                [Op.and]: [
                    {
                        createdAt: {
                            [Op.gte]: startDate,
                        }
                    },

                    {
                        createdAt: {
                            [Op.lte]: endDate,
                        }
                    }
                ]
            };
            whereCondition += ` AND created_at >= '${startDate}' AND created_at <= '${endDate}'`
        } else if(params.startDate) {
            const startDate = new Date(params.startDate).getTime()

            where.createdAt = {
                [Op.gte]: startDate,
            };

            whereCondition += ` AND created_at >= '${startDate}'`
        } else if(params.endDate) {
            const endDate = new Date(params.endDate).getTime()

            where.createdAt = {
                [Op.lte]: endDate,
            };

            whereCondition += ` AND created_at <= '${endDate}'`
        }


        const totalInflowCount = await this.walletTxRepo.count({
            where
        })
        
        const [balaceData] =
        await this.walletTxRepo.sequelizeInstance.query(
            `SELECT SUM(amount) as sum from wallet_transactions WHERE ${whereCondition}`
        );
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const balanceD = <any[]>balaceData;
        const volume = <number>balanceD[0].sum ?? 0;
        console.log(`SELECT SUM(amount) as sum from wallet_transactions WHERE ${whereCondition}`, balanceD)

        return {
            count: totalInflowCount,
            volume,
        };
    }

    async totalOutflows(params: {
        startDate?: string;
        endDate?: string;
        channel?: string;
        provider?: string;
    }): Promise<{
        count: number;
        volume: number;
    }> {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        let where: any = {
            amount: {
                [Op.lt]: 0,
            },
            type: WalletTransactionType.EXTERNAL,
            status: WalletTransactionStatus.SUCCESSFUL
        };
        let whereCondition = `amount > 0 AND type = 'external' AND status = 'successful'`

        if(params.provider) {
            where.externalWalletProvider = params.provider;
            whereCondition += ` AND external_wallet_provider = '${params.provider}' `
        }

        if(params.channel) {
            where.paymentMethod = params.channel;
            whereCondition += ` AND payment_method = '${params.channel}' `
        } else {
            where.paymentMethod = PaymentMethod.BANK_TRANSFER;
            whereCondition += ` AND payment_method = 'bank_transfer' `
        }

        if(params.startDate && params.endDate) {
            const startDate = new Date(params.startDate).getTime()
            const endDate = new Date(params.endDate).getTime()

            where = {
                ...where,
                [Op.and]: [
                    {
                        createdAt: {
                            [Op.gte]: startDate,
                        }
                    },

                    {
                        createdAt: {
                            [Op.lte]: endDate,
                        }
                    }
                ]
            };
            whereCondition += ` AND created_at >= '${startDate}' AND created_at <= '${endDate}'`
        } else if(params.startDate) {
            const startDate = new Date(params.startDate).getTime()

            where.createdAt = {
                [Op.gte]: startDate,
            };

            whereCondition += ` AND created_at >= '${startDate}'`
        } else if(params.endDate) {
            const endDate = new Date(params.endDate).getTime()

            where.createdAt = {
                [Op.lte]: endDate,
            };

            whereCondition += ` AND created_at >= '${endDate}' AND created_at <= '${endDate}'`
        }


        const totalInflowCount = await this.walletTxRepo.count({
            where
        })
        
        const [balaceData] =
        await this.walletTxRepo.sequelizeInstance.query(
            `SELECT SUM(amount) as sum from wallet_transactions WHERE ${whereCondition}`
        );
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const balanceD = <any[]>balaceData;
        const volume = <number>balanceD[0].sum ?? 0;

        return {
            count: totalInflowCount,
            volume,
        };
    }

    async walletCountGraphData(params: {
        startDate: string;
        endDate: string;
    }): Promise<{
        graphData: {
            day: string;
            cumulativeCount: number
        }[]
    }> {
        const whereCondition = this.processDatePayload(params);

        const sql = `SELECT 
                date_trunc('day', created_at_date) AS day,
                COUNT(*) OVER (ORDER BY date_trunc('day', created_at_date)) AS cumulative_count
            FROM 
                ${this.postgresqlAnalyticTableViews.wallet.viewName}
            WHERE
                ${whereCondition}
            ORDER BY 
                day;`;
        
        try {
            const resp = await this.walletTxRepo.sequelizeInstance.query(sql);

            return this.processGraphData(resp);

        } catch(e) {
            console.log(e)
            throw e;
        }
    }

    async customerCountGraphData(params: {
        startDate: string;
        endDate: string;
    }): Promise<{
        graphData: {
            day: string;
            cumulativeCount: number
        }[]
    }> {
        const whereCondition = this.processDatePayload(params);

        const sql = `SELECT 
                date_trunc('day', created_at_date) AS day,
                COUNT(*) OVER (ORDER BY date_trunc('day', created_at_date)) AS cumulative_count
            FROM 
                ${this.postgresqlAnalyticTableViews.users.viewName}
            WHERE
                ${whereCondition}
            ORDER BY 
                day;`;
        
        try {
            const resp = await this.userRepo.sequelizeInstance.query(sql);

            return this.processGraphData(resp);

        } catch(e) {
            console.log(e)
            throw e;
        }

    }

    async businessCountGraphData(params: {
        startDate: string;
        endDate: string;
    }): Promise<{
        graphData: {
            day: string;
            cumulativeCount: number
        }[]
    }> {
        const whereCondition = this.processDatePayload(params);

        const sql = `SELECT 
                date_trunc('day', created_at_date) AS day,
                COUNT(*) OVER (ORDER BY date_trunc('day', created_at_date)) AS cumulative_count
            FROM 
                ${this.postgresqlAnalyticTableViews.organization.viewName}
            WHERE
                ${whereCondition}
            ORDER BY 
                day;`;
        
        try {
            console.log('SequelizeInstance:', this.orgRepo.sequelizeInstance)
            const resp = await this.userRepo.sequelizeInstance.query(sql);

            return this.processGraphData(resp);

        } catch(e) {
            console.log(e)
            throw e;
        }

    }

    async walletTransactionsGraphData(params: {
        startDate: string;
        endDate: string;
        provider?: string;
        channel?: PaymentMethod
        status?: WalletTransactionStatus
        // txType: 'inflow' | 'outflow'
    }): Promise<{
        count: {
            day: string;
            cumulativeCount: number
        }[],
        volume: {
            day: string;
            totalAmount: number
        }[],
    }> {
        let whereCondition = this.processDatePayload(params);

        if(params.provider) {
            whereCondition += ` AND external_wallet_provider = '${params.provider}' `
        }

        if(params.channel) {
            whereCondition += ` AND payment_method = '${params.channel}' `
        }

        if(params.status) {
            whereCondition += ` AND status = '${params.status}' `
        }

        const countSql = `SELECT 
                date_trunc('day', created_at_date) AS day,
                COUNT(*) OVER (ORDER BY date_trunc('day', created_at_date)) AS cumulative_count
            FROM 
                ${this.postgresqlAnalyticTableViews.walletTransaction.viewName}
            WHERE
                ${whereCondition}
            ORDER BY 
                day;`;
        const sumSql = `SELECT 
                date_trunc('day', created_at_date) AS day,
                SUM(ABS(amount)) as daily_sum
            FROM 
                ${this.postgresqlAnalyticTableViews.walletTransaction.viewName}
            WHERE
                ${whereCondition}
            GROUP BY 
                day;`;
        
        try {
            const resp = await this.walletTxRepo.sequelizeInstance.query(countSql);
            const respSum = await this.walletTxRepo.sequelizeInstance.query(sumSql);
            console.log(respSum[0])

            return {
                count: this.processGraphData(resp).graphData,
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                volume: respSum[0].map((d: any) => {
                    return {
                        day: d.day,
                        totalAmount: d.daily_sum
                    }
                })
            };

        } catch(e) {
            console.log(e)
            throw e;
        }
    }

    async virtualBalanceGraphData(params: {
        startDate: string;
        endDate: string;
    }): Promise<{
        graphData: {
            day: string;
            cumulativeSum: number
        }[]
    }> {
        const whereCondition = this.processDatePayload(params);

        const sql = `SELECT 
                date_trunc('day', created_at_date) AS day,
                SUM(ABS(tx_amount)) as daily_sum
            FROM 
                ${this.postgresqlAnalyticTableViews.dailyCumulativeVirtualBalance.viewName}
            WHERE
                ${whereCondition}
            GROUP BY 
                day;`;
        
        try {
            const resp = await this.userRepo.sequelizeInstance.query(sql);

            return {
                graphData: resp[0].map((d: {
                    day: string;
                    daily_sum: string;
                }) => {
                    return {
                        day: d.day,
                        cumulativeSum: Number(d.daily_sum)
                    }
                })
            };

        } catch(e) {
            console.log(e)
            throw e;
        }

    }

    async overdraftAccruedInterestsGraphData(params: {
        startDate: string;
        endDate: string;
        profileId?: string;
        status?: WalletOverdraftTransactionStatus
    }): Promise<{
        count: {
            day: string;
            cumulativeCount: number
        }[],
        volume: {
            day: string;
            totalAmount: number
        }[],
    }> {
        return this.overdraftGraphData({
            ...params,
            memoText: 'Overdraft Interest for%'
        })
    }

    async overdraftInterestEarnedGraphData(params: {
        startDate: string;
        endDate: string;
        profileId?: string;
        status?: WalletOverdraftTransactionStatus
    }): Promise<{
        count: {
            day: string;
            cumulativeCount: number
        }[],
        volume: {
            day: string;
            totalAmount: number
        }[],
    }> {
        return this.overdraftGraphData({
            ...params,
            memoText: '%Overdraft Interest Repayment%'
        })
    }

    async overdraftTotalAmountDrawnGraphData(params: {
        startDate: string;
        endDate: string;
        profileId?: string;
        status?: WalletOverdraftTransactionStatus
    }): Promise<{
        count: {
            day: string;
            cumulativeCount: number
        }[],
        volume: {
            day: string;
            totalAmount: number
        }[],
    }> {
        return this.overdraftGraphData({
            ...params,
            memoText: '%--Overdraft_Payment'
        })
    }

    async overdraftTotalAmountRepaidGraphData(params: {
        startDate: string;
        endDate: string;
        profileId?: string;
        status?: WalletOverdraftTransactionStatus
    }): Promise<{
        count: {
            day: string;
            cumulativeCount: number
        }[],
        volume: {
            day: string;
            totalAmount: number
        }[],
    }> {
        return this.overdraftGraphData({
            ...params,
            memoText: `%--Overdraft_Repayment`
        })
    }

    private async overdraftGraphData(params: {
        startDate: string;
        endDate: string;
        profileId?: string;
        status?: WalletOverdraftTransactionStatus,
        memoText: string;
    }): Promise<{
        count: {
            day: string;
            cumulativeCount: number
        }[],
        volume: {
            day: string;
            totalAmount: number
        }[],
    }> {
        let whereCondition = this.processDatePayload(params);

        whereCondition += ` AND memo ilike '${params.memoText}' `

        if(params.profileId) {
            whereCondition += ` AND wallet_overdraft_profile_id = '${params.profileId}' `
        }

        if(params.status) {
            whereCondition += ` AND status = '${params.status}' `
        }

        const countSql = `SELECT 
                date_trunc('day', created_at_date) AS day,
                COUNT(*) OVER (ORDER BY date_trunc('day', created_at_date)) AS cumulative_count
            FROM 
                ${this.postgresqlAnalyticTableViews.overdraftWalletTransaction.viewName}
            WHERE
                ${whereCondition}
            ORDER BY 
                day;`;
        const sumSql = `SELECT 
                date_trunc('day', created_at_date) AS day,
                SUM(ABS(amount)) as daily_sum
            FROM 
                ${this.postgresqlAnalyticTableViews.overdraftWalletTransaction.viewName}
            WHERE
                ${whereCondition}
            GROUP BY 
                day;`;
        
        try {
            const resp = await this.walletTxRepo.sequelizeInstance.query(countSql);
            const respSum = await this.walletTxRepo.sequelizeInstance.query(sumSql);
            console.log(respSum[0])

            return {
                count: this.processGraphData(resp).graphData,
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                volume: respSum[0].map((d: any) => {
                    return {
                        day: d.day,
                        totalAmount: d.daily_sum
                    }
                })
            };

        } catch(e) {
            console.log(e)
            throw e;
        }
    }

    private processDatePayload(params: {
        startDate: string;
        endDate: string
    }): string {
        let whereCondition = '';

        if(params.startDate && params.endDate) {
            const startDate = new Date(params.startDate).toISOString().replace('T',' ').replace('Z','')
            const endDate = new Date(params.endDate).toISOString().replace('T',' ').replace('Z','')
            whereCondition += `created_at_date >= '${startDate}' AND created_at_date <= '${endDate}'`
        } else if(params.startDate) {
            const startDate = new Date(params.startDate).getTime()

            whereCondition += `created_at >= '${startDate}'`
        } else if(params.endDate) {
            const endDate = new Date(params.endDate).getTime()

            whereCondition += ` AND created_at <= '${endDate}'`
        }  else {
            whereCondition = 'WHERE 1 = 1';
        }

        return whereCondition;
    }

    private processGraphData(resp: [unknown[], unknown]): {
        graphData: {
            day: string;
            cumulativeCount: number
        }[]
    } {
        const data = <{
            day: string;
            cumulative_count: string;
        }[]>resp[0]

        const graphData: {
            day: string;
            cumulativeCount: number;
        }[] = [];

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const map: any = {}

        for(const d of data.values()) {
            if(!map[d.day]) {
                graphData.push({
                    day: d.day,
                    cumulativeCount: Number(d.cumulative_count),
                })
                map[d.day] = d.cumulative_count
            }
        }

        return {
            graphData
        }
    }
}
