import fs from 'fs';
import path from 'path';

interface EmailTemplateOptions {
  title: string;
  content: string;
}

interface VerificationEmailOptions {
  verificationCode: string;
}

interface PasswordResetEmailOptions {
  resetToken: string;
}

export class EmailTemplateService {
  private readonly templatesPath = path.join(__dirname, '../templates');

  private readTemplate(filename: string): string {
    const filePath = path.join(this.templatesPath, filename);
    if (!fs.existsSync(filePath)) {
      throw new Error(`Email template not found: ${filename}`);
    }
    return fs.readFileSync(filePath, 'utf-8');
  }

  private replaceVariables(template: string, variables: Record<string, string>): string {
    let result = template;
    Object.entries(variables).forEach(([key, value]) => {
      const regex = new RegExp(`{{${key}}}`, 'g');
      result = result.replace(regex, value);
    });
    return result;
  }

  private generateEmailFromTemplate(options: EmailTemplateOptions): string {
    const baseTemplate = this.readTemplate('email-base.html');
    return this.replaceVariables(baseTemplate, {
      title: options.title,
      content: options.content
    });
  }

  generateVerificationEmail(options: VerificationEmailOptions): string {
    const contentTemplate = this.readTemplate('email-verification.html');
    const content = this.replaceVariables(contentTemplate, {
      verificationCode: options.verificationCode
    });

    return this.generateEmailFromTemplate({
      title: 'Verificación de Email',
      content
    });
  }

  generatePasswordResetEmail(options: PasswordResetEmailOptions): string {
    const contentTemplate = this.readTemplate('password-reset.html');
    const content = this.replaceVariables(contentTemplate, {
      resetToken: options.resetToken
    });

    return this.generateEmailFromTemplate({
      title: 'Recuperación de Contraseña',
      content
    });
  }

  // Método para generar emails personalizados
  generateCustomEmail(title: string, content: string): string {
    return this.generateEmailFromTemplate({ title, content });
  }
}

export const emailTemplateService = new EmailTemplateService();