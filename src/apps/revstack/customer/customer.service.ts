/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  BadRequestException,
  Inject,
  Injectable,
  Logger,
} from "@nestjs/common";
import { APP_REPOSITORIES } from "src/core/constants";
import RevstackCustomerModel from "src/core/database/models/revstack-app-customer.model";
import { RevstackCustomerRepository } from "src/core/database/repositories/revstack/customer/customer.repo";
import { AppException, AppInputException } from "src/core/exceptions";
import { UserService } from "../../../domain/user/user.service";
import { RevstackCustomerWalletService } from "./wallets/customer-wallet.service";
import { RevstackOrganizationService } from "../organization/organization.service";
import { RevstackAppGroupRepository } from "src/core/database/repositories/revstack/revstack-app-group.repo";
import RevstackCustomerGroupModel from "src/core/database/models/revstack-customer-group.model";
import RevstackAppGroupModel from "src/core/database/models/group.model";
import { RevstackCustomerGroupRepository } from "src/core/database/repositories/revstack/customer/customer-group.repo";
import {
  HttpFullQuery,
  PaginationQueryDto,
} from "src/core/utils/paginator/query-dto";
import { RevstackNotificationService } from "../notification/revstack-notification.service";
import {
  CreateCustomerDto,
  RegisterRevstackCustomerDto,
} from "./dtos/index.dto";
import { NfcCardsService } from "src/domain/cards/nfc.service";
import { CardScheme, CardStatus } from "src/core/types/enums/cards.enums";
import { NfcCardsRepository } from "src/core/database/repositories/nfc-cards.repo";
import { WalletService } from "src/domain/wallet/wallet.service";
import { RevstackCustomerWalletRepository } from "src/core/database/repositories/revstack/customer/customer-wallet.repo";
import { CustomerAppCustomerRepository } from "src/core/database/repositories/customer/customer-app-customer.repo";
import { CustomerAppWalletRepository } from "src/core/database/repositories/customer/customer-app-wallet.repo";
import { APP_LABELS } from "src/core/types/apps";
import { AuthService } from "src/domain/auth/auth.service";
import { Op } from "sequelize";
import { RevstackUserService } from "../user/user.service";
import formatFunctions from "src/core/utils/format-functions";
import { StringUtil } from "src/core/utils/string-util";
import { UserRepresentation } from "src/core/types/models/user.representation";

@Injectable()
export class RevstackCustomerService {
  private logger = new Logger(RevstackCustomerService.name);
  private utils = formatFunctions;
  constructor(
    @Inject(APP_REPOSITORIES.REVSTACK_APP_CUSTOMER)
    private customerRepository: RevstackCustomerRepository,
    @Inject(APP_REPOSITORIES.REVSTACK_APP_CUSTOMER_GROUP)
    private customerGroupRepository: RevstackCustomerGroupRepository,
    @Inject(APP_REPOSITORIES.REVSTACK_APP_GROUP)
    private groupRepository: RevstackAppGroupRepository,
    private userService: UserService,
    private readonly customerWalletService: RevstackCustomerWalletService,
    private readonly organizationService: RevstackOrganizationService,
    private readonly WalletService: WalletService,
    private readonly revstackNotification: RevstackNotificationService,
    private readonly cardService: NfcCardsService,
    @Inject(APP_REPOSITORIES.NFC_CARD)
    private readonly nfcCardRepository: NfcCardsRepository,
    private readonly walletService: WalletService,
    @Inject(APP_REPOSITORIES.REVSTACK_APP_CUSTOMER_WALLET)
    private readonly customerWalletRepo: RevstackCustomerWalletRepository,
    @Inject(APP_REPOSITORIES.CUSTOMER_APP_CUSTOMERS)
    private readonly customerRepo: CustomerAppCustomerRepository,
    @Inject(APP_REPOSITORIES.CUSTOMER_APP_WALLETS)
    private readonly customerAppWalletRepo: CustomerAppWalletRepository,
    private authService: AuthService,
    private readonly revstackUserService: RevstackUserService,
  ) {}

