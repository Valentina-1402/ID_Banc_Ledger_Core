import { AbstractClass, Class } from '../types/types';

export class ClassUtil {
  static isDerivedFrom(
    baseClass: Class | AbstractClass,
    targetClass?: Class | AbstractClass,
  ): boolean {
    return targetClass?.prototype instanceof baseClass;
  }
}
