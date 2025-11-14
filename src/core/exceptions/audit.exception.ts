export class AuditOutcomeNotFound extends Error {
  constructor(outcome: string) {
    super(`Audit outcome '${outcome}' does not exists.`);
  }
}

export class AuditEventNameNotFound extends Error {
  constructor() {
    super(`Audit event name is missing`);
  }
}

export class AuditAuthTypeNotFound extends Error {
  constructor(authType: string) {
    super(`Audit auth type '${authType}' does not exists.`);
  }
}
