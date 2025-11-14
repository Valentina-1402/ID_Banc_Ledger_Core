/* eslint-disable @typescript-eslint/no-explicit-any */
import { Inject, Injectable } from "@nestjs/common";
import { AttachPaymentLinkToLittleOrgDto, ChangePaymentLinkOrderStatusDto, ChargePaymentLinkOrderDto, CreatePaymentLinkDto, CreatePaymentLinkGroupDto, CreatePaymentLinkOrderDto, CreatePaymentLinkProductDto, UpdatePaymentLinkDto, UpdatePaymentLinkProductDto } from "./dto";
import { APP_REPOSITORIES, PAYMENT_LINK_BUCKET_NAME, PAYMENT_LINK_STORAGE_PATH } from "src/core/constants";
import { SchoolablePaySchoolRepository } from "src/core/database/repositories/schoolable-pay/schoolable-pay-schools.repo";
import { AppInputException } from "src/core/exceptions";
import { SchoolablePaySessionRepository } from "src/core/database/repositories/schoolable-pay/schoolable-pay-sessions.repo";
import { ProductRepository } from "src/core/database/repositories/product.repo";
import { SchoolablePayTermRepository } from "src/core/database/repositories/schoolable-pay/schoolable-pay-terms.repo";
import { SchoolablePayClassroomsRepository } from "src/core/database/repositories/schoolable-pay/schoolable-pay-classrooms.repo";
import { SchoolablePayPaymentLinksRepository } from "src/core/database/repositories/schoolable-pay/schoolable-pay-payment-links.repo";
import { HttpFullQuery, HttpResourceQuery } from "src/core/utils/paginator/query-dto";
import { PaginatedResponseWithJoins } from "src/core/types/types";
import SchoolablePayPaymentLinksModel, { PAYMENT_LINK_STATUS } from "src/core/database/models/schoolablepay-payment-links.model";
import { extname } from "path";
import { SupabaseFileUploadService } from "src/core/services/supabase-file-upload.service";
import { SchoolablePayPaymentLinkGroupsRepository } from "src/core/database/repositories/schoolable-pay/schoolable-pay-payment-links-groups.repo";
import { SchoolablePayPaymentLinkProductsRepository } from "src/core/database/repositories/schoolable-pay/schoolable-pay-payment-links-products.repo";
import SchoolablePayPaymentLinkGroupsModel from "src/core/database/models/schoolablepay-payment-links-groups.model";
import SchoolablePayPaymentLinkProductsModel from "src/core/database/models/schoolablepay-payment-links-products.model";
import { LittleAppPaymentLinksRepository } from "src/core/database/repositories/little/little-app-payment-links.repo";
import { LittleAppOrganizationRepository } from "src/core/database/repositories/little/little-app-organization.repo";
import { SchoolablePayStudentRepository } from "src/core/database/repositories/schoolable-pay/schoolable-pay-students.repo";
import { CreateSchoolInvoiceItemDto, InvoiceDate, OneTimeInvoiceDueDate } from "../dto/schoolablepay.invoice.dto";
import { APP_LABELS } from "src/core/types/apps";
import { CreateInvoiceDto } from "src/domain/invoice/dto/invoice.dto";
import { AppsService } from "src/apps/apps.service";
import { CustomerTypes, InvoiceService, InvoiceStatus } from "src/domain/invoice/invoice.service";
import { SchoolablePayFamilyService } from "../family/schoolablepay-family.service";
import { SchoolablePayPaymentLinkOrdersRepository } from "src/core/database/repositories/schoolable-pay/schoolable-pay-payment-links-orders.repo";
import SchoolablePayPaymentLinkOrdersModel, { PAYMENT_LINK_ORDER_STATUS } from "src/core/database/models/schoolablepay-payment-links-orders.model";
import { SchoolablePayPaymentLinkOrderTransactionsRepository } from "src/core/database/repositories/schoolable-pay/schoolable-pay-payment-links-order-transactions.repo";
import { SchoolablePayStudentFamilyRepository } from "src/core/database/repositories/schoolable-pay/schoolable-pay-student-family.repo";
import { WalletService } from "src/domain/wallet/wallet.service";
import SchoolablePayPaymentLinkOrdersTransactionsModel from "src/core/database/models/schoolablepay-payment-links-order-transactions.model";
import { UserRepository } from "src/core/database/repositories/user.repo";

