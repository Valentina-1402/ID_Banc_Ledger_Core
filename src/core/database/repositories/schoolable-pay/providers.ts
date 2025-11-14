import { APP_REPOSITORIES } from 'src/core/constants';
import { SchoolablePaySchoolRepository } from './schoolable-pay-schools.repo';
import { SchoolablePaySessionRepository } from './schoolable-pay-sessions.repo';
import { SchoolablePayClassroomsRepository } from './schoolable-pay-classrooms.repo';
import { SchoolablePayStudentRepository } from './schoolable-pay-students.repo';
import { SchoolablePayCourseRepository } from './schoolable-pay-courses.repo';
import { SchoolablePayEnrolledCourseRepository } from './schoolable-pay-enrolled-courses.repo';
import { SchoolablePayProductsRepository } from './schoolable-pay-products.repo';
import { SchoolablePaySemestersRepository } from './schoolable-pay-semesters.repo';
import { SchoolablePayInvoiceRepository } from './schoolable-pay-invoices.repo';
import { SchoolablePayTermRepository } from './schoolable-pay-terms.repo';
import { SchoolablePayStaffRepository } from './schoolable-pay-staffs.repo';
import { SchoolablePayGroupsRepository } from './schoolable-pay-groups.repo';
import { SchoolablePayStudentsGroupsRepository } from './schoolable-pay-students-groups.repo';
import { SchoolablePayFamiliesRepository } from './schoolable-pay-families.repo';
import { SchoolablePayStudentFamilyRepository } from './schoolable-pay-student-family.repo';
import { SchoolablePayWalletRepository } from './schoolable-pay-wallet.repo';
import { SchoolablePayPaymentBeneficiaryRepository } from './schoolable-pay-payment-beneficiary.repo';
import { SchoolablePayWithdrawalRepository } from './schoolablepay-withdrawal.repo';
import { SchoolablePayProductDiscountRepository } from './schoolable-pay-products-discount.repo';
import { SchoolablePayK12InvoiceRepository } from './schoolable-pay-k12-invoices.repo';
import { SchoolablePayInvoiceItemsRepository } from './schoolable-pay-invoice-items.repo';
import { SchoolablePayClassroomStudentsRepository } from './schoolable-pay-classroom-students.repo';
import { SchoolablePayClassroomDiscountRepository } from './schoolable-pay-classroom-discount.repo';
import { SchoolablePayK12InvoicePaymentsRepository } from './schoolable-pay-k12-invoice-payments.repo';
import { SchoolablePayInvoiceEditRequestRepository } from './schoolable-pay-invoice-edit-requests.repo';
import { SchoolablePayInvoiceStaffPermissionRepository } from './schoolable-pay-invoice-staff-permision.repo';
import { SchoolablePaySchoolGroupsRepository } from './schoolable-pay-school-groups.repo';
import { SchoolablePayInvoicePreferenceRepository } from './schoolable-pay-invoice-preference.repo';
import { SchoolablePayPaymentLinksRepository } from './schoolable-pay-payment-links.repo';
import { SchoolablePayPaymentLinkGroupsRepository } from './schoolable-pay-payment-links-groups.repo';
import { SchoolablePayPaymentLinkProductsRepository } from './schoolable-pay-payment-links-products.repo';
import { SchoolablePayPaymentLinkOrdersRepository } from './schoolable-pay-payment-links-orders.repo';
import { SchoolablePayPaymentLinkOrderTransactionsRepository } from './schoolable-pay-payment-links-order-transactions.repo';

