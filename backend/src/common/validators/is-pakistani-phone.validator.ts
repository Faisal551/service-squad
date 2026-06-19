import {
  registerDecorator,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';
import {
  isValidPakistaniPhone,
  PAKISTANI_PHONE_ERROR,
} from '../phone.util';

@ValidatorConstraint({ name: 'isPakistaniPhone', async: false })
export class IsPakistaniPhoneConstraint implements ValidatorConstraintInterface {
  validate(value: unknown): boolean {
    return typeof value === 'string' && isValidPakistaniPhone(value);
  }

  defaultMessage(): string {
    return PAKISTANI_PHONE_ERROR;
  }
}

export function IsPakistaniPhone(validationOptions?: ValidationOptions) {
  return function registerPakistaniPhoneValidator(
    object: object,
    propertyName: string,
  ) {
    registerDecorator({
      target: object.constructor,
      propertyName,
      options: validationOptions,
      constraints: [],
      validator: IsPakistaniPhoneConstraint,
    });
  };
}
