import { FamilyUserTypesRepresentation } from 'src/core/types/models/family.representation';

export class FamilyResponseStruct {
  /**
   * @member familyUserTypesNotFound
   * @return FamilyUserTypesRepresentation
   *
   * This would be called when a family user type does not exists.
   * Instead of throwing an error
   */
  static familyUserTypesNotFound(): FamilyUserTypesRepresentation {
    return {
      id: '',
      type: '',
      group: {
        start: 0,
        end: 0,
      },
    };
  }
}