  async getOrganizationCustomers(
    organizationId: string,
    queryInput: HttpFullQuery
  ) {
    const organizaton = await this.organizationService.findOrgById(
      organizationId
    );
    const organizationIds = [organizationId];
    if (!organizaton.parentOrganization) {
      const allLocationOrganizations =
        await this.organizationService.getAllLocationOrganizations(
          organizationId
        );
      allLocationOrganizations.map((x) => organizationIds.push(x.id));
    }
    if (queryInput.filterWithJoin) {
      const filterData = {
        filter: {
          organizationId: {
            $in: organizationIds,
          },
          deletedAt: null,
          ...queryInput.filterWithJoin.filter,
        },
        pageNumber: queryInput.pageNumber,
        pageSize: queryInput.pageSize,
        order: queryInput.order,
      };
      const {
        list,
        total,
        vector,
      } = await this.customerRepository
        .query(filterData)
        .join(queryInput.filterWithJoin)
        .execute();
      const updatedCustomerList = []
      for(let i =0; i <list.length; i++){
        const organizationId = list[i].includes.revstackOrganizations.id
        const baseOrg = await this.organizationService.baseOrganization(organizationId)
        updatedCustomerList.push({
          ...list[i],
          includes: {
            ...list[i].includes,
            revstackOrganizations: {
              ...list[i].includes.revstackOrganizations,
              baseOrganization : baseOrg
            }
          }
        })
      }
      return { total, vector, list: updatedCustomerList };
    } else {
      const filterData = {
        filter: {
          organizationId: {
            $in: organizationIds,
          },
          deletedAt: null,
          ...queryInput.filter,
        },
        pageNumber: queryInput.pageNumber,
        pageSize: queryInput.pageSize,
        order: queryInput.order,
      };
      return await this.customerRepository.query(filterData).execute();
    }
  }

  async getOrganizationCustomerById(
    organizationId: string,
    customerId: string
  ) {
  
    const customer = await this.customerRepository.findOne({
      where: { id: customerId, 
      }
    });
    if(!customer) throw new AppInputException("Customer does not exits");
    if(customer.organizationId !== organizationId){
      const customerOrganization =  await this.organizationService.getRevstackOrgByOrgId(customer.organizationId)
      if(customerOrganization.parentOrganization !== organizationId){
         throw new AppInputException("Customer does not exits");
      }
    }


    const nfcCards = await this.nfcCardRepository.findAll({
      where: {
        userId: customer.userId,
      },
    });

    return {
      ...customer.dataValues,
      cards: nfcCards,
    };
  }

  async getCustomerById(customerId: string) {
    return this.customerRepository.findOne({
      where: { id: customerId },
    });
  }

  async getDomainUserByRevstackCustomerId(userId: string) {
    if(!userId) return null;
    return await this.revstackUserService.findById(userId);
  }
  
  async checkCustomer(
    organizationId: string,
    { email, phone }: { email: string; phone: string }
  ) {
    const users = await this.userService.findUsersByEmailOrPhoneNumber({
      emailAddress: email,
      phoneNumber: phone,
    });

    if (!users.length) return [];

    const response = [];
    for (let i = 0; i < users.length; i++) {
      let isPartOfOrganization = false;
      let isPartOfParentOrg = false;
      const user = users[i];
      if (user) {
        const existingCustomer = await this.customerRepository.findOne({
          where: {
            organizationId,
            userId: user.id,
          },
        });
        isPartOfOrganization = !!existingCustomer;
        const orgDetails = await this.organizationService.getRevstackOrgByOrgId(organizationId)
          if(orgDetails?.parentOrganization){
            const ExistingOnParent =  await this.customerRepository.findOne({
              where: {
                organizationId: orgDetails.parentOrganization,
                userId: user.id,
              },
            });
            isPartOfParentOrg = !!ExistingOnParent;
          }
      }

      response.push({
        userId: user.id,
        emailAddress: user.emailAddress,
        firstName: user.firstName,
        lastname: user.lastName,
        phoneNumber: user.phoneNumber,
        sex: user.sex,
        isPartOfOrganization,
        isPartOfParentOrg
      });
    }
    return response;
  }

