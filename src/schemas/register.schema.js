import { z } from "zod";

export const registerSchema = z
  .object({
    firstName: z
      .string()
      .min(1, { message: "First name is required" })
      .min(2, { message: "First name must be at least 2 characters" })
      .max(50, { message: "First name must be less than 50 characters" })
      .regex(/^[a-zA-Z\s]+$/, {
        message: "First name can only contain letters and spaces",
      }),

    lastName: z
      .string()
      .min(1, { message: "Last name is required" })
      .min(2, { message: "Last name must be at least 2 characters" })
      .max(50, { message: "Last name must be less than 50 characters" })
      .regex(/^[a-zA-Z\s]+$/, {
        message: "Last name can only contain letters and spaces",
      }),

    email: z
      .string()
      .min(1, { message: "Email is required" })
      .email({ message: "Please enter a valid email address" }),

    password: z
      .string()
      .min(1, { message: "Password is required" })
      .min(8, { message: "Password must be at least 8 characters long" })
      .max(100, { message: "Password must be less than 100 characters" })
      .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, {
        message:
          "Password must contain at least one uppercase letter, one lowercase letter, and one number",
      }),

    uid: z
      .string()
      .min(1, { message: "Enrollment number is required" })
      .min(3, { message: "Enrollment number must be at least 3 characters" })
      .max(20, { message: "Enrollment number must be less than 20 characters" })
      .regex(/^[a-zA-Z0-9]+$/, {
        message: "Enrollment number can only contain letters and numbers",
      }),

    degree: z
      .string()
      .min(1, { message: "Degree is required" })
      .refine((value) => ["BTECH", "MTECH"].includes(value), {
        message: "Please select a valid degree",
      }),

    department: z
      .string()
      .min(1, { message: "Department is required" })
      .refine(
        (value) =>
          [
            "CSE",
            "EEE",
            "ME",
            "CE",
            "AIDS",
            "ECE",
            "PHE",
            "BME",
            "CHE",
            "CSM",
            "CSD",
          ].includes(value),
        {
          message: "Please select a valid department",
        }
      ),

    admissionYear: z
      .string()
      .min(1, { message: "Admission year is required" })
      .refine(
        (value) => {
          const year = parseInt(value);
          return !isNaN(year) && year >= 1992 && year <= 2025;
        },
        {
          message: "Admission year must be between 1992 and 2025",
        }
      )
      .transform((value) => parseInt(value)),

    passoutYear: z
      .string()
      .min(1, { message: "Passing year is required" })
      .refine(
        (value) => {
          const year = parseInt(value);
          return !isNaN(year) && year >= 1996 && year <= 2029;
        },
        {
          message: "Passing year must be between 1996 and 2029",
        }
      )
      .transform((value) => parseInt(value)),
  })
  .refine(
    (data) => {
      const admissionYear = data.admissionYear;
      const passoutYear = data.passoutYear;
      return passoutYear > admissionYear;
    },
    {
      message: "Passing year must be after admission year",
      path: ["passoutYear"],
    }
  )
  .refine(
    (data) => {
      const admissionYear = data.admissionYear;
      const passoutYear = data.passoutYear;
      const yearDifference = passoutYear - admissionYear;

      if (data.degree === "BTECH") {
        return yearDifference === 4;
      } else if (data.degree === "MTECH") {
        return yearDifference === 2;
      }
      return true;
    },
    {
      message:
        "Invalid year gap for selected degree. B.Tech requires 4 years, M.Tech requires 2 years",
      path: ["passoutYear"],
    }
  );
