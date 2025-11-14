import { Inject, Injectable } from '@nestjs/common';
import { APP_REPOSITORIES } from 'src/core/constants';
import { CustomerAppCustomerRepository } from 'src/core/database/repositories/customer/customer-app-customer.repo';
import {
  AssignCardToCustomerAppCustomerDto,
  CompleteCustomerPinResetRequestDto,
  createCustomerAppCustomerDto,
  createCustomerAppCustomerFromPosDto,
} from './dto/customer.dto';
import { AppInputException } from 'src/core/exceptions';
import { UserService } from 'src/domain/user/user.service';
import { RevstackCustomerRepository } from 'src/core/database/repositories/revstack/customer/customer.repo';
import { NfcCardsService } from 'src/domain/cards/nfc.service';
import { CardScheme } from 'src/core/types/enums/cards.enums';
import { CustomerAppWalletService } from './wallet/wallet.service';
import { CustomerAppCardsService } from './cards/cards.service';
import CustomerAppCustomerModel from 'src/core/database/models/customer-app-customer.model';
import { RevstackAppOrganizationRepository } from 'src/core/database/repositories/revstack/revstack-app-organization.repo';
import { RevstackNotificationService } from '../revstack/notification/revstack-notification.service';
import { OrganizationRepository } from 'src/core/database/repositories/organization.repo';
import { OtpService } from 'src/domain/notification/otp/otp.service';

@Injectable()
export class CustomerAppService {
  constructor(
    @Inject(APP_REPOSITORIES.CUSTOMER_APP_CUSTOMERS)
    private readonly customerRepo: CustomerAppCustomerRepository,
    @Inject(APP_REPOSITORIES.REVSTACK_APP_CUSTOMER)
    private readonly revstackCustomerRepo: RevstackCustomerRepository,
    @Inject(APP_REPOSITORIES.REVSTACK_APP_ORGANIZATION)
    private readonly revstackOrgRepo: RevstackAppOrganizationRepository,
    private readonly customerWalletService: CustomerAppWalletService,
    private readonly customerCardService: CustomerAppCardsService,
    private readonly cardService: NfcCardsService,
    private readonly userService: UserService,
    private readonly revstackNotification: RevstackNotificationService,
    @Inject(APP_REPOSITORIES.ORGANIZATION)
    private readonly organizationRepository: OrganizationRepository,
    private readonly otpService: OtpService,
  ) {}