  async createCustomer(
    organizationId: string,
    customerData: CreateCustomerDto,
    issuerId: string | null,
    createWallet: boolean,
  ) {
    if (!customerData.email && !customerData.phone)
      throw new AppInputException("Email or Phone is required");

    const usersExistWithBothEMailAndPhone = await this.userService.findUsersByEmailOrPhoneNumber({
      emailAddress: customerData.email,
      phoneNumber: StringUtil.normalizePhoneNumber(customerData.phone ?? ""),
    });
    if (usersExistWithBothEMailAndPhone.length > 1) {
      throw new AppException(
        `Different users exists with this phone number and this email address. To continue, use their attached email or phone`
      );
    }
    let user: UserRepresentation | undefined = usersExistWithBothEMailAndPhone[0]
    if (user) {
      if (
        user.phoneNumber &&
        customerData.phone &&
        user.phoneNumber !== StringUtil.normalizePhoneNumber(customerData.phone)
      ) {
        throw new AppException(
          `A user exists with this email address but a different phone number. To continue, sign up with the phone that matches ${this.utils.hidePhoneNumber(
            user.phoneNumber
          )}`
        );
      }
      if (
        user.emailAddress &&
        customerData.email &&
        user.emailAddress !== customerData.email
      ) {
        throw new AppException(
          `A user exists with this phone number but a different email address. To continue, sign up with the email that matches ${this.utils.hideEmail(
            user.emailAddress
          )}`
        );
      }
      if (!user.phoneNumber && customerData.phone) {
        await this.userService.updateUser({
          emailAddress: user.emailAddress,
          phoneNumber: customerData.phone,
        });
      }
      if (!user.emailAddress && customerData.email) {
        await this.userService.updateUser({
          phoneNumber: user.phoneNumber,
          emailAddress: customerData.email,
        });
      }
    }
    if (!user) {
      user = await this.userService.createUser({
        emailAddress: customerData.email,
        firstName: customerData.name?.split(" ")[0],
        lastName: customerData.name?.split(" ")[1],
        gender: customerData.gender,
        phoneNumber: customerData.phone,
      });
    }

    if (!user) {
      throw new AppInputException("User not found");
    }

    const update: any = {};
    if (customerData.bvn) update.bvn = customerData.bvn;
    if (customerData.nin) update.nin = customerData.nin;

    const customer = await this.createRevstackCustomerWithExistingCoreUser(
      user.id,
      organizationId,
      issuerId,
      createWallet,
    );

    await this.customerRepository.update(update, {
      where: {
        userId: user.id,
      },
    });
    return customer;
  }

  async createRevstackCustomerWithExistingCoreUser(
    userId: string,
    organizationId: string,
    issuerId: string | null,
    createWallet: boolean
  ) {
    const user = await this.userService.findById(userId);
    if (!user) throw new AppInputException("User does not exist");

    const existingCustomer = await this.findExistingOrganizationCustomer(
      organizationId,
      {
        email: user.emailAddress,
        phone: user.phoneNumber,
      }
    );

    if (existingCustomer)
      throw new AppInputException(
        "customer already exist for this organization"
      );

    const isParentOrganization = await this.organizationService.getRevstackOrgByOrgId(organizationId)
    if(isParentOrganization?.parentOrganization){
      const isExistingOnParent =  await this.findExistingOrganizationCustomer(
        isParentOrganization?.parentOrganization,
        {
          email: user.emailAddress,
          phone: user.phoneNumber,
        }
      );
      if(isExistingOnParent){
        throw new AppInputException(
          "customer already exist for this location's parent organization"
        );
      }
  
    } else {
      const locationOrgIds = (await this.organizationService.getAllLocationOrganizations(organizationId)).map(x=> x?.id)
      if(locationOrgIds.length){

        const isCustomerInAnyLocation = await this.findExistingOrganizationCustomerInMultipleOrgs(locationOrgIds,  {
          email: user.emailAddress,
          phone: user.phoneNumber,
        })
        if(isCustomerInAnyLocation){
          throw new AppInputException(
            "customer already exist for one of this organization's location"
          );
        }
      }
    }
  
    const issuerDetails = await this.getDomainUserByRevstackCustomerId(issuerId ?? "")

    const customer = await this.customerRepository.create({
      organizationId,
      name: `${user.firstName} ${user.lastName}`,
      email: user.emailAddress,
      phone: user.phoneNumber,
      userId: user.id,
      gender: user.sex,
      type: "individual",
      issuer: issuerId,
      issuerName: issuerDetails && issuerDetails?.user?.firstName + ' ' + issuerDetails?.user?.lastName
    });

    if (createWallet) {
       //check if customer wallet exists
      const customerWalletExists = await this.getRevstackCustomerWallets(customer.id)
      if(customerWalletExists.length)  throw new AppInputException("Wallet exists for this customer");
      const baseOrganization = await this.organizationService.baseOrganization(
        organizationId
      );

      if (!baseOrganization)
        throw new AppInputException("Base organization not found");

      const wallet = await this.customerWalletService.createCustomerWallet({
        customerId: customer.id,
        accountName: customer.name,
        baseOrganizationId: baseOrganization.id,
      });

      if (customer.email)
        await this.revstackNotification.onboardingNotification({
          name: customer.name,
          email: customer.email,
          bank: "sterling",
          nubanAccountNumber: wallet.nubanAccountNumber,
          merchant: baseOrganization.name,
        });
    }

    return customer;
  }