@Injectable()
export class SchoolablePayPaymentLinkService {
    constructor(
        @Inject(APP_REPOSITORIES.SCHOOLABLEPAY_SCHOOLS)
        private readonly schoolRepository: SchoolablePaySchoolRepository,
        @Inject(APP_REPOSITORIES.SCHOOLABLEPAY_SESSIONS)
        private readonly sessionRepo: SchoolablePaySessionRepository,
        @Inject(APP_REPOSITORIES.PRODUCTS)
        protected readonly productRepository: ProductRepository,
        @Inject(APP_REPOSITORIES.SCHOOLABLEPAY_TERMS)
        private readonly schoolTermRepo: SchoolablePayTermRepository,
        @Inject(APP_REPOSITORIES.SCHOOLABLEPAY_CLASSROOMS)
        private readonly classroomRepo: SchoolablePayClassroomsRepository,
        @Inject(APP_REPOSITORIES.SCHOOLABLEPAY_PAYMENT_LINKS)
        private readonly paymentLinkRepo: SchoolablePayPaymentLinksRepository,
        protected readonly supabaseFileUploadService: SupabaseFileUploadService,
        @Inject(APP_REPOSITORIES.SCHOOLABLEPAY_PAYMENT_LINK_GROUP)
        private readonly paymentLinkGroupRepo: SchoolablePayPaymentLinkGroupsRepository,
        @Inject(APP_REPOSITORIES.SCHOOLABLEPAY_PAYMENT_LINK_PRODUCTS)
        private readonly paymentLinkProductRepo: SchoolablePayPaymentLinkProductsRepository,
        @Inject(APP_REPOSITORIES.LITTLE_APP_PAYMENT_LINKS)
        private readonly littlePaymentLinkRepo: LittleAppPaymentLinksRepository,
        @Inject(APP_REPOSITORIES.LITTLE_APP_ORGANIZATION)
        private readonly littleOrganizationRepo: LittleAppOrganizationRepository,
        @Inject(APP_REPOSITORIES.SCHOOLABLEPAY_STUDENTS)
        private readonly studentsRepo: SchoolablePayStudentRepository,
        private readonly appsService: AppsService,
        private readonly invoiceService: InvoiceService,
        private readonly schoolableFamilyService: SchoolablePayFamilyService,
        @Inject(APP_REPOSITORIES.SCHOOLABLEPAY_PAYMENT_LINK_ORDERS)
        private readonly paymentLinkOrderRepo: SchoolablePayPaymentLinkOrdersRepository,
        @Inject(APP_REPOSITORIES.SCHOOLABLEPAY_PAYMENT_LINK_ORDER_TRANSACTIONS)
        private readonly paymentLinkOrderTransactionRepo: SchoolablePayPaymentLinkOrderTransactionsRepository,
        @Inject(APP_REPOSITORIES.SCHOOLABLEPAY_STUDENT_FAMILY)
        private readonly studentFamilyRepo: SchoolablePayStudentFamilyRepository,
        private readonly walletService: WalletService,
        @Inject(APP_REPOSITORIES.USER)
        private readonly userRepository: UserRepository,
    ) { }