  async createCustomer(params: createCustomerAppCustomerDto) {
    let newCustomer: CustomerAppCustomerModel;
    let wallet;

    // Customer must be a user before registering on Customer App
    const user = await this.userService.findById(params.userId);
    if (!user) {
      throw new AppInputException('User not found');
    }

    if (params.cardPan) {
      const card = await this.cardService.getCardByPan(params.cardPan);
      if (!card)
        throw new AppInputException('Card Pan is not valid or does not exist');

      if (card.scheme?.trim().toUpperCase() !== CardScheme.CUSTOMER.toUpperCase())
        throw new AppInputException('Invalid card scheme for customer');

      if (card.userId !== null)
        throw new AppInputException('Card already assigned to a user');

      if (card.walletId !== null)
        throw new AppInputException('Card already assigned to a wallet');

      const organization = await this.organizationRepository.findByPk(
        card.organizationId,
      );

      const accountName = `Customer - ${organization?.name}/${user.firstName}`;

      const existingRevstackOrganization = await this.revstackOrgRepo.findOne({
        where: {
          organizationId: card.organizationId,
        },
      });

      if (!existingRevstackOrganization)
        throw new AppInputException('Organization does not exist on Revstack');

      // Check if user already exists on Revstack
      const existingRevstackCustomer = await this.revstackCustomerRepo.findOne({
        where: {
          organizationId: existingRevstackOrganization.id,
          email: user.emailAddress,
          name: `${user.firstName} ${user.lastName}`,
        },
      });

      // If customer already already exists on Revstack, proceed to add them on the customer app
      if (existingRevstackCustomer) {
        newCustomer = await this.customerRepo.create({
          customerId: existingRevstackCustomer.id,
          cardId: card.id,
        });

        wallet = await this.customerWalletService.createCustomerWallet({
          customerId: newCustomer.id,
          accountName: accountName,
          organizationId: card.organizationId ?? '',
        });

        await this.customerCardService.assignCustomerCard({
          cardPan: params.cardPan,
          userId: user.id,
          organizationId: card.organizationId ?? '',
          walletId: wallet.walletId,
        });

        newCustomer.cardId = card.id;

        await newCustomer.save();

        await this.revstackNotification.onboardingNotification({
          name: `${user.firstName} ${user.lastName}`,
          email: user.emailAddress,
          bank: 'sterling',
          nubanAccountNumber: wallet.nubanAccountNumber,
          merchant: organization?.name ?? '',
        });

        return {
          id: newCustomer.id,
          accountName: accountName,
          accountNumber: wallet.accountNumber,
          nubanAccountNumber: wallet.nubanAccountNumber,
        };
      }

      // If customer doesn't exist on revstack
      // create on Revstack before adding to customer app

      if (!existingRevstackCustomer) {
        const newRevstackCustomer = await this.revstackCustomerRepo.create({
          name: `${user.firstName} ${user.lastName}`.trim(),
          phone: user.phoneNumber,
          email: user.emailAddress,
          organizationId: existingRevstackOrganization.id,
          userId: user.id,
          type: 'individual',
          gender: user.sex,
        });

        newCustomer = await this.customerRepo.create({
          customerId: newRevstackCustomer.id,
          cardId: card.id,
        });

        wallet = await this.customerWalletService.createCustomerWallet({
          customerId: newCustomer.id,
          accountName: accountName,
          organizationId: card.organizationId ?? '',
        });

        await this.customerCardService.assignCustomerCard({
          cardPan: params.cardPan,
          userId: user.id,
          organizationId: card.organizationId ?? '',
          walletId: wallet.walletId,
        });

        await this.revstackNotification.onboardingNotification({
          name: `${user.firstName} ${user.lastName}`,
          email: user.emailAddress,
          bank: 'sterling',
          nubanAccountNumber: wallet.nubanAccountNumber,
          merchant: organization?.name ?? '',
        });

        return {
          id: newCustomer.id,
          accountName: accountName,
          accountNumber: wallet.accountNumber,
          nubanAccountNumber: wallet.nubanAccountNumber,
        };

      }
    } else {
      if (!params.organizationId) throw new AppInputException('OrganizationId is required.');
      const user = await this.userService.findById(params.userId);
      if (!user) {
        throw new AppInputException('User not found');
      }
      const existingRevstackOrganization = await this.revstackOrgRepo.findOne({
        where: {
          organizationId: params.organizationId,
        },
      });
      if (!existingRevstackOrganization)
        throw new AppInputException('Organization does not exist on Revstack');
      // Check if user already exists on Revstack
      const existingRevstackCustomer = await this.revstackCustomerRepo.findOne({
        where: {
          organizationId: existingRevstackOrganization.id,
          email: user.emailAddress,
          name: `${user.firstName} ${user.lastName}`,
        },
      });
      if (existingRevstackCustomer) {
        newCustomer = await this.customerRepo.create({
          customerId: existingRevstackCustomer.id,
        });
      } else {
        const newRevstackCustomer = await this.revstackCustomerRepo.create({
          name: `${user.firstName} ${user.lastName}`.trim(),
          phone: user.phoneNumber,
          email: user.emailAddress,
          organizationId: existingRevstackOrganization.id,
          userId: user.id,
          type: 'individual',
          gender: user.sex
        });

        newCustomer = await this.customerRepo.create({
          customerId: newRevstackCustomer.id,
        });
      }

      return {
        id: newCustomer.id,
        accountName: `${user.firstName} ${user.lastName}`,
      };
    }
  }