  async resendOnboardNotification (customerId: string) {
    const customer = await this.getCustomerById(customerId)
    if(!customer) throw new AppInputException("customer does not exist")
    const wallet = await this.getCustomerWallets(customerId)
    if(!wallet.length) throw new AppInputException("customer wallet does not exist")

    const baseOrganization = await this.organizationService.baseOrganization(
      customer.organizationId
    );
  
    if (!baseOrganization)
      throw new AppInputException("Base organization not found");

    await this.revstackNotification.onboardingNotification({
        name: customer.name,
        email: customer.email,
        bank: "sterling",
        nubanAccountNumber: wallet[0].nubanAccountNumber,
        merchant: baseOrganization.name,
      });

  }

  async createCustomerWallet(customerId: string, organizationId: string) {
    const customer = await this.customerRepository.findOne({
      where: { id: customerId },
    });

    if(!customer) throw new AppInputException("Customer does not exits");
    if(customer.organizationId !== organizationId){
      const customerOrganization =  await this.organizationService.getRevstackOrgByOrgId(customer.organizationId)
      if(customerOrganization.parentOrganization !== organizationId){
        throw new AppInputException("Customer does not exits");
      }
      organizationId = customerOrganization.parentOrganization;
    }

     //check if customer wallet exists
    const customerWalletExists = await this.getRevstackCustomerWallets(customerId)
    if(customerWalletExists.length)  throw new AppInputException("Wallet exists for this customer");

    const organization = await this.organizationService.findOrgById(
      organizationId
    );
    if (!organization) {
      throw new AppInputException("Organization not found");
    }
    const baseOrganization = await this.organizationService.baseOrganization(
      organizationId
    );
    if (!baseOrganization)
      throw new AppInputException("Base organization not found");
    const customerName = customer.name
      ? customer.name
      : customer.email.split("@")[0];
    return this.customerWalletService.createCustomerWallet({
      customerId,
      accountName: `Customer - ${organization.name} - ${customerName}`,
      baseOrganizationId: baseOrganization.id,
    });
  }

  async updateCustomerWallet(
    customerId: string,
    organizationId: string,
    walletId: string,
    accountName?: string,
    owner?: "customer" | "organization"
  ) {
    const customer = await this.customerRepository.findOne({
      where: { id: customerId, organizationId },
    });
    const customerWallet =
      await this.customerWalletService.getCustomerWalletByCustomerId(
        organizationId,
        customerId,
        walletId
      );
    if (!customerWallet) {
      throw new AppInputException("Customer wallet not found");
    }
    if (!customer) {
      throw new AppInputException("Customer not found");
    }
    if (owner === "customer" && !customer.isKycVerified) {
      throw new AppInputException("Customer is not KYC verified");
    }
    return this.customerWalletService.updateCustomerWallet({
      customerWalletId: customerWallet.customerWalletId,
      accountName: accountName ? accountName : customerWallet.accountName,
      owner: owner ? owner : customerWallet.owner,
    });
  }

  async getCustomerWallets(customerId: string) {
    return this.customerWalletService.getCustomerWallets(customerId);
  }

  async getRevstackCustomerWallets(customerId: string) {
    return this.customerWalletService.getRevstackCustomerWallets(customerId);
  }


