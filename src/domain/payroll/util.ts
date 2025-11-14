import {
  CONSOLIDATED_RELIEF_ALLOWANCE,
  EXEMPTION_TAX,
  TAX_TABLE,
  TAX_TABLE_PERCENTS,
} from './constants';

export class PayrollUtil {
  dotProduct(choiceVector: number[]): number {
    if (choiceVector.length < EXEMPTION_TAX.length) return 0;
    let dotProduct = 0;
    for (let i = 0; i < EXEMPTION_TAX.length; i++) {
      const x = EXEMPTION_TAX[i];
      const y = choiceVector[i];
      if (x && y) {
        dotProduct += x * y;
      }
    }
    return dotProduct;
  }

  hadamardProduct(choiceVector: number[], scale = 1): number[] {
    if (choiceVector.length < EXEMPTION_TAX.length) return [];

    const product: number[] = [];

    for (let i = 0; i < EXEMPTION_TAX.length; i++) {
      const x = EXEMPTION_TAX[i];
      const y = choiceVector[i];

      if (x && y) {
        product.push(x * y * scale);
      } else {
        product.push(0);
      }
    }

    return product;
  }

  consolidatedReliefAllowance(grossIncome: number): number {
    return (
      Math.max(grossIncome * 0.01, CONSOLIDATED_RELIEF_ALLOWANCE) +
      0.2 * grossIncome
    );
  }

  private exemptionDeduction(
    grossIncome: number,
    choiceVector: number[],
  ): number {
    const dotProduct: number = this.dotProduct(choiceVector);

    return grossIncome * dotProduct;
  }

  exemptionDeductionPerMonth(
    grossIncome: number,
    choiceVector: number[],
  ): number[] {
    return this.hadamardProduct(choiceVector, (1 / 12) * grossIncome);
  }

  computeTaxableIncome(grossIncome: number, choiceVector: number[]): number {
    const exemptionsAndCra =
      this.exemptionDeduction(grossIncome, choiceVector) +
      this.consolidatedReliefAllowance(grossIncome);

    if (grossIncome < exemptionsAndCra) return grossIncome;

    return grossIncome - exemptionsAndCra;
  }

  computeAnualTaxPerMonth(grossIncome: number, choiceVector: number[]): number {
    const taxableIncome = this.computeTaxableIncome(grossIncome, choiceVector);

    let workingIncome = taxableIncome;
    let annualTax = 0;

    for (let i = 0; i < TAX_TABLE.length; i++) {
      const taxPercent = TAX_TABLE_PERCENTS[i];
      const tax = TAX_TABLE[i];

      if (tax && taxPercent) {
        if (tax <= workingIncome) {
          annualTax += tax * taxPercent;
          workingIncome -= tax;
        } else {
          annualTax += workingIncome * taxPercent;
          workingIncome = 0;
        }
      }
    }

    if (workingIncome > 0) {
      annualTax += workingIncome * 0.24;
    }

    return annualTax / 12;
  }

  computePayrollParameterValues(netPay: number): number[] {
    const choiceVector: number[] = [1, 1, 1];
    const product: number[] = [];

    for (let i = 0; i < EXEMPTION_TAX.length; i++) {
      const x = EXEMPTION_TAX[i];
      const y = choiceVector[i];

      if (x && y) {
        product.push(x * y * netPay);
      } else {
        product.push(0);
      }
    }

    return product;
  }
}