export const SchoolablePayProviders = [
  {
    provide: APP_REPOSITORIES.SCHOOLABLEPAY_SCHOOLS,
    useFactory: () => {
      return new SchoolablePaySchoolRepository();
    },
  },

  {
    provide: APP_REPOSITORIES.SCHOOLABLEPAY_SESSIONS,
    useFactory: () => {
      return new SchoolablePaySessionRepository();
    },
  },

  {
    provide: APP_REPOSITORIES.SCHOOLABLEPAY_CLASSROOMS,
    useFactory: () => {
      return new SchoolablePayClassroomsRepository();
    },
  },

  {
    provide: APP_REPOSITORIES.SCHOOLABLEPAY_STUDENTS,
    useFactory: () => {
      return new SchoolablePayStudentRepository();
    },
  },

  {
    provide: APP_REPOSITORIES.SCHOOLABLEPAY_COURSES,
    useFactory: () => {
      return new SchoolablePayCourseRepository();
    },
  },

  {
    provide: APP_REPOSITORIES.SCHOOLABLEPAY_ENROLLED_COURSES,
    useFactory: () => {
      return new SchoolablePayEnrolledCourseRepository();
    },
  },

  {
    provide: APP_REPOSITORIES.SCHOOLABLEPAY_PRODUCTS,
    useFactory: () => {
      return new SchoolablePayProductsRepository();
    },
  },

  {
    provide: APP_REPOSITORIES.SCHOOLABLEPAY_SEMESTERS,
    useFactory: () => {
      return new SchoolablePaySemestersRepository();
    },
  },

  {
    provide: APP_REPOSITORIES.SCHOOLABLEPAY_INVOICES,
    useFactory: () => {
      return new SchoolablePayInvoiceRepository();
    },
  },

  {
    provide: APP_REPOSITORIES.SCHOOLABLEPAY_TERMS,
    useFactory: () => {
      return new SchoolablePayTermRepository();
    },
  },

  {
    provide: APP_REPOSITORIES.SCHOOLABLEPAY_STAFFS,
    useFactory: () => {
      return new SchoolablePayStaffRepository();
    },
  },

  {
    provide: APP_REPOSITORIES.SCHOOLABLEPAY_GROUPS,
    useFactory: () => {
      return new SchoolablePayGroupsRepository();
    },
  },

  {
    provide: APP_REPOSITORIES.SCHOOLABLEPAY_STUDENTS_GROUPS,
    useFactory: () => {
      return new SchoolablePayStudentsGroupsRepository();
    },
  },

  {
    provide: APP_REPOSITORIES.SCHOOLABLEPAY_FAMILIES,
    useFactory: () => {
      return new SchoolablePayFamiliesRepository();
    },
  },

  {
    provide: APP_REPOSITORIES.SCHOOLABLEPAY_STUDENT_FAMILY,
    useFactory: () => {
      return new SchoolablePayStudentFamilyRepository();
    },
  },

  {
    provide: APP_REPOSITORIES.SCHOOLABLEPAY_WALLET,
    useFactory: () => {
      return new SchoolablePayWalletRepository();
    },
  },

  {
    provide: APP_REPOSITORIES.SCHOOLABLEPAY_PAYMENT_BENEFICIARY,
    useFactory: () => {
      return new SchoolablePayPaymentBeneficiaryRepository();
    },
  },

  {
    provide: APP_REPOSITORIES.SCHOOLABLEPAY_WITHDRAWAL,
    useFactory: () => {
      return new SchoolablePayWithdrawalRepository();
    },
  },

  {
    provide: APP_REPOSITORIES.SCHOOLABLEPAY_PRODUCTS_DISCOUNT,
    useFactory: () => {
      return new SchoolablePayProductDiscountRepository();
    },
  },

  {
    provide: APP_REPOSITORIES.SCHOOLABLEPAY_K12_INVOICES,
    useFactory: () => {
      return new SchoolablePayK12InvoiceRepository();
    },
  },

  {
    provide: APP_REPOSITORIES.SCHOOLABLEPAY_K12_INVOICE_PAYMENTS,
    useFactory: () => {
      return new SchoolablePayK12InvoicePaymentsRepository();
    },
  },

  {
    provide: APP_REPOSITORIES.SCHOOLABLEPAY_INVOICE_ITEMS,
    useFactory: () => {
      return new SchoolablePayInvoiceItemsRepository();
    },
  },

  {
    provide: APP_REPOSITORIES.SCHOOLABLEPAY_CLASSROOM_STUDENTS,
    useFactory: () => {
      return new SchoolablePayClassroomStudentsRepository();
    },
  },

  {
    provide: APP_REPOSITORIES.SCHOOLABLEPAY_CLASSROOM_DISCOUNTS,
    useFactory: () => {
      return new SchoolablePayClassroomDiscountRepository();
    },
  },

  {
    provide: APP_REPOSITORIES.SCHOOLABLEPAY_INVOICE_EDIT_REQUEST,
    useFactory: () => {
      return new SchoolablePayInvoiceEditRequestRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.SCHOOLABLEPAY_INVOICE_STAFF_PERMISSION,
    useFactory: () => {
      return new SchoolablePayInvoiceStaffPermissionRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.SCHOOLABLEPAY_SCHOOL_GROUPS,
    useFactory: () => {
      return new SchoolablePaySchoolGroupsRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.SCHOOLABLEPAY_INVOICE_PREFERENCE,
    useFactory: () => {
      return new SchoolablePayInvoicePreferenceRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.SCHOOLABLEPAY_PAYMENT_LINKS,
    useFactory: () => {
      return new SchoolablePayPaymentLinksRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.SCHOOLABLEPAY_PAYMENT_LINK_GROUP,
    useFactory: () => {
      return new SchoolablePayPaymentLinkGroupsRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.SCHOOLABLEPAY_PAYMENT_LINK_PRODUCTS,
    useFactory: () => {
      return new SchoolablePayPaymentLinkProductsRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.SCHOOLABLEPAY_PAYMENT_LINK_ORDERS,
    useFactory: () => {
      return new SchoolablePayPaymentLinkOrdersRepository();
    },
  },
  {
    provide: APP_REPOSITORIES.SCHOOLABLEPAY_PAYMENT_LINK_ORDER_TRANSACTIONS,
    useFactory: () => {
      return new SchoolablePayPaymentLinkOrderTransactionsRepository();
    },
  },
];