  async getCustomerWalletByCustomerId(
    organizationId: string,
    customerId: string,
    walletId: string
  ) {
    return this.customerWalletService.getCustomerWalletByCustomerId(
      organizationId,
      customerId,
      walletId
    );
  }

  async getCustomerWalletTransactions(
    customerId: string,
    query: PaginationQueryDto
  ) {
    const wallets = await this.getCustomerWallets(customerId);
    const allTransactions = [];
    let vector = 0;
    let total = 0;
    for (const wallet of wallets) {
      const transactions =
        await this.WalletService.listWalletTransactionsByAccountNumber({
          accountNumber: wallet.accountNumber,
          query,
        });
      allTransactions.push(transactions.list);
      vector += transactions.vector;
      total += transactions.total;
    }
    return { list: allTransactions.flat(), vector, total };
  }

  private async findExistingOrganizationCustomer(
    organizationId: string,
    customer: Partial<RevstackCustomerModel>
  ) {
    const filter = { [Op.or]: {email: customer.email, phone: customer.phone}};
    const existingCustomer = await this.customerRepository.findOne({
      where: {
        organizationId,
        ...filter,
      },
    });
    return existingCustomer;
  }


  private async findExistingOrganizationCustomerInMultipleOrgs(
    organizationIds: string[],
    customer: Partial<RevstackCustomerModel>
  ) {
    const filter = { [Op.or]: {email: customer.email, phone: customer.phone}};
    const existingCustomer = await this.customerRepository.findOne({
      where: {
        organizationId:{ [Op.in]: organizationIds},
        ...filter,
      },
    });
    return existingCustomer;
  }

  async updateCustomer(
    organizationId: string,
    customerId: string,
    customer: Partial<RevstackCustomerModel>
  ) {
    const customerExists = await this.customerRepository.findOne({
      where: { id: customerId, organizationId },
    });
    if (!customerExists) {
      throw new AppInputException("Customer not found");
    }
    const updatedCustomer = await customerExists.update(customer);
    return updatedCustomer;
  }

  async deleteCustomer(organizationId: string, customerId: string) {
    const customerExists = await this.customerRepository.findOne({
      where: { id: customerId, organizationId },
    });
    if (!customerExists) {
      throw new AppInputException("Customer not found");
    }
    return customerExists.destroy();
  }

  async createCustomerGroup(
    organizationId: string,
    group: Partial<RevstackAppGroupModel>
  ) {
    return this.groupRepository.create({
      ...group,
      organizationId,
    });
  }

  async updateGroup(groupId: string, group: Partial<RevstackAppGroupModel>) {
    const existingGroup = await this.groupRepository.findOne({
      where: { id: groupId },
    });
    if (!existingGroup) {
      throw new AppInputException("Group not found");
    }
    return existingGroup.update(group);
  }

  async getCustomerGroups(organizationId: string) {
    return this.groupRepository.findAll({
      where: { organizationId },
    });
  }

  async findGroupBy(organizationId: string, queryInput: HttpFullQuery) {
    if (queryInput.filterWithJoin) {
      return await this.groupRepository
        .query({
          filter: {
            organizationId,
            deletedAt: null,
            ...queryInput.filterWithJoin.filter,
          },
          pageNumber: queryInput.pageNumber,
          pageSize: queryInput.pageSize,
          order: queryInput.order,
        })
        .join(queryInput.filterWithJoin)
        .execute();
    } else {
      return await this.groupRepository
        .query({
          filter: { organizationId, deletedAt: null, ...queryInput.filter },
          pageNumber: queryInput.pageNumber,
          pageSize: queryInput.pageSize,
          order: queryInput.order,
        })
        .execute();
    }
  }

  async addCustomerToGroup(
    organizationId: string,
    customerId: string,
    groupId: string
  ) {
    const group = await this.groupRepository.findOne({
      where: { id: groupId, organizationId },
    });
    if (!group) {
      throw new AppInputException("Group not found");
    }
    const customer = await this.customerRepository.findOne({
      where: { id: customerId, organizationId },
    });
    if (!customer) {
      throw new AppInputException("Customer not found");
    }
    const customerGroup = await this.customerGroupRepository.create({
      customerId,
      groupId,
      organizationId,
    });
    return customerGroup;
  }