    async createPaymentLink(params: CreatePaymentLinkDto, schoolId: string, files?: Array<Express.Multer.File>) {
        const school = await this.schoolRepository.findByPk(schoolId);
        if (!school) throw new AppInputException("School not found");
        if (params.classroomId) {
            const classroom = await this.classroomRepo.findByPk(params.classroomId);
            if (!classroom) {
                throw new AppInputException("Classroom not found");
            }
            if (classroom.schoolId !== schoolId) {
                throw new AppInputException("Classroom does not belong to the school");
            }
        }
        const term = await this.schoolTermRepo.findOne({
            where: {
                schoolId,
                id: params.termId,
            },
        });
        if (!term) throw new AppInputException("Term not found");
        const session = await this.sessionRepo.findOne({
            where: {
                schoolId,
                id: params.sessionId,
            },
        });
        if (!session) throw new AppInputException("Session not found");
        const images: any[] = [];
        if (files) {
            for (const file of files) {
                const fileExtension = extname(file.originalname);
                const response = await this.supabaseFileUploadService.uploadFile({
                    bucketName: PAYMENT_LINK_BUCKET_NAME,
                    contentType: file.mimetype,
                    fileExtension,
                    filePath: file.path,
                    storagePath: PAYMENT_LINK_STORAGE_PATH,
                });
                images.push(response.url);
            }
        }
        const payload = {
            name: params.name,
            description: params.description,
            sessionId: params.sessionId,
            termId: params.termId,
            classroomId: params.classroomId ?? null,
            schoolId,
            images,
        };
        const paymentLink = await this.paymentLinkRepo.create(payload);
        return paymentLink;
    }

    async getPaymentLink(paymentLinkId: string) {  
        const paymentLink = await this.paymentLinkRepo.findByPk(paymentLinkId);
        if (!paymentLink) throw new AppInputException("Payment link not found");
        const additionalInfo = {sessionName: '', classroomName: '', termName: ''};
        if (paymentLink.sessionId) {
            const session = await this.sessionRepo.findByPk(paymentLink.sessionId);
            if (session) {
                additionalInfo.sessionName = session.sessionName;
            }
        }
        if (paymentLink.classroomId) {
            const classroom = await this.classroomRepo.findByPk(paymentLink.classroomId);
            if (classroom) {
                additionalInfo.classroomName = classroom.classroomName;
            }
        }
        if (paymentLink.termId) {
            const term = await this.schoolTermRepo.findByPk(paymentLink.termId);
            if (term) {
                additionalInfo.termName = term.termName;
            }
        }
        return {
            ...paymentLink.dataValues,
            ...additionalInfo,
        };
    }

    async updatePaymentLink(paymentLinkId: string, params: UpdatePaymentLinkDto, schoolId: string) {
        const paymentLink = await this.paymentLinkRepo.findByPk(paymentLinkId);
        if (!paymentLink) throw new AppInputException("Payment link not found");
        if (paymentLink.schoolId !== schoolId) {
            throw new AppInputException("Payment link does not belong to the school");
        }
        if (params.status) {
            const validStatus: string[] = Object.values(PAYMENT_LINK_STATUS);
            if (!validStatus.includes(params.status)) {
                throw new AppInputException("Invalid payment link status");
            }
        }
        paymentLink.name = params.name ?? paymentLink.name;
        paymentLink.description = params.description ?? paymentLink.description;
        paymentLink.classroomId = params.classroomId ?? paymentLink.classroomId;
        paymentLink.sessionId = params.sessionId ?? paymentLink.sessionId;
        paymentLink.termId = params.termId ?? paymentLink.termId;
        paymentLink.status = params.status ?? paymentLink.status;
        await paymentLink.save();
        return await this.getPaymentLink(paymentLink.id);
    }

    async deletePaymentLink(paymentLinkId: string, schoolId: string) {
        const paymentLink = await this.getPaymentLink(paymentLinkId);
        if (paymentLink.schoolId !== schoolId) {
            throw new AppInputException("Payment link does not belong to the school");
        }
        await this.paymentLinkRepo.destroy({
            where: {
                id: paymentLink.id,
            },
        });
        return paymentLink;
    }

