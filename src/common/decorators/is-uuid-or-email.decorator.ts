import {
  registerDecorator,
  isUUID,
  isEmail,
  buildMessage
} from 'class-validator';

export function IsUuidOrEmail() {
  return function(object: unknown, propertyName: string) {
    registerDecorator({
      name: 'isUuidOrEmail',
      target: object.constructor,
      propertyName: propertyName,
      validator: {
        validate(value: string) {
          return isUUID(value) || isEmail(value);
        },
        defaultMessage: buildMessage(() => `$property must be a UUID or email`),
      },
    });
  };
}