  async removeCustomerFromGroup(
    organizationId: string,
    customerId: string,
    groupId: string
  ) {
    const customerGroup = await this.customerGroupRepository.findOne({
      where: { customerId, groupId },
    });
    if (!customerGroup) {
      throw new AppInputException("Customer group not found");
    }
    return customerGroup.destroy();
  }

  async getCustomerGroupsByCustomerId(
    organizationId: string,
    customerId: string
  ) {
    return this.customerGroupRepository.findAll({
      where: { customerId },
      include: [RevstackAppGroupModel],
    });
  }

  async getCustomerGroupById(organizationId: string, groupId: string) {
    return this.groupRepository.findOne({
      where: { id: groupId, organizationId },
      include: [
        {
          model: RevstackCustomerGroupModel,
          include: [RevstackCustomerModel],
        },
      ],
    });
  }

  async getCustomerGroupMembers(
    organizationId: string,
    groupId: string,
    queryInput: HttpFullQuery
  ) {
    if (queryInput.filterWithJoin) {
      return this.customerGroupRepository
        .query({
          filter: {
            groupId,
            organizationId,
            deletedAt: null,
            ...queryInput.filterWithJoin.filter,
          },
          pageNumber: queryInput.pageNumber,
          pageSize: queryInput.pageSize,
          order: queryInput.order,
        })
        .join(queryInput.filterWithJoin)
        .execute();
    } else {
      return this.customerGroupRepository
        .query({
          filter: { groupId, organizationId, deletedAt: null },
          pageNumber: queryInput.pageNumber,
          pageSize: queryInput.pageSize,
          order: queryInput.order,
        })
        .joinGroup({
          include: true,
          on: { groupId },
        })
        .joinCustomer({
          include: true,
          on: { customerId: "id" },
        })
        .execute();
    }
  }

  async registerCustomerWithCardPan(
    organizationId: string,
    params: RegisterRevstackCustomerDto,
    issuer: string | null
  ) {
    if (!params.cardPan)
      throw new AppInputException("Card PAN does not exists.");
    // check card pan first before we proceed.
    const card = await this.cardService.getCardByPan(params.cardPan);
    if (!card) throw new AppInputException("Card PAN does not exists.");
    // check card scheme
    const cardScheme: any = card.scheme ?? "";
    if (cardScheme.trim().toUpperCase() != CardScheme.CUSTOMER.toUpperCase())
      throw new AppInputException('Card scheme not "customer"');
    // this checks if orgID is part of revstack and associated to an organization
    const baseOrganization = await this.organizationService.baseOrganization(
      organizationId
    );
    if (!baseOrganization)
      throw new AppInputException("Base organization not found");
    // check if it was issued by the same core org ID as the revstack org
    if (card.organizationId && card.organizationId !== baseOrganization.id) {
      const revstackOrg = await this.organizationService.findRevstackOrgById(organizationId);
      if (revstackOrg && revstackOrg.parentOrganization) {
        const parentBaseOrg = await this.organizationService.baseOrganization(revstackOrg.parentOrganization);
        // Only allow when parentBaseOrg exists and matches card.organizationId
        if (parentBaseOrg && card.organizationId === parentBaseOrg.id) { 
          /* empty */ 
        } else {
          throw new AppInputException("Card not issued by this organization.");
        }
      } else {
        throw new AppInputException("Card not issued by this organization.");
      }
    }
    // check if card has not been assigned to a user
    if (card.status != CardStatus.UNASSIGNED)
      throw new AppInputException("Card already assigned to a customer.");
    // get customer
    // Register the user as a customer on Revstack
    const customer = await this.createCustomer(
      organizationId,
      {
        ...params,
        type: "individual",
        email: params.email || "",
        name: `${params.firstname} ${params.lastname}`,
      },
      issuer,
      false
    );

    // check that the user does not have an active card
    const userCards = await this.nfcCardRepository.findAll({
      where: {
        userId: customer.userId,
        organizationId: baseOrganization.id,
        status: CardStatus.ACTIVE,
      },
    });
    if (userCards.length > 0) return customer;

    // execute in background
    setTimeout(async () => {
      // create wallet for customer
      this.logger.log("Creating customer Nuban wallet...");

       //check if customer wallet exists
      const existingWallet = await this.getRevstackCustomerWallets(customer.id)
      if(existingWallet.length) throw new AppInputException("Wallet exists for this customer");

      const wallet = await this.walletService.createNubanOrInternalWalletOnDev({

        accountName: `Customer - ${baseOrganization.name} - ${customer.name}`,
        ownerId: customer.userId,
        currency: "NGN",
        organizationId: baseOrganization.id,
        appId: APP_LABELS.REVSTACK_APP,
      });

      // Link the wallet to customer on revstack
      this.logger.log("Linking the wallet to customer on revstack..");

      const customerWallet = await this.customerWalletRepo.create({
        customerId: customer.id,
        walletId: wallet.walletId,
        organizationId: customer.organizationId,
        userId: customer.userId,
        owner: customer.isKycVerified ? "customer" : "organization",
      });

      if (customerWallet)
        this.logger.log("Customer wallet linked successfully..");

      // Assign the wallet and card to the customer on NFC card table
      this.logger.log("Assigning card to customer on NFC table");

      // Assign the card to customer on Revstack
      await this.cardService.assignCardToUser({
        userId: customer.userId,
        cardId: card.id,
        walletId: wallet.walletId,
        organizationId: baseOrganization.id,
      });

      await this.customerRepo.create({
        customerId: customer.id,
        cardId: card.id,
      });

      await this.customerAppWalletRepo.create({
        customerId: customer.id,
        walletId: wallet.walletId,
      });

      this.logger.log("Sending the customer a welcome email..");

      // Send the customer a welcome email
      await this.revstackNotification.onboardingNotification({
        name: customer.name,
        email: customer.email,
        bank: "sterling",
        nubanAccountNumber: wallet.nubanAccountNumber,
        merchant: baseOrganization.name,
      });

      this.logger.log("Revstack customer creation process is complete.");
    }, 500);

    return customer;
  }