    async getSchoolPaymentLinks(params: {
        queryInput: HttpFullQuery;
        sessionId?: string;
        classroomId?: string;
        termId?: string;
      },
      schoolId: string,): Promise<PaginatedResponseWithJoins<SchoolablePayPaymentLinksModel>> {
        const condition: any = {};
        if (params.sessionId) condition.sessionId = params.sessionId;
        if (params.termId) condition.termId = params.termId;
        if (params.classroomId) condition.classroomId = params.classroomId;
        const mergedInput = HttpResourceQuery.mergeQueryFilter(params.queryInput, {
            $and: [
                {
                    schoolId,
                    ...condition,
                    deletedAt: null,
                },
            ],
        });

        params.queryInput = mergedInput;

        if (params.queryInput.filterWithJoin) {
            const filter: Record<string, any> = {
              filter: params.queryInput.filterWithJoin.filter,
              pageNumber: params.queryInput.pageNumber,
              pageSize: params.queryInput.pageSize,
              order: params.queryInput.order,
            };
            return await this.paymentLinkRepo
              .query(filter)
              .join(params.queryInput.filterWithJoin)
              .execute();
        } else {
            const filter: Record<string, any> = {
                filter: params.queryInput.filter,
                pageNumber: params.queryInput.pageNumber,
                pageSize: params.queryInput.pageSize,
                order: params.queryInput.order,
            };
            return await this.paymentLinkRepo.query(filter).execute();
        }
    }

    async createProductGroup(params: CreatePaymentLinkGroupDto, schoolId: string) {    
        const school = await this.schoolRepository.findByPk(schoolId);
        if (!school) throw new AppInputException("School not found");

        const group = await this.paymentLinkGroupRepo.findOne({
            where: {
                schoolId,
                paymentLinkId: params.paymentLinkId,
                name: params.name,
            },
        });
        if (group) throw new AppInputException("Payment link group already exists");
        return await this.paymentLinkGroupRepo.create({
            name: params.name,
            paymentLinkId: params.paymentLinkId,
            description: params.description ?? null,
            schoolId,
        });
    }

    async addProductToPaymentLink(params: CreatePaymentLinkProductDto, schoolId: string) {
        const school = await this.schoolRepository.findByPk(schoolId);
        if (!school) throw new AppInputException("School not found");
        if (params.paymentLinkGroupId) {
            const group = await this.paymentLinkGroupRepo.findOne({
                where: {
                    schoolId,
                    id: params.paymentLinkGroupId,
                },
            });
            if (!group) throw new AppInputException("Payment link group not found");
        }
        const product = await this.productRepository.findByPk(params.productId);
        if (!product) throw new AppInputException("Product not found");
        const paymentLink = await this.paymentLinkRepo.findOne({
            where: {
                schoolId,
                id: params.paymentLinkId,
            },
        });
        if (!paymentLink) throw new AppInputException("Payment link not found");
        const paymentLinkProduct = await this.paymentLinkProductRepo.findOne({
            where: {
                paymentLinkId: paymentLink.id,
                productId: product.id,
                schoolId,
            },
        });
        if (paymentLinkProduct) throw new AppInputException("Product already added to payment link");
        return await this.paymentLinkProductRepo.create({
            paymentLinkId: paymentLink.id,
            productId: product.id,
            paymentLinkGroupId: params.paymentLinkGroupId ?? null,
            schoolId,
            isMandatory: params.isMandatory ?? false,
        });
    }

    async removeProductFromPaymentLink(paymentLinkProductId: string, schoolId: string) {
        const paymentLinkProduct = await this.paymentLinkProductRepo.findOne({
            where: {
                id: paymentLinkProductId,
                schoolId,
            },
        });
        if (!paymentLinkProduct) throw new AppInputException("Payment link product not found");
        await this.paymentLinkProductRepo.destroy({
            where: {
                id: paymentLinkProduct.id,
            },
        });
        return paymentLinkProduct;
    }

    async updatePaymentLinkProduct(paymentLinkProductId: string, params: UpdatePaymentLinkProductDto, schoolId: string) {
        const paymentLinkProduct = await this.paymentLinkProductRepo.findOne({
            where: {
                id: paymentLinkProductId,
                schoolId,
            },
        });
        if (!paymentLinkProduct) throw new AppInputException("Payment link product not found");
        paymentLinkProduct.isMandatory = params.isMandatory ?? paymentLinkProduct.isMandatory;
        paymentLinkProduct.productId = params.productId ?? paymentLinkProduct.productId;
        paymentLinkProduct.paymentLinkId = params.paymentLinkId ?? paymentLinkProduct.paymentLinkId;
        paymentLinkProduct.paymentLinkId = params.paymentLinkId ?? paymentLinkProduct.paymentLinkId;
        await paymentLinkProduct.save();
        return paymentLinkProduct;
    }

