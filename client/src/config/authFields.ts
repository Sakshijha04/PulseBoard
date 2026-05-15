// src/config/authFields.ts

export type FieldConfig = {
  name: string;
  label: string;
  type: string;
  placeholder: string;
  validation: Record<string, unknown>;
};

export const loginFields: FieldConfig[] = [
  {
    name: "email",
    label: "Email",
    type: "email",
    placeholder: "you@example.com",
    validation: {
      required: "Email is required",
      pattern: {
        value: /^\S+@\S+\.\S+$/,
        message: "Enter a valid email address",
      },
    },
  },
  {
    name: "password",
    label: "Password",
    type: "password",
    placeholder: "••••••••",
    validation: {
      required: "Password is required",
      minLength: {
        value: 6,
        message: "Password must be at least 6 characters",
      },
    },
  },
];

export const registerFields: FieldConfig[] = [
  {
    name: "username",
    label: "Username",
    type: "text",
    placeholder: "johndoe",
    validation: {
      required: "Username is required",
      minLength: {
        value: 3,
        message: "Username must be at least 3 characters",
      },
      pattern: {
        value: /^[a-zA-Z0-9_]+$/,
        message: "Only letters, numbers and underscores allowed",
      },
    },
  },
  {
    name: "email",
    label: "Email",
    type: "email",
    placeholder: "you@example.com",
    validation: {
      required: "Email is required",
      pattern: {
        value: /^\S+@\S+\.\S+$/,
        message: "Enter a valid email address",
      },
    },
  },
  {
    name: "password",
    label: "Password",
    type: "password",
    placeholder: "••••••••",
    validation: {
      required: "Password is required",
      minLength: {
        value: 6,
        message: "Password must be at least 6 characters",
      },
      pattern: {
        value: /^(?=.*[a-zA-Z])(?=.*\d).+$/,
        message: "Must contain at least one letter and one number",
      },
    },
  },
];