  async createCustomerFromPos(params: createCustomerAppCustomerFromPosDto) {
    let newCustomer: CustomerAppCustomerModel;
    let wallet;
    let user;

    const card = await this.cardService.getCardByPan(params.cardPan);

    if (!card)
      throw new AppInputException('Card Pan is not valid or does not exist');

    if (card.scheme !== CardScheme.CUSTOMER)
      throw new AppInputException('Invalid card scheme for customer');

    if (card.userId !== null)
      throw new AppInputException('Card already assigned to a user');

    if (card.walletId !== null)
      throw new AppInputException('Card already assigned to a wallet');

    // Customer must be a user before registering on Customer App
    user = await this.userService.findByEmail(params.email);
    if (user) {
      throw new AppInputException('User already exist');
    }

    user = await this.userService.createUser({
      emailAddress: params.email,
      firstName: params.firstName,
      lastName: params.lastName,
      phoneNumber: params.phoneNo,
    });

    const organization = await this.organizationRepository.findByPk(
      card.organizationId,
    );

    const accountName = `Customer - ${organization?.name}/${user?.firstName}`;

    const existingRevstackOrganization = await this.revstackOrgRepo.findOne({
      where: {
        organizationId: card.organizationId,
      },
    });

    if (!existingRevstackOrganization)
      throw new AppInputException('No existing Revstack Organization');

    // Check if user already exists on Revstack
    const existingRevstackCustomer = await this.revstackCustomerRepo.findOne({
      where: {
        organizationId: existingRevstackOrganization.id,
        email: user?.emailAddress,
        name: `${user?.firstName} ${user?.lastName}`,
      },
    });

    // If customer already already exists on Revstack, proceed to add them on the customer app
    if (existingRevstackCustomer) {
      newCustomer = await this.customerRepo.create({
        customerId: existingRevstackCustomer.id,
        cardId: card.id,
      });

      wallet = await this.customerWalletService.createCustomerWallet({
        customerId: newCustomer.id,
        accountName: accountName,
        organizationId: card.organizationId ?? '',
      });

      await this.customerCardService.assignCustomerCard({
        cardPan: params.cardPan,
        userId: user?.id ?? '',
        organizationId: card.organizationId ?? '',
        walletId: wallet.walletId,
      });

      newCustomer.cardId = card.id;

      await newCustomer.save();

      if (params.email) {
        await this.revstackNotification.onboardingNotification({
          name: `${params.firstName} ${params.lastName}`,
          email: params.email,
          bank: 'sterling',
          nubanAccountNumber: wallet.nubanAccountNumber,
          merchant: organization?.name ?? '',
        });
      }

      return {
        id: newCustomer.id,
        accountName: accountName,
        accountNumber: wallet.accountNumber,
        nubanAccountNumber: wallet.nubanAccountNumber,
      };
    }

    // If customer doesn't exist on revstack
    // create on Revstack before adding to customer app

    if (!existingRevstackCustomer) {
      const newRevstackCustomer = await this.revstackCustomerRepo.create({
        name: `${params.firstName} ${params.lastName}`.trim(),
        phone: params.phoneNo,
        ...params,
        organizationId: existingRevstackOrganization.id,
        userId: user?.id,
        type: 'individual',
      });

      newCustomer = await this.customerRepo.create({
        customerId: newRevstackCustomer.id,
        cardId: card.id,
      });

      wallet = await this.customerWalletService.createCustomerWallet({
        customerId: newCustomer.id,
        accountName: accountName,
        organizationId: card.organizationId ?? '',
      });

      await this.customerCardService.assignCustomerCard({
        cardPan: params.cardPan,
        userId: user?.id ?? '',
        organizationId: card.organizationId ?? '',
        walletId: wallet.walletId,
      });

      newCustomer.cardId = card.id;

      await newCustomer.save();

      if (params.email) {
        await this.revstackNotification.onboardingNotification({
          name: `${params.firstName} ${params.lastName}`,
          email: params.email,
          bank: 'sterling',
          nubanAccountNumber: wallet.nubanAccountNumber,
          merchant: organization?.name ?? '',
        });
      }

      return {
        id: newCustomer.id,
        accountName: accountName,
        accountNumber: wallet.accountNumber,
        nubanAccountNumber: wallet.nubanAccountNumber,
      };
    }
  }

  async createPin(userId: string, pin: string) {
    const response = await this.userService.updateUserPin({ userId, pin });

    return response;
  }