    async getProductGroups(params: {
        queryInput: HttpFullQuery;
        paymentLinkId?: string;
      },
      schoolId: string,): Promise<PaginatedResponseWithJoins<SchoolablePayPaymentLinkGroupsModel>> {
        const condition: any = { };
        if (params.paymentLinkId) condition.paymentLinkId = params.paymentLinkId;
        const mergedInput = HttpResourceQuery.mergeQueryFilter(params.queryInput, {
            $and: [
                {
                    schoolId,
                    ...condition,
                    deletedAt: null,
                },
            ],
        });

        params.queryInput = mergedInput;

        if (params.queryInput.filterWithJoin) {
            const filter: Record<string, any> = {
                filter: params.queryInput.filterWithJoin.filter,
                pageNumber: params.queryInput.pageNumber,
                pageSize: params.queryInput.pageSize,
                order: params.queryInput.order,
            };
            return await this.paymentLinkGroupRepo
                .query(filter)
                .join(params.queryInput.filterWithJoin)
                .execute();
        } else {
            const filter: Record<string, any> = {
                filter: params.queryInput.filter,
                pageNumber: params.queryInput.pageNumber,
                pageSize: params.queryInput.pageSize,
                order: params.queryInput.order,
            };
            return await this.paymentLinkGroupRepo.query(filter).execute();
        }
    }

    async getPaymentLinkProducts(params: {
        queryInput: HttpFullQuery;
        paymentLinkId: string;
        isMandatory?: string;
      },
      schoolId: string,): Promise<PaginatedResponseWithJoins<SchoolablePayPaymentLinkProductsModel>> {
        const condition: any = { paymentLinkId: params.paymentLinkId };
        if (params.isMandatory) {
            if (params.isMandatory.toLowerCase() === "yes") {
                condition.isMandatory = true;
            } else if (params.isMandatory.toLowerCase() === "no") {
                condition.isMandatory = false;
            }
        }
        const mergedInput = HttpResourceQuery.mergeQueryFilter(params.queryInput, {
            $and: [
                {
                    schoolId,
                    ...condition,
                    deletedAt: null,
                },
            ],
        });

        params.queryInput = mergedInput;

        if (params.queryInput.filterWithJoin) {
            const filter: Record<string, any> = {
                filter: params.queryInput.filterWithJoin.filter,
                pageNumber: params.queryInput.pageNumber,
                pageSize: params.queryInput.pageSize,
                order: params.queryInput.order,
            };
            return await this.paymentLinkProductRepo
                .query(filter)
                .join(params.queryInput.filterWithJoin)
                .execute();
        } else {
            const filter: Record<string, any> = {
                filter: params.queryInput.filter,
                pageNumber: params.queryInput.pageNumber,
                pageSize: params.queryInput.pageSize,
                order: params.queryInput.order,
            };
            return await this.paymentLinkProductRepo.query(filter).execute();
        }
    }

    async attachPaymentLinkToLittleOrganizations(params: AttachPaymentLinkToLittleOrgDto, schoolId: string) {
        const paymentLink = await this.paymentLinkRepo.findOne({
            where: {
                id: params.paymentLinkId,
                schoolId,
            },
        });
        if (!paymentLink) throw new AppInputException("Payment link not found");
        const littleOrganization = await this.littleOrganizationRepo.findByPk(params.littleOrgId);
        if (!littleOrganization) throw new AppInputException("Little organization not found");
        const paymentLinkExists = await this.littlePaymentLinkRepo.findOne({
            where: {
                paymentLinkId: paymentLink.id,
                littleOrganizationId: littleOrganization.id,
            },
        });
        if (paymentLinkExists) throw new AppInputException("Payment link already attached to Little organization");
        const paymentLinkPayload = {
            paymentLinkId: paymentLink.id,
            littleOrganizationId: littleOrganization.id,
            organizationId: littleOrganization.organizationId,
        };
        return await this.littlePaymentLinkRepo.create(paymentLinkPayload);
    }

