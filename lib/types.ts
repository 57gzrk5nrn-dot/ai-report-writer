// User roles
export enum UserRole {
  ADMIN = "ADMIN",
  SUPERVISOR = "SUPERVISOR",
  OFFICER = "OFFICER",
  VIEWER = "VIEWER",
}

// Case status
export enum CaseStatus {
  ACTIVE = "ACTIVE",
  CLOSED = "CLOSED",
  PENDING = "PENDING",
  ARCHIVED = "ARCHIVED",
}

// Document status
export enum DocumentStatus {
  DRAFT = "DRAFT",
  IN_REVIEW = "IN_REVIEW",
  APPROVED = "APPROVED",
  REJECTED = "REJECTED",
  FINALIZED = "FINALIZED",
}

// Contact type
export enum ContactType {
  IN_PERSON = "IN_PERSON",
  PHONE = "PHONE",
  VIDEO = "VIDEO",
  EMAIL = "EMAIL",
  LETTER = "LETTER",
}

// Compliance rating
export enum ComplianceRating {
  COMPLIANT = "COMPLIANT",
  PARTIALLY_COMPLIANT = "PARTIALLY_COMPLIANT",
  NON_COMPLIANT = "NON_COMPLIANT",
  NOT_ASSESSED = "NOT_ASSESSED",
}

// Risk tier
export enum RiskTier {
  LOW = "LOW",
  MEDIUM = "MEDIUM",
  HIGH = "HIGH",
  VERY_HIGH = "VERY_HIGH",
}

// Dictation session status
export enum DictationStatus {
  PENDING = "PENDING",
  PROCESSING = "PROCESSING",
  COMPLETED = "COMPLETED",
  FAILED = "FAILED",
}

// Audit action types
export enum AuditAction {
  CREATE = "CREATE",
  READ = "READ",
  UPDATE = "UPDATE",
  DELETE = "DELETE",
  LOGIN = "LOGIN",
  LOGOUT = "LOGOUT",
  EXPORT = "EXPORT",
  GENERATE = "GENERATE",
}

// Source types for citations
export enum SourceType {
  CONTACT_RECORD = "CONTACT_RECORD",
  CASE_NOTE = "CASE_NOTE",
  CLIENT_RECORD = "CLIENT_RECORD",
  DOCUMENT = "DOCUMENT",
  EXTERNAL = "EXTERNAL",
}