  async getCustomer(customerId: string) {
    const customer = await this.customerRepo.findOne({
      where: { id: customerId },
    });

    if (!customer) throw new AppInputException('Customer not found!');

    const revstackCustomer = await this.revstackCustomerRepo.findOne({
      where: { id: customer.customerId },
    });

    if (!revstackCustomer)
      throw new AppInputException('Customer does not exist on Revstack');

    return {
      id: customer.id,
      ...revstackCustomer.dataValues,
    };
  }

  async initiatePinReset(cardId: string) {
    const customer = await this.customerRepo.findOne({
      where: { cardId },
    });
    if (!customer) throw new AppInputException('Customer not found!');
    const revstackCustomer = await this.revstackCustomerRepo.findOne({
      where: { id: customer.customerId },
    });
    if (!revstackCustomer)
      throw new AppInputException('Customer does not exist on Revstack');
    const otp = await this.otpService.revstackCustomerPinEmailOtp({
      emailAddress: revstackCustomer.email,
    });
    return { cardId, ...otp };
  }

  async completePinRest(params: CompleteCustomerPinResetRequestDto) {
    const customer = await this.customerRepo.findOne({
      where: { cardId: params.cardId },
    });
    if (!customer) throw new AppInputException('Customer not found!');
    const revstackCustomer = await this.revstackCustomerRepo.findOne({
      where: { id: customer.customerId },
    });
    if (!revstackCustomer)
      throw new AppInputException('Customer does not exist on Revstack');
    const { verified } = await this.otpService.verifyOtp({
      id: params.otpIdentifier,
      otpCode: params.otpCode,
    });

    if (!verified) throw new AppInputException('Invalid OTP code.');

    const response = await this.userService.updateUserPin({
      userId: revstackCustomer.userId,
      pin: params.pin,
    });

    return response;
  }

  async assignCardToCustomer(params: AssignCardToCustomerAppCustomerDto) {
    const user = await this.userService.findById(params.userId);
    if (!user) {
      throw new AppInputException('User not found');
    }
    const card = await this.cardService.getCardByPan(params.cardPan);
    if (!card)
      throw new AppInputException('Card Pan is not valid or does not exist');

    if (card.scheme?.trim().toUpperCase() !== CardScheme.CUSTOMER.toUpperCase())
      throw new AppInputException('Invalid card scheme for customer');

    if (card.userId !== null)
      throw new AppInputException('Card already assigned to a user');

    if (card.walletId !== null)
      throw new AppInputException('Card already assigned to a wallet');

    const revstackCustomer = await this.revstackCustomerRepo.findOne({
      where: {
        userId: user.id,
      },
    });

    if (!revstackCustomer) throw new AppInputException('User not a revstack user.');

    const customer = await this.customerRepo.findOne({
      where: {
        customerId: revstackCustomer.id,
      },
    });

    if (!customer) throw new AppInputException('Customer record does not exists.');

    if (customer.cardId) throw new AppInputException('A card is already assigned to this customer on revstack. It needs to be removed.');

    const organization = await this.organizationRepository.findByPk(
      revstackCustomer.organizationId,
    );

    const accountName = `Customer - ${organization?.name}/${user.firstName}`;

    const wallet = await this.customerWalletService.createCustomerWallet({
      customerId: customer.id,
      accountName: accountName,
      organizationId: card.organizationId ?? '',
    });

    await this.customerCardService.assignCustomerCard({
      cardPan: params.cardPan,
      userId: user.id,
      organizationId: card.organizationId ?? '',
      walletId: wallet.walletId,
    });

    await this.customerRepo.update({
      cardId: card.id,
    }, {
      where: {
        id: customer.id, 
      },
    });

    await this.revstackNotification.onboardingNotification({
      name: `${user.firstName} ${user.lastName}`,
      email: user.emailAddress,
      bank: 'sterling',
      nubanAccountNumber: wallet.nubanAccountNumber,
      merchant: organization?.name ?? '',
    });

    return {
      id: customer.id,
      accountName: accountName,
      accountNumber: wallet.accountNumber,
      nubanAccountNumber: wallet.nubanAccountNumber,
    };
  }
}