    async createPaymentLinkOrder(params: CreatePaymentLinkOrderDto, schoolId: string): Promise<SchoolablePayPaymentLinkOrdersModel> {
        const school = await this.schoolRepository.findByPk(schoolId);
        if (!school) throw new AppInputException("School not found");
        const paymentLink = await this.paymentLinkRepo.findOne({
            where: {
                id: params.paymentLinkId,
                schoolId,
            },
        });
        if (!paymentLink) throw new AppInputException("Payment link not found");
        // validate student in params
        const student = await this.studentsRepo.findOne({
            where: {
                id: params.studentId,
                schoolId,
            },
        });
        if (!student) throw new AppInputException("Student not found");
        // get mandatory products
        const mandatoryProducts = await this.paymentLinkProductRepo.findAll({
            where: {
                paymentLinkId: paymentLink.id,
                isMandatory: true,
            },
        });
        const hasProducts = params.products && params.products.length > 0;
        if (mandatoryProducts.length === 0 && !hasProducts) throw new AppInputException("Payment link does not have any mandatory products");
        const products = [];
        if (mandatoryProducts.length > 0) {
            for (const mandatoryProduct of mandatoryProducts) {
                const product = await this.productRepository.findByPk(mandatoryProduct.productId);
                if (!product) throw new AppInputException("Product not found");
                products.push(product);
            }
        }
        if (params.products && params.products.length > 0) {
            for (const productId of params.products) {
                const isPaymentLinkProduct = await this.paymentLinkProductRepo.findOne({
                    where: {
                        paymentLinkId: paymentLink.id,
                        productId,
                    },
                }); 
                if (!isPaymentLinkProduct) throw new AppInputException("Product not found in payment link products");
                const product = await this.productRepository.findByPk(productId);
                if (!product) throw new AppInputException("Product not found");
                if (isPaymentLinkProduct.isMandatory === false) products.push(product);
            }
        }
        if (products.length == 0) throw new AppInputException('No products. Please attach products');
        const items = [];
        let amountPaying = 0;
        for (const product of products) {
            const item: CreateSchoolInvoiceItemDto | any = {};
            item.itemRate = Number(product.price);
            item.quantity = 1;
            item.productId = product.id;
            item.itemDetails = product.name;
            items.push(item);
            amountPaying += Number(product.price);
        }

        const app = await this.appsService.getAppByLabel(
            APP_LABELS.SCHOOLABLEPAY_APP,
        );

        const payload: CreateInvoiceDto = {
            invoiceDate: InvoiceDate(),
            dueDate: OneTimeInvoiceDueDate(),
            organizationId: school.orgId,
            appId: app.id,
            invoiceSubject: 'Payment Link Order',
            term: 'Please pay within 30 days',
            items,
            issueTo: {
                type: CustomerTypes.USER,
                id: student.userId,
            }
        };

        const invoice = await this.invoiceService.createInvoice(
            payload,
            student.userId,
        );

        const {family} = await this.schoolableFamilyService.getStudentFamily(student.id);

        const order = {
            paymentLinkId: paymentLink.id,
            status: "pending",
            amount: amountPaying,
            studentId: student.id,
            schoolId,
            classroomId: paymentLink.classroomId ?? null,
            sessionId: paymentLink.sessionId,
            termId: paymentLink.termId,
            invoiceId: invoice.id,
            family,
        };

        return await this.paymentLinkOrderRepo.create(order);
    }

