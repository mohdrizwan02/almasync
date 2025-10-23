import { Resend } from "resend";

class EmailService {
  constructor() {
    try {
      // Check if API key exists before initializing
      const apiKey = process.env.RESEND_API_KEY;

      if (!apiKey) {
        console.warn(
          "⚠️  RESEND_API_KEY not found or not configured properly. Email service will run in development mode."
        );
        this.resend = null;
        this.isConfigured = false;
      } else {
        try {
          this.resend = new Resend(apiKey);
          this.isConfigured = true;
          console.log("✅ Resend client initialized successfully");
          console.log(
            `🔑 API Key format: ${apiKey.substring(0, 8)}...${apiKey.substring(
              apiKey.length - 4
            )}`
          );
        } catch (resendError) {
          console.error(
            "❌ Failed to initialize Resend client:",
            resendError.message
          );
          this.resend = null;
          this.isConfigured = false;
        }
      }

      this.fromEmail =
        process.env.RESEND_FROM_EMAIL || "Alma-Sync <noreply@almasync.app>";
    } catch (error) {
      console.error("❌ Error initializing EmailService:", error.message);
      this.resend = null;
      this.isConfigured = false;
    }
  }

  /**
   * Generate HTML template for registration welcome email
   */
  generateRegistrationEmailTemplate(
    userFirstName,
    userLastName,
    userEmail,
    userRole
  ) {
    const fullName = `${userFirstName} ${userLastName}`;
    const roleText = userRole === "alumni" ? "Alumni" : "Student";

    return `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Welcome to Alma-Sync - Registration Successful</title>
        <style>
          body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
            background-color: #f8f9fa;
          }
          .container {
            background-color: #ffffff;
            border-radius: 12px;
            padding: 40px;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
          }
          .header {
            text-align: center;
            margin-bottom: 30px;
          }
          .logo {
            color: #D97706;
            font-size: 32px;
            font-weight: bold;
            margin-bottom: 10px;
          }
          .title {
            color: #1f2937;
            font-size: 24px;
            margin-bottom: 20px;
          }
          .welcome-container {
            background: linear-gradient(135deg, #fef3c7 0%, #fed7aa 100%);
            border-left: 4px solid #D97706;
            border-radius: 8px;
            padding: 25px;
            text-align: center;
            margin: 25px 0;
          }
          .welcome-title {
            font-size: 24px;
            font-weight: bold;
            margin-bottom: 10px;
            color: #92400e;
          }
          .welcome-subtitle {
            font-size: 16px;
            color: #92400e;
            opacity: 0.9;
          }
          .message {
            color: #4b5563;
            font-size: 16px;
            margin-bottom: 15px;
          }
          .info-box {
            background-color: #eff6ff;
            border-left: 4px solid #3b82f6;
            padding: 20px;
            margin: 20px 0;
            border-radius: 4px;
          }
          .info-title {
            color: #1e40af;
            font-weight: bold;
            font-size: 16px;
            margin-bottom: 10px;
          }
          .info-text {
            color: #1e40af;
            font-size: 14px;
            margin: 0;
          }
          .warning {
            background-color: #fef3c7;
            border-left: 4px solid #f59e0b;
            padding: 15px;
            margin: 20px 0;
            border-radius: 4px;
          }
          .warning-text {
            color: #92400e;
            font-size: 14px;
            margin: 0;
          }
          .user-details {
            background-color: #f8fafc;
            border-radius: 8px;
            padding: 20px;
            margin: 20px 0;
          }
          .detail-row {
            display: flex;
            justify-content: space-between;
            margin-bottom: 10px;
            padding-bottom: 10px;
            border-bottom: 1px solid #e5e7eb;
          }
          .detail-label {
            font-weight: bold;
            color: #374151;
          }
          .detail-value {
            color: #6b7280;
          }
          .footer {
            margin-top: 30px;
            padding-top: 20px;
            border-top: 1px solid #e5e7eb;
            text-align: center;
            color: #6b7280;
            font-size: 14px;
          }
          .next-steps {
            background-color: #ecfdf5;
            border-left: 4px solid #10b981;
            padding: 20px;
            margin: 20px 0;
            border-radius: 4px;
          }
          .next-steps-title {
            color: #047857;
            font-weight: bold;
            font-size: 16px;
            margin-bottom: 10px;
          }
          .next-steps-text {
            color: #047857;
            font-size: 14px;
            margin: 5px 0;
          }
          @media (max-width: 600px) {
            .container {
              padding: 20px;
            }
            .detail-row {
              flex-direction: column;
              gap: 5px;
            }
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <div class="logo">🎓 Alma-Sync</div>
            <h1 class="title">Welcome to Alma-Sync!</h1>
          </div>

          <div class="welcome-container">
            <div class="welcome-title">Registration Successful! 🎉</div>
            <div class="welcome-subtitle">Thank you for joining our alumni network</div>
          </div>

          <div class="message">
            Hi ${fullName},
          </div>

          <div class="message">
            Congratulations! Your registration for Alma-Sync has been completed successfully. We're excited to have you as part of our growing BVRIT alumni network community.
          </div>

          <div class="user-details">
            <h3 style="margin-top: 0; color: #374151;">Your Registration Details</h3>
            <div class="detail-row">
              <span class="detail-label">Name:</span>
              <span class="detail-value">${fullName}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Email:</span>
              <span class="detail-value">${userEmail}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Account Type:</span>
              <span class="detail-value">${roleText}</span>
            </div>
            <div class="detail-row" style="border-bottom: none;">
              <span class="detail-label">Registration Date:</span>
              <span class="detail-value">${new Date().toLocaleDateString()}</span>
            </div>
          </div>

          <div class="warning">
            <p class="warning-text">
              <strong>⚠️ Account Verification Required:</strong> Your account is currently pending admin verification. You will not be able to log in until an administrator has reviewed and approved your registration.
            </p>
          </div>

          <div class="next-steps">
            <div class="next-steps-title">What happens next?</div>
            <p class="next-steps-text">• An administrator will review your registration details</p>
            <p class="next-steps-text">• You will receive an email confirmation once your account is verified</p>
            <p class="next-steps-text">• After verification, you can log in and complete your profile</p>
            <p class="next-steps-text">• Start connecting with fellow alumni and exploring opportunities</p>
          </div>

          <div class="info-box">
            <div class="info-title">🕒 Verification Timeline</div>
            <p class="info-text">
              Account verification typically takes 24-48 hours during business days. We appreciate your patience as our admins ensure the authenticity and security of our community.
            </p>
          </div>

          <div style="background: #f0fdf4; border-left: 4px solid #22c55e; padding: 20px; margin: 20px 0; border-radius: 8px;">
            <h3 style="margin-top: 0; color: #15803d;">🌟 What You Can Expect</h3>
            <ul style="color: #15803d; margin-bottom: 0;">
              <li>Connect with fellow alumni and current students</li>
              <li>Access exclusive job opportunities and internships</li>
              <li>Participate in mentorship programs</li>
              <li>Stay updated with college news and events</li>
              <li>Expand your professional network</li>
            </ul>
          </div>

          <div class="message">
            If you have any questions or concerns about your registration, please don't hesitate to contact our support team at
            <a href="mailto:support@almasync.com" style="color: #D97706;">support@almasync.com</a>.
            We're here to help you get started with Alma-Sync!
          </div>

          <div class="footer">
            <p><strong>Alma-Sync Alumni Network</strong></p>
            <p>Building bridges between past, present, and future BVRIT community members.</p>

            <div style="margin: 20px 0;">
              <a href="#" style="color: #D97706; text-decoration: none; margin: 0 10px;">LinkedIn</a> |
              <a href="#" style="color: #D97706; text-decoration: none; margin: 0 10px;">Twitter</a> |
              <a href="#" style="color: #D97706; text-decoration: none; margin: 0 10px;">Website</a>
            </div>

            <p style="font-size: 12px; color: #9ca3af; margin-top: 20px;">
              This is an automated email, please do not reply to this message.
              <br>
              © ${new Date().getFullYear()} Alma-Sync. All rights reserved.
            </p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  /**
   * Generate plain text version of registration email
   */
  generateRegistrationTextTemplate(
    userFirstName,
    userLastName,
    userEmail,
    userRole
  ) {
    const fullName = `${userFirstName} ${userLastName}`;
    const roleText = userRole === "alumni" ? "Alumni" : "Student";

    return `
Alma-Sync - Welcome to Our Alumni Network!

Hi ${fullName},

Congratulations! Your registration for Alma-Sync has been completed successfully. We're excited to have you as part of our growing BVRIT alumni network community.

Your Registration Details:
- Name: ${fullName}
- Email: ${userEmail}
- Account Type: ${roleText}
- Registration Date: ${new Date().toLocaleDateString()}

⚠️ IMPORTANT: Account Verification Required
Your account is currently pending admin verification. You will not be able to log in until an administrator has reviewed and approved your registration.

What happens next?
• An administrator will review your registration details
• You will receive an email confirmation once your account is verified
• After verification, you can log in and complete your profile
• Start connecting with fellow alumni and exploring opportunities

Verification Timeline:
Account verification typically takes 24-48 hours during business days. We appreciate your patience as our admins ensure the authenticity and security of our community.

What You Can Expect:
- Connect with fellow alumni and current students
- Access exclusive job opportunities and internships
- Participate in mentorship programs
- Stay updated with college news and events
- Expand your professional network

If you have any questions or concerns about your registration, please don't hesitate to contact our support team at support@almasync.com. We're here to help you get started with Alma-Sync!

---
Alma-Sync Alumni Network
Building bridges between past, present, and future BVRIT community members.

This is an automated email, please do not reply to this message.
© ${new Date().getFullYear()} Alma-Sync. All rights reserved.
    `.trim();
  }

  /**
   * Send registration welcome email with verification notice
   */
  async sendRegistrationEmail(
    recipientEmail,
    userFirstName,
    userLastName,
    userRole
  ) {
    try {
      console.log(`📧 sendRegistrationEmail called for: ${recipientEmail}`);
      console.log(`🔧 Service configured: ${this.isConfigured}`);
      console.log(
        `⚙️ Resend client: ${this.resend ? "Available" : "Not available"}`
      );

      // Check if email service is configured
      if (!this.isConfigured || !this.resend) {
        console.warn(
          "📧 Email service not configured. Registration email would be sent to:",
          recipientEmail
        );
        console.warn("👤 User details:", {
          userFirstName,
          userLastName,
          userRole,
        });

        // For development, just log the email details instead of failing
        if (process.env.NODE_ENV === "development") {
          return {
            success: true,
            messageId: "dev-mode",
            message: "Registration email logged to console (development mode)",
          };
        }

        // In production, throw an error but don't fail the registration
        return {
          success: false,
          message: "Email service is not properly configured",
          error: "RESEND_API_KEY not found",
        };
      }

      const htmlContent = this.generateRegistrationEmailTemplate(
        userFirstName,
        userLastName,
        recipientEmail,
        userRole
      );
      const textContent = this.generateRegistrationTextTemplate(
        userFirstName,
        userLastName,
        recipientEmail,
        userRole
      );

      const emailData = {
        from: this.fromEmail,
        to: recipientEmail,
        subject:
          "Welcome to Alma-Sync - Registration Successful (Verification Pending)",
        html: htmlContent,
        text: textContent,
        tags: [
          {
            name: "category",
            value: "registration",
          },
          {
            name: "user_role",
            value: userRole,
          },
        ],
      };

      const result = await this.resend.emails.send(emailData);

      return {
        success: true,
        messageId: result.data?.id,
        message: "Registration email sent successfully",
        emailData: {
          from: emailData.from,
          to: emailData.to,
          subject: emailData.subject,
        },
      };
    } catch (error) {
      console.error("❌ Error sending registration email:");
      console.error("🔍 Error type:", error.constructor.name);
      console.error("📄 Error message:", error.message);
      console.error("📊 Full error:", error);

      // Return error details but don't throw - let registration continue
      return {
        success: false,
        error: error.message || "Failed to send registration email",
        message: `Registration email sending failed: ${error.message}`,
      };
    }
  }

  /**
   * Generate HTML template for password reset email with secure link
   */
  generatePasswordResetEmailTemplate(
    userFirstName,
    userLastName,
    resetToken,
    expiryTime
  ) {
    const fullName = `${userFirstName} ${userLastName}`;
    const expiryMinutes = Math.ceil((expiryTime - new Date()) / (1000 * 60));
    const resetUrl = `${process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"}/reset-password?token=${resetToken}`;

    return `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Password Reset - Alma-Sync</title>
        <style>
          body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
            background-color: #f8f9fa;
          }
          .container {
            background-color: #ffffff;
            border-radius: 12px;
            padding: 40px;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
          }
          .header {
            text-align: center;
            margin-bottom: 30px;
          }
          .logo {
            color: #D97706;
            font-size: 32px;
            font-weight: bold;
            margin-bottom: 10px;
          }
          .title {
            color: #1f2937;
            font-size: 24px;
            margin-bottom: 20px;
          }
          .reset-container {
            background: linear-gradient(135deg, #fef3c7 0%, #fed7aa 100%);
            border: 2px solid #D97706;
            border-radius: 12px;
            padding: 30px;
            text-align: center;
            margin: 25px 0;
          }
          .reset-title {
            font-size: 18px;
            font-weight: bold;
            margin-bottom: 15px;
            color: #92400e;
          }
          .reset-button {
            display: inline-block;
            background: #D97706;
            color: white;
            text-decoration: none;
            padding: 15px 30px;
            border-radius: 8px;
            font-weight: bold;
            font-size: 16px;
            margin: 15px 0;
            transition: background-color 0.3s;
          }
          .reset-button:hover {
            background: #B45309;
            color: white;
          }
          .reset-expiry {
            font-size: 14px;
            color: #92400e;
            margin-top: 10px;
          }
          .reset-url {
            background: #f9fafb;
            border: 1px solid #d1d5db;
            border-radius: 6px;
            padding: 10px;
            font-family: monospace;
            font-size: 12px;
            color: #6b7280;
            word-break: break-all;
            margin-top: 15px;
          }
          .message {
            color: #4b5563;
            font-size: 16px;
            margin-bottom: 15px;
          }
          .warning {
            background-color: #fef2f2;
            border-left: 4px solid #ef4444;
            padding: 15px;
            margin: 20px 0;
            border-radius: 4px;
          }
          .warning-text {
            color: #dc2626;
            font-size: 14px;
            margin: 0;
          }
          .security-tips {
            background-color: #f0f9ff;
            border-left: 4px solid #0ea5e9;
            padding: 20px;
            margin: 20px 0;
            border-radius: 4px;
          }
          .security-title {
            color: #0369a1;
            font-weight: bold;
            font-size: 16px;
            margin-bottom: 10px;
          }
          .security-text {
            color: #0369a1;
            font-size: 14px;
            margin: 5px 0;
          }
          .footer {
            margin-top: 30px;
            padding-top: 20px;
            border-top: 1px solid #e5e7eb;
            text-align: center;
            color: #6b7280;
            font-size: 14px;
          }
          @media (max-width: 600px) {
            .container {
              padding: 20px;
            }
            .otp-code {
              font-size: 28px;
              letter-spacing: 4px;
            }
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <div class="logo">🔐 Alma-Sync</div>
            <h1 class="title">Password Reset Request</h1>
          </div>

          <div class="message">
            Hi ${fullName},
          </div>

          <div class="message">
            We received a request to reset your password for your Alma-Sync account. Click the secure button below to reset your password safely.
          </div>

          <div class="reset-container">
            <div class="reset-title">Reset Your Password</div>
            <a href="${resetUrl}" class="reset-button">Reset My Password</a>
            <div class="reset-expiry">⏰ This link expires in ${expiryMinutes} minutes</div>
            <div class="reset-url">Or copy and paste this link: ${resetUrl}</div>
          </div>

          <div class="warning">
            <p class="warning-text">
              <strong>⚠️ Security Notice:</strong> If you did not request this password reset, please ignore this email and ensure your account is secure. Your password will not be changed without clicking this secure link.
            </p>
          </div>

          <div class="security-tips">
            <div class="security-title">🛡️ Security Tips</div>
            <p class="security-text">• Never share this reset link with anyone</p>
            <p class="security-text">• This link is unique to your account and will expire automatically</p>
            <p class="security-text">• Alma-Sync will never ask for your password via email</p>
            <p class="security-text">• Always use a strong, unique password for your account</p>
            <p class="security-text">• If you suspect unauthorized access, contact our support team immediately</p>
          </div>

          <div class="message">
            If you're having trouble with the password reset process or need assistance, please contact our support team at
            <a href="mailto:support@almasync.com" style="color: #D97706;">support@almasync.com</a>.
          </div>

          <div class="footer">
            <p><strong>Alma-Sync Security Team</strong></p>
            <p>This password reset link was requested from your account at ${new Date().toLocaleString()}.</p>

            <p style="font-size: 12px; color: #9ca3af; margin-top: 20px;">
              This is an automated security email, please do not reply to this message.
              <br>
              © ${new Date().getFullYear()} Alma-Sync. All rights reserved.
            </p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  /**
   * Generate plain text version of password reset email
   */
  generatePasswordResetTextTemplate(
    userFirstName,
    userLastName,
    resetToken,
    expiryTime
  ) {
    const fullName = `${userFirstName} ${userLastName}`;
    const expiryMinutes = Math.ceil((expiryTime - new Date()) / (1000 * 60));
    const resetUrl = `${process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"}/reset-password?token=${resetToken}`;

    return `
Alma-Sync - Password Reset Request

Hi ${fullName},

We received a request to reset your password for your Alma-Sync account. Click the secure link below to reset your password safely.

Reset Your Password: ${resetUrl}

⏰ This link expires in ${expiryMinutes} minutes

⚠️ SECURITY NOTICE: If you did not request this password reset, please ignore this email and ensure your account is secure. Your password will not be changed without clicking this secure link.

Security Tips:
• Never share this reset link with anyone
• This link is unique to your account and will expire automatically
• Alma-Sync will never ask for your password via email
• Always use a strong, unique password for your account
• If you suspect unauthorized access, contact our support team immediately

If you're having trouble with the password reset process or need assistance, please contact our support team at support@almasync.com.

---
Alma-Sync Security Team
This password reset link was requested from your account at ${new Date().toLocaleString()}.

This is an automated security email, please do not reply to this message.
© ${new Date().getFullYear()} Alma-Sync. All rights reserved.
    `.trim();
  }

  /**
   * Send password reset email with secure link
   */
  async sendPasswordResetEmail(
    recipientEmail,
    userFirstName,
    userLastName,
    resetToken,
    expiryTime
  ) {
    try {
      console.log(`🔐 sendPasswordResetEmail called for: ${recipientEmail}`);
      console.log(`🔧 Service configured: ${this.isConfigured}`);

      // Check if email service is configured
      if (!this.isConfigured || !this.resend) {
        console.warn(
          "📧 Email service not configured. Password reset email would be sent to:",
          recipientEmail
        );
        console.warn("🔑 Reset Token:", resetToken.substring(0, 10) + "...");

        // For development, just log the email details
        if (process.env.NODE_ENV === "development") {
          return {
            success: true,
            messageId: "dev-mode",
            message:
              "Password reset email logged to console (development mode)",
          };
        }

        return {
          success: false,
          message: "Email service is not properly configured",
          error: "RESEND_API_KEY not found",
        };
      }

      const htmlContent = this.generatePasswordResetEmailTemplate(
        userFirstName,
        userLastName,
        resetToken,
        expiryTime
      );
      const textContent = this.generatePasswordResetTextTemplate(
        userFirstName,
        userLastName,
        resetToken,
        expiryTime
      );

      const emailData = {
        from: this.fromEmail,
        to: recipientEmail,
        subject: "Password Reset Request - Alma-Sync Security",
        html: htmlContent,
        text: textContent,
        tags: [
          {
            name: "category",
            value: "password_reset",
          },
          {
            name: "security",
            value: "token_based_reset",
          },
        ],
      };

      const result = await this.resend.emails.send(emailData);

      return {
        success: true,
        messageId: result.data?.id,
        message: "Password reset email sent successfully",
        emailData: {
          from: emailData.from,
          to: emailData.to,
          subject: emailData.subject,
        },
      };
    } catch (error) {
      console.error("❌ Error sending password reset email:");
      console.error("🔍 Error type:", error.constructor.name);
      console.error("📄 Error message:", error.message);
      console.error("📊 Full error:", error);

      return {
        success: false,
        error: error.message || "Failed to send password reset email",
        message: `Password reset email sending failed: ${error.message}`,
      };
    }
  }

  /**
   * Generate HTML template for profile verification email
   */
  generateProfileVerificationEmailTemplate(
    userFirstName,
    userLastName,
    userEmail,
    userRole,
    adminName
  ) {
    const fullName = `${userFirstName} ${userLastName}`;
    const roleText = userRole === "alumni" ? "Alumni" : "Student";
    const dashboardUrl = `${process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"}/dashboard`;

    return `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Profile Verified - Welcome to Alma-Sync</title>
        <style>
          body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
            background-color: #f8f9fa;
          }
          .container {
            background-color: #ffffff;
            border-radius: 12px;
            padding: 40px;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
          }
          .header {
            text-align: center;
            margin-bottom: 30px;
          }
          .logo {
            color: #10b981;
            font-size: 32px;
            font-weight: bold;
            margin-bottom: 10px;
          }
          .title {
            color: #1f2937;
            font-size: 24px;
            margin-bottom: 20px;
          }
          .verification-container {
            background: linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%);
            border: 2px solid #10b981;
            border-radius: 12px;
            padding: 30px;
            text-align: center;
            margin: 25px 0;
          }
          .verification-title {
            font-size: 24px;
            font-weight: bold;
            margin-bottom: 10px;
            color: #047857;
          }
          .verification-subtitle {
            font-size: 16px;
            color: #047857;
            margin-bottom: 20px;
          }
          .access-button {
            display: inline-block;
            background: #10b981;
            color: white;
            text-decoration: none;
            padding: 15px 30px;
            border-radius: 8px;
            font-weight: bold;
            font-size: 16px;
            margin: 15px 0;
            transition: background-color 0.3s;
          }
          .access-button:hover {
            background: #059669;
            color: white;
          }
          .message {
            color: #4b5563;
            font-size: 16px;
            margin-bottom: 15px;
          }
          .user-details {
            background-color: #f8fafc;
            border-radius: 8px;
            padding: 20px;
            margin: 20px 0;
          }
          .detail-row {
            display: flex;
            justify-content: space-between;
            margin-bottom: 10px;
            padding-bottom: 10px;
            border-bottom: 1px solid #e5e7eb;
          }
          .detail-label {
            font-weight: bold;
            color: #374151;
          }
          .detail-value {
            color: #6b7280;
          }
          .success-message {
            background-color: #ecfdf5;
            border-left: 4px solid #10b981;
            padding: 20px;
            margin: 20px 0;
            border-radius: 4px;
          }
          .success-title {
            color: #047857;
            font-weight: bold;
            font-size: 16px;
            margin-bottom: 10px;
          }
          .success-text {
            color: #047857;
            font-size: 14px;
            margin: 5px 0;
          }
          .features-box {
            background: #f0fdf4;
            border-left: 4px solid #22c55e;
            padding: 20px;
            margin: 20px 0;
            border-radius: 8px;
          }
          .features-title {
            color: #15803d;
            font-weight: bold;
            font-size: 16px;
            margin-bottom: 10px;
          }
          .footer {
            margin-top: 30px;
            padding-top: 20px;
            border-top: 1px solid #e5e7eb;
            text-align: center;
            color: #6b7280;
            font-size: 14px;
          }
          @media (max-width: 600px) {
            .container {
              padding: 20px;
            }
            .detail-row {
              flex-direction: column;
              gap: 5px;
            }
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <div class="logo">✅ Alma-Sync</div>
            <h1 class="title">Profile Verified Successfully!</h1>
          </div>

          <div class="verification-container">
            <div class="verification-title">🎉 Welcome to Alma-Sync!</div>
            <div class="verification-subtitle">Your profile has been approved and you can now access your account</div>
            <a href="${dashboardUrl}" class="access-button">Access Your Dashboard</a>
          </div>

          <div class="message">
            Hi ${fullName},
          </div>

          <div class="message">
            Great news! Your Alma-Sync ${roleText.toLowerCase()} profile has been successfully verified by our admin team. You now have full access to the platform and can start exploring all the features available to you.
          </div>

          <div class="user-details">
            <h3 style="margin-top: 0; color: #374151;">Your Verified Profile</h3>
            <div class="detail-row">
              <span class="detail-label">Name:</span>
              <span class="detail-value">${fullName}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Email:</span>
              <span class="detail-value">${userEmail}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Account Type:</span>
              <span class="detail-value">${roleText}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Verified By:</span>
              <span class="detail-value">${adminName || "Admin Team"}</span>
            </div>
            <div class="detail-row" style="border-bottom: none;">
              <span class="detail-label">Verification Date:</span>
              <span class="detail-value">${new Date().toLocaleDateString()}</span>
            </div>
          </div>

          <div class="success-message">
            <div class="success-title">🚀 What you can do now:</div>
            <p class="success-text">• Log in to your account using your registered credentials</p>
            <p class="success-text">• Complete your profile with additional information</p>
            <p class="success-text">• Start connecting with fellow alumni and students</p>
            <p class="success-text">• Explore job opportunities and internships</p>
            <p class="success-text">• Participate in the alumni community</p>
          </div>

          <div class="features-box">
            <h3 style="margin-top: 0; color: #15803d;">🌟 Explore Alma-Sync Features</h3>
            <ul style="color: #15803d; margin-bottom: 0;">
              <li><strong>Networking:</strong> Connect with fellow BVRIT alumni and current students</li>
              <li><strong>Opportunities:</strong> Access exclusive job postings and internship opportunities</li>
              <li><strong>Mentorship:</strong> Join mentorship programs as a mentor or mentee</li>
              <li><strong>Resources:</strong> Access valuable career resources and guides</li>
              <li><strong>Events:</strong> Stay updated with college events and alumni meetups</li>
              <li><strong>Community:</strong> Participate in discussions and share experiences</li>
            </ul>
          </div>

          <div style="background: #fef3c7; border-left: 4px solid #f59e0b; padding: 20px; margin: 20px 0; border-radius: 4px;">
            <h3 style="margin-top: 0; color: #92400e;">💡 Getting Started Tips</h3>
            <ul style="color: #92400e; margin-bottom: 0; font-size: 14px;">
              <li>Complete your profile to increase visibility to other users</li>
              <li>Upload a professional profile picture</li>
              <li>Add your skills, experiences, and interests</li>
              <li>Start following other alumni in your field of interest</li>
              <li>Join relevant groups and discussions</li>
            </ul>
          </div>

          <div class="message">
            If you have any questions or need help getting started, please don't hesitate to contact our support team at
            <a href="mailto:support@almasync.com" style="color: #10b981;">support@almasync.com</a>.
            We're excited to have you as part of the Alma-Sync community!
          </div>

          <div class="footer">
            <p><strong>Alma-Sync Alumni Network</strong></p>
            <p>Building bridges between past, present, and future BVRIT community members.</p>

            <div style="margin: 20px 0;">
              <a href="#" style="color: #10b981; text-decoration: none; margin: 0 10px;">LinkedIn</a> |
              <a href="#" style="color: #10b981; text-decoration: none; margin: 0 10px;">Twitter</a> |
              <a href="#" style="color: #10b981; text-decoration: none; margin: 0 10px;">Website</a>
            </div>

            <p style="font-size: 12px; color: #9ca3af; margin-top: 20px;">
              This is an automated email, please do not reply to this message.
              <br>
              © ${new Date().getFullYear()} Alma-Sync. All rights reserved.
            </p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  /**
   * Generate plain text version of profile verification email
   */
  generateProfileVerificationTextTemplate(
    userFirstName,
    userLastName,
    userEmail,
    userRole,
    adminName
  ) {
    const fullName = `${userFirstName} ${userLastName}`;
    const roleText = userRole === "alumni" ? "Alumni" : "Student";
    const dashboardUrl = `${process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"}/dashboard`;

    return `
Alma-Sync - Profile Verified Successfully!

Hi ${fullName},

Great news! Your Alma-Sync ${roleText.toLowerCase()} profile has been successfully verified by our admin team. You now have full access to the platform and can start exploring all the features available to you.

Your Verified Profile:
- Name: ${fullName}
- Email: ${userEmail}
- Account Type: ${roleText}
- Verified By: ${adminName || "Admin Team"}
- Verification Date: ${new Date().toLocaleDateString()}

🚀 What you can do now:
• Log in to your account using your registered credentials
• Complete your profile with additional information
• Start connecting with fellow alumni and students
• Explore job opportunities and internships
• Participate in the alumni community

Access Your Dashboard: ${dashboardUrl}

🌟 Explore Alma-Sync Features:
- Networking: Connect with fellow BVRIT alumni and current students
- Opportunities: Access exclusive job postings and internship opportunities
- Mentorship: Join mentorship programs as a mentor or mentee
- Resources: Access valuable career resources and guides
- Events: Stay updated with college events and alumni meetups
- Community: Participate in discussions and share experiences

💡 Getting Started Tips:
• Complete your profile to increase visibility to other users
• Upload a professional profile picture
• Add your skills, experiences, and interests
• Start following other alumni in your field of interest
• Join relevant groups and discussions

If you have any questions or need help getting started, please don't hesitate to contact our support team at support@almasync.com. We're excited to have you as part of the Alma-Sync community!

---
Alma-Sync Alumni Network
Building bridges between past, present, and future BVRIT community members.

This is an automated email, please do not reply to this message.
© ${new Date().getFullYear()} Alma-Sync. All rights reserved.
    `.trim();
  }

  /**
   * Send profile verification success email
   */
  async sendProfileVerificationEmail(
    recipientEmail,
    userFirstName,
    userLastName,
    userRole,
    adminName = null
  ) {
    try {
      console.log(
        `✅ sendProfileVerificationEmail called for: ${recipientEmail}`
      );
      console.log(`🔧 Service configured: ${this.isConfigured}`);
      console.log(`👤 User role: ${userRole}`);

      // Check if email service is configured
      if (!this.isConfigured || !this.resend) {
        console.warn(
          "📧 Email service not configured. Profile verification email would be sent to:",
          recipientEmail
        );
        console.warn("👤 User details:", {
          userFirstName,
          userLastName,
          userRole,
          adminName,
        });

        // For development, just log the email details instead of failing
        if (process.env.NODE_ENV === "development") {
          return {
            success: true,
            messageId: "dev-mode",
            message:
              "Profile verification email logged to console (development mode)",
          };
        }

        // In production, return error but don't fail the verification
        return {
          success: false,
          message: "Email service is not properly configured",
          error: "RESEND_API_KEY not found",
        };
      }

      const htmlContent = this.generateProfileVerificationEmailTemplate(
        userFirstName,
        userLastName,
        recipientEmail,
        userRole,
        adminName
      );
      const textContent = this.generateProfileVerificationTextTemplate(
        userFirstName,
        userLastName,
        recipientEmail,
        userRole,
        adminName
      );

      const emailData = {
        from: this.fromEmail,
        to: recipientEmail,
        subject: "Profile Verified - Welcome to Alma-Sync Community!",
        html: htmlContent,
        text: textContent,
        tags: [
          {
            name: "category",
            value: "profile_verification",
          },
          {
            name: "user_role",
            value: userRole,
          },
        ],
      };

      const result = await this.resend.emails.send(emailData);

      return {
        success: true,
        messageId: result.data?.id,
        message: "Profile verification email sent successfully",
        emailData: {
          from: emailData.from,
          to: emailData.to,
          subject: emailData.subject,
        },
      };
    } catch (error) {
      console.error("❌ Error sending profile verification email:");
      console.error("🔍 Error type:", error.constructor.name);
      console.error("📄 Error message:", error.message);
      console.error("📊 Full error:", error);

      // Return error details but don't throw - let verification continue
      return {
        success: false,
        error: error.message || "Failed to send profile verification email",
        message: `Profile verification email sending failed: ${error.message}`,
      };
    }
  }

  /**
   * Validate email service configuration
   */
  validateConfiguration() {
    if (!process.env.RESEND_API_KEY) {
      console.warn("⚠️  RESEND_API_KEY environment variable is not configured");
      return false;
    }

    if (!process.env.RESEND_FROM_EMAIL) {
      console.warn("⚠️  RESEND_FROM_EMAIL not configured, using default email");
    }

    return true;
  }

  /**
   * Test email service connectivity
   */
  async testConnection() {
    try {
      if (!this.isConfigured) {
        return {
          success: false,
          message: "Email service not configured",
        };
      }

      return {
        success: true,
        message: "Email service is ready",
      };
    } catch (error) {
      console.error("❌ Email service configuration error:", error.message);
      return {
        success: false,
        message: `Configuration error: ${error.message}`,
      };
    }
  }
}

// Create and export singleton instance with error handling
let emailService;

try {
  emailService = new EmailService();
} catch (error) {
  console.error("❌ Failed to initialize EmailService:", error.message);

  // Create a fallback service that logs instead of sending
  emailService = {
    sendRegistrationEmail: async (email, firstName, lastName, role) => {
      console.log(
        `📧 FALLBACK: Registration email for ${firstName} ${lastName} (${role}) to ${email}`
      );
      return {
        success: true,
        messageId: "fallback",
        message: "Email logged to console (fallback mode)",
      };
    },
    sendPasswordResetEmail: async (
      email,
      firstName,
      lastName,
      token,
      expiry
    ) => {
      console.log(
        `🔐 FALLBACK: Password reset email for ${firstName} ${lastName} to ${email}`
      );
      return {
        success: true,
        messageId: "fallback",
        message: "Password reset email logged to console (fallback mode)",
      };
    },
    sendProfileVerificationEmail: async (
      email,
      firstName,
      lastName,
      role,
      adminName
    ) => {
      console.log(
        `✅ FALLBACK: Profile verification email for ${firstName} ${lastName} (${role}) to ${email} by ${adminName || "Admin"}`
      );
      return {
        success: true,
        messageId: "fallback",
        message: "Profile verification email logged to console (fallback mode)",
      };
    },
    isConfigured: false,
    validateConfiguration: () => false,
    testConnection: async () => ({ success: false, message: "Fallback mode" }),
  };
}

export { emailService };
