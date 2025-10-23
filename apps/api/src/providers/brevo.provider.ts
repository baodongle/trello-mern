import { SendSmtpEmail, TransactionalEmailsApi } from '@getbrevo/brevo'
import { env } from '../config/environment'

const emailAPI = new TransactionalEmailsApi()

// eslint-disable-next-line @typescript-eslint/no-explicit-any,@typescript-eslint/no-unsafe-member-access
;(emailAPI as any).authentications.apiKey.apiKey = env.BREVO_API_KEY

class BrevoProvider {
  sendEmail = (
    recipientEmail: string,
    customSubject: string,
    customHtmlContent: string,
  ) => {
    const message = new SendSmtpEmail()

    message.sender = {
      name: env.ADMIN_EMAIL_NAME,
      email: env.ADMIN_EMAIL_ADDRESS,
    }
    message.to = [{ email: recipientEmail }]
    message.subject = customSubject
    message.htmlContent = customHtmlContent

    return emailAPI.sendTransacEmail(message)
  }
}

export const brevoProvider = new BrevoProvider()