    async getPaymentLinkOrders(params: {
        queryInput: HttpFullQuery;
        paymentLinkId: string;
        sessionId?: string;
        classroomId?: string;
        termId?: string;
        status?: string;
      },
      schoolId: string,): Promise<PaginatedResponseWithJoins<SchoolablePayPaymentLinkOrdersModel>> {
        const condition: any = { }; 
        if (params.sessionId) condition.sessionId = params.sessionId;
        if (params.termId) condition.termId = params.termId;
        if (params.classroomId) condition.classroomId = params.classroomId;
        if (params.status) condition.status = params.status;
        const mergedInput = HttpResourceQuery.mergeQueryFilter(params.queryInput, {
            $and: [
                {
                    schoolId,
                    paymentLinkId: params.paymentLinkId,
                    ...condition,
                    deletedAt: null,
                },
            ],
        });

        params.queryInput = mergedInput;

        if (params.queryInput.filterWithJoin) {
            const filter: Record<string, any> = {
                filter: params.queryInput.filterWithJoin.filter,
                pageNumber: params.queryInput.pageNumber,
                pageSize: params.queryInput.pageSize,
                order: params.queryInput.order,
            };
            return await this.paymentLinkOrderRepo
                .query(filter)
                .join(params.queryInput.filterWithJoin)
                .execute();
        } else {
            const filter: Record<string, any> = {
                filter: params.queryInput.filter,
                pageNumber: params.queryInput.pageNumber,
                pageSize: params.queryInput.pageSize,
                order: params.queryInput.order,
            };
            return await this.paymentLinkOrderRepo.query(filter).execute(); 
        }
    }

    async getPaymentLinkOrderById(params: {orderId: string; schoolId: string}): Promise<SchoolablePayPaymentLinkOrdersModel> {
        const order = await this.paymentLinkOrderRepo.findOne({
            where: {
                id: params.orderId,
                schoolId: params.schoolId,
            },
        });
        if (!order) throw new AppInputException("Payment link order not found");
        return order;
    }

    async getPaymentLinkOrder(orderId: string, schoolId: string) {
        const order = await this.getPaymentLinkOrderById({
            orderId,
            schoolId,
        });

        const additionalInfo = {sessionName: '', classroomName: '', termName: '', parentName: ''};

        if (order.sessionId) {
            const session = await this.sessionRepo.findByPk(order.sessionId);
            if (session) {
                additionalInfo.sessionName = session.sessionName;
            }
        }
        if (order.classroomId) {
            const classroom = await this.classroomRepo.findByPk(order.classroomId);
            if (classroom) {
                additionalInfo.classroomName = classroom.classroomName;
            }
        }
        if (order.termId) {
            const term = await this.schoolTermRepo.findByPk(order.termId);
            if (term) {
                additionalInfo.termName = term.termName;
            }
        }

        const invoice = await this.invoiceService.findInvoiceById(order.invoiceId);
        const invoiceData = await this.invoiceService.getPrettyInvoiceData(invoice);

        const studentFamily = await this.studentFamilyRepo.findOne({
            where: {
                studentId: order.studentId,
            },
        });
        if (studentFamily) {
            const parent = await this.userRepository.findOne({
                where: {
                    id: studentFamily.parentId,
                },
            });
            if (parent) {
                additionalInfo.parentName = `${parent.firstName} ${parent.lastName}`;
            }
        }
        
        return {
            ...order.dataValues,
            ...additionalInfo,
            invoice: invoiceData,
        };
    }

    async updatePaymentLinkOrderStatus(params: ChangePaymentLinkOrderStatusDto, schoolId: string) {
        const order = await this.getPaymentLinkOrderById({
            orderId: params.orderId,
            schoolId,
        });
        if (order.status === params.status) throw new AppInputException("Payment link order status already updated");
        order.status = params.status;
        const invoice = await this.invoiceService.findInvoiceById(order.invoiceId);
        const markInvoiceAsPaid = async () => {
            invoice.status = InvoiceStatus.PAID;
            const invoiceData = await this.invoiceService.getPrettyInvoiceData(invoice);
            order.amount = invoiceData.total;
            const studentFamily = await this.studentFamilyRepo.findOne({
                where: {
                  studentId: order.studentId,
                },
            });
            const payload = {
                schoolId,
                paymentLinkId: order.paymentLinkId,
                orderId: order.id,
                studentId: order.studentId,
                amountPaid: invoiceData.total,
                invoiceId: invoice.id,
                familyId: studentFamily?.familyId ?? null,
                isManual: true,
                memo: 'MANUAL PAYMENT',
            };
            await this.paymentLinkOrderTransactionRepo.create(payload);
        };
        if (params.status === PAYMENT_LINK_ORDER_STATUS.PAID) {
            await markInvoiceAsPaid();
        } else if (params.status === PAYMENT_LINK_ORDER_STATUS.CANCELLED) {
            invoice.status = InvoiceStatus.CANCELLED;
        } else if (params.status === PAYMENT_LINK_ORDER_STATUS.DELIVERED) {
            if (invoice.status !== InvoiceStatus.PAID) await markInvoiceAsPaid();
        }
        await invoice.save();
        await order.save();
        return order;
    }

