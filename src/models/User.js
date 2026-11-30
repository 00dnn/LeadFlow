/**
 * Represents a LeadFlow team member (Appointment Setter or Sales Closer).
 */
export class User {
  constructor({ id, name, role, email, avatar = "" }) {
    this.id = id;
    this.name = name;
    this.role = role;
    this.email = email;
    this.avatar = avatar;
  }

  isSetter() {
    return this.role === "setter";
  }

  isCloser() {
    return this.role === "closer";
  }
}