  async registerCustomer(
    organizationId: string,
    params: RegisterRevstackCustomerDto,
    issuer: string
  ) {
    if (params.cardPan) {
      return await this.registerCustomerWithCardPan(organizationId, params, issuer);
    } else {
      return await this.createCustomer(organizationId, {
        ...params,
        type: "individual",
        email: params.email || "",
        name: `${params.firstname} ${params.lastname}`,
      }, issuer, true);
    }
  }

  async getCustomerGrowthChartData(orgId: string) {
    const revstackOrg = await this.organizationService.findOrgById(orgId);

    if (!revstackOrg) throw new AppInputException("Organization not found");
    let childrenOrg: string[] = [];
    if (!revstackOrg.parentOrganization) {
      const children =
        await this.organizationService.getAllLocationOrganizations(
          revstackOrg.id
        );
      childrenOrg = children.map((x) => `'${x.id}'`);
    }

    const organizationIds = [...childrenOrg, `'${revstackOrg.id}'`];
    const query = `WITH date_series AS (
    SELECT 
        generate_series(
            to_timestamp((SELECT MIN("created_at") FROM "revstack_customers" r
                          WHERE r."organization_id" IN (${organizationIds}) AND r.deleted_at IS NULL) / 1000),
            to_timestamp((SELECT MAX("created_at") FROM "revstack_customers" r
                          WHERE r."organization_id" IN (${organizationIds}) AND r.deleted_at IS NULL) / 1000) + INTERVAL '1 day' - INTERVAL '1 second',
            '1 day'::interval
        )::date AS day
), daily_joins AS (
    SELECT
        to_timestamp("created_at" / 1000)::date AS day,
        COUNT(*) AS user_count
    FROM 
        "revstack_customers" r
    WHERE 
        r."organization_id" IN (${organizationIds}) AND r.deleted_at IS NULL
    GROUP BY 
        to_timestamp("created_at" / 1000)::date
), cumulative_joins AS (
    SELECT 
        ds.day,
        COALESCE(SUM(dj.user_count) OVER (ORDER BY ds.day), 0) AS total_users
    FROM 
        date_series ds
    LEFT JOIN 
        daily_joins dj
    ON 
        ds.day = dj.day
)
SELECT 
    day AS date,
    total_users
FROM 
    cumulative_joins
ORDER BY 
    day;`;
    const data = await this.customerRepository.sequelizeInstance.query(query);

    return {
      data,
    };
  }