    async chargePaymentLinkOrder(params: ChargePaymentLinkOrderDto, schoolId: string) {
        const order = await this.getPaymentLinkOrderById({
            orderId: params.orderId,
            schoolId,
        });
        if (order.status === "paid") throw new AppInputException("Payment link order already paid");
        const wallet = await this.walletService.getUserAccountByWalletId(params.walletId);
        if (!wallet) throw new AppInputException("Wallet not found");
        const invoice = await this.invoiceService.findInvoiceById(order.invoiceId);
        const invoiceData = await this.invoiceService.getPrettyInvoiceData(invoice);
        if (Number(invoiceData.total) > Number(wallet.balance)) throw new AppInputException("Insufficient balance in wallet");
        order.amount = invoiceData.total;
        const studentFamily = await this.studentFamilyRepo.findOne({
            where: {
                studentId: order.studentId,
            },
        });
        const school = await this.schoolRepository.findByPk(schoolId);
        if (!school) throw new AppInputException("School not found");
        const student = await this.studentsRepo.findOne({
            where: {
                id: order.studentId,
                schoolId,
            },
        });
        const transaction: any = {
            schoolId,
            paymentLinkId: order.paymentLinkId,
            orderId: order.id,
            studentId: order.studentId,
            amountPaid: invoiceData.total,
            walletId: params.walletId,
            invoiceId: invoice.id,
            familyId: studentFamily?.familyId ?? null,
            isManual: false,
            memo: 'AUTO PAYMENT',
        };

        const schoolWallet = await this.walletService.getUserAccountByWalletId(school.walletId);

        const transfer = await this.walletService.walletToWalletTransfer({
            toAccountNumber: schoolWallet.accountNumber,
            fromAccountNumber: wallet.accountNumber,
            amount: Number(invoiceData.total),
            memo: 'Schoolable - Payment Link Order - Payment',
            ownerId: student?.userId,
            organizationId: school?.orgId,
        });

        if (transfer.successful) {
            invoice.status = InvoiceStatus.PAID;
            order.status = "paid";
            transaction.transactionId = transfer.txId;
            await this.paymentLinkOrderTransactionRepo.create(transaction);
            await invoice.save();
            await order.save();
        }
        return order;
    }

    async getPaymentLinkOrderTransactions(params: {
        queryInput: HttpFullQuery;
        orderId?: string;
        paymentLinkId: string;
      },
      schoolId: string,): Promise<PaginatedResponseWithJoins<SchoolablePayPaymentLinkOrdersTransactionsModel>> {
        const condition: any = { paymentLinkId: params.paymentLinkId };
        if (params.orderId) condition.orderId = params.orderId;
        const mergedInput = HttpResourceQuery.mergeQueryFilter(params.queryInput, {
            $and: [
                {
                    schoolId,
                    ...condition,
                    deletedAt: null,
                },
            ],
        });

        params.queryInput = mergedInput;

        if (params.queryInput.filterWithJoin) {
            const filter: Record<string, any> = {
              filter: params.queryInput.filterWithJoin.filter,
              pageNumber: params.queryInput.pageNumber,
              pageSize: params.queryInput.pageSize,
              order: params.queryInput.order,
            };
            return await this.paymentLinkOrderTransactionRepo
              .query(filter)
              .join(params.queryInput.filterWithJoin)
              .execute();
        } else {
            const filter: Record<string, any> = {
                filter: params.queryInput.filter,
                pageNumber: params.queryInput.pageNumber,
                pageSize: params.queryInput.pageSize,
                order: params.queryInput.order,
            };
            return await this.paymentLinkOrderTransactionRepo.query(filter).execute();
        }
    }
}