import { Resend } from 'resend';
import { emailTemplateService } from './email-template.service';

const resend = new Resend(process.env.RESEND_API_KEY);

export const emailService = {
  async sendPasswordResetEmail(email: string, resetToken: string) {
    try {
      const htmlContent = emailTemplateService.generatePasswordResetEmail({
        resetToken
      });

      await resend.emails.send({
        from: 'RedBlueFX <redbluefx@seinfinity.org>',
        to: email,
        subject: '🔐 Recuperación de Contraseña - RedBlueFX',
        html: htmlContent,
      });
      
      console.log('✅ Password reset email sent successfully to:', email);
      return true;
    } catch (error) {
      console.error('❌ Error sending reset password email:', error);
      return false;
    }
  },

  async sendEmailVerificationCode(email: string, verificationCode: string) {
    try {
      const htmlContent = emailTemplateService.generateVerificationEmail({
        verificationCode
      });

      const emailSent = await resend.emails.send({
        from: 'RedBlueFX <redbluefx@seinfinity.org>',
        to: email,
        subject: '🎉 ¡Bienvenido a RedBlueFX! Verifica tu email',
        html: htmlContent,
      });
      
      console.log('✅ [REGISTER] Verification email sent successfully:', emailSent);
      return true;
    } catch (error) {
      console.error('❌ Error sending email verification code:', error);
      return false;
    }
  }
}; 