  async requestOTPtoActivateCustomer(params: {
    emailAddress?: string;
    phoneNumber?: string;
  }): Promise<{
    otp: string;
    id: string;
  }> {
    if (!params.emailAddress && !params.phoneNumber) {
      throw new BadRequestException("Email Address or Phone Number required!");
    }
    const user = await this.userService.findByEmailOrPhoneNumber(params);
    if (!user) {
      throw new AppInputException("User does not exists!");
    }

    const condition: any = { userId: user.id };

    if (user.emailAddress) condition.email = user.emailAddress;

    const revstackUser = await this.customerRepository.findOne({
      where: {
        [Op.or]: condition,
      },
    });

    if (!revstackUser) {
      throw new AppInputException("User not a customer of revstack");
    }

    const otpData = await this.authService.sendMailForgotPasswordOtp(params);

    return otpData;
  }

  async createCustomerPassword(params: {
    emailAddress: string;
    newPassword: string;
    otpIdentifier: string;
    otpCode: string;
  }) {
    const user = await this.userService.findByEmailOrPhoneNumber({
      emailAddress: params.emailAddress,
    });
    if (!user) {
      throw new AppInputException("User does not exists!");
    }

    const condition: any = { userId: user.id };

    if (user.emailAddress) condition.email = user.emailAddress;

    const revstackUser = await this.customerRepository.findOne({
      where: {
        [Op.or]: condition,
      },
    });

    if (!revstackUser) {
      throw new AppInputException("User not a member of revstack");
    }

    const userInfo = await this.authService.resetPassword(params);

    return {
      user: userInfo,
      revstackUser,
    };
  }

  async findOrCreateCustomer(
    params: RegisterRevstackCustomerDto,
    organizationId: string,
    issuerId: string | null,
  ) {
    let customer: any = null;
    if (params.userId) {
      const user = await this.userService.findById(params.userId);
      if (!user) throw new AppInputException("No such user.");
      customer = await this.customerRepository.findOne({
        where: {
          userId: params.userId,
        },
      });
    } else {
      if (!params.email && !params.phone)
        throw new AppInputException("Email or phone is required.");
      if (params.email) params.email = params.email.toLowerCase();
      let user = await this.userService.findByEmailOrPhoneNumber({
        emailAddress: params.email,
        phoneNumber: params.phone,
      });
      if (!user) {
        user = await this.userService.createUser({
          emailAddress: params.email,
          firstName: params.firstname,
          lastName: params.lastname,
          phoneNumber: params.phone,
        });
      }
      if (user) {
        // check if a customer exists with the user id
        customer = await this.customerRepository.findOne({
          where: {
            userId: user.id,
          },
        });
        if (customer) {
          throw new AppInputException(
            "User with email address or phone exists"
          );
        }

        const issuerDetails = await this.getDomainUserByRevstackCustomerId(issuerId ?? "")

        customer = await this.customerRepository.create({
          name: `${params.firstname} ${params.lastname}`,
          email: params.email,
          phone: params.phone,
          organizationId,
          userId: user.id,
          gender: params.gender,
          type: "individual",
          issuer: issuerId,
          issuerName: issuerDetails && issuerDetails?.user?.firstName + " " + issuerDetails?.user?.lastName
        });
      }
    }

    if (customer == null)
      throw new AppInputException(
        "Could not find or create revstack customer."
      );

    return customer;
  }

  async getCustomersByLocation(
    locationId: string,
    organizationId: string,
    queryInput: HttpFullQuery
  ) {
    if (queryInput.filterWithJoin) {
      const filterData = {
        filter: {
          locationId,
          organizationId,
          deletedAt: null,
          ...queryInput.filterWithJoin.filter,
        },
        pageNumber: queryInput.pageNumber,
        pageSize: queryInput.pageSize,
        order: queryInput.order,
      };
      return await this.customerRepository
        .query(filterData)
        .join(queryInput.filterWithJoin)
        .execute();
    } else {
      const filterData = {
        filter: {
          organizationId,
          locationId,
          deletedAt: null,
          ...queryInput.filter,
        },
        pageNumber: queryInput.pageNumber,
        pageSize: queryInput.pageSize,
        order: queryInput.order,
      };
      return await this.customerRepository.query(filterData).execute();
    }
  }
}
